/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/index.js
 * Wave 8 Round C10 Subagent 8 (`pack_c10_urban_streets_lanterns_and_clutter`):
 *   - 12 Street Lanterns, Floral Baskets & Shade Awnings
 *   - 12 Casks, Cargo Crates, Produce Stalls, Handcarts & Street Peddler Racks
 *   - 12 Stone Wells, Notice Pillars & Alley Everyday Fixtures
 * Total: 36 placeable urban furnishings (`domain: 'furnishings'`, `category: 'furnishing'`,
 * `PlaceableInteriorFurnishingBase`) with `furnishingMeta`, `interactionSockets`,
 * `discoveryMeta`, and stable `i18nKey` / `i18nLoreKey`.
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { URBAN_CATALOG_A } from './urbanCatalogA.js';
import { URBAN_CATALOG_B } from './urbanCatalogB.js';
import {
  NINE_POLITY_IDS,
  SHARED_URBAN_FURNISHING_MATERIALS,
  URBAN_FAMILY_IDS,
  buildUrbanDiscoveryMeta,
  makeUrbanAabbCollider,
  makeUrbanIconRecipe,
  makeUrbanInteractionSocket,
  round2,
  round4,
} from './urbanFurnishingHelpers.js';
import { URBAN_FURNISHING_SCULPTORS } from './urbanSculptors.js';
import {
  buildUrbanDirectVoxelData,
  buildUrbanFurnishingVisualHandle,
} from './voxelUrbanMesher.js';
import { upgradePart1UrbanEntry } from './mastercraftPart1.js';
import { upgradePart2UrbanEntry } from './mastercraftPart2.js';

export { NINE_POLITY_IDS, URBAN_FAMILY_IDS };

export const PACK_ID = 'pack_c10_urban_streets_lanterns_and_clutter';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_36_URBAN_SPECS = Object.freeze([
  ...URBAN_CATALOG_A,
  ...URBAN_CATALOG_B,
]);

function resolveStaticBounds(spec) {
  if (spec.bounds) {
    return Object.freeze({
      min: Object.freeze({ ...spec.bounds.min }),
      max: Object.freeze({ ...spec.bounds.max }),
    });
  }
  const halfX = round4((spec.grid.sx * spec.voxelSizeMeters) * 0.5);
  const halfZ = round4((spec.grid.sz * spec.voxelSizeMeters) * 0.5);
  const maxY = round2(spec.grid.sy * spec.voxelSizeMeters);
  return Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });
}

function createUrbanFurnishingDescriptor(spec) {
  const sculptFn = URBAN_FURNISHING_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing urban sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const bounds = resolveStaticBounds(spec);
  const heightM = round2(bounds.max.y);
  const cap = ASSET_BUDGETS.furnishing;
  const i18nKey = `pack.c10.furnishings.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.furnishings.${spec.id}.lore`;

  const colliders = Object.freeze([
    makeUrbanAabbCollider(spec.id, bounds, spec.functionalSlotType),
  ]);

  const isSeating = spec.functionalSlotType === 'dining_table';
  const interactionSockets = isSeating
    ? Object.freeze([
        makeUrbanInteractionSocket({
          entityId: spec.id,
          socketSuffix: 'seat_left',
          actionId: spec.interactionActionId,
          actorAnchor: 'pelvis',
          contactX: -0.24,
          contactY: round4(heightM * 0.8),
          contactZ: round4(bounds.max.z + 0.18),
        }),
        makeUrbanInteractionSocket({
          entityId: spec.id,
          socketSuffix: 'seat_right',
          actionId: spec.interactionActionId,
          actorAnchor: 'pelvis',
          contactX: 0.24,
          contactY: round4(heightM * 0.8),
          contactZ: round4(bounds.max.z + 0.18),
        }),
      ])
    : Object.freeze([
        makeUrbanInteractionSocket({
          entityId: spec.id,
          socketSuffix: 'front',
          actionId: spec.interactionActionId,
          actorAnchor: 'feet',
          contactX: 0,
          contactY: 0,
          contactZ: round4(bounds.max.z + 0.35),
        }),
      ]);

  const iconRecipe = makeUrbanIconRecipe(spec.id);
  const discoveryMeta = buildUrbanDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets,
    contributionSpec: spec.contributionSpec,
    iconRecipe,
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: SHARED_URBAN_FURNISHING_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const voxelPalette = Object.freeze({
    primaryHex: spec.palette.woodMain,
    secondaryHex: spec.palette.stoneMain,
    accentHex: spec.palette.brassGold,
    emissiveHex: spec.palette.accentA,
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    familyId: spec.familyId,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    furnishingMeta,
    discoveryMeta,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new PlaceableInteriorFurnishingBase({
        id: entry.id,
        name: entry.name,
        nameEn: entry.nameEn,
        lore: entry.lore,
        tags: [...entry.tags],
        icon: iconRecipe.recipeId,
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM,
        voxelSize: spec.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: true,
        contributionSpec: spec.contributionSpec,
        voxelPalette,
        buildVoxelMeshFn: (_mats, vs, seed) =>
          buildUrbanDirectVoxelData(entry, spec, sculptFn, vs, seed),
      });
      inst.discoveryMeta = discoveryMeta;
      inst.furnishingMeta = furnishingMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildUrbanFurnishingVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

export const entries = Object.freeze(
  ALL_36_URBAN_SPECS.map(createUrbanFurnishingDescriptor)
    .map(upgradePart1UrbanEntry)
    .map(upgradePart2UrbanEntry)
);

const activePackRecords = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    const instances = entries.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: PACK_ID,
      entries,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const sh = scopeHandle;
        scopeHandle = null;
        if (sh && !sh.disposed && typeof sh.dispose === 'function') {
          sh.dispose();
        }
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      if (typeof scope.track === 'function') {
        scopeHandle = scope.track(record, {
          kind: 'other',
          category: 'pack_record',
        });
      } else if (typeof scope.onDispose === 'function') {
        cancelCallback = scope.onDispose(() => {
          cancelCallback = null;
          record.dispose();
        });
      }
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of entries) {
      registry.registerPlaceableInteriorFurnishing(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      rec.dispose();
    }
    activePackRecords.clear();
  },
});

export default pack;
