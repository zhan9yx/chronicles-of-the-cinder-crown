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
import * as _p45Mod0 from './p5f_alley_hitching_bollard.js';
import * as _p45Mod1 from './p5f_beam_paper_lantern_row.js';
import * as _p45Mod2 from './p5f_bluestone_low_bollard.js';
import * as _p45Mod3 from './p5f_bootblack_footrest.js';
import * as _p45Mod4 from './p5f_brass_windproof_lamp.js';
import * as _p45Mod5 from './p5f_claypot_geranium_box.js';
import * as _p45Mod6 from './p5f_cobbler_repair_kitbox.js';
import * as _p45Mod7 from './p5f_gooseneck_wall_sconce.js';
import * as _p45Mod8 from './p5f_leaning_wall_ladder.js';
import * as _p45Mod9 from './p5f_nightwatch_brass_gong.js';
import * as _p45Mod10 from './p5f_twinarm_iron_lamppost.js';
import * as _p6bMod0 from './p6b_c10_urb_irongrate_storm_drain.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_urb_archway_bunting_banner.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_urb_bamboo_shade_canopy.js';
import * as _w8aMod2 from './standalone/w8_atomic_c10_urb_stone_step_planter_pair.js';
import * as _w8aMod3 from './standalone/w8_atomic_c10_urb_striped_market_awning.js';
import * as _w8aMod4 from './standalone/w8_atomic_c10_urb_tinbucket_yoke_set.js';
import * as _w8aMod5 from './standalone/w8_atomic_c10_urb_vine_wood_trellis.js';
import * as _w8aMod6 from './standalone/w8_atomic_c10_urb_wrought_hanging_basket.js';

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
  const entryCategory = spec.category || 'furnishing';
  const cap = ASSET_BUDGETS[entryCategory] || ASSET_BUDGETS.furnishing;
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
    category: entryCategory,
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
    category: entryCategory,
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
  c10_urb_alley_hitching_bollard: Object.freeze({ mod: _p45Mod0, vs: 0.015, span: Object.freeze([68, 78, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.45, y: 0.0, z: -0.33 }), max: Object.freeze({ x: 0.45, y: 1.14, z: 0.33 }) }) }),
  c10_urb_beam_paper_lantern_row: Object.freeze({ mod: _p45Mod1, vs: 0.025, span: Object.freeze([104, 100, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 1.2, y: 2.425, z: 0.3 }) }) }),
  c10_urb_bluestone_low_bollard: Object.freeze({ mod: _p45Mod2, vs: 0.025, span: Object.freeze([36, 56, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3125, y: 0.0, z: -0.3125 }), max: Object.freeze({ x: 0.3125, y: 1.125, z: 0.3125 }) }) }),
  c10_urb_bootblack_footrest: Object.freeze({ mod: _p45Mod3, vs: 0.012, span: Object.freeze([72, 54, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.384, y: 0.0, z: -0.252 }), max: Object.freeze({ x: 0.384, y: 0.6, z: 0.252 }) }) }),
  c10_urb_brass_windproof_lamp: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([36, 68, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2625, y: 0.0, z: -0.2625 }), max: Object.freeze({ x: 0.2625, y: 1.55, z: 0.2625 }) }) }),
  c10_urb_claypot_geranium_box: Object.freeze({ mod: _p45Mod5, vs: 0.012, span: Object.freeze([84, 66, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.456, y: 0.0, z: -0.198 }), max: Object.freeze({ x: 0.456, y: 0.792, z: 0.198 }) }) }),
  c10_urb_cobbler_repair_kitbox: Object.freeze({ mod: _p45Mod6, vs: 0.012, span: Object.freeze([68, 56, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.36, y: 0.0, z: -0.264 }), max: Object.freeze({ x: 0.36, y: 0.624, z: 0.264 }) }) }),
  c10_urb_gooseneck_wall_sconce: Object.freeze({ mod: _p45Mod7, vs: 0.018, span: Object.freeze([46, 114, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.306, y: 0.0, z: -0.441 }), max: Object.freeze({ x: 0.306, y: 1.944, z: 0.441 }) }) }),
  c10_urb_leaning_wall_ladder: Object.freeze({ mod: _p45Mod8, vs: 0.025, span: Object.freeze([48, 104, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.475, y: 0.0, z: -0.325 }), max: Object.freeze({ x: 0.475, y: 2.4, z: 0.325 }) }) }),
  c10_urb_nightwatch_brass_gong: Object.freeze({ mod: _p45Mod9, vs: 0.02, span: Object.freeze([76, 112, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.76, y: 0.0, z: -0.46 }), max: Object.freeze({ x: 0.76, y: 2.24, z: 0.46 }) }) }),
  c10_urb_twinarm_iron_lamppost: Object.freeze({ mod: _p45Mod10, vs: 0.025, span: Object.freeze([72, 140, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7125, y: 0.0, z: -0.2875 }), max: Object.freeze({ x: 0.7125, y: 3.075, z: 0.2875 }) }) }),
  c10_urb_irongrate_storm_drain: Object.freeze({ mod: _p6bMod0, vs: 0.012, span: Object.freeze([112, 44, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.624, y: 0, z: -0.456 }), max: Object.freeze({ x: 0.624, y: 0.516, z: 0.456 }) }) }),
  c10_urb_archway_bunting_banner: Object.freeze({ mod: _w8aMod0, vs: 0.032, span: Object.freeze([94, 92, 15]), bounds: Object.freeze({ min: Object.freeze({ x: -1.504, y: 0, z: -0.24 }), max: Object.freeze({ x: 1.504, y: 2.944, z: 0.24 }) }), interactionSockets: _w8aMod0.interactionSockets }),
  c10_urb_bamboo_shade_canopy: Object.freeze({ mod: _w8aMod1, vs: 0.032, span: Object.freeze([84, 69, 70]), bounds: Object.freeze({ min: Object.freeze({ x: -1.344, y: 0, z: -1.12 }), max: Object.freeze({ x: 1.344, y: 2.208, z: 1.12 }) }), interactionSockets: _w8aMod1.interactionSockets }),
  c10_urb_stone_step_planter_pair: Object.freeze({ mod: _w8aMod2, vs: 0.012, span: Object.freeze([92, 70, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.552, y: 0, z: -0.24 }), max: Object.freeze({ x: 0.552, y: 0.84, z: 0.24 }) }), interactionSockets: _w8aMod2.interactionSockets }),
  c10_urb_striped_market_awning: Object.freeze({ mod: _w8aMod3, vs: 0.02, span: Object.freeze([91, 107, 59]), bounds: Object.freeze({ min: Object.freeze({ x: -0.91, y: 0, z: -0.59 }), max: Object.freeze({ x: 0.91, y: 2.14, z: 0.59 }) }), interactionSockets: _w8aMod3.interactionSockets }),
  c10_urb_tinbucket_yoke_set: Object.freeze({ mod: _w8aMod4, vs: 0.01, span: Object.freeze([104, 64, 31]), bounds: Object.freeze({ min: Object.freeze({ x: -0.52, y: 0, z: -0.155 }), max: Object.freeze({ x: 0.52, y: 0.64, z: 0.155 }) }), interactionSockets: _w8aMod4.interactionSockets }),
  c10_urb_vine_wood_trellis: Object.freeze({ mod: _w8aMod5, vs: 0.01, span: Object.freeze([100, 192, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5, y: 0, z: -0.22 }), max: Object.freeze({ x: 0.5, y: 1.92, z: 0.22 }) }), interactionSockets: _w8aMod5.interactionSockets }),
  c10_urb_wrought_hanging_basket: Object.freeze({ mod: _w8aMod6, vs: 0.01, span: Object.freeze([69, 214, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.345, y: 0, z: -0.145 }), max: Object.freeze({ x: 0.345, y: 2.14, z: 0.145 }) }), interactionSockets: _w8aMod6.interactionSockets }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
