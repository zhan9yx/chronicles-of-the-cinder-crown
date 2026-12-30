import { builtFacilities } from '../world/hearth/BuiltFacilities.js';
import { KineticAndWaterDriver, featureSpec } from '../core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../core/asset_runtime/MaterialChannels.js';
import { threeVisualGeometry, cloneVisualNode } from '../core/geometry/ThreeVisualGeometry.js';
import { ArticulatedFurnitureController } from '../world/interior/ArticulatedFurnitureController.js';
import { extractShell } from '../world/interior/InteriorShellSpec.js';
import { indexInteriorAssets, interiorPacks } from '../world/interior/InteriorAssetCatalogIndex.js';
import { furnishInterior } from '../world/interior/ProceduralInteriorFurnisher.js';
/**
 * @file src/systems/InteriorFurnishingAndFurnitureInteraction.js
 * Wave 8 Track B Round B7 (W8-B7-05):
 *   1. Universal `[F]` Furniture Interaction Closed Loop bridging `InteractionSocketRegistry`
 *      with all 107+ (245) `furnishingMeta`-bearing assets across the 100 lazy asset packs:
 *      - Seats & Benches (`seated`: exclusive single-seat lock, `contactLocal` alignment, `exitLocal` stand-up)
 *      - Beds & Bunks (`resting`: HP/fatigue recovery + optional time-advance hook, `exitLocal` wake-up)
 *      - Chests & Cabinets (`storage_open`: persistent container ledger, idempotent deposit/withdraw with
 *        zero item duplication, lid open/closed state toggle)
 *      - Artisan Workstations, Hearths & Counters (`crafting`: exclusive station reservation & typed
 *        crafting sessions across `smithing`, `tailoring`, `alchemy`, `baking_cooking`, `exchange_counter`)
 *      - 3D Stepped Wrought-Brass Ground Interaction Halo & structured `[F]` prompt descriptor.
 *   2. On-Demand Residential & Shop Interior Soft-Furnishing (`ResourceScope` Zero-Leak):
 *      - Outdoor baseline keeps `0` interior soft-furnishing meshes resident in `THREE.Scene`.
 *      - `enterBuildingInterior(buildingInstance)` creates an isolated child `ResourceScope`, loads
 *        `pack_c8_interior_shops_and_guild_rooms`, `pack_c1_furnishings_interior_fixtures`, and
 *        `pack_c11_artisan_workshops_and_machines` on demand, solves 2D OBB non-overlapping room layouts
 *        with `>= 1.4m` doorway passage clearance across single-room and multi-room `rooms[]` buildings,
 *        spawns real `THREE.Group` meshes, and binds all indoor `[F]` `InteractionSocket`s.
 *      - `leaveBuildingInterior(buildingId)` releases active stations, unregisters indoor sockets,
 *        detaches from `THREE.Scene`, and calls `interiorScope.dispose()` so mesh & handle residue is 0.
 */

import * as THREE from 'three';
import { ResourceScope } from '../core/ResourceScope.js';
import { PackRegistry } from '../content/packs/PackRegistry.js';
import { createRuntimePackLoader } from '../core/asset_runtime/RuntimePackLoader.js';
import { PackLoader } from '../content/packs/PackLoader.js';
import {
  INTERACTION_KINDS,
  InteractionSocketRegistry,
  composeRigidMat4,
  dispatchActorActionTransition,
  extractPositionFromMat4,
  extractRigidSE3Mat4,
  extractYawFromMat4,
  multiplyMat4,
  quatFromYaw,
  resolveCanonicalActionId,
  resolveSafeExitPoint,
  socketTransformToMat4,
} from '../physics/InteractionSocket.js';

export const DOORWAY_MIN_CLEARANCE_M = 1.4;
export const DEFAULT_FURNITURE_INTERACT_RANGE_M = 2.6;

export const CRAFTING_STATION_DOMAINS = Object.freeze([
  'smithing',
  'tailoring',
  'alchemy',
  'baking_cooking',
  'exchange_counter',
]);

export const CORE_INTERIOR_FURNISHING_PACK_IDS = Object.freeze([
  'pack_c1_furnishings_interior_fixtures',
  'pack_c8_interior_shops_and_guild_rooms',
  'pack_c9_hub_social_exhibits_and_life',
  'pack_c10_urban_streets_lanterns_and_clutter',
  'pack_c11_artisan_workshops_and_machines',
  'pack_c11_tavern_banquets_and_regional_snacks',
]);

export const STATION_RECIPES_BY_CRAFT_DOMAIN = Object.freeze({
  smithing: Object.freeze([
    Object.freeze({
      recipeId: 'rcp_smith_veinsilver_ingot',
      titleZh: '青纹银精锻锭',
      stationType: 'smithing',
      inputs: Object.freeze([{ itemId: 'ore_veinsilver_raw', quantity: 2 }, { itemId: 'fuel_charcoal', quantity: 1 }]),
      output: Object.freeze({ itemId: 'ingot_veinsilver_refined', titleZh: '青纹银精锭', quantity: 1 }),
    }),
    Object.freeze({
      recipeId: 'rcp_smith_riveted_buckler',
      titleZh: '铆铁圆盾修缮',
      stationType: 'smithing',
      inputs: Object.freeze([{ itemId: 'ingot_iron', quantity: 2 }]),
      output: Object.freeze({ itemId: 'eq_riveted_iron_buckler', titleZh: '铆铁圆盾', quantity: 1 }),
    }),
  ]),
  tailoring: Object.freeze([
    Object.freeze({
      recipeId: 'rcp_tailor_lined_travel_cloak',
      titleZh: '双衬防风旅披',
      stationType: 'tailoring',
      inputs: Object.freeze([{ itemId: 'bolt_fine_linen', quantity: 2 }, { itemId: 'thread_waxed', quantity: 1 }]),
      output: Object.freeze({ itemId: 'garment_lined_travel_cloak', titleZh: '双衬旅披', quantity: 1 }),
    }),
    Object.freeze({
      recipeId: 'rcp_tailor_brocade_vest',
      titleZh: '云锦修身马甲',
      stationType: 'tailoring',
      inputs: Object.freeze([{ itemId: 'bolt_silk_brocade', quantity: 2 }]),
      output: Object.freeze({ itemId: 'garment_brocade_vest', titleZh: '云锦马甲', quantity: 1 }),
    }),
  ]),
  alchemy: Object.freeze([
    Object.freeze({
      recipeId: 'rcp_alch_mistfen_salve',
      titleZh: '百草凝血药膏',
      stationType: 'alchemy',
      inputs: Object.freeze([{ itemId: 'herb_silverleaf', quantity: 2 }, { itemId: 'vial_spring_water', quantity: 1 }]),
      output: Object.freeze({ itemId: 'potion_herbal_salve', titleZh: '百草药膏', quantity: 2 }),
    }),
    Object.freeze({
      recipeId: 'rcp_alch_clearmind_tonic',
      titleZh: '清心醒神露',
      stationType: 'alchemy',
      inputs: Object.freeze([{ itemId: 'herb_mint_blossom', quantity: 2 }]),
      output: Object.freeze({ itemId: 'potion_clearmind_tonic', titleZh: '清心露', quantity: 1 }),
    }),
  ]),
  baking_cooking: Object.freeze([
    Object.freeze({
      recipeId: 'rcp_bake_stone_hearth_loaf',
      titleZh: '柴窑酸种圆面包',
      stationType: 'baking_cooking',
      inputs: Object.freeze([{ itemId: 'grain_golden_flour', quantity: 2 }, { itemId: 'starter_sourdough', quantity: 1 }]),
      output: Object.freeze({ itemId: 'food_hearth_sourdough_loaf', titleZh: '柴窑圆面包', quantity: 2 }),
    }),
    Object.freeze({
      recipeId: 'rcp_bake_honey_apple_tart',
      titleZh: '蜜渍苹果酥塔',
      stationType: 'baking_cooking',
      inputs: Object.freeze([{ itemId: 'grain_golden_flour', quantity: 1 }, { itemId: 'fruit_orchard_apple', quantity: 2 }]),
      output: Object.freeze({ itemId: 'food_honey_apple_tart', titleZh: '蜜苹酥塔', quantity: 2 }),
    }),
  ]),
  exchange_counter: Object.freeze([
    Object.freeze({
      recipeId: 'rcp_counter_trade_voucher',
      titleZh: '商号火漆银票',
      stationType: 'exchange_counter',
      inputs: Object.freeze([{ itemId: 'bullion_silver_bar', quantity: 1 }]),
      output: Object.freeze({ itemId: 'doc_sealed_trade_voucher', titleZh: '火漆银票', quantity: 1 }),
    }),
  ]),
});

/**
 * Curated room-type furnishing loadouts referencing real assets from
 * `pack_c8_interior_shops_and_guild_rooms`, `pack_c1_furnishings_interior_fixtures`,
 * and `pack_c11_artisan_workshops_and_machines`.
 */
