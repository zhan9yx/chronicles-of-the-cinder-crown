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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c10_urb_bamboo_redfruit_stand.js';
import * as _p2Mod1 from './at4_p2_c10_urb_burlap_grain_pallet.js';
import * as _p2Mod2 from './at4_p2_c10_urb_clayjar_pickle_counter.js';
import * as _p2Mod3 from './at4_p2_c10_urb_cloth_bolt_upright_rack.js';
import * as _p2Mod4 from './at4_p2_c10_urb_ironband_street_bin.js';
import * as _p2Mod5 from './at4_p2_c10_urb_oak_ale_cask_stack.js';
import * as _p2Mod6 from './at4_p2_c10_urb_rainwater_copper_vat.js';
import * as _p2Mod7 from './at4_p2_c10_urb_roped_cargo_crate_pile.js';
import * as _p2Mod8 from './at4_p2_c10_urb_salted_fish_drying_rack.js';
import * as _p2Mod9 from './at4_p2_c10_urb_slanted_veggie_stall.js';
import * as _p2Mod10 from './at4_p2_c10_urb_stepped_cap_notice_pillar.js';
import * as _p2Mod11 from './at4_p2_c10_urb_stoneslab_alley_bench.js';
import * as _p2Mod12 from './at4_p2_c10_urb_twowheel_plank_handcart.js';
import * as _p2Mod13 from './at4_p2_c10_urb_vented_bread_hamper.js';
import * as _p2Mod14 from './at4_p2_c10_urb_wicker_flower_basket.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c10_urb_bamboo_redfruit_stand: Object.freeze({ mod: _p2Mod0, vs: 0.017, span: Object.freeze([112, 116, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8245, y: 0.0, z: -0.527 }), max: Object.freeze({ x: 0.8245, y: 1.921, z: 0.527 }) }) }),
  c10_urb_burlap_grain_pallet: Object.freeze({ mod: _p2Mod1, vs: 0.016, span: Object.freeze([104, 56, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0.0, z: -0.6 }), max: Object.freeze({ x: 0.76, y: 0.8, z: 0.6 }) }) }),
  c10_urb_clayjar_pickle_counter: Object.freeze({ mod: _p2Mod2, vs: 0.017, span: Object.freeze([122, 126, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9775, y: 0.0, z: -0.4845 }), max: Object.freeze({ x: 0.9775, y: 2.057, z: 0.4845 }) }) }),
  c10_urb_cloth_bolt_upright_rack: Object.freeze({ mod: _p2Mod3, vs: 0.016, span: Object.freeze([104, 112, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.744, y: 0.0, z: -0.376 }), max: Object.freeze({ x: 0.744, y: 1.776, z: 0.376 }) }) }),
  c10_urb_ironband_street_bin: Object.freeze({ mod: _p2Mod4, vs: 0.014, span: Object.freeze([60, 76, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.287, y: 0.0, z: -0.266 }), max: Object.freeze({ x: 0.287, y: 1.036, z: 0.266 }) }) }),
  c10_urb_oak_ale_cask_stack: Object.freeze({ mod: _p2Mod5, vs: 0.016, span: Object.freeze([96, 76, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0.0, z: -0.4 }), max: Object.freeze({ x: 0.68, y: 1.04, z: 0.4 }) }) }),
  c10_urb_rainwater_copper_vat: Object.freeze({ mod: _p2Mod6, vs: 0.021, span: Object.freeze([64, 58, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5985, y: 0.0, z: -0.5985 }), max: Object.freeze({ x: 0.5985, y: 1.113, z: 0.5985 }) }) }),
  c10_urb_roped_cargo_crate_pile: Object.freeze({ mod: _p2Mod7, vs: 0.016, span: Object.freeze([104, 76, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -0.736, y: 0.0, z: -0.552 }), max: Object.freeze({ x: 0.736, y: 1.168, z: 0.552 }) }) }),
  c10_urb_salted_fish_drying_rack: Object.freeze({ mod: _p2Mod8, vs: 0.018, span: Object.freeze([114, 104, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.927, y: 0.0, z: -0.423 }), max: Object.freeze({ x: 0.927, y: 1.818, z: 0.423 }) }) }),
  c10_urb_slanted_veggie_stall: Object.freeze({ mod: _p2Mod9, vs: 0.017, span: Object.freeze([98, 112, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.765, y: 0.0, z: -0.4335 }), max: Object.freeze({ x: 0.765, y: 1.853, z: 0.4335 }) }) }),
  c10_urb_stepped_cap_notice_pillar: Object.freeze({ mod: _p2Mod10, vs: 0.018, span: Object.freeze([72, 140, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.513, y: 0.0, z: -0.513 }), max: Object.freeze({ x: 0.513, y: 2.484, z: 0.513 }) }) }),
  c10_urb_stoneslab_alley_bench: Object.freeze({ mod: _p2Mod11, vs: 0.015, span: Object.freeze([128, 52, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8175, y: 0.0, z: -0.2175 }), max: Object.freeze({ x: 0.8175, y: 0.72, z: 0.2175 }) }) }),
  c10_urb_twowheel_plank_handcart: Object.freeze({ mod: _p2Mod12, vs: 0.018, span: Object.freeze([68, 54, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.576, y: 0.0, z: -0.801 }), max: Object.freeze({ x: 0.576, y: 0.882, z: 0.801 }) }) }),
  c10_urb_vented_bread_hamper: Object.freeze({ mod: _p2Mod13, vs: 0.012, span: Object.freeze([80, 68, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.414, y: 0.0, z: -0.252 }), max: Object.freeze({ x: 0.414, y: 0.792, z: 0.252 }) }) }),
  c10_urb_wicker_flower_basket: Object.freeze({ mod: _p2Mod14, vs: 0.015, span: Object.freeze([64, 68, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4125, y: 0.0, z: -0.285 }), max: Object.freeze({ x: 0.4125, y: 0.9, z: 0.285 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