export const INTERIOR_ROOM_TYPE_PRESETS = Object.freeze({
  apothecary: Object.freeze({
    roomType: 'apothecary',
    labelZh: '百草药铺',
    primaryAssets: Object.freeze([
      'c8_shop_furn_mortar_dosing_desk',
      'c8_shop_furn_herb_drying_cabinet',
      'c1_furn_apothecary_herb_drawer_cabinet',
      'c1_furn_oak_abacus_shop_counter',
      'c1_furn_clockwork_alchemical_workbench',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c1_furn_clockwork_alchemical_workbench',
      'c8_shop_furn_herb_drying_cabinet',
      'c1_furn_pine_traveler_bunk_bed',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  bakery: Object.freeze({
    roomType: 'bakery',
    labelZh: '红砖面包房',
    primaryAssets: Object.freeze([
      'c8_shop_furn_brick_bread_oven',
      'c8_shop_furn_dough_proof_cabinet',
      'c1_furn_oak_abacus_shop_counter',
      'c1_furn_trestle_feast_dining_table',
      'c11_mch_malt_roast_stir_kiln',
    ]),
    backRoomAssets: Object.freeze([
      'c8_shop_furn_dough_proof_cabinet',
      'c11_mch_hand_crank_butter_churn',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  tailor: Object.freeze({
    roomType: 'tailor',
    labelZh: '锦绣裁缝坊',
    primaryAssets: Object.freeze([
      'c8_shop_furn_tailor_cutting_table',
      'c8_shop_furn_silk_bolt_rack',
      'c11_mch_two_tier_jacquard_loom',
      'c11_mch_tailor_steam_press_board',
      'c1_furn_oak_abacus_shop_counter',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c11_mch_treadle_shuttle_loom',
      'c11_mch_four_vat_stepped_dyeworks',
      'c1_furn_morningstar_canopy_four_poster_bed',
    ]),
  }),
  armory_smithy: Object.freeze({
    roomType: 'armory_smithy',
    labelZh: '重甲铁匠铺',
    primaryAssets: Object.freeze([
      'c1_furn_dwarven_bellows_forge_anvil',
      'c11_mch_water_drop_forge_hammer',
      'c11_mch_quench_fume_hood_trough',
      'c8_shop_furn_armor_fitting_stand',
      'c8_shop_furn_blade_test_dummy',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c11_mch_twin_gear_bellows_forge',
      'c11_mch_leadscrew_precision_lathe',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  bookhall: Object.freeze({
    roomType: 'bookhall',
    labelZh: '阶梯藏书馆',
    primaryAssets: Object.freeze([
      'c8_shop_furn_stepped_book_wall',
      'c8_shop_furn_movable_type_press',
      'c1_furn_oak_abacus_shop_counter',
      'c1_furn_trestle_feast_dining_table',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c11_mch_movable_lead_type_press',
      'c11_mch_bamboo_screen_paper_vat',
      'c8_shop_furn_guild_dossier_cabinet',
    ]),
  }),
  tavern: Object.freeze({
    roomType: 'tavern',
    labelZh: '暖炉酒馆厅堂',
    primaryAssets: Object.freeze([
      'c1_furn_ironwood_riveted_bar_counter',
      'c1_furn_trestle_feast_dining_table',
      'c1_furn_octagonal_oak_ale_cask_rack',
      'c8_shop_furn_brick_bread_oven',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c1_furn_pine_traveler_bunk_bed',
      'c1_furn_morningstar_canopy_four_poster_bed',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  guild_hall: Object.freeze({
    roomType: 'guild_hall',
    labelZh: '冒险者公会厅',
    primaryAssets: Object.freeze([
      'c8_shop_furn_tactical_sand_table',
      'c8_shop_furn_bounty_payout_wicket',
      'c8_shop_furn_guild_dossier_cabinet',
      'c1_furn_trestle_feast_dining_table',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
    backRoomAssets: Object.freeze([
      'c8_shop_furn_guild_dossier_cabinet',
      'c1_furn_pine_traveler_bunk_bed',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  exchange_house: Object.freeze({
    roomType: 'exchange_house',
    labelZh: '铁栅汇兑庄',
    primaryAssets: Object.freeze([
      'c8_shop_furn_bullion_grate_counter',
      'c8_shop_furn_bullion_assay_table',
      'c8_shop_furn_pawnbroker_high_desk',
      'c1_furn_mithril_clasped_camphor_chest',
      'c1_furn_tiered_curio_display_shelf',
    ]),
    backRoomAssets: Object.freeze([
      'c8_shop_furn_guild_dossier_cabinet',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  luthier: Object.freeze({
    roomType: 'luthier',
    labelZh: '弦鸣乐器行',
    primaryAssets: Object.freeze([
      'c8_shop_furn_lute_chord_rack',
      'c8_shop_furn_pitch_resonance_desk',
      'c11_mch_luthier_steam_rib_bender',
      'c1_furn_oak_abacus_shop_counter',
      'c1_furn_trestle_feast_dining_table',
    ]),
    backRoomAssets: Object.freeze([
      'c11_mch_luthier_steam_rib_bender',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
  residence_bedroom: Object.freeze({
    roomType: 'residence_bedroom',
    labelZh: '民居温馨卧室',
    primaryAssets: Object.freeze([
      'c1_furn_morningstar_canopy_four_poster_bed',
      'c1_furn_mithril_clasped_camphor_chest',
      'c1_furn_trestle_feast_dining_table',
      'c1_furn_tiered_curio_display_shelf',
      'c1_furn_embroidered_companion_pet_bed',
    ]),
    backRoomAssets: Object.freeze([
      'c1_furn_pine_traveler_bunk_bed',
      'c1_furn_mithril_clasped_camphor_chest',
    ]),
  }),
});

/* ============================================================================
 * 1. Utility Helpers & 2D OBB Geometry / Doorway Clearance Math
 * ========================================================================== */

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function normalizeAngleRad(angle) {
  let a = Number(angle) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

const NON_FURNISHING_CONTAINER_BASE_CLASSES = new Set([
  'ArchitecturalBuildingBase',
  'LeasablePremisesArchetypeBase',
  'SettlementLayoutPlannerBase',
  'ArchitecturalMassingAndDecayBase',
  'BiomeAndLandformBase',
  'SeafaringVesselArchetypeBase',
]);

function deriveStorageKind(entry = {}, fm = {}) {
  const slotType = String(fm.functionalSlotType || '').trim().toLowerCase();
  const id = String(entry.id || fm.entryId || fm.id || '').toLowerCase();
  const role = String(fm.role || '').trim().toLowerCase();
  if (role === 'counter' || role === 'desk' || role === 'workbench' || role === 'shelf') return role;
  if (/chest|casket|trunk|box|strongbox|coffer/.test(id) || slotType === 'storage_chest') return 'chest';
  if (/cabinet|hutch|cupboard|wardrobe|armoire/.test(id)) return 'cabinet';
  if (/counter|wicket/.test(id) || slotType === 'counter') return 'counter';
  if (/desk|table/.test(id)) return 'desk';
  if (/rack|shelf|bookcase|pigeonhole|frame|board/.test(id) || slotType === 'display_shelf') return 'display_shelf';
  if (/creel|basket|beehive|wagon|barrow|bin|crate/.test(id)) return 'crate';
  return 'storage_container';
}

function normalizeStorageProfile(profile, entry = {}, fm = {}) {
  if (!profile || typeof profile !== 'object') return profile;
  if (isNonEmptyString(profile.kind)) return profile;
  return {
    ...profile,
    kind: deriveStorageKind(entry, fm),
  };
}

function extractActorCoords(actorOrPos) {
  if (!actorOrPos || typeof actorOrPos !== 'object') {
    return { x: 0, y: 0, z: 0 };
  }
  if (isPlainObject(actorOrPos.position) || actorOrPos.position?.isVector3) {
    return {
      x: Number(actorOrPos.position.x) || 0,
      y: Number(actorOrPos.position.y) || 0,
      z: Number(actorOrPos.position.z) || 0,
    };
  }
  return {
    x: Number(actorOrPos.x) || 0,
    y: Number(actorOrPos.y) || 0,
    z: Number(actorOrPos.z) || 0,
  };
}

function writeActorCoords(actorState, pos, yaw) {
  if (!actorState || typeof actorState !== 'object') return;
  if (actorState.position && typeof actorState.position.set === 'function') {
    actorState.position.set(pos.x, pos.y, pos.z);
  } else if (isPlainObject(actorState.position)) {
    actorState.position.x = pos.x;
    actorState.position.y = pos.y;
    actorState.position.z = pos.z;
  }
  if ('x' in actorState || !actorState.position) {
    actorState.x = pos.x;
    actorState.y = pos.y;
    actorState.z = pos.z;
  }
  if (isFiniteNumber(yaw)) {
    if (actorState.rotation && typeof actorState.rotation.set === 'function') {
      actorState.rotation.set(0, yaw, 0);
    } else if (isPlainObject(actorState.rotation)) {
      actorState.rotation.y = yaw;
    }
    actorState.yaw = yaw;
  }
}

/**
 * Computes the 4 world-XZ corners of a 2D Oriented Bounding Box `{ cx, cz, halfX, halfZ, yaw }`.
 */
export function compute2DObbCorners(obb, marginM = 0) {
  const cx = Number(obb.cx) || 0;
  const cz = Number(obb.cz) || 0;
  const hx = Math.max(0.05, (Number(obb.halfX) || 0.3) + marginM);
  const hz = Math.max(0.05, (Number(obb.halfZ) || 0.3) + marginM);
  const yaw = Number(obb.yaw) || 0;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);

  // Local X axis in world XZ: (c, -s); Local Z axis in world XZ: (s, c)
  const ux = c;
  const uz = -s;
  const vx = s;
  const vz = c;

  return [
    { x: cx - ux * hx - vx * hz, z: cz - uz * hx - vz * hz },
    { x: cx + ux * hx - vx * hz, z: cz + uz * hx - vz * hz },
    { x: cx + ux * hx + vx * hz, z: cz + uz * hx + vz * hz },
    { x: cx - ux * hx + vx * hz, z: cz - uz * hx + vz * hz },
  ];
}

function projectCornersOnAxis(corners, ax, az) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < corners.length; i += 1) {
    const proj = corners[i].x * ax + corners[i].z * az;
    if (proj < min) min = proj;
    if (proj > max) max = proj;
  }
  return { min, max };
}

/**
 * Exact 2D Separating Axis Theorem (SAT) overlap test for two oriented rectangles in XZ.
 */
export function do2DObbsOverlap(obbA, obbB, marginM = 0.04) {
  const halfMargin = marginM * 0.5;
  const cornersA = compute2DObbCorners(obbA, halfMargin);
  const cornersB = compute2DObbCorners(obbB, halfMargin);

  const yawA = Number(obbA.yaw) || 0;
  const yawB = Number(obbB.yaw) || 0;
  const axes = [
    { x: Math.cos(yawA), z: -Math.sin(yawA) },
    { x: Math.sin(yawA), z: Math.cos(yawA) },
    { x: Math.cos(yawB), z: -Math.sin(yawB) },
    { x: Math.sin(yawB), z: Math.cos(yawB) },
  ];

  for (let i = 0; i < axes.length; i += 1) {
    const axis = axes[i];
    const pA = projectCornersOnAxis(cornersA, axis.x, axis.z);
    const pB = projectCornersOnAxis(cornersB, axis.x, axis.z);
    if (pA.max <= pB.min + 1e-5 || pB.max <= pA.min + 1e-5) {
      return false;
    }
  }
  return true;
}

function is2DObbInsideRoom(obb, roomRect, wallMarginM = 0.25) {
  const corners = compute2DObbCorners(obb, 0);
  const minX = roomRect.minX + wallMarginM;
  const maxX = roomRect.maxX - wallMarginM;
  const minZ = roomRect.minZ + wallMarginM;
  const maxZ = roomRect.maxZ - wallMarginM;
  for (let i = 0; i < corners.length; i += 1) {
    const pt = corners[i];
    if (pt.x < minX - 1e-4 || pt.x > maxX + 1e-4 || pt.z < minZ - 1e-4 || pt.z > maxZ + 1e-4) {
      return false;
    }
  }
  return true;
}

/**
 * Validates that a set of placed interior items has 0 pairwise 2D OBB overlaps and
 * preserves >= 1.4m doorway clearance across every portal keep-out corridor.
 */
export function validateInteriorLayout(placedItems = [], doorwayZones = [], roomRects = []) {
  const overlaps = [];
  for (let i = 0; i < placedItems.length; i += 1) {
    for (let j = i + 1; j < placedItems.length; j += 1) {
      const a = placedItems[i];
      const b = placedItems[j];
      if ((a.floorId ?? 0) !== (b.floorId ?? 0)) continue;
      if (do2DObbsOverlap(a.obb2D, b.obb2D, 0.02)) {
        overlaps.push({ a: a.instanceId, b: b.instanceId });
      }
    }
  }

  const doorwayViolations = [];
  let minDoorwayClearanceM = Infinity;

  for (const dz of doorwayZones) {
    const corridorWidthM = (dz.halfX || 0.75) * 2;
    minDoorwayClearanceM = Math.min(minDoorwayClearanceM, corridorWidthM);
    for (const item of placedItems) {
      if ((item.floorId ?? 0) !== (dz.floorId ?? 0)) continue;
      if (do2DObbsOverlap(item.obb2D, dz, 0)) {
        doorwayViolations.push({
          instanceId: item.instanceId,
          portalId: dz.portalId,
        });
      }
    }
  }

  if (!Number.isFinite(minDoorwayClearanceM)) {
    minDoorwayClearanceM = DOORWAY_MIN_CLEARANCE_M;
  }

  let outOfBoundsCount = 0;
  if (Array.isArray(roomRects) && roomRects.length > 0) {
    for (const item of placedItems) {
      const roomMatch = roomRects.find((r) => r.roomId === item.roomId) || roomRects[0];
      if (roomMatch && !is2DObbInsideRoom(item.obb2D, roomMatch, 0.05)) {
        outOfBoundsCount += 1;
      }
    }
  }

  return {
    ok:
      overlaps.length === 0 &&
      doorwayViolations.length === 0 &&
      outOfBoundsCount === 0 &&
      minDoorwayClearanceM >= DOORWAY_MIN_CLEARANCE_M - 1e-4,
    placedCount: placedItems.length,
    pairwiseOverlapCount: overlaps.length,
    overlaps,
    doorwayViolationCount: doorwayViolations.length,
    doorwayViolations,
    outOfBoundsCount,
    minDoorwayClearanceM: Number(minDoorwayClearanceM.toFixed(3)),
  };
}

/* ============================================================================
 * 2. Furniture Interaction Classification & Canonical 42-Action Normalization
 * ========================================================================== */

function resolveCraftingStationDomain(semanticKeywords, functionalSlotType) {
  const text = semanticKeywords.toLowerCase();
  if (
    /tailor|loom|jacquard|shuttle|dressform|silk|dye|cloth|garment|steam_press|leather|tanning|cobbler|fleece|shear|cutting_table/.test(
      text
    )
  ) {
    return 'tailoring';
  }
  if (
    /alchem|alembic|apothecary|mortar|dosing|potion|distill|herb|spore|still_tower/.test(text)
  ) {
    return 'alchemy';
  }
  if (
    /anvil|forge|bellows|quench|lathe|metallurg|wire_draw|rolling_mill|sheet_metal|armory|blade_test|hammer|smith|crucible|coining_press/.test(
      text
    )
  ) {
    return 'smithing';
  }
  if (
    functionalSlotType === 'cooking_hearth' ||
    /hearth|oven|bake|bakery|brioche|dough|cook|roast|spit|kitchen|stove|brazier|fireplace|kiln|wine_press|malt|butter_churn|olive|cane|sugar|honey|chestnut_cart/.test(
      text
    )
  ) {
    return 'baking_cooking';
  }
  return 'exchange_counter';
}

const CRAFT_DOMAIN_LABELS_ZH = Object.freeze({
  smithing: '锻造与金工台',
  tailoring: '织造与裁衣台',
  alchemy: '百草炼金台',
  baking_cooking: '柴窑与烹饪灶',
  exchange_counter: '商柜与考工席',
});

/**
 * Classifies any `furnishingMeta`-bearing asset + socket into one of the canonical `[F]`
 * interaction modes (`seat`, `bed`, `storage`, `crafting`, `utility`) and maps its pack
 * socket `actionId` onto a verified `CANONICAL_42_ACTION_IDS` action so `InteractionSocketRegistry`
 * validates 100% of all 245+ assets with zero `UNKNOWN_ACTION_ID` rejections.
 */
export function classifyFurnitureInteractionProfile(entry = {}, rawSocketSpec = {}) {
  const fm = entry.furnishingMeta || {};
  const slotType = String(fm.functionalSlotType || 'decor').toLowerCase();
  const assetId = String(entry.id || '').toLowerCase();
  const rawAction = String(rawSocketSpec.actionId || '').toLowerCase();
  const tagsJoined = Array.isArray(entry.tags) ? entry.tags.join(' ').toLowerCase() : '';
  const combined = `${assetId} ${rawAction} ${tagsJoined} ${slotType}`;
  const assetNameZh = entry.name || entry.nameZh || '室内家具';

  const isBenchNotBed =
    slotType !== 'workbench_anvil' && /bench|chair|stool|pew|seat/.test(`${assetId} ${rawAction}`) &&
    !/bed|bunk|daybed|cot|hammock|sleep/.test(rawAction);

  // 1. Seats, Chairs, Benches & Dining Table Seats -> `'seated'`
  if (
    rawAction === 'sit' || isBenchNotBed ||
    /sit_|_seat|dining_table|feast_bench|boot_bench|alley_bench|cafe_table/.test(combined) &&
      (rawSocketSpec.actorAnchor === 'pelvis' ||
        /sit|seat|bench|stool|chair|dining|feast/.test(`${assetId} ${rawAction}`))
  ) {
    const isDining = slotType === 'dining_table' || /dining|feast|cafe/.test(combined);
    return {
      interactionMode: 'seat',
      targetActorState: 'seated',
      canonicalActionId: isDining ? 'seated_table_dining_toast' : 'sit_chair_relaxed',
      socketKind: isDining ? INTERACTION_KINDS.DINING_SEAT : INTERACTION_KINDS.CHAIR_SEAT,
      actorAnchor: 'pelvis',
      craftingStationType: null,
      actionLabelZh: isDining ? '入席落座' : '坐下歇脚',
      exitLabelZh: '起身离座',
      promptZh: `[F] ${isDining ? '入席落座' : '坐下歇脚'}：${assetNameZh}`,
      defaultContactY: 0.46,
    };
  }

  // 2. Beds, Bunks & Daybeds -> `'resting'`
  if (
    rawAction === 'lie' || (slotType === 'bed_rest' && !isBenchNotBed) ||
    (/sleep|bunk|four_poster_bed|daybed|rest_on_bed|rest_recovery_bed/.test(combined) &&
      slotType !== 'pet_bed')
  ) {
    return {
      interactionMode: 'bed',
      targetActorState: 'resting',
      canonicalActionId: 'sleep_in_bed',
      socketKind: INTERACTION_KINDS.BED_REST,
      actorAnchor: 'pelvis',
      craftingStationType: null,
      actionLabelZh: '就寝休息',
      exitLabelZh: '起床离开',
      promptZh: `[F] 就寝休息：${assetNameZh}`,
      defaultContactY: 0.56,
    };
  }

  // 3. Chests, Cabinets, Lockers & Storage Racks -> `'storage_open'`
  if (
    rawAction === 'store' || slotType === 'storage_chest' ||
    /open_.*chest|stow_entryway|retrieve_larder|dossier_cabinet|herb_drying_cabinet|dough_proof_cabinet|camphor_chest|archive_chest/.test(
      combined
    )
  ) {
    return {
      interactionMode: 'storage',
      targetActorState: 'storage_open',
      canonicalActionId: 'carry_heavy_crate',
      socketKind: INTERACTION_KINDS.SHOP_COUNTER,
      actorAnchor: 'feet',
      craftingStationType: null,
      actionLabelZh: rawSocketSpec.labelZh || '开启箱柜',
      exitLabelZh: rawSocketSpec.exitLabelZh || '合上箱盖',
      promptZh: `[F] ${rawSocketSpec.labelZh || '开启箱柜'}：${assetNameZh}`,
      defaultContactY: 0,
    };
  }

  // 4. Workstations, Hearths, Ovens, Looms, Anvils & Shop Counters -> `'crafting'`
  if (
    rawAction === 'craft' || slotType === 'workbench_anvil' ||
    slotType === 'cooking_hearth' ||
    slotType === 'counter' ||
    /forge|anvil|bellows|loom|tailor|alchem|mortar|oven|bake|cook|counter|wicket|assay|lathe|press|kiln/.test(
      combined
    )
  ) {
    const stationType = resolveCraftingStationDomain(`${assetId} ${rawAction} ${tagsJoined}`, slotType);
    let canonicalActionId = 'work_hammer_anvil';
    let socketKind = INTERACTION_KINDS.WORKBENCH_ANVIL;
    if (/bellows/.test(rawAction)) {
      canonicalActionId = 'pumping_furnace_bellows';
      socketKind = INTERACTION_KINDS.FURNACE_BELLOWS;
    } else if (stationType === 'alchemy') {
      canonicalActionId = 'grinding_alchemy_mortar_pestle';
      socketKind = INTERACTION_KINDS.ALCHEMY_MORTAR;
    } else if (stationType === 'baking_cooking') {
      canonicalActionId = 'work_stir_iron_pot';
      socketKind = INTERACTION_KINDS.WORKBENCH_ANVIL;
    } else if (stationType === 'tailoring') {
      canonicalActionId = 'shop_wipe_table_counter';
      socketKind = INTERACTION_KINDS.WORKBENCH_ANVIL;
    } else if (stationType === 'exchange_counter') {
      canonicalActionId = 'tend_shop_abacus';
      socketKind = INTERACTION_KINDS.SHOP_COUNTER;
    }

    const domainLabel = CRAFT_DOMAIN_LABELS_ZH[stationType] || '工坊制作';
    return {
      interactionMode: 'crafting',
      targetActorState: 'crafting',
      canonicalActionId,
      socketKind,
      actorAnchor: 'feet',
      craftingStationType: stationType,
      actionLabelZh: `启用${domainLabel}`,
      exitLabelZh: '离开工位',
      promptZh: `[F] 启用${domainLabel}：${assetNameZh}`,
      defaultContactY: 0,
    };
  }

  // 5. Companion Pet Beds, Display Shelves, Lamps & Decorative Fixtures -> `'interacting'`
  let utilActionId = 'read_journal_book';
  let utilLabelZh = '检视陈设';
  if (rawAction === 'kindle') {
    utilActionId = 'warm_hands_by_fire';
    utilLabelZh = '点燃炉火';
  } else if (slotType === 'pet_bed' || /pet|animal|dove|falcon/.test(combined)) {
    utilActionId = 'crouch_pet_and_feed_animal';
    utilLabelZh = '照料灵宠窝垫';
  } else if (slotType === 'lighting' || /lamp|lantern|candelabr|chandelier/.test(combined)) {
    utilActionId = 'warm_hands_by_fire';
    utilLabelZh = '拨亮灯烛';
  } else if (!resolveCanonicalActionId(rawAction).ok) {
    utilActionId = 'read_journal_book';
  } else {
    utilActionId = resolveCanonicalActionId(rawAction).canonicalActionId;
  }

  return {
    interactionMode: 'utility',
    targetActorState: 'interacting',
    canonicalActionId: utilActionId,
    socketKind: INTERACTION_KINDS.SOCIAL_STANCE,
    actorAnchor: 'feet',
    craftingStationType: null,
    actionLabelZh: utilLabelZh,
    exitLabelZh: '结束检视',
    promptZh: `[F] ${utilLabelZh}：${assetNameZh}`,
    defaultContactY: 0,
  };
}

/* ============================================================================
 * 3. Track C Micro-Voxel Visual -> Real Three.js Mesh/Group Converter & Halo
 * ========================================================================== */

function buildBufferGeometryFromRaw(raw, scope) {
  return threeVisualGeometry(raw,{scope});
}

function rawPositionArray(src) {
  const pos =
    src?.positions ??
    src?.attributes?.position ??
    src?.geometry?.attributes?.position ??
    src?.geometryData?.positions;
  return pos?.array ?? pos ?? null;
}

function applyMockNodeTransform(target, node) {
  if (!node || typeof node !== 'object') return;
  if (node.position) {
    if (Array.isArray(node.position)) {
      target.position.set(
        Number(node.position[0]) || 0,
        Number(node.position[1]) || 0,
        Number(node.position[2]) || 0
      );
    } else if (typeof node.position === 'object') {
      target.position.set(
        Number(node.position.x) || 0,
        Number(node.position.y) || 0,
        Number(node.position.z) || 0
      );
    }
  }
  if (node.rotation) {
    if (Array.isArray(node.rotation)) {
      target.rotation.set(
        Number(node.rotation[0]) || 0,
        Number(node.rotation[1]) || 0,
        Number(node.rotation[2]) || 0
      );
    } else if (typeof node.rotation === 'object') {
      target.rotation.set(
        Number(node.rotation.x) || 0,
        Number(node.rotation.y) || 0,
        Number(node.rotation.z) || 0
      );
    }
  } else if (node.quaternion) {
    if (Array.isArray(node.quaternion)) {
      target.quaternion.set(
        Number(node.quaternion[0]) || 0,
        Number(node.quaternion[1]) || 0,
        Number(node.quaternion[2]) || 0,
        isFiniteNumber(Number(node.quaternion[3])) ? Number(node.quaternion[3]) : 1
      );
    } else if (typeof node.quaternion === 'object') {
      target.quaternion.set(
        Number(node.quaternion.x) || 0,
        Number(node.quaternion.y) || 0,
        Number(node.quaternion.z) || 0,
        isFiniteNumber(Number(node.quaternion.w)) ? Number(node.quaternion.w) : 1
      );
    }
  }
  if (node.scale) {
    if (Array.isArray(node.scale)) {
      const sx = Number(node.scale[0]);
      const sy = Number(node.scale[1]);
      const sz = Number(node.scale[2]);
      target.scale.set(
        isFiniteNumber(sx) ? sx : 1,
        isFiniteNumber(sy) ? sy : 1,
        isFiniteNumber(sz) ? sz : 1
      );
    } else if (typeof node.scale === 'object') {
      const sx = Number(node.scale.x);
      const sy = Number(node.scale.y);
      const sz = Number(node.scale.z);
      target.scale.set(
        isFiniteNumber(sx) ? sx : 1,
        isFiniteNumber(sy) ? sy : 1,
        isFiniteNumber(sz) ? sz : 1
      );
    }
  }
}

/**
 * Converts any Track C `entry.buildVisual()` result (whether a native `THREE.Object3D`,
 * a `GreedyMicroVoxelFurnishingGroup` with `buffers` and/or `children`, or a
 * `geometryData` construct) into an authentic `THREE.Group` tracked inside `scope`.
 */
export function materializePackVisualToThreeGroup(entry, scope = null, options = {}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = `furnishing_${entry?.id || 'unknown'}`;

  let rawVis = null;
  if (entry && typeof entry.buildVisual === 'function') {
    const params=options.visualParams??{};
    let grid,multiple=false;
    rawVis = entry.buildVisual({...params,inspectGrid(g,key='root',...rest) {
      params.inspectGrid?.(g,key,...rest);
      if (key!=='root') return;
      if (grid && grid!==g) multiple=true;
      grid=g;
    }});
    if (scope && rawVis && typeof rawVis.dispose === 'function') {
      scope.trackDisposable(() => {
        if (!rawVis.disposed) rawVis.dispose();
      });
    }
    options.onFacilities?.(builtFacilities(entry,rawVis,multiple?null:grid));
  }

  const obj = rawVis?.object3D || null;
  let meshAdded = false;

  const createMockMesh = (rawGeo, meta, fallbackName, targetParent) => {
    const geom = buildBufferGeometryFromRaw(rawGeo, scope);
    if (!geom) return null;
    const hasColor = Boolean(geom.getAttribute('color'));
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: hasColor,
      color: hasColor ? 0xffffff : 0x9c7a4c,
      roughness: isFiniteNumber(meta?.material?.roughness) ? meta.material.roughness : 0.82,
      metalness: isFiniteNumber(meta?.material?.metalness) ? meta.material.metalness : 0.14,
      side: THREE.DoubleSide,
    });
    if (scope) scope.trackMaterial(mat);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = meta?.name || rawGeo?.name || fallbackName;
    mesh.castShadow = meta?.castShadow !== false;
    mesh.receiveShadow = meta?.receiveShadow !== false;
    if (scope) scope.retain(mesh, { kind: 'mesh' });
    targetParent.add(mesh);
    meshAdded = true;
    return mesh;
  };

  const appendNodeContent = (node, targetParent, prefix) => {
    const seenPos = new Set();
    const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
    if (hasBuffers) {
      for (let i = 0; i < node.buffers.length; i += 1) {
        const buf = node.buffers[i];
        if (!buf) continue;
        const posRef = rawPositionArray(buf);
        if (posRef) seenPos.add(posRef);
        createMockMesh(buf, { name: buf.name }, `${prefix}_part_${i}`, targetParent);
      }
    }
    if (Array.isArray(node.children) && node.children.length > 0) {
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (!child) continue;
        const childHasBuffers = Array.isArray(child.buffers) && child.buffers.length > 0;
        const childHasChildren = Array.isArray(child.children) && child.children.length > 0;
        const childGeo = child.geometry || child.geometryData;
        const childPosRef = rawPositionArray(childGeo);
        const isMirrorLeaf = Boolean(hasBuffers && childPosRef && seenPos.has(childPosRef));
        // Skip mirror leaf meshes whose geometry shares a positions TypedArray already emitted by this node.
        if (isMirrorLeaf && !childHasBuffers && !childHasChildren) continue;

        const isContainer =
          childHasBuffers ||
          childHasChildren ||
          Boolean(child.isBone) ||
          Boolean(child.isGroup) ||
          child.type === 'Group';
        if (isContainer) {
          const subGroup = new THREE.Group();
          subGroup.name = child.name || `${prefix}_group_${i}`;
          applyMockNodeTransform(subGroup, child);
          if (child.userData && typeof child.userData === 'object') {
            subGroup.userData = { ...child.userData };
          }
          targetParent.add(subGroup);
          if (childGeo && !isMirrorLeaf && !childHasBuffers) {
            createMockMesh(childGeo, { ...child, name: child.name || childGeo.name }, `${prefix}_part_${i}`, subGroup);
          }
          appendNodeContent(child, subGroup, `${prefix}_ch_${i}`);
          if (
            !subGroup.children.length &&
            !child.isBone &&
            !child.isGroup &&
            child.type !== 'Group'
          ) {
            targetParent.remove(subGroup);
          } else if (scope) {
            scope.retain(subGroup, { kind: 'mesh' });
          }
        } else if (childGeo && !isMirrorLeaf) {
          const mesh = createMockMesh(childGeo, child, `${prefix}_part_${i}`, targetParent);
          if (mesh) applyMockNodeTransform(mesh, child);
        }
      }
    }
  };

  if (obj instanceof THREE.Object3D) {
    const copy=cloneVisualNode(obj,scope);
    rootGroup.add(copy);
    meshAdded=true;
    copy.traverse(node=>{
      if (node.material?.isMaterial) node.material.side=THREE.DoubleSide;
    });
  } else if (obj?.buffers?.length || obj?.children?.length) {
    appendNodeContent(obj, rootGroup, entry?.id || 'asset');
  } else if (obj && obj.geometryData) {
    const geom = buildBufferGeometryFromRaw(obj.geometryData, scope);
    if (geom) {
      const hasColor = Boolean(geom.getAttribute('color'));
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: hasColor,
        color: hasColor ? 0xffffff : 0x9c7a4c,
        roughness: 0.82,
        metalness: 0.15,
        side: THREE.DoubleSide,
      });
      if (scope) scope.trackMaterial(mat);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${entry.id}_voxel_mesh`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (scope) scope.retain(mesh, { kind: 'mesh' });
      rootGroup.add(mesh);
      meshAdded = true;
    }
  }

  if (!meshAdded) {
    const b = entry?.bounds || { min: { x: -0.45, y: 0, z: -0.45 }, max: { x: 0.45, y: 0.9, z: 0.45 } };
    const sx = Math.max(0.2, (b.max?.x ?? 0.45) - (b.min?.x ?? -0.45));
    const sy = Math.max(0.2, (b.max?.y ?? 0.9) - (b.min?.y ?? 0));
    const sz = Math.max(0.2, (b.max?.z ?? 0.45) - (b.min?.z ?? -0.45));
    const geom = new THREE.BoxGeometry(sx, sy, sz);
    const mat = new THREE.MeshStandardMaterial({ color: 0x8d6b3f, roughness: 0.85, metalness: 0.12 });
    if (scope) {
      scope.trackGeometry(geom);
      scope.trackMaterial(mat);
    }
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(0, sy * 0.5, 0);
    if (scope) scope.retain(mesh, { kind: 'mesh' });
    rootGroup.add(mesh);
  }

  if (meshAdded && options.featureDriver) {
    const spec=featureSpec(rawVis,entry);
    if (Object.keys(spec).length) {
      const binding=options.featureDriver.bind(rootGroup,spec,{handle:rawVis,lod:options.visualParams?.lodLevel??0});
      scope?.trackDisposable(binding.dispose);
      options.onBinding?.(binding);
    }
  }

  if (scope) {
    scope.retain(rootGroup, {
      kind: 'mesh',
      disposeFn: (grp) => {
        if (grp.parent && typeof grp.parent.remove === 'function') {
          grp.parent.remove(grp);
        }
      },
    });
  }

  return rootGroup;
}

/**
 * Builds a stepped octagonal wrought-brass 3D ground interaction halo (`[F]` indicator ring)
 * using flat box segments (zero smooth cylinder/sphere primitives).
 */
export function buildBrassInteractionHalo3D(scope = null, options = {}) {
  const radiusM = isFiniteNumber(options.radiusM) ? options.radiusM : 0.48;
  const group = new THREE.Group();
  group.name = 'w8_furniture_f_brass_halo';
  group.visible = false;

  const matOuter = new THREE.MeshStandardMaterial({
    color: 0xd4a843,
    emissive: 0x5c4214,
    roughness: 0.42,
    metalness: 0.76,
  });
  const matTick = new THREE.MeshStandardMaterial({
    color: 0xf6e2b3,
    emissive: 0x7a591c,
    roughness: 0.36,
    metalness: 0.82,
  });

  if (scope) {
    scope.trackMaterial(matOuter);
    scope.trackMaterial(matTick);
  }

  const segCount = 8;
  const segLen = 2 * radiusM * Math.tan(Math.PI / segCount);
  const segGeom = new THREE.BoxGeometry(segLen, 0.024, 0.045);
  const tickGeom = new THREE.BoxGeometry(0.06, 0.032, 0.11);

  if (scope) {
    scope.trackGeometry(segGeom);
    scope.trackGeometry(tickGeom);
  }

  for (let i = 0; i < segCount; i += 1) {
    const theta = (i * Math.PI * 2) / segCount;
    const seg = new THREE.Mesh(segGeom, matOuter);
    seg.position.set(Math.sin(theta) * radiusM, 0.014, Math.cos(theta) * radiusM);
    seg.rotation.y = theta;
    if (scope) scope.retain(seg, { kind: 'mesh' });
    group.add(seg);
  }

  for (let c = 0; c < 4; c += 1) {
    const theta = (c * Math.PI) / 2;
    const tick = new THREE.Mesh(tickGeom, matTick);
    tick.position.set(Math.sin(theta) * (radiusM - 0.06), 0.018, Math.cos(theta) * (radiusM - 0.06));
    tick.rotation.y = theta;
    if (scope) scope.retain(tick, { kind: 'mesh' });
    group.add(tick);
  }

  if (scope) {
    scope.retain(group, {
      kind: 'mesh',
      disposeFn: (g) => {
        if (g.parent && typeof g.parent.remove === 'function') {
          g.parent.remove(g);
        }
      },
    });
  }

  return group;
}

/* ============================================================================
 * 4. Interior Room Type Resolution & 2D OBB Non-Overlapping Layout Solver
 * ========================================================================== */

function deriveRoomsAndPortals(buildingInstance = {}, archetype = null) {
  const bm = buildingInstance.buildingMeta || archetype?.buildingMeta || {};
  const rawRooms =
    (Array.isArray(buildingInstance.rooms) && buildingInstance.rooms.length > 0 && buildingInstance.rooms) ||
    (Array.isArray(bm.rooms) && bm.rooms.length > 0 && bm.rooms) ||
    (Array.isArray(archetype?.rooms) && archetype.rooms.length > 0 && archetype.rooms) ||
    null;

  const rawPortals =
    (Array.isArray(buildingInstance.portals) && buildingInstance.portals) ||
    (Array.isArray(bm.portals) && bm.portals) ||
    [];

  const roomRects = [];
  if (rawRooms) {
    for (let i = 0; i < rawRooms.length; i += 1) {
      const r = rawRooms[i];
      const cx = Number(r.bounds?.center?.x ?? r.center?.x ?? 0);
      const cz = Number(r.bounds?.center?.z ?? r.center?.z ?? 0);
      const hx = Number(r.bounds?.halfExtents?.x ?? r.halfExtents?.x ?? 4.0);
      const hz = Number(r.bounds?.halfExtents?.z ?? r.halfExtents?.z ?? 3.2);
      const floorY = Number(r.floorY ?? (r.floorId ? r.floorId * 3.2 : 0));
      roomRects.push({
        ...r,
        roomId: r.roomId ?? i + 1,
        floorId: Number.isInteger(r.floorId) ? r.floorId : 0,
        floorY,
        cx,
        cz,
        halfX: hx,
        halfZ: hz,
        minX: cx - hx,
        maxX: cx + hx,
        minZ: cz - hz,
        maxZ: cz + hz,
        roomType: r.roomType || null,
      });
    }
  } else {
    const extBounds = buildingInstance.bounds || archetype?.bounds || null;
    const minX = isFiniteNumber(extBounds?.min?.x) ? Math.max(-6.5, extBounds.min.x + 1.1) : -4.2;
    const maxX = isFiniteNumber(extBounds?.max?.x) ? Math.min(6.5, extBounds.max.x - 1.1) : 4.2;
    const minZ = isFiniteNumber(extBounds?.min?.z) ? Math.max(-5.5, extBounds.min.z + 1.1) : -3.4;
    const maxZ = isFiniteNumber(extBounds?.max?.z) ? Math.min(5.5, extBounds.max.z - 1.1) : 3.4;
    const safeHalfX = Math.max(2.8, (maxX - minX) * 0.5);
    const safeHalfZ = Math.max(2.4, (maxZ - minZ) * 0.5);
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    roomRects.push({
      roomId: 1,
      floorId: 0,
      floorY: 0,
      cx,
      cz,
      halfX: safeHalfX,
      halfZ: safeHalfZ,
      minX: cx - safeHalfX,
      maxX: cx + safeHalfX,
      minZ: cz - safeHalfZ,
      maxZ: cz + safeHalfZ,
      roomType: null,
    });
  }

  return { roomRects, portals: rawPortals };
}

function getAssetHalfExtentsXZ(entry) {
  const b = entry?.bounds;
  if (b?.min && b?.max) {
    const hx = Math.max(0.28, ((Number(b.max.x) || 0.5) - (Number(b.min.x) || -0.5)) * 0.5);
    const hz = Math.max(0.24, ((Number(b.max.z) || 0.4) - (Number(b.min.z) || -0.4)) * 0.5);
    return { halfX: hx, halfZ: hz };
  }
  const fm = entry?.furnishingMeta || {};
  return {
    halfX: Math.max(0.32, Number(fm.footprintW || 1) * 0.36),
    halfZ: Math.max(0.28, Number(fm.footprintD || 1) * 0.36),
  };
}

/* ============================================================================
 * 5. Main System: InteriorFurnishingAndFurnitureInteraction
 * ========================================================================== */

export class InteriorFurnishingAndFurnitureInteraction {
  /**
   * @param {object} [options]
   * @param {THREE.Scene | THREE.Group | null} [options.scene=null]
   * @param {InteractionSocketRegistry | null} [options.socketRegistry=null]
   * @param {PackRegistry | null} [options.packRegistry=null]
   * @param {PackLoader | null} [options.packLoader=null]
   * @param {ResourceScope | null} [options.resourceScope=null]
   * @param {string} [options.sessionId='interior_furnishing_session']
   * @param {Function} [options.onRestComplete]
   * @param {Function} [options.onAdvanceTime]
   * @param {Function} [options.onStorageToggle]
   * @param {Function} [options.onCraftingSessionOpen]
   * @param {Function} [options.onCraftComplete]
   */
  constructor(options = {}) {
    this.sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : 'interior_furnishing_session';
    this.scene = options.scene || null;

    if (options.resourceScope instanceof ResourceScope) {
      this._ownsRootScope = false;
      this._rootScope = options.resourceScope;
    } else {
      this._ownsRootScope = true;
      this._rootScope = new ResourceScope(`furnishing_system:${this.sessionId}`, {
        sessionId: this.sessionId,
      });
    }

    this.packRegistry =
      options.packRegistry instanceof PackRegistry ? options.packRegistry : new PackRegistry();

    if (options.packLoader instanceof PackLoader) {
      this._ownsPackLoader = false;
      this.packLoader = options.packLoader;
    } else {
      this._ownsPackLoader = true;
      this.packLoader = createRuntimePackLoader({
        registry: this.packRegistry,
        resourceScope: this._rootScope.createChildScope('pack_loader_cache'),
        sessionId: this.sessionId,
      });
    }

    if (options.socketRegistry instanceof InteractionSocketRegistry) {
      this._ownsSocketRegistry = false;
      this.socketRegistry = options.socketRegistry;
    } else {
      this._ownsSocketRegistry = true;
      this.socketRegistry = new InteractionSocketRegistry({
        sessionId: this.sessionId,
        spatialWorld: options.spatialWorld || null,
      });
    }

    this.callbacks = {
      onRestComplete: typeof options.onRestComplete === 'function' ? options.onRestComplete : null,
      onAdvanceTime: typeof options.onAdvanceTime === 'function' ? options.onAdvanceTime : null,
      onStorageToggle: typeof options.onStorageToggle === 'function' ? options.onStorageToggle : null,
      onCraftingSessionOpen:
        typeof options.onCraftingSessionOpen === 'function' ? options.onCraftingSessionOpen : null,
      onCraftComplete: typeof options.onCraftComplete === 'function' ? options.onCraftComplete : null,
    };

    /** @type {Map<string, object>} assetId -> indexed furnishing asset entry */
    this._furnishingCatalog = new Map();
    /** @type {Map<string, object>} buildingAssetId -> indexed building/premises archetype */
    this._buildingArchetypeCatalog = new Map();
    /** @type {Map<string, object>} instanceId -> placed furniture runtime record */
    this._placedFurniture = new Map();
    /** @type {Map<string, object>} socketId -> socket metadata link */
    this._socketMetaById = new Map();
    /** @type {Map<string, object>} actorId -> active furniture interaction context */
    this._activeActorSessions = new Map();
    /** @type {Map<string, object>} containerId -> persistent storage container ledger */
    this.featureDriver = new KineticAndWaterDriver(new MaterialChannels());
    this.articulated = new ArticulatedFurnitureController({onSound:options.onFurnitureSound});
    this._persistentContainers = this.articulated.containers;
    /** @type {Map<string, object>} buildingId -> active loaded interior session */
    this._activeInteriors = new Map();

    this._instanceSeq = 1;
    this._interiorSeq = 1;
    this._requestSeq = 1;
    this._disposed = false;

    // Build reusable 3D brass ground halo for `[F]` proximity focus (kept hidden until focused)
    this._haloScope = this._rootScope.createChildScope('brass_halo_scope');
    this._brassHaloGroup = buildBrassInteractionHalo3D(this._haloScope);
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this._brassHaloGroup);
    }
  }

  /* ------------------------------------------------------------------------
   * A. 100-Pack `furnishingMeta` & `rooms[]` Archetype Discovery / Indexing
   * ---------------------------------------------------------------------- */

  indexLoadedPack(packRecordOrDescriptor) {
    const descriptor =
      packRecordOrDescriptor?.descriptor || packRecordOrDescriptor || null;
    if (!descriptor || !Array.isArray(descriptor.entries)) {
      return { packId: null, indexedFurnishings: 0, indexedBuildings: 0 };
    }

    let indexedFurnishings = 0;
    let indexedBuildings = 0;

    for (const entry of descriptor.entries) {
      if (!entry || !isNonEmptyString(entry.id)) continue;
      const inst =
        !entry.furnishingMeta && !entry.buildingMeta && typeof entry.createInstance === 'function'
          ? entry.createInstance()
          : null;
      const fm = entry.furnishingMeta || inst?.furnishingMeta || null;
      const isExcludedStructure =
        entry.buildingMeta ||
        Array.isArray(entry.rooms) ||
        Boolean(fm?.isPureEmptyShell) ||
        Boolean(entry.isPureEmptyShell);
      const isInteractiveContainer =
        Boolean(fm?.storageProfile || fm?.articulations) &&
        !NON_FURNISHING_CONTAINER_BASE_CLASSES.has(entry.baseClass) &&
        !isExcludedStructure;
      const isPlaceableFurnishing =
        entry.baseClass === 'PlaceableInteriorFurnishingBase' ||
        isInteractiveContainer ||
        (!entry.baseClass &&
          (!entry.category || entry.category === 'furnishing') &&
          !isExcludedStructure);
      if (fm && isPlaceableFurnishing) {
        const defaultSocketSpec =
          Array.isArray(fm.interactionSockets) && fm.interactionSockets.length > 0
            ? fm.interactionSockets[0]
            : {};
        const profile = classifyFurnitureInteractionProfile(
          { ...entry, furnishingMeta: fm },
          defaultSocketSpec
        );
        this._furnishingCatalog.set(entry.id, {
          assetId: entry.id,
          packId: descriptor.packId,
          domain: descriptor.domain,
          nameZh: entry.name || entry.nameZh || entry.id,
          nameEn: entry.nameEn || entry.id,
          baseClass: entry.baseClass,
          tags: Array.isArray(entry.tags) ? [...entry.tags] : [],
          bounds: entry.bounds || null,
          furnishingMeta: fm,
          functionalSlotType: fm.functionalSlotType || 'decor',
          interactionProfile: profile,
          entry,
        });
        indexedFurnishings += 1;
      }

      const bm = entry.buildingMeta || inst?.buildingMeta || null;
      const rooms = entry.rooms || bm?.rooms || inst?.rooms || null;
      if (bm || Array.isArray(rooms) || entry.baseClass === 'LeasablePremisesArchetypeBase') {
        this._buildingArchetypeCatalog.set(entry.id, {
          archetypeId: entry.id,
          packId: descriptor.packId,
          nameZh: entry.name || entry.nameZh || entry.id,
          baseClass: entry.baseClass,
          tags: Array.isArray(entry.tags) ? [...entry.tags] : [],
          bounds: entry.bounds || null,
          buildingMeta: bm,
          rooms: Array.isArray(rooms) ? rooms : null,
          entry,
        });
        indexedBuildings += 1;
      }
    }

    return {
      packId: descriptor.packId,
      indexedFurnishings,
      indexedBuildings,
    };
  }

  /**
   * Scans and indexes all `furnishingMeta` furniture assets (>= 107, 245 across all 100 packs)
   * and `rooms[]` / `buildingMeta` building archetypes from `PackRegistry`.
   */
  async indexAllFurnishingPacks(options = {}) {
    const manifestEntries = options.packIds
      ? options.packIds.map((id) => this.packRegistry.get(id)).filter(Boolean)
      : this.packRegistry.listAll().filter((e) => e.enabled !== false);

    let newlyLoadedPacks = 0;
    for (const meta of manifestEntries) {
      const rec = await this.packLoader.loadPack(meta.packId);
      this.indexLoadedPack(rec);
      newlyLoadedPacks += 1;
    }

    return {
      ok: true,
      scannedPackCount: newlyLoadedPacks,
      totalIndexedFurnishings: this._furnishingCatalog.size,
      totalIndexedBuildings: this._buildingArchetypeCatalog.size,
    };
  }

  getIndexedFurnishingCount() {
    return this._furnishingCatalog.size;
  }

  getFurnishingAsset(assetId) {
    return this._furnishingCatalog.get(assetId) || null;
  }

  getBuildingArchetype(archetypeId) {
    return this._buildingArchetypeCatalog.get(archetypeId) || null;
  }

  listIndexedFurnishings(filter = {}) {
    const all = Array.from(this._furnishingCatalog.values());
    return all.filter((item) => {
      if (filter.packId && item.packId !== filter.packId) return false;
      if (filter.functionalSlotType && item.functionalSlotType !== filter.functionalSlotType) {
        return false;
      }
      if (
        filter.interactionMode &&
        item.interactionProfile.interactionMode !== filter.interactionMode
      ) {
        return false;
      }
      if (
        filter.craftingStationType &&
        item.interactionProfile.craftingStationType !== filter.craftingStationType
      ) {
        return false;
      }
      return true;
    });
  }

  /* ------------------------------------------------------------------------
   * B. World-Space Furniture Placement & `InteractionSocket` Binding
   * ---------------------------------------------------------------------- */

  placeFurnitureInstance(spec = {}) {
    if (this._disposed) {
      throw new Error('Cannot place furniture on a disposed InteriorFurnishingAndFurnitureInteraction');
    }

    const catalogItem = isNonEmptyString(spec.assetId)
      ? this._furnishingCatalog.get(spec.assetId)
      : null;
    const rawEntry = spec.entry || catalogItem?.entry || null;
    if (!rawEntry) {
      throw new Error(
        `Unknown furnishing assetId "${spec.assetId}". Ensure indexAllFurnishingPacks() has been awaited.`
      );
    }

    const assetId = rawEntry.id || spec.assetId;
    const fm = rawEntry.furnishingMeta || catalogItem?.furnishingMeta || {};
    const instanceId = isNonEmptyString(spec.instanceId)
      ? spec.instanceId.trim()
      : `furn_inst_${assetId}_${this._instanceSeq++}`;

    if (this._placedFurniture.has(instanceId)) throw Error('Duplicate furniture instance '+instanceId);
    const position = {
      x: Number(spec.position?.x ?? spec.x ?? 0),
      y: Number(spec.position?.y ?? spec.y ?? 0),
      z: Number(spec.position?.z ?? spec.z ?? 0),
    };
    const yaw = Number(spec.yaw ?? 0);
    const floorId = Number.isInteger(spec.floorId) ? spec.floorId : 0;
    const buildingId = isNonEmptyString(spec.buildingId) ? spec.buildingId : null;
    const roomId = spec.roomId ?? null;
    const targetScope = spec.scope instanceof ResourceScope ? spec.scope : this._rootScope;

    const { halfX, halfZ } = getAssetHalfExtentsXZ(rawEntry);
    const obb2D = {
      cx: position.x,
      cz: position.z,
      halfX: halfX * (spec.scale || 1),
      halfZ: halfZ * (spec.scale || 1),
      yaw,
    };

    const worldMatrix = composeRigidMat4(position, quatFromYaw(yaw));

    let object3D = null, binding, facilities;
    if (!spec.skipVisual) {
      object3D = materializePackVisualToThreeGroup(rawEntry, targetScope, {...spec,
        featureDriver:this.featureDriver,onBinding:value=>{binding=value;},
        onFacilities:value=>{facilities=value;}});
      object3D.position.set(position.x, position.y, position.z);
      object3D.rotation.set(0, yaw, 0);
      object3D.scale.multiplyScalar(spec.scale || 1);
      object3D.updateMatrixWorld(true);

      const parentHost = spec.parentGroup || (buildingId === null ? this.scene : null);
      if (parentHost && typeof parentHost.add === 'function') {
        parentHost.add(object3D);
      }
    }

    const containerId = spec.containerId || `${buildingId ? `${buildingId}::` : ''}${instanceId}`;
    const normalizedStorageProfile = normalizeStorageProfile(fm.storageProfile, rawEntry, fm);
    const effectiveFm =
      normalizedStorageProfile !== fm.storageProfile
        ? { ...fm, storageProfile: normalizedStorageProfile }
        : fm;
    if (object3D && (effectiveFm.articulations || effectiveFm.storageProfile)) {
      this.articulated.bind(instanceId, object3D, effectiveFm, containerId);
      targetScope.trackDisposable(() => this.articulated.unbind(instanceId));
    }
    const rawSockets =
      Array.isArray(fm.interactionSockets) && fm.interactionSockets.length > 0
        ? fm.interactionSockets
        : [
            {
              id: `sock_${assetId}_front`,
              actionId: fm.storageProfile ? 'store' : 'interact_furnishing',
              approachLocal: { position: { x: 0, y: 0, z: halfZ + 0.58 }, yaw: Math.PI },
              contactLocal: { position: { x: 0, y: 0, z: halfZ + 0.34 }, yaw: Math.PI },
              exitLocal: { position: { x: 0, y: 0, z: halfZ + 0.72 }, yaw: Math.PI },
              actorAnchor: 'feet',
              approachRadius: 0.65,
            },
          ];

    const registeredSockets = [];
    const socketIds = [];

    for (let sIdx = 0; sIdx < rawSockets.length; sIdx += 1) {
      if (spec.socketIndices && !spec.socketIndices.includes(sIdx)) continue;
      const rawSock = rawSockets[sIdx];
      const profile = classifyFurnitureInteractionProfile(
        { ...rawEntry, furnishingMeta: fm },
        rawSock
      );

      // Ensure seat/bed contactLocal carries authentic vertical height if raw socket omitted Y
      let contactLocalMat = socketTransformToMat4(
        rawSock.contactLocal ?? { x: 0, y: profile.defaultContactY, z: 0 }
      );
      if (
        (profile.interactionMode === 'seat' || profile.interactionMode === 'bed') &&
        contactLocalMat[13] <= 0.05
      ) {
        contactLocalMat = [...contactLocalMat];
        contactLocalMat[13] = profile.defaultContactY;
      }

      const approachLocalMat = socketTransformToMat4(
        rawSock.approachLocal ?? { x: 0, y: 0, z: halfZ + 0.55, yaw: Math.PI }
      );
      const exitLocalMat = socketTransformToMat4(
        rawSock.exitLocal ?? { x: 0, y: 0, z: halfZ + 0.72, yaw: Math.PI }
      );

      if (spec.scale && spec.scale !== 1) {
        for (const m of [approachLocalMat,contactLocalMat,exitLocalMat])
          for (const i of [12,13,14]) m[i] *= spec.scale;
      }
      const socketId = `${instanceId}::${rawSock.id || `slot_${sIdx}`}`;
      const registered = this.socketRegistry.registerSocket({
        id: socketId,
        entityId: instanceId,
        kind: profile.socketKind,
        floorId,
        actionId: profile.canonicalActionId,
        approachLocal: approachLocalMat,
        contactLocal: contactLocalMat,
        exitLocal: exitLocalMat,
        actorAnchor: profile.actorAnchor,
        approachRadius: isFiniteNumber(rawSock.approachRadius) ? rawSock.approachRadius : 0.65,
        facingTolerance: isFiniteNumber(rawSock.facingTolerance)
          ? rawSock.facingTolerance
          : (25 * Math.PI) / 180,
        alignDuration: isFiniteNumber(rawSock.alignDuration) ? rawSock.alignDuration : 0.22,
      });

      registeredSockets.push(registered);
      socketIds.push(socketId);
      this._socketMetaById.set(socketId, {
        socketId,
        instanceId,
        assetId,
        part: rawSock.part,
        assetNameZh: rawEntry.name || rawEntry.nameZh || assetId,
        functionalSlotType: fm.functionalSlotType || 'decor',
        profile,
      });
    }

    const primaryProfile = this._socketMetaById.get(socketIds[0]).profile;
    const storage = rawEntry.atomicSpec?.ports?.some(p=>p.kind==='storage') || socketIds.some(s=>this._socketMetaById.get(s).profile.interactionMode==='storage');
    let initialContainer;
    if (storage) {
      const cap = fm.storageProfile?.slots ?? Math.max(
        4,
        Number(fm.contributionSpec?.storageSlotCapacity || spec.storageCapacity || 12)
      );
      const seedItems = Array.isArray(spec.containerInitialItems)
        ? spec.containerInitialItems.map((it) => ({
            ...(rawEntry.atomicSpec?structuredClone(it):{}),
            itemId: String(it.itemId || it.id),
            titleZh: it.titleZh || it.nameZh || String(it.itemId || it.id),
            quantity: Math.max(1, Math.floor(Number(it.quantity) || 1)),
          }))
        : [];
      initialContainer = {
        containerId,buildingId,
        assetId,
        titleZh: rawEntry.name || rawEntry.nameZh || '储物箱柜',
        capacitySlots: cap,
        profile: normalizedStorageProfile,
        locked: normalizedStorageProfile?.locked===true,
        lidState: 'closed',
        items: seedItems,
        processedCommands: new Map(),
      };
      if (!this._persistentContainers.has(containerId))
        this._persistentContainers.set(containerId,structuredClone(initialContainer));
    }

    const lidState = this._persistentContainers.get(containerId)?.lidState ?? 'closed';
    if (object3D) {
      object3D.userData = {
        ...object3D.userData,
        instanceId,
        assetId,
        nameZh: rawEntry.name || rawEntry.nameZh || assetId,
        functionalSlotType: fm.functionalSlotType || 'decor',
        interactionMode: primaryProfile.interactionMode,
        craftingStationType: primaryProfile.craftingStationType,
        lidState,
        socketIds: [...socketIds],
      };
    }

    const record = {
      instanceId,
      assetId,
      nameZh: rawEntry.name || rawEntry.nameZh || assetId,
      functionalSlotType: fm.functionalSlotType || 'decor',
      interactionMode: primaryProfile.interactionMode,
      craftingStationType: primaryProfile.craftingStationType,
      containerId: storage ? containerId : null,
      initialContainer,
      lidState,
      buildingId,
      roomId,
      floorId,
      position,
      yaw,
      worldMatrix,
      obb2D,
      object3D,
      socketIds,
      sockets: registeredSockets,
      binding,
    };

    if (rawEntry.atomicSpec?.ports) {
      record.atomicHost={id:instanceId,entry:rawEntry,root:object3D,buildingId,binding,facilities,containerId:record.containerId};
      this.bindAtomicFurniture(record);
    }
    this._placedFurniture.set(instanceId, record);
    return record;
  }

  bindAtomicFurniture(record) {
    record.unbindAtomic?.();
    record.atomicError=null;
    if (!this.atomicWorld || !record.atomicHost) return;
    try { record.unbindAtomic=this.atomicWorld.bind(record.atomicHost); }
    catch (error) {
      // Quarantine only the failed host. Never offer the previous stock API on it.
      record.atomicError=error.message;
    }
  }

  getPlacedFurniture(instanceId) {
    return this._placedFurniture.get(instanceId) || null;
  }

  listPlacedFurniture(filter = {}) {
    const out = [];
    for (const rec of this._placedFurniture.values()) {
      if (filter.buildingId !== undefined && rec.buildingId !== filter.buildingId) continue;
      if (filter.interactionMode && rec.interactionMode !== filter.interactionMode) continue;
      out.push(rec);
    }
    return out;
  }

  _getFurnitureWorldMatrix(rec) {
    if (rec.object3D && typeof rec.object3D.updateMatrixWorld === 'function') {
      rec.object3D.updateMatrixWorld(true);
      if (rec.object3D.matrixWorld?.elements) {
        // Socket offsets already include the building scale. Match the alignment driver.
        return extractRigidSE3Mat4(Array.from(rec.object3D.matrixWorld.elements));
      }
    }
    return composeRigidMat4(rec.position, quatFromYaw(rec.yaw));
  }

  async removeFurnitureInstance(instanceId) {
    const rec = this._placedFurniture.get(instanceId);
    if (!rec) return false;

    for (const [actorId, sess] of Array.from(this._activeActorSessions.entries())) {
      if (sess.instanceId === instanceId) {
        this._releaseActorInteractionInternal(actorId, sess.actorRef, 'ENTITY_DISPOSED');
      }
    }

    rec.unbindAtomic?.();
    rec.binding?.dispose();
    await this.socketRegistry.unregisterEntity(instanceId);
    for (const sid of rec.socketIds) {
      this._socketMetaById.delete(sid);
    }
    if (rec.object3D?.parent && typeof rec.object3D.parent.remove === 'function') {
      rec.object3D.parent.remove(rec.object3D);
    }
    this.articulated.unbind(instanceId);
    this._placedFurniture.delete(instanceId);
    return true;
  }

  /* ------------------------------------------------------------------------
   * C. Proximity Detection, Brass Ground Halo & `[F]` Interaction Closed Loop
   * ---------------------------------------------------------------------- */

  /**
   * Finds the nearest interactable `[F]` furniture socket within `maxRangeM` (default `2.6m`)
   * and updates the 3D brass ground halo + structured prompt payload.
   */
  findNearestInteractableFurniture(
    actorPos,
    actorYaw = 0,
    maxRangeM = DEFAULT_FURNITURE_INTERACT_RANGE_M,
    options = {}
  ) {
    const pos = extractActorCoords(actorPos);
    const yaw = isFiniteNumber(actorYaw) ? actorYaw : Number(actorPos?.yaw || 0);
    const rangeLimit = isFiniteNumber(maxRangeM) && maxRangeM > 0
      ? maxRangeM
      : DEFAULT_FURNITURE_INTERACT_RANGE_M;
    const filterFloorId = Number.isInteger(options.floorId) ? options.floorId : null;
    const includeOccupied = options.includeOccupied !== false;

    let bestCandidate = null;
    let bestScore = Infinity;

    for (const rec of this._placedFurniture.values()) {
      if (filterFloorId !== null && rec.floorId !== filterFloorId) continue;
      const entityWorldMat = this._getFurnitureWorldMatrix(rec);

      for (const socket of rec.sockets) {
        if (!socket || socket.disposed) continue;
        if (!includeOccupied && socket.occupancy !== 'free') continue;

        const meta = this._socketMetaById.get(socket.id);
        if (!meta) continue;

        const approachWorldMat = multiplyMat4(entityWorldMat, socket.approachLocal);
        const contactWorldMat = multiplyMat4(entityWorldMat, socket.contactLocal);
        const exitWorldMat = multiplyMat4(entityWorldMat, socket.exitLocal);

        const worldApproachPos = extractPositionFromMat4(approachWorldMat);
        const worldContactPos = extractPositionFromMat4(contactWorldMat);
        const worldExitPos = extractPositionFromMat4(exitWorldMat);

        if (rec.buildingId && Math.abs(worldApproachPos.y - pos.y) > 1.5) continue;
        const dApproach = Math.hypot(worldApproachPos.x - pos.x, worldApproachPos.z - pos.z);
        const dContact = Math.hypot(worldContactPos.x - pos.x, worldContactPos.z - pos.z);
        const dCenter = Math.hypot(rec.position.x - pos.x, rec.position.z - pos.z);
        // Separate fuel, light and control sockets must remain independently reachable.
        const distanceM = rec.atomicHost ? Math.min(dApproach,dContact) : Math.min(dApproach,dContact,dCenter);

        if (distanceM > rangeLimit) continue;

        const dx = rec.position.x - pos.x;
        const dz = rec.position.z - pos.z;
        const bearing = Math.atan2(dx, dz);
        const angleDiff = Math.abs(normalizeAngleRad(bearing - yaw));
        // Mild facing preference tie-breaker + free-socket preference on multi-seat furniture
        const occupiedPenalty = socket.occupancy === 'free' ? 0 : 0.42;
        const score = distanceM + angleDiff * 0.14 + occupiedPenalty;

        if (score < bestScore) {
          bestScore = score;
          const profile = meta.profile;
          const isOccupied = socket.occupancy !== 'free';
          bestCandidate = {
            keyHint: '[F]',
            promptZh: isOccupied
              ? `[F] ${meta.assetNameZh}（已占用）`
              : this._persistentContainers.get(rec.containerId)?.locked
                ? `[F] ${meta.assetNameZh}（已上锁）` : profile.promptZh,
            actionLabelZh: profile.actionLabelZh,
            exitLabelZh: profile.exitLabelZh,
            socketId: socket.id,
            instanceId: rec.instanceId,
            assetId: rec.assetId,
            assetNameZh: meta.assetNameZh,
            functionalSlotType: meta.functionalSlotType,
            interactionMode: profile.interactionMode,
            craftingStationType: profile.craftingStationType,
            canonicalActionId: profile.canonicalActionId,
            occupancy: socket.occupancy,
            occupantId: socket.occupantId,
            distanceM: Number(distanceM.toFixed(3)),
            worldApproachPos,
            worldContactPos,
            worldExitPos,
            contactYaw: extractYawFromMat4(contactWorldMat),
            exitYaw: extractYawFromMat4(exitWorldMat),
            haloWorldPos: {
              x: worldApproachPos.x,
              y: rec.position.y + 0.02,
              z: worldApproachPos.z,
            },
          };
        }
      }
    }

    this._syncBrassHaloToCandidate(bestCandidate);
    return bestCandidate;
  }

  _syncBrassHaloToCandidate(candidate) {
    if (!this._brassHaloGroup) return;
    if (!candidate) {
      this._brassHaloGroup.visible = false;
      return;
    }
    this._brassHaloGroup.visible = true;
    this._brassHaloGroup.position.set(
      candidate.haloWorldPos.x,
      candidate.haloWorldPos.y,
      candidate.haloWorldPos.z
    );
    this._brassHaloGroup.userData = {
      keyHint: candidate.keyHint,
      promptZh: candidate.promptZh,
      socketId: candidate.socketId,
      assetId: candidate.assetId,
      functionalSlotType: candidate.functionalSlotType,
    };
  }

  getBrassHaloObject3D() {
    return this._brassHaloGroup;
  }

  getActiveSessionForActor(actorId) {
    return this._activeActorSessions.get(actorId) || null;
  }

  /**
   * Releases an active furniture interaction when the actor moves away.
   */
  notifyActorMovement(actorState, moveVector = { x: 0, z: 0 }) {
    const actorId = String(actorState?.actorId || actorState?.id || 'player');
    const sess = this._activeActorSessions.get(actorId);
    if (!sess) return { released: false };
    const mag = Math.hypot(Number(moveVector?.x) || 0, Number(moveVector?.z) || 0);
    if (mag < 0.05) return { released: false };
    return this._releaseActorInteractionInternal(actorId, actorState, 'USER_CANCELLED');
  }

  _releaseActorInteractionInternal(actorId, actorState, reason = null) {
    const sess = this._activeActorSessions.get(actorId);
    if (!sess) {
      return {
        ok: true,
        released: false,
        transitioned: 'none',
        nextState: 'idle',
      };
    }

    const rec = this._placedFurniture.get(sess.instanceId);
    const socket = this.socketRegistry.getSocket(sess.socketId);
    const entityWorldMat = rec ? this._getFurnitureWorldMatrix(rec) : composeRigidMat4();

    if (sess.driver) {
      if (reason && reason !== 'NORMAL_EXIT') {
        sess.driver.cancelSync(reason);
      } else {
        sess.driver.releaseToSafeExit();
      }
    } else if (socket) {
      socket.occupancy = 'free';
      socket.occupantId = null;
    }

    const safeExit = socket
      ? resolveSafeExitPoint(entityWorldMat, socket.exitPoints || [socket.exitLocal], {
          floorId: socket.floorId,
          exemptEntityId: sess.instanceId,
        })
      : { position: extractActorCoords(actorState), yaw: 0 };

    const targetActor = actorState || sess.actorRef;
    if (targetActor) {
      writeActorCoords(targetActor, safeExit.position, safeExit.yaw);
      targetActor.interactionState = 'idle';
      targetActor.activeSocketId = null;
      targetActor.activeFurnitureInstanceId = null;
      targetActor.activeCraftingSession = null;
      targetActor.activeContainerSession = null;
      dispatchActorActionTransition(targetActor, 'idle_breathing_look');
    }

    if (rec) this.articulated.setOpen(rec.instanceId,false);
    if (rec && sess.interactionMode === 'storage') {
      rec.lidState = 'closed';
      if (rec.object3D) rec.object3D.userData.lidState = 'closed';
      const container = rec.containerId ? this._persistentContainers.get(rec.containerId) : null;
      if (container) container.lidState = 'closed';
      if (this.callbacks.onStorageToggle && container) {
        this.callbacks.onStorageToggle({ open: false, containerId: container.containerId, actorId });
      }
    }

    if (sess.craftingSession) {
      sess.craftingSession.status = 'closed';
    }

    this._activeActorSessions.delete(actorId);

    return {
      ok: true,
      released: true,
      transitioned: 'released',
      previousState: sess.actorInteractionState,
      nextState: 'idle',
      actorId,
      socketId: sess.socketId,
      instanceId: sess.instanceId,
      assetId: sess.assetId,
      occupancy: socket ? socket.occupancy : 'free',
      exitWorldPos: safeExit.position,
      exitYaw: safeExit.yaw,
    };
  }

  /**
   * Executes the full `[F]` interaction toggle for an actor:
   * - If the actor is currently seated / resting / looting a chest / operating a workstation,
   *   pressing `[F]` releases the socket back to `'free'` and stands the actor at `exitLocal`.
   * - Otherwise, reserves the nearest (or explicit `options.socketId`) furniture `InteractionSocket`,
   *   prevents multi-actor seat/station hijacking (`SOCKET_OCCUPIED`), aligns the actor to
   *   `contactLocal`, and enters `'seated'`, `'resting'`, `'storage_open'`, or `'crafting'`.
   */
  handleKeyFInteraction(actorState = {}, options = {}) {
    const actorId = String(actorState.actorId || actorState.id || 'player');

    // 1. Toggle OFF (or movement-cancel) when actor already holds an active furniture session
    if (this._activeActorSessions.has(actorId)) {
      return this._releaseActorInteractionInternal(actorId, actorState, 'NORMAL_EXIT');
    }
    if (options.movementCancel) {
      return { ok: true, transitioned: 'none', nextState: 'idle' };
    }

    // 2. Resolve target socket (explicit socketId or nearest within 2.6m)
    const actorPos = extractActorCoords(actorState);
    const actorYaw = isFiniteNumber(actorState.yaw)
      ? actorState.yaw
      : Number(actorState.rotation?.y || 0);

    let targetSocket = null;
    let meta = null;
    let rec = null;

    if (options.hitObject) {
      const hit = this.articulated.pick(options.hitObject);
      const socketId = this._placedFurniture.get(hit?.id)?.socketIds
        .find(s=>this._socketMetaById.get(s)?.part===hit.node);
      if (!socketId) return {ok:false,code:'SOCKET_NOT_FOUND'};
      options = {...options,socketId};
    }
    if (isNonEmptyString(options.socketId)) {
      targetSocket = this.socketRegistry.getSocket(options.socketId);
      meta = targetSocket ? this._socketMetaById.get(targetSocket.id) : null;
      rec = meta ? this._placedFurniture.get(meta.instanceId) : null;
      if (!targetSocket || !meta || !rec) {
        return {
          ok: false,
          code: 'SOCKET_NOT_FOUND',
          nextState: 'idle',
        };
      }
      const entityWorldMat = this._getFurnitureWorldMatrix(rec);
      const approachPos = extractPositionFromMat4(
        multiplyMat4(entityWorldMat, targetSocket.approachLocal)
      );
      const dist = Math.hypot(approachPos.x - actorPos.x, approachPos.z - actorPos.z);
      const maxR = isFiniteNumber(options.maxRangeM)
        ? options.maxRangeM
        : DEFAULT_FURNITURE_INTERACT_RANGE_M;
      if ((dist > maxR || (rec.buildingId && Math.abs(approachPos.y - actorPos.y) > 1.5)) && !options.ignoreRange) {
        return {
          ok: false,
          code: 'OUT_OF_RANGE',
          distanceM: dist,
          nextState: 'idle',
        };
      }
    } else {
      const candidate = this.findNearestInteractableFurniture(
        actorPos,
        actorYaw,
        options.maxRangeM ?? DEFAULT_FURNITURE_INTERACT_RANGE_M,
        { floorId: actorState.floorId }
      );
      if (!candidate) {
        return {
          ok: false,
          code: 'NO_FURNITURE_IN_RANGE',
          nextState: 'idle',
        };
      }
      targetSocket = this.socketRegistry.getSocket(candidate.socketId);
      meta = this._socketMetaById.get(candidate.socketId);
      rec = this._placedFurniture.get(candidate.instanceId);
    }

    if (!targetSocket || !meta || !rec || targetSocket.disposed) {
      return {
        ok: false,
        code: 'ENTITY_DISPOSED',
        nextState: 'idle',
      };
    }

    if (rec.atomicHost && (this.atomicWorld || this._persistentContainers.get(rec.containerId)?.atomic))
      return {ok:false,code:'ATOMIC_PORT_REQUIRED'};
    if (this._persistentContainers.get(rec.containerId)?.locked)
      return {ok:false,code:'CONTAINER_LOCKED'};
    if (rec.containerId && rec.sockets.some(s=>s.occupancy!=='free'))
      return {ok:false,code:'SOCKET_OCCUPIED'};

    // 3. Exclusive reservation check (prevent multi-actor seat/workstation overlap!)
    if (targetSocket.occupancy !== 'free') {
      return {
        ok: false,
        code: 'SOCKET_OCCUPIED',
        socketId: targetSocket.id,
        instanceId: rec.instanceId,
        occupantId: targetSocket.occupantId,
        occupancy: targetSocket.occupancy,
        nextState: 'idle',
      };
    }

    const entityWorldMat = this._getFurnitureWorldMatrix(rec);
    const profile = meta.profile;

    // Place actor at approach point if within [F] trigger radius so 10-phase AlignTween glides smoothly
    const approachWorldMat = multiplyMat4(entityWorldMat, targetSocket.approachLocal);
    const approachWorldPos = extractPositionFromMat4(approachWorldMat);
    writeActorCoords(actorState, approachWorldPos, extractYawFromMat4(approachWorldMat));

    const beginRes = this.socketRegistry.beginInteraction(
      {
        requestId: `furn_req_${this._requestSeq++}`,
        actorId,
        sessionId: this.sessionId,
        targetEntityId: rec.instanceId,
        socketId: targetSocket.id,
        actionId: profile.canonicalActionId,
        sourceDevice: 'keyboard_mouse',
        requestedAtMs: 0,
        cancelPrevious: false,
      },
      {
        actor: actorState,
        actorController: actorState,
        entityObject3D: rec.object3D,
        entityWorldMatrix: entityWorldMat,
        heightScale: isFiniteNumber(actorState.heightScale) ? actorState.heightScale : 1.0,
      }
    );

    if (!beginRes.ok || !beginRes.driver) {
      return {
        ok: false,
        code: beginRes.code || 'INTERACTION_REJECTED',
        socketId: targetSocket.id,
        nextState: 'idle',
      };
    }

    const activeStep = beginRes.driver.advanceToActive(80, 0.02);
    if (!activeStep.ok || beginRes.driver.phase !== 'Active') {
      return {
        ok: false,
        code: beginRes.driver.cancelReason || 'ALIGN_FAILED',
        socketId: targetSocket.id,
        nextState: 'idle',
      };
    }

    const contactWorldMat = multiplyMat4(entityWorldMat, targetSocket.contactLocal);
    const contactWorldPos = extractPositionFromMat4(contactWorldMat);
    const contactYaw = extractYawFromMat4(contactWorldMat);

    // Align actor coordinates directly to `contactLocal` world projection for deterministic assertions
    writeActorCoords(actorState, contactWorldPos, contactYaw);
    if (meta.part || profile.interactionMode==='storage')
      this.articulated.setOpen(rec.instanceId,true,meta.part);
    actorState.interactionState = profile.targetActorState;
    actorState.activeSocketId = targetSocket.id;
    actorState.activeFurnitureInstanceId = rec.instanceId;

    let restOutcome = null;
    let containerSession = null;
    let craftingSession = null;

    // 4A. Bed Rest Recovery (`'resting'`)
    if (profile.interactionMode === 'bed') {
      const maxHp = Math.max(1, Number(actorState.maxHp ?? 100));
      const prevHp = isFiniteNumber(actorState.hp) ? actorState.hp : maxHp;
      const prevFatigue = isFiniteNumber(actorState.fatigue) ? actorState.fatigue : 0;
      const restHours = isFiniteNumber(options.restHours) ? options.restHours : 8;

      actorState.hp = maxHp;
      actorState.fatigue = 0;
      if ('exhaustion' in actorState) {
        actorState.exhaustion = Math.max(0, Number(actorState.exhaustion || 0) - 1);
      }

      restOutcome = {
        hpBefore: prevHp,
        hpAfter: maxHp,
        hpRestored: Math.max(0, maxHp - prevHp),
        fatigueBefore: prevFatigue,
        fatigueAfter: 0,
        fatigueCleared: prevFatigue,
        hoursAdvanced: restHours,
      };

      const advanceCb = options.onAdvanceTime || this.callbacks.onAdvanceTime;
      if (typeof advanceCb === 'function') {
        advanceCb({
          actorId,
          hours: restHours,
          seconds: Math.round(restHours * 3600),
          reason: 'bed_rest',
        });
      }
      const restCb = options.onRestComplete || this.callbacks.onRestComplete;
      if (typeof restCb === 'function') {
        restCb({ actorId, instanceId: rec.instanceId, assetId: rec.assetId, ...restOutcome });
      }
    }

    // 4B. Storage Chest / Cabinet (`'storage_open'`)
    if (profile.interactionMode === 'storage') {
      rec.lidState = 'open';
      if (rec.object3D) rec.object3D.userData.lidState = 'open';
      const container = this._persistentContainers.get(rec.containerId);
      if (container) {
        container.lidState = 'open';
        containerSession = {
          containerId: container.containerId,
          titleZh: container.titleZh,
          lidState: container.lidState,
          capacitySlots: container.capacitySlots,
          getItems: () => container.items.map((it) => ({ ...it })),
          deposit: (actorInventory, itemSpec, commandId) =>
            this.depositToContainer(container.containerId, actorInventory, itemSpec, commandId),
          withdraw: (actorInventory, itemId, quantity, commandId) =>
            this.withdrawFromContainer(
              container.containerId,
              actorInventory,
              itemId,
              quantity,
              commandId
            ),
        };
        actorState.activeContainerSession = containerSession;
        const storageCb = options.onStorageToggle || this.callbacks.onStorageToggle;
        if (typeof storageCb === 'function') {
          storageCb({
            open: true,
            containerId: container.containerId,
            actorId,
            items: containerSession.getItems(),
          });
        }
      }
    }

    // 4C. Workstation / Hearth / Shop Counter Crafting Session (`'crafting'`)
    if (profile.interactionMode === 'crafting') {
      const stationType = profile.craftingStationType || 'smithing';
      const recipes = this.getStationRecipes(stationType);
      craftingSession = {
        craftingSessionId: `craft_sess_${rec.instanceId}_${this._requestSeq}`,
        actorId,
        instanceId: rec.instanceId,
        assetId: rec.assetId,
        stationNameZh: rec.nameZh,
        stationType,
        status: 'open',
        recipes,
        craft: (recipeId, materialInventory, craftOptions = {}) =>
          this.craftAtStation(actorId, recipeId, materialInventory, craftOptions),
      };
      actorState.activeCraftingSession = craftingSession;
      const craftOpenCb = options.onCraftingSessionOpen || this.callbacks.onCraftingSessionOpen;
      if (typeof craftOpenCb === 'function') {
        craftOpenCb(craftingSession);
      }
    }

    const sessionRecord = {
      actorId,
      actorRef: actorState,
      socketId: targetSocket.id,
      instanceId: rec.instanceId,
      assetId: rec.assetId,
      buildingId: rec.buildingId,
      interactionMode: profile.interactionMode,
      actorInteractionState: profile.targetActorState,
      craftingStationType: profile.craftingStationType,
      driver: beginRes.driver,
      reservation: beginRes.reservation,
      contactWorldPos,
      contactYaw,
      restOutcome,
      containerSession,
      craftingSession,
    };
    this._activeActorSessions.set(actorId, sessionRecord);

    return {
      ok: true,
      transitioned: 'entered',
      previousState: 'idle',
      nextState: profile.targetActorState,
      interactionMode: profile.interactionMode,
      craftingStationType: profile.craftingStationType,
      socketId: targetSocket.id,
      instanceId: rec.instanceId,
      assetId: rec.assetId,
      occupancy: targetSocket.occupancy,
      occupantId: targetSocket.occupantId,
      contactWorldPos,
      contactYaw,
      prompt: {
        keyHint: '[F]',
        promptZh: `[F] ${profile.exitLabelZh}：${rec.nameZh}`,
        socketId: targetSocket.id,
        assetId: rec.assetId,
        functionalSlotType: rec.functionalSlotType,
      },
      restOutcome,
      containerSession,
      craftingSession,
    };
  }

  /* ------------------------------------------------------------------------
   * D. Idempotent Persistent Container Storage & Workstation Crafting APIs
   * ---------------------------------------------------------------------- */

  restoreFurniture(snapshot) {
    for (const [actorId,s] of this._activeActorSessions)
      this._releaseActorInteractionInternal(actorId,s.actorRef,'USER_CANCELLED');
    this.articulated.restore(snapshot);
    for (const rec of this._placedFurniture.values()) {
      if (!rec.containerId) continue;
      if (!this._persistentContainers.has(rec.containerId))
        this._persistentContainers.set(rec.containerId,structuredClone(rec.initialContainer));
      if (rec.atomicHost) this.bindAtomicFurniture(rec);
      rec.lidState = this._persistentContainers.get(rec.containerId).lidState;
      if (rec.object3D) rec.object3D.userData.lidState = rec.lidState;
    }
  }

  getContainerState(containerId) {
    const c = this._persistentContainers.get(containerId);
    if (!c) return null;
    return {
      containerId: c.containerId,
      assetId: c.assetId,
      titleZh: c.titleZh,
      lidState: c.lidState,
      capacitySlots: c.capacitySlots,
      items: c.items.map((it) => ({ ...it })),
    };
  }

  /**
   * Deposits an item from `actorInventory` (Array or `{ [itemId]: qty }` map) into a
   * persistent furniture container with commandId idempotency (zero item duplication).
   */
  depositToContainer(containerId, actorInventory, itemSpec, commandId = null) {
    const container = this._persistentContainers.get(containerId);
    if (!container) {
      return { ok: false, code: 'CONTAINER_NOT_FOUND' };
    }
    if (container.atomic || this.atomicWorld && [...this._placedFurniture.values()].some(r=>r.atomicHost && r.containerId===containerId))
      return {ok:false,code:'ATOMIC_PORT_REQUIRED'};
    if (container.locked) return {ok:false,code:'CONTAINER_LOCKED'};
    if (container.profile && container.lidState!=='open') return {ok:false,code:'CONTAINER_CLOSED'};
    if (isNonEmptyString(commandId) && container.processedCommands.has(commandId)) {
      return { ...container.processedCommands.get(commandId), idempotentReplay: true };
    }

    const itemId = String(itemSpec?.itemId || itemSpec?.id || '').trim();
    const qty = Number(itemSpec?.quantity ?? 1);
    if (!itemId) {
      return { ok: false, code: 'INVALID_ITEM_ID' };
    }
    const existing = container.items.find((it) => it.itemId === itemId);
    if (!Number.isSafeInteger(qty) || qty < 1 || !Number.isSafeInteger((existing?.quantity ?? 0) + qty))
      return { ok: false, code: 'INVALID_QUANTITY' };
    // Check capacity before touching the original stack and its item-specific metadata.
    if (!existing && container.items.length >= container.capacitySlots) {
      return { ok: false, code: 'CONTAINER_FULL', capacitySlots: container.capacitySlots };
    }
    if (Array.isArray(actorInventory)) {
      const slotIdx = actorInventory.findIndex(
        (it) => it && (it.itemId === itemId || it.id === itemId) &&
          Number.isSafeInteger(Number(it.quantity ?? 1)) && Number(it.quantity ?? 1) >= qty
      );
      if (slotIdx < 0) {
        return { ok: false, code: 'INSUFFICIENT_ACTOR_ITEM', itemId, required: qty };
      }
      const slot = actorInventory[slotIdx];
      const rem = Number(slot.quantity ?? 1) - qty;
      if (rem <= 0) actorInventory.splice(slotIdx, 1);
      else slot.quantity = rem;
    } else if (isPlainObject(actorInventory)) {
      const avail = Number(actorInventory[itemId] || 0);
      if (!Number.isSafeInteger(avail) || avail < qty) {
        return { ok: false, code: 'INSUFFICIENT_ACTOR_ITEM', itemId, required: qty };
      }
      actorInventory[itemId] = avail - qty;
      if (actorInventory[itemId] <= 0) delete actorInventory[itemId];
    } else {
      return { ok: false, code: 'INVALID_ACTOR_INVENTORY' };
    }

    if (existing) {
      existing.quantity += qty;
    } else {
      container.items.push({
        itemId,
        titleZh: itemSpec?.titleZh || itemSpec?.nameZh || itemId,
        quantity: qty,
      });
    }

    const res = {
      ok: true,
      idempotentReplay: false,
      containerId,
      itemId,
      depositedQuantity: qty,
      items: container.items.map((it) => ({ ...it })),
    };
    if (isNonEmptyString(commandId)) {
      container.processedCommands.set(commandId, res);
    }
    return res;
  }

  /**
   * Withdraws an item from a persistent furniture container into `actorInventory`
   * with commandId idempotency (zero item duplication).
   */
  withdrawFromContainer(containerId, actorInventory, itemId, quantity = 1, commandId = null) {
    const container = this._persistentContainers.get(containerId);
    if (!container) {
      return { ok: false, code: 'CONTAINER_NOT_FOUND' };
    }
    if (container.atomic || this.atomicWorld && [...this._placedFurniture.values()].some(r=>r.atomicHost && r.containerId===containerId))
      return {ok:false,code:'ATOMIC_PORT_REQUIRED'};
    if (container.locked) return {ok:false,code:'CONTAINER_LOCKED'};
    if (container.profile && container.lidState!=='open') return {ok:false,code:'CONTAINER_CLOSED'};
    if (isNonEmptyString(commandId) && container.processedCommands.has(commandId)) {
      return { ...container.processedCommands.get(commandId), idempotentReplay: true };
    }

    if (!Array.isArray(actorInventory) && !isPlainObject(actorInventory))
      return {ok:false,code:'INVALID_ACTOR_INVENTORY'};
    const targetId = String(itemId || '').trim();
    const qty = Number(quantity);
    if (!Number.isSafeInteger(qty) || qty < 1) return { ok: false, code: 'INVALID_QUANTITY' };
    const idx = container.items.findIndex((it) => it.itemId === targetId);
    if (idx < 0 || container.items[idx].quantity < qty) {
      return { ok: false, code: 'INSUFFICIENT_CONTAINER_ITEM', itemId: targetId, required: qty };
    }

    const array = Array.isArray(actorInventory);
    const hit = array && actorInventory.find((it) => it && (it.itemId === targetId || it.id === targetId));
    const count = Number(array ? (hit ? hit.quantity ?? 1 : 0) : actorInventory[targetId] ?? 0);
    if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(count + qty))
      return { ok: false, code: 'INVALID_QUANTITY' };
    const titleZh = container.items[idx].titleZh;
    container.items[idx].quantity -= qty;
    if (container.items[idx].quantity <= 0) {
      container.items.splice(idx, 1);
    }

    if (array) {
      if (hit) hit.quantity = count + qty;
      else actorInventory.push({ itemId: targetId, titleZh, quantity: qty });
    } else {
      actorInventory[targetId] = count + qty;
    }

    const res = {
      ok: true,
      idempotentReplay: false,
      containerId,
      itemId: targetId,
      withdrawnQuantity: qty,
      items: container.items.map((it) => ({ ...it })),
    };
    if (isNonEmptyString(commandId)) {
      container.processedCommands.set(commandId, res);
    }
    return res;
  }

  getStationRecipes(stationType) {
    const list = STATION_RECIPES_BY_CRAFT_DOMAIN[stationType] || [];
    return list.map((r) => ({
      ...r,
      inputs: r.inputs.map((inp) => ({ ...inp })),
      output: { ...r.output },
    }));
  }

  craftAtStation(actorId, recipeId, materialInventory = {}, options = {}) {
    const sess = this._activeActorSessions.get(actorId);
    if (!sess || sess.interactionMode !== 'crafting' || !sess.craftingSession) {
      return { ok: false, code: 'NO_ACTIVE_CRAFTING_SESSION' };
    }

    const recipes = STATION_RECIPES_BY_CRAFT_DOMAIN[sess.craftingStationType] || [];
    const recipe = recipes.find((r) => r.recipeId === recipeId);
    if (!recipe) {
      return {
        ok: false,
        code: 'RECIPE_NOT_AVAILABLE_AT_STATION',
        stationType: sess.craftingStationType,
        recipeId,
      };
    }

    for (const req of recipe.inputs) {
      const avail = Number(materialInventory[req.itemId] || 0);
      if (avail < req.quantity) {
        return {
          ok: false,
          code: 'INSUFFICIENT_CRAFT_MATERIALS',
          missingItemId: req.itemId,
          required: req.quantity,
          available: avail,
        };
      }
    }

    for (const req of recipe.inputs) {
      materialInventory[req.itemId] -= req.quantity;
      if (materialInventory[req.itemId] <= 0) delete materialInventory[req.itemId];
    }

    materialInventory[recipe.output.itemId] =
      Number(materialInventory[recipe.output.itemId] || 0) + recipe.output.quantity;

    const outcome = {
      ok: true,
      actorId,
      stationType: sess.craftingStationType,
      instanceId: sess.instanceId,
      recipeId: recipe.recipeId,
      output: { ...recipe.output },
    };

    const cb = options.onCraftComplete || this.callbacks.onCraftComplete;
    if (typeof cb === 'function') cb(outcome);
    return outcome;
  }

  /* ------------------------------------------------------------------------
   * E. On-Demand Residential & Shop Interior Soft-Furnishing (`ResourceScope`)
   * ---------------------------------------------------------------------- */

  getActiveInteriorStats() {
    let activeInteriorMeshCount = 0;
    let activeInteriorSocketCount = 0;
    let activeScopeHandleCount = 0;

    for (const sess of this._activeInteriors.values()) {
      activeInteriorMeshCount += sess.placedItems.length;
      activeInteriorSocketCount += sess.socketIds.length;
      if (sess.interiorScope && !sess.interiorScope.disposed) {
        activeScopeHandleCount += sess.interiorScope.getStats().activeHandles;
      }
    }

    return {
      isOutdoorZeroInteriorLoad: this._activeInteriors.size === 0 && activeInteriorMeshCount === 0,
      activeBuildingCount: this._activeInteriors.size,
      activeBuildingIds: Array.from(this._activeInteriors.keys()),
      activeInteriorMeshCount,
      activeInteriorSocketCount,
      activeScopeHandleCount,
    };
  }

  /**
   * Loads & furnishes a building's interior rooms on demand inside a dedicated child `ResourceScope`,
   * enforcing 2D OBB non-overlapping placement and `>= 1.4m` doorway passage clearance.
   */
  async enterBuildingInterior(buildingInstance = {}, options = {}) {
    if (this._disposed) {
      throw new Error('Cannot enter building interior on a disposed system');
    }

    const buildingId = String(
      buildingInstance.buildingId ||
        buildingInstance.id ||
        buildingInstance.archetypeId ||
        `bldg_${this._interiorSeq}`
    ).trim();

    if (this._activeInteriors.has(buildingId) && !options.forceReload) {
      return this._activeInteriors.get(buildingId);
    }
    if (this._activeInteriors.has(buildingId) && options.forceReload) {
      await this.leaveBuildingInterior(buildingId);
    }

    // Load required interior furnishing packs on demand
    const entries = new Map();
    for (const pid of interiorPacks) {
      if (!this.packRegistry.has(pid)) continue;
      const rec = await this.packLoader.loadPack(pid);
      if (this._disposed) throw Error('Interior closed during loading');
      this.indexLoadedPack(rec);
      for (const entry of rec.descriptor.entries) entries.set(entry.id,entry);
    }

    const archetypeId = buildingInstance.archetypeId || buildingInstance.assetId || null;
    if (archetypeId && !this._buildingArchetypeCatalog.has(archetypeId)) {
      // Load archetype pack if specified
      const packHint = buildingInstance.packId || null;
      if (packHint && this.packRegistry.has(packHint)) {
        const rec = await this.packLoader.loadPack(packHint);
        this.indexLoadedPack(rec);
      }
    }

    const archetype = archetypeId ? this._buildingArchetypeCatalog.get(archetypeId) : null;
    const legacy = deriveRoomsAndPortals(buildingInstance, archetype);
    const shell = extractShell({...buildingInstance,portals:legacy.portals,
      interiorMode:options.interiorMode || buildingInstance.interiorMode},legacy);
    const plan = furnishInterior(shell,indexInteriorAssets(entries.values()),{
      worldSeed:buildingInstance.worldSeed ?? options.worldSeed ?? 'default',buildingId,
    });
    const roomRects = shell.rooms.map(r=>({...r,cx:r.x,cz:r.z,halfX:r.hx,halfZ:r.hz,
      minX:r.x-r.hx,maxX:r.x+r.hx,minZ:r.z-r.hz,maxZ:r.z+r.hz}));
    const doorwayZones = shell.rooms.flatMap(r=>r.doors.map(d=>({cx:d.x,cz:d.z,
      halfX:d.hx,halfZ:d.hz,yaw:0,floorId:r.floorId})));

    const worldOrigin = {
      x: Number(buildingInstance.position?.x ?? buildingInstance.x ?? 0),
      y: Number(buildingInstance.position?.y ?? buildingInstance.y ?? 0),
      z: Number(buildingInstance.position?.z ?? buildingInstance.z ?? 0),
    };
    const buildingYaw = Number(buildingInstance.yaw ?? 0);
    const cosB = Math.cos(buildingYaw);
    const sinB = Math.sin(buildingYaw);

    const interiorScope = this._rootScope.createChildScope(
      `interior:${buildingId}:${this._interiorSeq++}`,
      {
        sessionId: this.sessionId,
        featureId: `interior:${buildingId}`,
      }
    );

    const interiorRootGroup = new THREE.Group();
    interiorRootGroup.name = `interior_soft_furnishing_${buildingId}`;
    interiorScope.retain(interiorRootGroup, {
      kind: 'mesh',
      disposeFn: (grp) => {
        if (grp.parent && typeof grp.parent.remove === 'function') {
          grp.parent.remove(grp);
        }
      },
    });

    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(interiorRootGroup);
    }

    const placedLocalRecords = [];
    const placedRuntimeRecords = [];
    const allSocketIds = [];

    try {
      for (const item of plan.items) {
        const { assetId,roomId,floorId } = item;
        const entry = entries.get(assetId);
        const instanceId = buildingId + '_r' + item.id + '_' + assetId;
        const scale = buildingInstance.scale || 1;
        const position = {
          x:worldOrigin.x + (item.x*cosB + item.z*sinB)*scale,
          z:worldOrigin.z + (-item.x*sinB + item.z*cosB)*scale,
          y:worldOrigin.y + item.y*scale,
        };
        const yaw = normalizeAngleRad(buildingYaw + item.yaw);
        if (item.decorative) {
          const mesh = materializePackVisualToThreeGroup(entry,interiorScope);
          mesh.position.copy(position);
          mesh.rotation.y = yaw;
          mesh.scale.setScalar(scale);
          interiorRootGroup.add(mesh);
          continue;
        }
        const placed = this.placeFurnitureInstance({ instanceId,assetId,entry,position,yaw,
          floorId,buildingId,roomId,scope:interiorScope,parentGroup:interiorRootGroup,scale,
          socketIndices:item.socketIndices });
        placedLocalRecords.push({instanceId,roomId,floorId,
          obb2D:{cx:item.x,cz:item.z,halfX:item.hx,halfZ:item.hz,yaw:0}});
        placedRuntimeRecords.push(placed);
        allSocketIds.push(...placed.socketIds);
      }
    } catch(error) {
      for (const placed of placedRuntimeRecords) await this.removeFurnitureInstance(placed.instanceId);
      await interiorScope.dispose();
      throw error;
    }

    const layoutValidation = validateInteriorLayout(placedLocalRecords, doorwayZones, roomRects);

    const interiorSession = {
      ok: true,
      buildingId,
      archetypeId,
      interiorScope,
      interiorRootGroup,
      roomsCount: roomRects.length,
      roomRects,
      doorwayZones,
      plan,
      placedItems: placedRuntimeRecords,
      socketIds: allSocketIds,
      layoutValidation,
    };

    this._activeInteriors.set(buildingId, interiorSession);
    return interiorSession;
  }

  /**
   * Leaves a building interior, releasing all occupied stations, unregistering indoor
   * `InteractionSocket`s, detaching from `THREE.Scene`, and calling `interiorScope.dispose()`
   * so residual indoor mesh count and handle count return strictly to 0.
   */
  async leaveBuildingInterior(buildingId) {
    const sess = this._activeInteriors.get(buildingId);
    if (!sess) {
      return {
        ok: true,
        alreadyUnloaded: true,
        buildingId,
        releasedFurnitureCount: 0,
        releasedSocketsCount: 0,
        remainingScopeHandles: 0,
      };
    }

    // 1. Release any actors occupying furniture inside this building
    for (const [actorId, actorSess] of Array.from(this._activeActorSessions.entries())) {
      if (actorSess.buildingId === buildingId) {
        this._releaseActorInteractionInternal(actorId, actorSess.actorRef, 'ENTITY_DISPOSED');
      }
    }

    // 2. Unregister all indoor furniture entities & sockets
    let releasedFurnitureCount = 0;
    const releasedSocketsCount = sess.socketIds.length;
    for (const placed of sess.placedItems) {
      placed.unbindAtomic?.();
      await this.socketRegistry.unregisterEntity(placed.instanceId);
      for (const sid of placed.socketIds) {
        this._socketMetaById.delete(sid);
      }
      this.articulated.unbind(placed.instanceId);
      this._placedFurniture.delete(placed.instanceId);
      releasedFurnitureCount += 1;
    }

    // 3. Hide brass halo if it was pointing at a socket inside this building
    if (
      this._brassHaloGroup &&
      sess.socketIds.includes(this._brassHaloGroup.userData?.socketId)
    ) {
      this._brassHaloGroup.visible = false;
    }

    // 4. Detach root group from THREE.Scene and dispose child ResourceScope
    if (
      sess.interiorRootGroup?.parent &&
      typeof sess.interiorRootGroup.parent.remove === 'function'
    ) {
      sess.interiorRootGroup.parent.remove(sess.interiorRootGroup);
    }

    const scopeReport = sess.interiorScope.dispose();
    const postStats = sess.interiorScope.getStats();
    this._activeInteriors.delete(buildingId);

    return {
      ok: true,
      buildingId,
      releasedFurnitureCount,
      releasedSocketsCount,
      scopeReleasedHandles: scopeReport.releasedCount,
      remainingScopeHandles: postStats.activeHandles,
      scopeDisposed: sess.interiorScope.disposed,
    };
  }

  async dispose() {
    if (this._disposed) return;
    for (const buildingId of Array.from(this._activeInteriors.keys())) {
      await this.leaveBuildingInterior(buildingId);
    }
    for (const instId of Array.from(this._placedFurniture.keys())) {
      await this.removeFurnitureInstance(instId);
    }
    this._disposed = true;
    this.featureDriver.dispose();
    this.featureDriver.materials.dispose();
    if (this._ownsSocketRegistry) {
      this.socketRegistry.dispose();
    }
    if (this._ownsPackLoader) {
      this.packLoader.dispose();
    }
    if (this._ownsRootScope && !this._rootScope.disposed) {
      this._rootScope.dispose();
    }
  }
}

export function createInteriorFurnishingSystem(options = {}) {
  return new InteriorFurnishingAndFurnitureInteraction(options);
}

export default InteriorFurnishingAndFurnitureInteraction;
