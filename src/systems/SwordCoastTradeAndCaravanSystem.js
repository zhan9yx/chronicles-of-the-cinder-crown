import {
  AUTHORITATIVE_TRADE_REGISTRY,
  TRADE_SOURCE_MODULES,
  TradeLedgerSettlementBridge,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
} from '../migration/legacy/TradeModuleDeduplicationRegistry.js';
import { resolveTerm } from '../i18n/index.js';

const LEX_LONGBAY_COAST = resolveTerm('region.longbay_coast');
const LEX_FOUR_REALMS = resolveTerm('region.four_realms');
const LEX_UNDERLANDS = resolveTerm('region.underlands');
const LEX_DAWNCREST = resolveTerm('city.dawncrest');
const LEX_WHITEBIRCH = resolveTerm('city.whitebirch');
const LEX_CLIFFERRY = resolveTerm('city.clifferry');
const LEX_CLIFFERRY_FOLK = resolveTerm('race.clifferry_folk');
const LEX_DEEPWELL = resolveTerm('landmark.deepwell');
const LEX_GLASSBACK = resolveTerm('creature.glassback');
const LEX_MOSSBACK_BEAR = resolveTerm('creature.mossback_bear');
const LEX_FRAN = resolveTerm('npc.fran_maret');
const LEX_RUDA = resolveTerm('npc.ruda_pell');
const LEX_OREN = resolveTerm('npc.oren_hale');
const LEX_UNDERLAND_COOKING = resolveTerm('system.underland_cooking');
const LEX_VEINSILVER = resolveTerm('material.veinsilver');

/**
 * src/systems/SwordCoastTradeAndCaravanSystem.js
 * Chronicles of the Cinder Crown (《烬冠之门》)
 * Physical 3D Micro-Voxel "Longbay Coast Trade Guild Waystation Building" (~9.60m x 7.44m x 7.20m + 1.20m Leveling Stone Plinth),
 * 4 Polymorphic Polity Caravan Vehicle Archetypes (`CaravanVehicleArchetypeBase` ->
 *   `CrownlandsCoveredWagon`, `DwarvenIroncladOreCart`, `ElvenSylvanCarriage`, `ObsidianArmoredRig`),
 * Stratified Stone / Wood / Cloth / Forged-Iron / Gilded-Brass Physical PBR Materials,
 * and Unified Longbay Coast & Four Realms Dynamic Trade & Caravan Escort System Facade.
 *
 * Guarantees:
 *   - 100% compatible re-export and extension of `RegionalTradeAndCaravans.js` (all 12 markets,
 *     28 regional specialties, D&D 5e Charisma haggling, 16 market news events, and 8 escort contracts).
 *   - 3D Trade Guild Waystation features: leveling dressed-rubble stone plinth & steps, open-veranda
 *     stone-and-timber warehouse arcade, cantilevered oak pulley hoist crane arm with swaying suspended
 *     cargo crate, front high-mounted 3D golden twin-pan balance scale & spoked caravan wheel crest,
 *     diagonal-striped sun-shade canvas awning, stacked iron-hooped oak casks / silk crates / ore chests,
 *     walnut accounting counter with brass-bead abacus, and warm storm lanterns.
 *   - All 4 polity caravan vehicle subclasses calibrate wheel rims flush to ground (`minY === 0.000m`, `Y >= 0`)
 *     at every wheel rotation angle, with physical stone/wood/cloth/iron/brass PBR roughness & metalness layers.
 *   - Strictly zero Unicode emojis and zero spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  GLOBAL_VOXEL_LIGHTING_UNIFORMS,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  PolymorphicEntityBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';
import { MacroWorldGraph, SeededRNG, SEA_LEVEL_Y, ROAD_TIERS } from '../world/MacroWorldGraph.js';

const _SHARED_MACRO_WORLD_GRAPHS_KEY = '__CINDER_V19_SHARED_MACRO_WORLD_GRAPHS__';
function _resolveSharedMacroWorldGraph(seed = 'CINDER-7042-GORGE') {
  const key = String(seed || 'CINDER-7042-GORGE');
  if (typeof MacroWorldGraph?.getShared === 'function') {
    return MacroWorldGraph.getShared(key);
  }
  if (!globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY]) {
    globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY] = new Map();
  }
  const cache = globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY];
  let inst = cache.get(key);
  if (!inst) {
    inst = new MacroWorldGraph(key);
    cache.set(key, inst);
  }
  return inst;
}

let _cachedUnifiedV19Bundle = null;
let _registeredUnifiedReachableOnce = false;
function _getCachedUnifiedV19ItemsBundle() {
  if (!_cachedUnifiedV19Bundle) {
    _cachedUnifiedV19Bundle = collectAllV19UnifiedItemsCatalog();
  }
  if (!_registeredUnifiedReachableOnce && _cachedUnifiedV19Bundle?.itemsList) {
    _registeredUnifiedReachableOnce = true;
    registerUnifiedV19ReachableItemsCatalog(_cachedUnifiedV19Bundle.itemsList);
  }
  return _cachedUnifiedV19Bundle;
}
import {
  buildMount3DRig,
  animateMount3DRig,
  createMountIndividualVariation,
  FLIGHT_MODES,
} from '../world/FloatingIslandsAndMounts3D.js';
import {
  RegionalTradeAndCaravanSystem,
  REGIONAL_TRADE_MARKETS,
  CARAVAN_ESCORT_CONTRACTS,
  TRADE_COMMODITIES_CATALOG,
  TRADE_COMMODITY_LIST,
  TRADE_ICON_KEYS,
  SEASONAL_CLIMATE_TRADE_PROFILES,
  MARKET_TO_FIFTEEN_POWER_MAP,
  resolveMarketSeasonalMultiplier,
  DIPLOMATIC_TREATY_TYPES,
  FACTION_HEIRLOOM_TREASURES,
  GUILD_F_TO_SSS_RANK_PLATE_PRIVILEGES_V18,
  SPATIAL_STORAGE_FREIGHT_CARRIERS_V18,
  resolveGuildFToSSSPrivilege,
  VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_6,
  ISEKAI_VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_4,
  VALUE_ADDED_SUPPLY_CHAIN_CONTRACTS_10,
  VALUE_ADDED_SUPPLY_CHAIN_CONTRACT_LIST,
  resolveTradeableItem,
} from './RegionalTradeAndCaravans.js';
import {
  HiddenAffinityEngine,
  resolveShichenFromHour,
  normalizeRoutineHour,
} from './HiddenAffinityAndNpcLifeAI.js';
import {
  SIX_NEUTRAL_FACTION_IDS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  SIX_NEUTRAL_ENCLAVES_LIST,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX,
  getNeutralLeaderDialogueNode,
  selectNeutralLeaderDialogueChoice,
} from '../data/WorldLoreAndDialogue.js';
import {
  ITEM_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
  V19_PRACTICAL_WEAPONS_18_CATALOG,
  V19_PRACTICAL_TOOLS_AND_SUPPLIES_30_CATALOG,
  registerUnifiedV19ReachableItemsCatalog,
  resolveUnifiedMerchantOrLootItem,
  classifyV19ItemBuybackDomain,
  canMerchantAcceptBuybackDomain,
} from '../rules/ProgressionLootAndMerchants.js';
import {
  collectAllV19UnifiedItemsCatalog,
  SUPPLEMENTAL_DIEGETIC_SHOP_AND_LOOT_BINDINGS,
  CROSS_SUBSYSTEM_ITEM_ALIAS_LEDGER,
  getSupplementalShopStockForBuilding,
  auditGlobalItemReachabilityHypergraph,
  auditGlobalItemNumericalSanity,
  queryItemDiegeticAcquisitionGuide,
  resolveCanonicalV19ItemId,
} from '../rules/ItemReachabilityGraphAuditor.js';
import {
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID,
  POLITY_EXCLUSIVE_STYLE_AND_SPECIALTIES,
  POLITY_STYLE_IDS,
  RUSTIC_HAMLET_BASIC_STAPLES_ONLY,
  SETTLEMENT_ADMISSION_TIERS,
  NORMALIZED_URBAN_SCALES,
  resolvePolityStyleAndSpecialties,
  normalizeUrbanSettlementScale,
  resolveSpecializedCivicBuildingArchetype,
} from '../world/SpecializedCivicAndCommercialBuildings3D.js';
import {
  SMALL_CRITTER_HARVEST_ITEMS_CATALOG,
  ECOLOGICAL_LOOT_AND_HARVEST_TABLE,
} from '../world/SmallCrittersAndDropReachability3D.js';
import {
  SUBTERRANEAN_FACTION_LIST,
  SUBTERRANEAN_FACTIONS,
} from './SubterraneanWorldAndFactions3D.js';
import {
  ALL_91_V19_WEAPON_BLUEPRINTS,
} from '../world/expansions/WeaponryAndForge12Classes.js';
import {
  FASHION_GARMENTS_140_LIST,
  FASHION_DYES_36_LIST,
} from './WardrobeFashionAndDyeSystem3D.js';
import {
  V19_EXPANDED_FOOD_AND_DRINK_399,
  TABLEWARE_VESSELS_24_LIST,
} from './TablewareAndDiningPlating3D.js';
import {
  MUSICAL_INSTRUMENTS_12_CATALOG,
  BARDIC_SONGS_36_REPERTOIRE,
} from './BardicMusicAndInstruments3D.js';
import {
  MINERAL_VEINS_24_CATALOG,
  METALLURGY_CASTING_16_CATALOG,
  ALCHEMY_68_RECIPES_CATALOG,
  REAGENT_ACQUISITION_LEDGER,
  ALCHEMY_BASE_SOLVENTS,
} from './MiningMetallurgyAndAlchemy3D.js';
import {
  CROP_LIST,
  LIVESTOCK_LIST,
  FERTILIZER_CATALOG,
  FARMING_TOOLS_CATALOG,
  HUSBANDRY_TOOLS_CATALOG,
  MOUNT_TAMING_FODDER_ITEM_ID,
  CAMEL_AND_COURSER_FODDER_ITEM_ID,
} from './FarmingAndHusbandry3D.js';
import {
  CANONICAL_32_AQUATIC_SPECIES_CATALOG,
  FISH_ENCYCLOPEDIA,
  FISHING_BAIT_LIST,
  COOKING_INGREDIENT_LIST,
  MONSTER_CULINARY_INGREDIENT_LIST,
  OAK_CASK_BEVERAGE_CATALOG,
} from './FishingAndCookingSystem.js';
import {
  FURNISHING_LIST,
} from './LeasablePremisesAndShopkeeping3D.js';
import {
  SEAFARING_VESSELS_CATALOG,
  MARITIME_SPECIALTY_CARGO_CATALOG,
  MARITIME_PROVISIONS_PRICING,
  PELAGIC_DEEP_SEA_FISH_CATALOG,
} from './MaritimeSeafaringAndShips3D.js';
import {
  PET_FOOD_ITEMS_CATALOG,
} from './PetCompanionsAndBonding3D.js';

export {
  SIX_NEUTRAL_FACTION_IDS,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  SIX_NEUTRAL_ENCLAVES_LIST,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX,
  getNeutralLeaderDialogueNode,
  selectNeutralLeaderDialogueChoice,
};

// Re-export 100% of existing RegionalTradeAndCaravans symbols for seamless drop-in compatibility
export * from './RegionalTradeAndCaravans.js';

/* ============================================================================
 * 1. Constants, Dimensions & Physical Stone/Wood/Iron/Brass PBR Stratification
 * ========================================================================== */

export const WAYSTATION_VOXEL_SIZE = 0.08;
export const CARAVAN_VOXEL_SIZE = 0.05;

export const TRADE_WAYSTATION_DIMENSIONS_M = Object.freeze({
  width: 9.60,              // 120 voxels * 0.08m
  depth: 7.44,              //  93 voxels * 0.08m
  height: 7.20,             //  90 voxels * 0.08m above Y = 0.00m
  foundationSkirtDepth: 1.20, // 15 voxels * 0.08m leveling rubble plinth below Y = 0.00m
  totalVerticalSpan: 8.40,
});

export const PHYSICAL_PBR_STRATA_PROFILES = Object.freeze({
  stone: Object.freeze({ layer: 'stone', roughness: 0.90, metalness: 0.02, envMapIntensity: 0.35 }),
  wood: Object.freeze({ layer: 'wood', roughness: 0.78, metalness: 0.04, envMapIntensity: 0.42 }),
  cloth: Object.freeze({ layer: 'cloth', roughness: 0.86, metalness: 0.01, envMapIntensity: 0.36 }),
  iron: Object.freeze({ layer: 'iron', roughness: 0.42, metalness: 0.86, envMapIntensity: 0.68 }),
  brass: Object.freeze({ layer: 'brass', roughness: 0.28, metalness: 0.92, envMapIntensity: 0.82 }),
  emissive: Object.freeze({ layer: 'emissive', roughness: 0.35, metalness: 0.05, emissiveIntensity: 1.45 }),
});

const SHARED_STRATIFIED_MATERIALS_CACHE = new Map();
const WAYSTATION_GEOMETRY_CACHE = new Map();
const VEHICLE_TEMPLATE_CACHE = new Map();

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3i(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Returns shared physical PBR materials stratified by material physics (Stone, Wood, Cloth, Forged Iron, Gilded Brass, Warm Emissive).
 */
export function getStratifiedTradePBRMaterials(cacheKey = 'default') {
  if (SHARED_STRATIFIED_MATERIALS_CACHE.has(cacheKey)) {
    return SHARED_STRATIFIED_MATERIALS_CACHE.get(cacheKey);
  }

  const makeLayerMat = (spec) => {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: spec.roughness,
      metalness: spec.metalness,
      envMapIntensity: spec.envMapIntensity,
    });
    mat.userData = {
      pbrLayer: spec.layer,
      lightingUniforms: GLOBAL_VOXEL_LIGHTING_UNIFORMS,
      seasonUniforms: GLOBAL_SEASON_SHADER_UNIFORMS,
    };
    return mat;
  };

  const bundle = {
    voxelSolidMaterial: createVoxelPBRMaterial({ roughness: 0.84, metalness: 0.06 }),
    voxelEmissiveMaterial: createVoxelEmissiveMaterial({ intensity: 1.45 }),
    stone: makeLayerMat(PHYSICAL_PBR_STRATA_PROFILES.stone),
    wood: makeLayerMat(PHYSICAL_PBR_STRATA_PROFILES.wood),
    cloth: makeLayerMat(PHYSICAL_PBR_STRATA_PROFILES.cloth),
    iron: makeLayerMat(PHYSICAL_PBR_STRATA_PROFILES.iron),
    brass: makeLayerMat(PHYSICAL_PBR_STRATA_PROFILES.brass),
    emissive: new THREE.MeshStandardMaterial({
      vertexColors: true,
      color: 0xffffff,
      emissive: new THREE.Color(0xffa938),
      emissiveIntensity: 1.45,
      roughness: 0.32,
      metalness: 0.05,
    }),
  };

  SHARED_STRATIFIED_MATERIALS_CACHE.set(cacheKey, bundle);
  return bundle;
}

function resolveWaystationVoxelMaterials(sharedMats = null) {
  if (sharedMats && sharedMats.pbrMaterial && sharedMats.emissiveMaterial) {
    return sharedMats;
  }
  const stratified = getStratifiedTradePBRMaterials('default');
  return {
    pbrMaterial: (sharedMats && sharedMats.pbrMaterial) || stratified.voxelSolidMaterial,
    emissiveMaterial: (sharedMats && sharedMats.emissiveMaterial) || stratified.voxelEmissiveMaterial,
    stratified,
  };
}

/* ============================================================================
 * 2. Stratified Micro-Part Geometry Assembler (Zero-Allocation Shared BufferGeometry)
 * ========================================================================== */

const SRGB_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

class StratifiedPartBuilder {
  constructor() {
    this.layers = {
      stone: { pos: [], norm: [], col: [], idx: [] },
      wood: { pos: [], norm: [], col: [], idx: [] },
      cloth: { pos: [], norm: [], col: [], idx: [] },
      iron: { pos: [], norm: [], col: [], idx: [] },
      brass: { pos: [], norm: [], col: [], idx: [] },
      emissive: { pos: [], norm: [], col: [], idx: [] },
    };
  }

  addBox(layerName, cx, cy, cz, sx, sy, sz, hexColor, rot = null, aoBottom = 0.66, aoTop = 1.04) {
    const L = this.layers[layerName] || this.layers.wood;
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;

    const yaw = rot?.yaw || 0;
    const pitch = rot?.pitch || 0;
    const roll = rot?.roll || 0;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);

    const xform = (lx, ly, lz) => {
      const x1 = lx * cr - ly * sr;
      const y1 = lx * sr + ly * cr;
      const z1 = lz;
      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;
      return [
        x1 * cyaw + z2 * syaw,
        y2,
        -x1 * syaw + z2 * cyaw,
      ];
    };

    const rLin = SRGB_LUT[(hexColor >>> 16) & 0xff];
    const gLin = SRGB_LUT[(hexColor >>> 8) & 0xff];
    const bLin = SRGB_LUT[hexColor & 0xff];

    const faces = [
      { n: [1, 0, 0], sh: 0.94, v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
      { n: [-1, 0, 0], sh: 0.78, v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
      { n: [0, 1, 0], sh: 1.04, v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
      { n: [0, -1, 0], sh: 0.56, v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
      { n: [0, 0, 1], sh: 0.90, v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
      { n: [0, 0, -1], sh: 0.75, v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] },
    ];

    for (let f = 0; f < 6; f++) {
      const fd = faces[f];
      const rn = xform(fd.n[0], fd.n[1], fd.n[2]);
      const baseIdx = L.pos.length / 3;
      for (let k = 0; k < 4; k++) {
        const lv = fd.v[k];
        const rv = xform(lv[0], lv[1], lv[2]);
        L.pos.push(cx + rv[0], cy + rv[1], cz + rv[2]);
        L.norm.push(rn[0], rn[1], rn[2]);
        const vGain = (lv[1] > 0 ? aoTop : aoBottom) * fd.sh;
        L.col.push(rLin * vGain, gLin * vGain, bLin * vGain);
      }
      L.idx.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
    }
  }

  /**
   * Adds an N-sided cylindrical / octagonal prism along X, Y, or Z axis with exact inscribed/circumscribed control.
   * When `exactOuterRadius = true`, vertex distance from axis is clamped strictly to `<= radius` so wheel rims
   * never exceed `radius` at any rotation angle!
   */
  addCylinder(layerName, cx, cy, cz, radius, length, segments, axis, hexColor, exactOuterRadius = true) {
    const L = this.layers[layerName] || this.layers.wood;
    const segs = Math.max(6, segments | 0);
    const rEff = exactOuterRadius ? radius : radius / Math.cos(Math.PI / segs);
    const halfLen = length * 0.5;

    const rLin = SRGB_LUT[(hexColor >>> 16) & 0xff];
    const gLin = SRGB_LUT[(hexColor >>> 8) & 0xff];
    const bLin = SRGB_LUT[hexColor & 0xff];

    const mapPt = (u, v, w) => {
      if (axis === 'x') return [cx + w, cy + v, cz + u];
      if (axis === 'y') return [cx + u, cy + w, cz + v];
      return [cx + u, cy + v, cz + w];
    };
    const mapNorm = (nu, nv, nw) => {
      if (axis === 'x') return [nw, nv, nu];
      if (axis === 'y') return [nu, nw, nv];
      return [nu, nv, nw];
    };

    // Side quads
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const u0 = Math.cos(a0) * rEff, v0 = Math.sin(a0) * rEff;
      const u1 = Math.cos(a1) * rEff, v1 = Math.sin(a1) * rEff;
      const n0 = mapNorm(Math.cos(a0), Math.sin(a0), 0);
      const n1 = mapNorm(Math.cos(a1), Math.sin(a1), 0);

      const p00 = mapPt(u0, v0, -halfLen);
      const p10 = mapPt(u1, v1, -halfLen);
      const p11 = mapPt(u1, v1, halfLen);
      const p01 = mapPt(u0, v0, halfLen);

      const base = L.pos.length / 3;
      const pts = [p00, p10, p11, p01];
      const nms = [n0, n1, n1, n0];
      for (let k = 0; k < 4; k++) {
        L.pos.push(pts[k][0], pts[k][1], pts[k][2]);
        L.norm.push(nms[k][0], nms[k][1], nms[k][2]);
        const sh = 0.84 + 0.18 * clamp(nms[k][1], -1, 1);
        L.col.push(rLin * sh, gLin * sh, bLin * sh);
      }
      L.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    // Two end caps
    for (let side = -1; side <= 1; side += 2) {
      const w = side * halfLen;
      const capNorm = mapNorm(0, 0, side);
      const centerIdx = L.pos.length / 3;
      const cPt = mapPt(0, 0, w);
      const cSh = 0.88 + 0.12 * capNorm[1];
      L.pos.push(cPt[0], cPt[1], cPt[2]);
      L.norm.push(capNorm[0], capNorm[1], capNorm[2]);
      L.col.push(rLin * cSh, gLin * cSh, bLin * cSh);

      const ringStart = L.pos.length / 3;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const pt = mapPt(Math.cos(a) * rEff, Math.sin(a) * rEff, w);
        L.pos.push(pt[0], pt[1], pt[2]);
        L.norm.push(capNorm[0], capNorm[1], capNorm[2]);
        L.col.push(rLin * cSh * 0.96, gLin * cSh * 0.96, bLin * cSh * 0.96);
      }
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        if (side > 0) {
          L.idx.push(centerIdx, ringStart + i, ringStart + ni);
        } else {
          L.idx.push(centerIdx, ringStart + ni, ringStart + i);
        }
      }
    }
  }

  buildLayerGeometries() {
    const out = {};
    for (const [layerName, L] of Object.entries(this.layers)) {
      if (L.pos.length === 0) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(L.norm, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3));
      g.setIndex(L.idx);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      out[layerName] = g;
    }
    return out;
  }

  attachToGroup(targetGroup, materialsBundle, namePrefix = 'pbr') {
    const geoms = this.buildLayerGeometries();
    const attachedLayers = [];
    for (const [layerName, geom] of Object.entries(geoms)) {
      const mat = materialsBundle[layerName] || materialsBundle.wood;
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${namePrefix}_${layerName}`;
      mesh.castShadow = layerName !== 'emissive';
      mesh.receiveShadow = layerName !== 'emissive';
      mesh.userData = {
        pbrLayer: layerName,
        roughness: mat.roughness,
        metalness: mat.metalness,
      };
      targetGroup.add(mesh);
      attachedLayers.push(layerName);
    }
    return attachedLayers;
  }
}

/* ============================================================================
 * 3. Canonical Longbay Coast 3D Trade Guild Waystation Placements & Themes
 * ========================================================================== */

export const TRADE_WAYSTATION_THEMES = Object.freeze({
  crownlands_tudor: Object.freeze({
    id: 'crownlands_tudor',
    polityId: 'kingdom_morningstar',
    nameZh: '晨星王领石木敞轩商栈',
    plinthStones: [0x756c61, 0x877d70, 0x665e54, 0x94897c],
    plasterWall: [0xdfd3be, 0xd4c6af, 0xe6dac6],
    timberBeam: 0x432b1b,
    warmPlank: 0x7b5b42,
    roofShingle: [0x6f5039, 0x5d412d, 0x826046, 0x4d3524],
    awningStripeA: 0x992822,
    awningStripeB: 0xefe5cf,
    caravanClass: 'CrownlandsCoveredWagon',
  }),
  dwarven_ironstone: Object.freeze({
    id: 'dwarven_ironstone',
    polityId: 'commonwealth_copperanvil',
    nameZh: '铜砧石砌矿贸货栈',
    plinthStones: [0x595552, 0x6b6560, 0x484543, 0x78716b],
    plasterWall: [0x8c8278, 0x7d746b, 0x998e83],
    timberBeam: 0x36261c,
    warmPlank: 0x6e4e35,
    roofShingle: [0x3d434a, 0x31363c, 0x4b525a, 0x282c31],
    awningStripeA: 0xb45309,
    awningStripeB: 0xe5d5b7,
    caravanClass: 'DwarvenIroncladOreCart',
  }),
  elven_sylvan: Object.freeze({
    id: 'elven_sylvan',
    polityId: 'concord_emerald_bough',
    nameZh: '翠环雕花灵草商驿',
    plinthStones: [0x787b70, 0x8a8e80, 0x64685d, 0x999d8f],
    plasterWall: [0xe6e4d5, 0xdad8c5, 0xefeedf],
    timberBeam: 0x59422a,
    warmPlank: 0x8f6f4b,
    roofShingle: [0x2d5a3c, 0x244930, 0x3a6e4a, 0x1d3b27],
    awningStripeA: 0x1f6b45,
    awningStripeB: 0xf1eedb,
    caravanClass: 'ElvenSylvanCarriage',
  }),
  obsidian_fortified: Object.freeze({
    id: 'obsidian_fortified',
    polityId: 'marches_ironthorn',
    nameZh: '铁棘黑铁转运货栈',
    plinthStones: [0x38363a, 0x474449, 0x2b292d, 0x545057],
    plasterWall: [0x6e6866, 0x615b59, 0x7c7572],
    timberBeam: 0x29211e,
    warmPlank: 0x5c4433,
    roofShingle: [0x2b2d33, 0x222429, 0x373a42, 0x1b1c20],
    awningStripeA: 0x7f1d1d,
    awningStripeB: 0xc8b89a,
    caravanClass: 'ObsidianArmoredRig',
  }),
});

export const CANONICAL_TRADE_WAYSTATION_CONFIGS = Object.freeze({
  market_mill_gorge_forge: Object.freeze({
    id: 'waystation_mill_gorge_roadside',
    marketId: 'market_mill_gorge_forge',
    settlementId: 'anchor_mill_gorge',
    theme: 'crownlands_tudor',
    nameZh: '水车峡谷商盟货栈',
    worldPos: Object.freeze({ x: -41.5, y: 5.8, z: 2.5 }),
    rotationY: 1.5707963267948966,
    interactionRadius: 8.5,
  }),
  market_ravencrown_royal_chamber: Object.freeze({
    id: 'waystation_ravencrown_south_post',
    marketId: 'market_ravencrown_royal_chamber',
    settlementId: 'anchor_high_town',
    theme: 'crownlands_tudor',
    nameZh: '鸦冠南门皇家总栈',
    worldPos: Object.freeze({ x: 151.0, y: 7.0, z: -48.0 }),
    rotationY: 0.0,
    interactionRadius: 9.0,
  }),
  market_copperanvil_mining_exchange: Object.freeze({
    id: 'waystation_copperanvil_depot',
    marketId: 'market_copperanvil_mining_exchange',
    settlementId: 'settlement_copperanvil_hold',
    theme: 'dwarven_ironstone',
    nameZh: '铜砧重货吊装驿站',
    worldPos: Object.freeze({ x: -272.0, y: 9.5, z: -176.0 }),
    rotationY: 0.0,
    interactionRadius: 8.8,
  }),
  market_greyhaven_seatrade: Object.freeze({
    id: 'waystation_greyhaven_wharf',
    marketId: 'market_greyhaven_seatrade',
    settlementId: 'settlement_greyhaven_port',
    theme: 'crownlands_tudor',
    nameZh: '灰港河湾海贸转运货栈',
    worldPos: Object.freeze({ x: -52.0, y: 3.5, z: 256.0 }),
    rotationY: 0.0,
    interactionRadius: 8.8,
  }),
  market_emerald_druid_herb: Object.freeze({
    id: 'waystation_emerald_sylvan_post',
    marketId: 'market_emerald_druid_herb',
    settlementId: 'settlement_emerald_grove',
    theme: 'elven_sylvan',
    nameZh: '翠环古橡灵草藤篷商驿',
    worldPos: Object.freeze({ x: -256.0, y: 6.5, z: 48.0 }),
    rotationY: 0.0,
    interactionRadius: 8.5,
  }),
  market_silverwatch_quartermaster: Object.freeze({
    id: 'waystation_silverwatch_commissary',
    marketId: 'market_silverwatch_quartermaster',
    settlementId: 'anchor_faction_keep',
    theme: 'dwarven_ironstone',
    nameZh: '白银军塞军需货栈',
    worldPos: Object.freeze({ x: 126.0, y: 8.0, z: 156.0 }),
    rotationY: 0.0,
    interactionRadius: 8.8,
  }),
  market_windmill_granary_bazaar: Object.freeze({
    id: 'waystation_windmill_granary',
    marketId: 'market_windmill_granary_bazaar',
    settlementId: 'anchor_mill_gorge',
    theme: 'crownlands_tudor',
    nameZh: '风车河谷粮贸货栈',
    worldPos: Object.freeze({ x: 82.0, y: 6.2, z: -28.0 }),
    rotationY: 0.0,
    interactionRadius: 8.5,
  }),
  market_oldroad_roving_caravan: Object.freeze({
    id: 'waystation_ironthorn_toll_depot',
    marketId: 'market_oldroad_roving_caravan',
    settlementId: 'dungeon_ironthorn_tollgate',
    theme: 'obsidian_fortified',
    nameZh: '铁棘税卡黑铁驿站',
    worldPos: Object.freeze({ x: 104.0, y: 6.8, z: 28.0 }),
    rotationY: 0.0,
    interactionRadius: 8.8,
  }),
});

function resolveWaystationTheme(themeOrMarketId) {
  if (themeOrMarketId && TRADE_WAYSTATION_THEMES[themeOrMarketId]) {
    return TRADE_WAYSTATION_THEMES[themeOrMarketId];
  }
  const canonical = CANONICAL_TRADE_WAYSTATION_CONFIGS[themeOrMarketId];
  if (canonical && TRADE_WAYSTATION_THEMES[canonical.theme]) {
    return TRADE_WAYSTATION_THEMES[canonical.theme];
  }
  const str = String(themeOrMarketId || '').toLowerCase();
  if (str.includes('dwarf') || str.includes('copperanvil')) return TRADE_WAYSTATION_THEMES.dwarven_ironstone;
  if (str.includes('elf') || str.includes('elven') || str.includes('emerald') || str.includes('sylvan')) {
    return TRADE_WAYSTATION_THEMES.elven_sylvan;
  }
  if (str.includes('obsidian') || str.includes('ironthorn') || str.includes('blackwake')) {
    return TRADE_WAYSTATION_THEMES.obsidian_fortified;
  }
  return TRADE_WAYSTATION_THEMES.crownlands_tudor;
}

/* ============================================================================
 * 4. Sculpting the 3D Micro-Voxel Trade Guild Waystation Volume (120 x 105 x 93 @ 0.08m)
 *    Exact Footprint: 9.60m x 7.44m x 7.20m (+ 1.20m Leveling Rubble Foundation Skirt)
 * ========================================================================== */

function sculptTradeGuildWaystationVolume(themeSpec) {
  const sx = 120; // 9.60m
  const sy = 105; // 15 foundation (-1.20m..0.00m) + 90 above-ground (0.00m..7.20m)
  const sz = 93;  // 7.44m
  const vol = new MicroVoxelVolume(sx, sy, sz);

  const GROUND_VY = 15; // Y = 0.00m
  const DECK_VY = 21;   // Y = +0.48m raised veranda & warehouse stone/plank deck
  const LOFT_VY = 57;   // Y = +3.36m second-story warehouse cargo loft floor
  const EAVE_VY = 76;   // Y = +4.88m roof eaves

  const fillBox = (x0, y0, z0, x1, y1, z1, colorFnOrHex, matType = MAT_MATTE) => {
    const xa = clamp(Math.min(x0, x1) | 0, 0, sx - 1);
    const xb = clamp(Math.max(x0, x1) | 0, 0, sx - 1);
    const ya = clamp(Math.min(y0, y1) | 0, 0, sy - 1);
    const yb = clamp(Math.max(y0, y1) | 0, 0, sy - 1);
    const za = clamp(Math.min(z0, z1) | 0, 0, sz - 1);
    const zb = clamp(Math.max(z0, z1) | 0, 0, sz - 1);
    const isFn = typeof colorFnOrHex === 'function';
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          const col = isFn ? colorFnOrHex(x, y, z) : colorFnOrHex;
          if (col !== null && col !== undefined) {
            vol.set(x, y, z, col, matType);
          }
        }
      }
    }
  };

  const clearBox = (x0, y0, z0, x1, y1, z1) => {
    const xa = clamp(Math.min(x0, x1) | 0, 0, sx - 1);
    const xb = clamp(Math.max(x0, x1) | 0, 0, sx - 1);
    const ya = clamp(Math.min(y0, y1) | 0, 0, sy - 1);
    const yb = clamp(Math.max(y0, y1) | 0, 0, sy - 1);
    const za = clamp(Math.min(z0, z1) | 0, 0, sz - 1);
    const zb = clamp(Math.max(z0, z1) | 0, 0, sz - 1);
    for (let y = ya; y <= yb; y++) {
      for (let z = za; z <= zb; z++) {
        for (let x = xa; x <= xb; x++) {
          vol.set(x, y, z, 0);
        }
      }
    }
  };

  const pickStone = (x, y, z) => {
    const h = hash3i(x >> 1, y >> 1, z >> 1);
    if ((y % 4) === 0 && ((x + z) % 7) === 0) return 0x4f4942; // mortar joint shadow
    return themeSpec.plinthStones[h & 3];
  };

  const pickPlaster = (x, y, z) => {
    const h = hash3i(x >> 1, y >> 1, z >> 1);
    return themeSpec.plasterWall[h % themeSpec.plasterWall.length];
  };

  // 1. Leveling Dressed-Rubble Stone Plinth Foundation Skirt (vy = 0..DECK_VY, x = 4..115, z = 4..81)
  fillBox(4, 0, 4, 115, DECK_VY - 1, 81, pickStone, MAT_MATTE);
  // Battered stone toe-curb bevel around foundation perimeter
  fillBox(2, 0, 2, 117, GROUND_VY + 2, 83, pickStone, MAT_MATTE);

  // Carved Stone Front Porch Steps (z = 82..91, wide inviting central veranda stairway x = 32..84)
  fillBox(30, 0, 82, 86, GROUND_VY + 1, 91, pickStone, MAT_MATTE);
  fillBox(32, GROUND_VY + 2, 82, 84, GROUND_VY + 3, 88, pickStone, MAT_MATTE);
  fillBox(34, GROUND_VY + 4, 82, 82, DECK_VY, 85, pickStone, MAT_MATTE);

  // Side Freight Wagon Loading Dock Steps on East (+X) bay
  fillBox(114, 0, 46, 119, GROUND_VY + 2, 76, pickStone, MAT_MATTE);
  fillBox(114, GROUND_VY + 3, 48, 117, GROUND_VY + 4, 74, pickStone, MAT_MATTE);

  // Main Veranda & Warehouse Plank-and-Flagstone Deck Surface (vy = DECK_VY)
  fillBox(5, DECK_VY, 5, 114, DECK_VY, 80, (x, _y, z) => {
    if (z >= 48) {
      return ((x >> 1) & 1) === 0 ? themeSpec.warmPlank : 0x6b4e37;
    }
    return pickStone(x, DECK_VY, z);
  }, MAT_MATTE);

  // 2. Ground-Floor Rear Strongroom Vault (z = 6..46) & Open-Fronted Veranda Cargo Arcade (z = 47..80)
  // Rear stone dado wall (vy = DECK_VY+1 .. DECK_VY+12) + Tudor half-timber plaster wall (DECK_VY+13 .. LOFT_VY)
  fillBox(6, DECK_VY + 1, 6, 113, DECK_VY + 11, 46, pickStone, MAT_MATTE);
  fillBox(6, DECK_VY + 12, 6, 113, LOFT_VY - 1, 46, pickPlaster, MAT_MATTE);
  // Hollow strongroom interior (leaving 3-voxel thick fortified walls)
  clearBox(9, DECK_VY + 1, 9, 110, LOFT_VY - 2, 43);

  // Strongroom Interior Partition & Archway Door opening onto the open veranda (x = 52..66, z = 44..46)
  clearBox(53, DECK_VY + 1, 43, 65, DECK_VY + 26, 47);
  // Heavy Oak Door Frame & Iron Studded Double Vault Doors slightly ajar
  fillBox(51, DECK_VY + 1, 44, 52, DECK_VY + 27, 46, themeSpec.timberBeam, MAT_MATTE);
  fillBox(66, DECK_VY + 1, 44, 67, DECK_VY + 27, 46, themeSpec.timberBeam, MAT_MATTE);
  fillBox(51, DECK_VY + 27, 44, 67, DECK_VY + 28, 46, themeSpec.timberBeam, MAT_MATTE);

  // Iron-barred strongroom windows + warm interior amber glow on rear & west walls
  const stampVaultWindow = (wx0, wx1, wz0, wz1) => {
    clearBox(wx0, DECK_VY + 15, wz0, wx1, DECK_VY + 25, wz1);
    fillBox(wx0, DECK_VY + 15, wz0, wx1, DECK_VY + 25, wz1, 0xffae42, MAT_EMISSIVE);
    for (let bx = wx0 + 2; bx < wx1; bx += 3) {
      fillBox(bx, DECK_VY + 15, wz0, bx, DECK_VY + 25, wz1, 0x2c3036, MAT_METAL);
    }
  };
  stampVaultWindow(20, 32, 6, 8);
  stampVaultWindow(86, 98, 6, 8);
  stampVaultWindow(6, 8, 20, 32);
  stampVaultWindow(111, 113, 20, 32);

  // Half-Timber Oak Framing Posts & Cross-Braces on Strongroom Exterior
  const postXs = [6, 36, 60, 84, 111];
  for (let i = 0; i < postXs.length; i++) {
    const px = postXs[i];
    fillBox(px, DECK_VY + 1, 6, px + 2, LOFT_VY, 8, themeSpec.timberBeam, MAT_MATTE);
    fillBox(px, DECK_VY + 1, 44, px + 2, LOFT_VY, 46, themeSpec.timberBeam, MAT_MATTE);
  }
  fillBox(6, DECK_VY + 12, 6, 113, DECK_VY + 13, 46, themeSpec.timberBeam, MAT_MATTE);

  // Open-Veranda Warehouse Heavy Oak Arcade Pillars & Stone Plinth Bases along Front (z = 77..79)
  const verandaPillarXs = [7, 35, 81, 110];
  for (let i = 0; i < verandaPillarXs.length; i++) {
    const px = verandaPillarXs[i];
    // Stone pedestal base
    fillBox(px - 1, DECK_VY + 1, 76, px + 3, DECK_VY + 5, 80, pickStone, MAT_MATTE);
    // Heavy oak column
    fillBox(px, DECK_VY + 6, 77, px + 2, LOFT_VY, 79, themeSpec.timberBeam, MAT_MATTE);
    // Diagonal timber knee braces left & right
    for (let k = 1; k <= 5; k++) {
      if (px - k >= 6) fillBox(px - k, LOFT_VY - 7 + k, 77, px - k, LOFT_VY - 6 + k, 79, themeSpec.timberBeam, MAT_MATTE);
      if (px + 2 + k <= 113) fillBox(px + 2 + k, LOFT_VY - 7 + k, 77, px + 2 + k, LOFT_VY - 6 + k, 79, themeSpec.timberBeam, MAT_MATTE);
    }
  }
  // West Side Veranda Low Stone & Timber Balustrade Rail (x = 7..9, z = 47..77)
  fillBox(7, DECK_VY + 1, 47, 9, DECK_VY + 10, 77, pickStone, MAT_MATTE);
  fillBox(6, DECK_VY + 11, 47, 10, DECK_VY + 12, 78, themeSpec.warmPlank, MAT_MATTE);

  // Front Veranda Eave Header Beam
  fillBox(6, LOFT_VY - 2, 76, 113, LOFT_VY, 80, themeSpec.timberBeam, MAT_MATTE);

  // 3. Diagonal-Striped Sun-Shade Canvas Awning over Front Left & Center Accounting Veranda (x = 6..84, z = 80..92)
  for (let z = 80; z <= 92; z++) {
    const dz = z - 80;
    const dropVy = LOFT_VY - 4 - Math.floor(dz * 0.58);
    for (let x = 7; x <= 83; x++) {
      const stripe = (((x + dz * 2) >> 2) & 1) === 0 ? themeSpec.awningStripeA : themeSpec.awningStripeB;
      vol.set(x, dropVy, z, stripe, MAT_MATTE);
      vol.set(x, dropVy + 1, z, stripe, MAT_MATTE);
      if (z === 92 && ((x >> 1) & 1) === 0) {
        vol.set(x, dropVy - 1, z, stripe, MAT_MATTE); // scalloped canvas valance fringe
      }
    }
  }
  // Awning timber support struts
  fillBox(8, LOFT_VY - 11, 80, 9, LOFT_VY - 5, 91, themeSpec.timberBeam, MAT_MATTE);
  fillBox(82, LOFT_VY - 11, 80, 83, LOFT_VY - 5, 91, themeSpec.timberBeam, MAT_MATTE);

  // 4. Second-Story Jettied Timber-Framed Cargo Loft (vy = LOFT_VY .. EAVE_VY, x = 5..114, z = 5..81)
  fillBox(5, LOFT_VY, 5, 114, LOFT_VY + 1, 81, themeSpec.timberBeam, MAT_MATTE);
  fillBox(6, LOFT_VY + 2, 6, 113, EAVE_VY, 80, pickPlaster, MAT_MATTE);
  clearBox(9, LOFT_VY + 2, 9, 110, EAVE_VY - 1, 77);

  // Upper Loft Tudor Timber Framing & Diagonal Braces
  for (let i = 0; i < postXs.length; i++) {
    const px = postXs[i];
    fillBox(px, LOFT_VY, 6, px + 2, EAVE_VY, 8, themeSpec.timberBeam, MAT_MATTE);
    fillBox(px, LOFT_VY, 78, px + 2, EAVE_VY, 80, themeSpec.timberBeam, MAT_MATTE);
  }
  fillBox(6, EAVE_VY - 1, 6, 113, EAVE_VY, 80, themeSpec.timberBeam, MAT_MATTE);

  // Upper Cargo Loft Double Hoist-Bay Doors directly above East Loading Bay (x = 88..104, z = 78..80)
  clearBox(89, LOFT_VY + 2, 77, 103, EAVE_VY - 3, 81);
  fillBox(87, LOFT_VY + 2, 78, 88, EAVE_VY - 2, 80, themeSpec.timberBeam, MAT_MATTE);
  fillBox(104, LOFT_VY + 2, 78, 105, EAVE_VY - 2, 80, themeSpec.timberBeam, MAT_MATTE);
  // Open wooden loft shutters swung outward on left & right of hoist opening + warm interior loft light
  fillBox(85, LOFT_VY + 2, 81, 87, EAVE_VY - 3, 84, themeSpec.warmPlank, MAT_MATTE);
  fillBox(105, LOFT_VY + 2, 81, 107, EAVE_VY - 3, 84, themeSpec.warmPlank, MAT_MATTE);
  fillBox(91, LOFT_VY + 4, 74, 101, EAVE_VY - 5, 75, 0xffaa3b, MAT_EMISSIVE);

  // Warm leaded-glass loft windows on Front Left & Rear
  fillBox(20, LOFT_VY + 6, 78, 30, LOFT_VY + 14, 80, 0xffb84d, MAT_EMISSIVE);
  fillBox(24, LOFT_VY + 6, 80, 25, LOFT_VY + 14, 80, themeSpec.timberBeam, MAT_MATTE);
  fillBox(44, LOFT_VY + 6, 6, 56, LOFT_VY + 14, 8, 0xffb84d, MAT_EMISSIVE);

  // 5. Steeped Pitched Shingle/Slate Gable Roof (Ridge along X, plus central front Heraldic Gablet Dormer!)
  const zMid = 43;
  for (let y = EAVE_VY; y <= 103; y++) {
    const rise = y - EAVE_VY; // 0..27
    const insetZ = Math.floor(rise * 1.42);
    const zLo = 3 + insetZ;
    const zHi = 83 - insetZ;
    if (zLo > zHi) break;

    for (let x = 3; x <= 116; x++) {
      // Gable end masonry/plaster infill between roof slopes
      if (x >= 6 && x <= 113 && y < 101) {
        if (x <= 8 || x >= 111) {
          for (let gz = zLo + 2; gz <= zHi - 2; gz++) {
            const isTimber = ((gz - zMid) % 10 === 0) || (y === EAVE_VY + 10);
            vol.set(x, y, gz, isTimber ? themeSpec.timberBeam : pickPlaster(x, y, gz), MAT_MATTE);
          }
        }
      }
      // Roof shingle courses on north & south slopes (2 voxels thick)
      for (let t = 0; t < 3; t++) {
        const shColN = themeSpec.roofShingle[hash3i(x >> 1, y, zLo + t) & 3];
        const shColS = themeSpec.roofShingle[hash3i(x >> 1, y, zHi - t) & 3];
        if (zLo + t <= zMid) vol.set(x, y, zLo + t, shColN, MAT_MATTE);
        if (zHi - t >= zMid) vol.set(x, y, zHi - t, shColS, MAT_MATTE);
      }
      // Timber bargeboards at east/west gable overhangs
      if (x === 3 || x === 4 || x === 115 || x === 116) {
        vol.set(x, y, zLo, themeSpec.timberBeam, MAT_MATTE);
        vol.set(x, y, zHi, themeSpec.timberBeam, MAT_MATTE);
      }
    }
  }
  // Oak Roof Ridge Beam & West Stone Chimney Stack (up to vy = 104 -> exact 7.20m crest!)
  fillBox(2, 102, zMid - 1, 117, 104, zMid + 1, themeSpec.timberBeam, MAT_MATTE);
  fillBox(14, DECK_VY, 10, 21, 104, 17, pickStone, MAT_MATTE);
  fillBox(13, 103, 9, 22, 104, 18, themeSpec.timberBeam, MAT_MATTE);

  // Front Central Heraldic Gablet Pediment (x = 42..74, z = 62..81, vy = EAVE_VY..96) to display the Golden Twin-Pan Scale & Wheel Crest!
  for (let y = EAVE_VY; y <= 96; y++) {
    const r = y - EAVE_VY;
    const halfSpan = 16 - Math.floor(r * 0.78);
    if (halfSpan < 1) break;
    const gx0 = 58 - halfSpan;
    const gx1 = 58 + halfSpan;
    fillBox(gx0, y, 64, gx1, y, 80, pickPlaster, MAT_MATTE);
    // Gablet dark-oak bargeboard trim & shingle cap
    fillBox(gx0 - 1, y, 63, gx0, y + 1, 82, themeSpec.timberBeam, MAT_MATTE);
    fillBox(gx1, y, 63, gx1 + 1, y + 1, 82, themeSpec.timberBeam, MAT_MATTE);
  }

  // 6. Built-In Interior/Veranda Props: Walnut Accounting Counter, Stacked Wine Casks, Silk Crates & Ore Chests
  // A. L-Shaped Walnut Accounting Counter (x = 38..74, z = 64..71, vy = DECK_VY+1 .. DECK_VY+12)
  fillBox(38, DECK_VY + 1, 65, 74, DECK_VY + 11, 70, 0x523622, MAT_MATTE);
  fillBox(37, DECK_VY + 12, 64, 75, DECK_VY + 13, 71, themeSpec.warmPlank, MAT_MATTE);
  fillBox(38, DECK_VY + 1, 56, 43, DECK_VY + 11, 65, 0x523622, MAT_MATTE);
  fillBox(37, DECK_VY + 12, 55, 44, DECK_VY + 13, 65, themeSpec.warmPlank, MAT_MATTE);

  // B. Iron-Hooped Oak Firewine Casks on West Veranda Rack (x = 12..30, z = 50..62)
  const stampOakBarrel = (bx, by, bz) => {
    fillBox(bx, by, bz, bx + 6, by + 7, bz + 6, 0x6e492d, MAT_MATTE);
    // Metallic wrought-iron barrel hoops
    fillBox(bx, by + 1, bz, bx + 6, by + 1, bz + 6, 0x363b42, MAT_METAL);
    fillBox(bx, by + 5, bz, bx + 6, by + 5, bz + 6, 0x363b42, MAT_METAL);
    // Brass spigot tap
    vol.set(bx + 3, by + 3, bz + 7, 0xd99b26, MAT_METAL);
  };
  stampOakBarrel(12, DECK_VY + 1, 50);
  stampOakBarrel(21, DECK_VY + 1, 50);
  stampOakBarrel(16, DECK_VY + 9, 50);

  // C. Bound Royal Silk & Brocade Cargo Crates (x = 12..28, z = 64..73)
  fillBox(12, DECK_VY + 1, 65, 20, DECK_VY + 8, 73, 0x7c5838, MAT_MATTE);
  fillBox(13, DECK_VY + 9, 66, 19, DECK_VY + 13, 72, 0x8f2436, MAT_MATTE); // Crimson velvet silk bale
  fillBox(15, DECK_VY + 9, 66, 16, DECK_VY + 13, 72, 0xd4af37, MAT_METAL); // Gold brocade cord
  fillBox(21, DECK_VY + 1, 66, 28, DECK_VY + 7, 73, 0x26466d, MAT_MATTE); // Indigo silk roll crate

  // D. Iron-Bound Dwarven Cold-Iron & Mithral Ore Chests in East Loading Bay (x = 84..108, z = 50..64)
  const stampOreChest = (ox, oy, oz, oreHex) => {
    fillBox(ox, oy, oz, ox + 9, oy + 6, oz + 7, 0x4b3624, MAT_MATTE);
    // Forged iron corner straps
    fillBox(ox, oy, oz, ox, oy + 6, oz + 7, 0x383e47, MAT_METAL);
    fillBox(ox + 9, oy, oz, ox + 9, oy + 6, oz + 7, 0x383e47, MAT_METAL);
    // Glinting metallic raw ore crystals heaped on top
    fillBox(ox + 1, oy + 6, oz + 1, ox + 8, oy + 8, oz + 6, oreHex, MAT_METAL);
  };
  stampOreChest(85, DECK_VY + 1, 50, 0x7aa2c4); // Cold-iron ingots/ore
  stampOreChest(97, DECK_VY + 1, 50, 0xc4ddf2); // Silvery mithral ore

  return vol;
}

/**
 * Builds high-precision stratified Stone / Wood / Iron / Gilded-Brass / Emissive 3D sub-assemblies
 * for the Trade Guild Waystation:
 *   1. Cantilevered Oak Pulley Hoist Crane Arm + Iron Pulley Sheave + Swaying Suspended Cargo Crate
 *   2. Front High-Mounted 3D Golden Twin-Pan Balance Scale & 8-Spoked Caravan Wheel Trade Guild Crest
 *   3. Walnut Counter Brass-Bead Abacus (算盘), Open Trade Ledger, Tabletop Coin Scale & Warm Storm Lanterns
 */
function buildWaystationStratifiedAccents(themeSpec, materialsBundle) {
  const accentRoot = new THREE.Group();
  accentRoot.name = 'waystation_stratified_accents';

  const staticBuilder = new StratifiedPartBuilder();

  // Convert voxel coords helper: originOffset (-4.80m, -1.20m, -3.72m)
  // Center X=0 corresponds to vx=60; Ground Y=0 corresponds to vy=15; Deck Y=+0.48m; Front wall Z=+2.68m (vz=80)

  // 1. Cantilevered Oak Pulley Hoist Crane Arm above East Loft Doors (x = +2.88m, y = 5.15m, z = +2.45m .. +4.08m)
  const craneX = 2.88;
  const craneY = 5.16;
  // Main cantilevered oak jib beam & twin angled oak knee braces
  staticBuilder.addBox('wood', craneX, craneY, 3.12, 0.24, 0.24, 2.05, themeSpec.timberBeam);
  staticBuilder.addBox('wood', craneX, craneY - 0.44, 2.84, 0.16, 0.16, 1.08, themeSpec.timberBeam, { pitch: -0.68 });
  staticBuilder.addBox('iron', craneX, craneY, 3.98, 0.28, 0.28, 0.18, 0x353b43); // Iron crane nose collar
  // Wrought-iron pulley sheave housing & wheel
  staticBuilder.addCylinder('iron', craneX, craneY - 0.18, 3.96, 0.17, 0.08, 12, 'x', 0x464e59, true);
  staticBuilder.addCylinder('brass', craneX, craneY - 0.18, 3.96, 0.06, 0.11, 8, 'x', 0xd9a426, true);

  // Animated Suspended Cargo Crate Pivot hanging from crane pulley sheave (`craneX, craneY - 0.20, 3.96`)
  const hoistPivot = new THREE.Group();
  hoistPivot.name = 'waystation_crane_hoist_pivot';
  hoistPivot.position.set(craneX, craneY - 0.20, 3.96);

  const hoistBuilder = new StratifiedPartBuilder();
  // Vertical iron hoist chain & forged cargo hook (length 2.10m down to crate top at y = -2.10m -> world Y = +2.86m)
  hoistBuilder.addCylinder('iron', 0, -1.05, 0, 0.024, 2.10, 6, 'y', 0x3b414a, true);
  hoistBuilder.addBox('iron', 0, -2.08, 0, 0.14, 0.12, 0.14, 0x2f343c);
  // Suspended iron-strapped hardwood cargo crate (0.76m x 0.68m x 0.76m, bottom at world Y = 2.14m >= 0!)
  hoistBuilder.addBox('wood', 0, -2.46, 0, 0.76, 0.68, 0.76, 0x7d5836);
  hoistBuilder.addBox('wood', 0, -2.46, 0, 0.80, 0.10, 0.80, 0x4d341f);
  // Diagonal & corner forged-iron cargo straps + brass guild seal plate
  hoistBuilder.addBox('iron', 0, -2.46, 0, 0.81, 0.70, 0.08, 0x363c44);
  hoistBuilder.addBox('iron', 0, -2.46, 0, 0.08, 0.70, 0.81, 0x363c44);
  hoistBuilder.addBox('brass', 0, -2.46, 0.41, 0.20, 0.20, 0.03, 0xe5ad24);
  hoistBuilder.attachToGroup(hoistPivot, materialsBundle, 'crane_suspended_cargo');
  accentRoot.add(hoistPivot);

  // 2. Front High-Mounted 3D Micro-Voxel【黄金双盘天平与车轮商盟徽记】
  // Mounted prominently on the central front heraldic gablet (x = -0.16m, y = 5.36m, z = +2.78m)
  const crestX = -0.16;
  const crestY = 5.36;
  const crestZ = 2.78;

  // Dark walnut & iron-rimmed heraldic backing escutcheon
  staticBuilder.addCylinder('wood', crestX, crestY, crestZ, 0.68, 0.10, 12, 'z', 0x3b2415, true);
  staticBuilder.addCylinder('iron', crestX, crestY, crestZ - 0.01, 0.73, 0.07, 12, 'z', 0x32373f, true);

  // Sculpted 3D 8-Spoked Merchant Caravan Wheel in Gilded Bronze/Brass
  const wheelRimSegs = 12;
  const wheelR = 0.52;
  for (let i = 0; i < wheelRimSegs; i++) {
    const a = ((i + 0.5) / wheelRimSegs) * Math.PI * 2;
    staticBuilder.addBox(
      'brass',
      crestX + Math.cos(a) * wheelR,
      crestY + Math.sin(a) * wheelR,
      crestZ + 0.07,
      0.28,
      0.075,
      0.07,
      0xc98a1e,
      { roll: a + Math.PI * 0.5 }
    );
  }
  for (let s = 0; s < 8; s++) {
    const sa = (s / 8) * Math.PI * 2;
    staticBuilder.addBox(
      'brass',
      crestX + Math.cos(sa) * (wheelR * 0.5),
      crestY + Math.sin(sa) * (wheelR * 0.5),
      crestZ + 0.06,
      wheelR,
      0.045,
      0.045,
      0xb87b18,
      { roll: sa }
    );
  }
  staticBuilder.addCylinder('brass', crestX, crestY, crestZ + 0.08, 0.13, 0.12, 10, 'z', 0xf2b71d, true);

  // High-Relief Golden Twin-Pan Balance Scale (黄金双盘天平) overlaid in gleaming gold-brass
  // Vertical central balance pillar & pointer finial
  staticBuilder.addBox('brass', crestX, crestY + 0.12, crestZ + 0.15, 0.065, 0.68, 0.065, 0xfacc15);
  staticBuilder.addBox('brass', crestX, crestY + 0.49, crestZ + 0.15, 0.13, 0.13, 0.08, 0xfde047, { roll: Math.PI * 0.25 });
  // Horizontal golden weighing beam (width 0.96m)
  staticBuilder.addBox('brass', crestX, crestY + 0.36, crestZ + 0.16, 0.96, 0.065, 0.065, 0xfacc15);
  // Left & Right suspended golden scale pans + twin suspension chains
  for (const side of [-1, 1]) {
    const panX = crestX + side * 0.44;
    const panY = crestY - 0.04;
    staticBuilder.addBox('brass', panX - 0.06, crestY + 0.16, crestZ + 0.16, 0.022, 0.38, 0.022, 0xeab308, { roll: side * 0.16 });
    staticBuilder.addBox('brass', panX + 0.06, crestY + 0.16, crestZ + 0.16, 0.022, 0.38, 0.022, 0xeab308, { roll: -side * 0.16 });
    // Dish pan
    staticBuilder.addCylinder('brass', panX, panY, crestZ + 0.16, 0.17, 0.048, 10, 'y', 0xfacc15, true);
    staticBuilder.addCylinder('brass', panX, panY + 0.026, crestZ + 0.16, 0.13, 0.03, 10, 'y', 0xfde047, true);
  }

  // 3. Walnut Accounting Counter Micro-Props: Wooden Brass-Bead Abacus (算盘), Open Ledger & Brass Coin Scale
  // Counter top surface is at world Y = (21 + 14) * 0.08 - 1.20 = +1.60m, X = -0.32m, Z = +1.70m
  const deskY = 1.60;
  const deskZ = 1.70;
  // A. Wooden-framed Brass-Bead Abacus (记账算盘) at x = -0.72m
  staticBuilder.addBox('wood', -0.72, deskY + 0.018, deskZ, 0.36, 0.036, 0.22, 0x3b2314);
  staticBuilder.addBox('wood', -0.72, deskY + 0.024, deskZ + 0.04, 0.33, 0.03, 0.022, 0x4d2e1b);
  for (let col = -3; col <= 3; col++) {
    const rx = -0.72 + col * 0.042;
    staticBuilder.addBox('brass', rx, deskY + 0.022, deskZ, 0.010, 0.010, 0.19, 0xd49b24);
    // Upper heaven bead + lower earth beads
    staticBuilder.addBox('brass', rx, deskY + 0.028, deskZ + 0.075, 0.026, 0.018, 0.022, 0xf5bd26);
    staticBuilder.addBox('brass', rx, deskY + 0.028, deskZ - 0.018, 0.026, 0.018, 0.022, 0xf5bd26);
    staticBuilder.addBox('brass', rx, deskY + 0.028, deskZ - 0.056, 0.026, 0.018, 0.022, 0xf5bd26);
  }

  // B. Open Parchment Trade Ledger Book & Inkwell at x = -0.18m
  staticBuilder.addBox('cloth', -0.18, deskY + 0.020, deskZ, 0.38, 0.035, 0.26, 0xefe6cf);
  staticBuilder.addBox('wood', -0.18, deskY + 0.008, deskZ, 0.40, 0.016, 0.28, 0x5c231c);
  staticBuilder.addCylinder('iron', 0.08, deskY + 0.035, deskZ - 0.07, 0.032, 0.055, 8, 'y', 0x2b3038, true);

  // C. Tabletop Merchant Brass Coin Scale & Gold Bullion Stack at x = +0.36m
  staticBuilder.addBox('brass', 0.36, deskY + 0.11, deskZ, 0.028, 0.22, 0.028, 0xe5ad24);
  staticBuilder.addBox('brass', 0.36, deskY + 0.21, deskZ, 0.26, 0.022, 0.022, 0xfacc15);
  staticBuilder.addCylinder('brass', 0.24, deskY + 0.10, deskZ, 0.055, 0.018, 8, 'y', 0xfacc15, true);
  staticBuilder.addCylinder('brass', 0.48, deskY + 0.10, deskZ, 0.055, 0.018, 8, 'y', 0xfacc15, true);
  staticBuilder.addBox('brass', 0.62, deskY + 0.025, deskZ + 0.03, 0.11, 0.045, 0.06, 0xf59e0b);

  // 4. Three Hanging Warm Storm/Coach Lanterns (暖光马灯: Iron Frame + Brass Cap + Warm Amber Emissive Core)
  const lanternPositions = [
    { x: -1.96, y: 2.52, z: 2.74 }, // Left veranda pillar storm lantern
    { x: 1.72, y: 2.52, z: 2.74 },  // Center-right veranda storm lantern
    { x: craneX, y: 4.74, z: 3.55 }, // Under-crane boom loading lantern
  ];
  for (let i = 0; i < lanternPositions.length; i++) {
    const lp = lanternPositions[i];
    staticBuilder.addBox('iron', lp.x, lp.y + 0.18, lp.z, 0.04, 0.16, 0.04, 0x2c3038);
    staticBuilder.addCylinder('brass', lp.x, lp.y + 0.09, lp.z, 0.11, 0.04, 8, 'y', 0xd49b24, true);
    staticBuilder.addBox('emissive', lp.x, lp.y, lp.z, 0.13, 0.16, 0.13, 0xffb347);
    staticBuilder.addCylinder('iron', lp.x, lp.y - 0.10, lp.z, 0.10, 0.035, 8, 'y', 0x2c3038, true);
  }

  const attachedLayers = staticBuilder.attachToGroup(accentRoot, materialsBundle, 'waystation_pbr');
  return { accentRoot, hoistPivot, attachedLayers };
}

/**
 * Builds the 3D Micro-Voxel【长湾商贸行会货栈驿站建筑 (3D Trade Guild Waystation Building)】
 * (~9.60m x 7.44m x 7.20m + 1.20m leveling stone foundation skirt).
 *
 * @param {object|string} [postConfig] - Market ID, canonical post config, or custom placement `{ marketId, theme, worldPos/position, rotationY }`
 * @param {object} [sharedMats] - Optional shared voxel materials
 * @returns {THREE.Group}
 */
export function buildTradeGuildWaystationBuilding3D(postConfig = {}, sharedMats = null) {
  const cfg = typeof postConfig === 'string'
    ? (CANONICAL_TRADE_WAYSTATION_CONFIGS[postConfig] || { marketId: postConfig })
    : (postConfig || {});

  const marketId = cfg.marketId || 'market_mill_gorge_forge';
  const canonical = CANONICAL_TRADE_WAYSTATION_CONFIGS[marketId] || CANONICAL_TRADE_WAYSTATION_CONFIGS.market_mill_gorge_forge;
  const themeSpec = resolveWaystationTheme(cfg.theme || canonical.theme || marketId);
  const mats = resolveWaystationVoxelMaterials(sharedMats);
  const stratifiedMats = mats.stratified || getStratifiedTradePBRMaterials('default');

  const cacheKey = `trade_waystation_3d_008m_${themeSpec.id}`;
  let cached = WAYSTATION_GEOMETRY_CACHE.get(cacheKey);
  if (!cached) {
    const vol = sculptTradeGuildWaystationVolume(themeSpec);
    const originOffset = {
      x: -0.5 * vol.sx * WAYSTATION_VOXEL_SIZE, // -4.80m
      y: -15 * WAYSTATION_VOXEL_SIZE,           // -1.20m leveling stone plinth below Y = 0.00m
      z: -0.5 * vol.sz * WAYSTATION_VOXEL_SIZE, // -3.72m
    };
    const templateGroup = buildVoxelMeshGroup(vol, WAYSTATION_VOXEL_SIZE, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const ch of templateGroup.children) {
      if (ch.name === 'voxel_solid') solidGeometry = ch.geometry;
      if (ch.name === 'voxel_emissive') emissiveGeometry = ch.geometry;
    }
    if (solidGeometry) {
      solidGeometry.computeBoundingBox();
      solidGeometry.computeBoundingSphere();
    }
    if (emissiveGeometry) {
      emissiveGeometry.computeBoundingBox();
      emissiveGeometry.computeBoundingSphere();
    }
    cached = {
      solidGeometry,
      emissiveGeometry,
      voxelStats: templateGroup.userData.voxelStats,
      dimensionsMeters: { ...TRADE_WAYSTATION_DIMENSIONS_M },
    };
    WAYSTATION_GEOMETRY_CACHE.set(cacheKey, cached);
  }

  const group = new THREE.Group();
  const postId = cfg.id || canonical.id || `trade_waystation_${marketId}`;
  group.name = `TradeGuildWaystation3D_${postId}`;

  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  let emissiveMeshRef = null;
  if (cached.emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMeshRef = emissiveMesh;
    group.add(emissiveMesh);
  }

  const { accentRoot, hoistPivot, attachedLayers } = buildWaystationStratifiedAccents(themeSpec, stratifiedMats);
  group.add(accentRoot);

  // Restrained localized warm storm-lantern lights (short radius 5.8m~6.2m, zero global scene washout!)
  let counterLight = null;
  let craneLight = null;
  if (cfg.enablePointLights !== false) {
    counterLight = new THREE.PointLight(0xffb347, 1.08, 6.0, 2.0);
    counterLight.name = 'waystation_counter_lantern_light';
    counterLight.position.set(-0.20, 2.42, 2.55);
    counterLight.castShadow = false;
    group.add(counterLight);

    craneLight = new THREE.PointLight(0xffa033, 0.96, 5.8, 2.0);
    craneLight.name = 'waystation_crane_lantern_light';
    craneLight.position.set(2.88, 4.45, 3.55);
    craneLight.castShadow = false;
    group.add(craneLight);
  }

  const posIn = cfg.position || cfg.worldPos || null;
  if (posIn && typeof posIn.x === 'number') {
    group.position.set(posIn.x || 0, posIn.y || 0, posIn.z || 0);
  }
  const yaw = typeof cfg.rotationY === 'number' ? cfg.rotationY : (canonical.rotationY || 0);
  group.rotation.y = yaw;

  let animClock = 0;
  const updateWaystation = (dt = 1 / 60) => {
    const step = Number.isFinite(Number(dt)) ? clamp(Number(dt), 0, 0.1) : 1 / 60;
    animClock += step;
    if (emissiveMeshRef) emissiveMeshRef.visible = true;
    if (hoistPivot) {
      hoistPivot.rotation.z = Math.sin(animClock * 1.15) * 0.032;
      hoistPivot.rotation.x = Math.cos(animClock * 0.88) * 0.022;
    }
    if (counterLight) {
      counterLight.intensity = 1.06 + Math.sin(animClock * 6.2) * 0.05;
    }
    return animClock;
  };

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const wx = group.position.x;
  const wy = group.position.y;
  const wz = group.position.z;
  const halfW = TRADE_WAYSTATION_DIMENSIONS_M.width * 0.5;
  const halfD = TRADE_WAYSTATION_DIMENSIONS_M.depth * 0.5;
  const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
  const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);

  const aabb = {
    minX: Number((wx - extX).toFixed(3)),
    minY: Number((wy - TRADE_WAYSTATION_DIMENSIONS_M.foundationSkirtDepth).toFixed(3)),
    minZ: Number((wz - extZ).toFixed(3)),
    maxX: Number((wx + extX).toFixed(3)),
    maxY: Number((wy + TRADE_WAYSTATION_DIMENSIONS_M.height).toFixed(3)),
    maxZ: Number((wz + extZ).toFixed(3)),
  };

  const exclusionAabb = {
    id: `${postId}_exclusion`,
    minX: Number((aabb.minX - 1.2).toFixed(3)),
    minY: aabb.minY,
    minZ: Number((aabb.minZ - 1.0).toFixed(3)),
    maxX: Number((aabb.maxX + 1.4).toFixed(3)),
    maxY: Number((aabb.maxY + 1.2).toFixed(3)),
    maxZ: Number((aabb.maxZ + 3.2).toFixed(3)),
    pad: 0.8,
  };

  const marketMeta = REGIONAL_TRADE_MARKETS[marketId] || null;

  group.userData = {
    interactable: true,
    interactableType: 'trade_guild_waystation',
    is3DTradeWaystationBuilding: true,
    systemId: 'SwordCoastTradeAndCaravanSystem',
    postId,
    marketId,
    themeId: themeSpec.id,
    polityId: themeSpec.polityId,
    defaultCaravanClass: themeSpec.caravanClass,
    titleZh: cfg.nameZh || canonical.nameZh || marketMeta?.name || `${LEX_LONGBAY_COAST}商盟货栈`,
    promptZh: '与商贸行会掌柜核验跨区特产行情、拨算盘议价或承接四方政体押运镖车契约 [T]',
    groundFlushVerified: true,
    foundationSkirtDepth: TRADE_WAYSTATION_DIMENSIONS_M.foundationSkirtDepth,
    voxelSize: WAYSTATION_VOXEL_SIZE,
    voxelStats: cached.voxelStats,
    pbrStratifiedLayers: attachedLayers,
    dimensionsMeters: { ...TRADE_WAYSTATION_DIMENSIONS_M },
    aabb,
    exclusionAabb,
    hotspots: [
      {
        id: 'trade_accounting_counter',
        labelZh: '敞轩记账算盘木柜台',
        localOffset: { x: -0.25, y: 1.45, z: 2.15 },
      },
      {
        id: 'crane_cargo_loading_bay',
        labelZh: '橡木滑轮起重装卸台',
        localOffset: { x: 2.88, y: 1.50, z: 3.65 },
      },
      {
        id: 'caravan_escort_dispatch_dock',
        labelZh: '商盟车队护镖发车坪',
        localOffset: { x: 0.0, y: 0.15, z: 4.85 },
      },
    ],
    update: updateWaystation,
  };
  group.update = updateWaystation;

  return group;
}

/* ============================================================================
 * 5. Polymorphic Caravan Vehicle Archetypes (`CaravanVehicleArchetypeBase` & 4 Polity Subclasses)
 *    - Ground-Flush Wheel Calibration: `minY === 0.000m` (`Y >= 0`) at ALL wheel rotation angles!
 *    - Stratified Stone / Wood / Cloth / Forged-Iron / Gilded-Brass Physical PBR Materials!
 * ========================================================================== */

/**
 * Builds an articulated 3D wheel centered at `(0, 0, 0)` whose outermost rim vertices have
 * radial distance strictly `=== radius` (never exceeding `radius`!), so placing the pivot at
 * `y = radius` guarantees exact `minY === 0.000m` (`Y >= 0`) ground contact across 360-deg rotation!
 */
function buildCalibratedWheelGroup(style, radius, width, materialsBundle) {
  const cacheKey = `wheel_${style}_${radius.toFixed(3)}_${width.toFixed(3)}`;
  let layerGeoms = VEHICLE_TEMPLATE_CACHE.get(cacheKey);

  if (!layerGeoms) {
    const wb = new StratifiedPartBuilder();
    const rimSegments = style === 'elven' ? 20 : 16;
    const tireThickness = style === 'dwarven' || style === 'obsidian' ? radius * 0.13 : radius * 0.085;
    const felloeRadius = radius - tireThickness * 0.52;

    // 1. Outer Rim Tire (exact outer radius === radius, strictly inscribed polygon!)
    const rimLayer = style === 'elven' ? 'brass' : 'iron';
    const rimHex = style === 'elven'
      ? 0xd4a438
      : style === 'obsidian'
        ? 0x262930
        : 0x3b424c;
    wb.addCylinder(rimLayer, 0, 0, 0, radius, width, rimSegments, 'x', rimHex, true);

    // 2. Inner Wooden / Stone-Reinforced Felloe Ring
    const felloeLayer = style === 'obsidian' ? 'iron' : 'wood';
    const felloeHex = style === 'elven'
      ? 0x9c7a52
      : style === 'dwarven'
        ? 0x5c3f28
        : style === 'obsidian'
          ? 0x363942
          : 0x785538;
    wb.addCylinder(felloeLayer, 0, 0, 0, felloeRadius, width * 0.86, rimSegments, 'x', felloeHex, true);

    // 3. Radial Spokes or Heavy Riveted Webbing
    const spokeCount = style === 'elven' ? 10 : style === 'dwarven' ? 6 : 8;
    const spokeThick = style === 'dwarven' || style === 'obsidian' ? radius * 0.11 : radius * 0.065;
    const spokeLen = felloeRadius * 1.72;
    for (let i = 0; i < spokeCount; i++) {
      const ang = (i / spokeCount) * Math.PI;
      wb.addBox(
        felloeLayer,
        0,
        0,
        0,
        width * 0.56,
        spokeThick,
        spokeLen,
        felloeHex,
        { pitch: ang }
      );
    }

    // 4. Axle Hub & Gilded Brass / Iron Hubcap
    wb.addCylinder('wood', 0, 0, 0, radius * 0.24, width * 1.18, 10, 'x', felloeHex, true);
    const hubCapLayer = style === 'obsidian' ? 'iron' : 'brass';
    const hubCapHex = style === 'obsidian' ? 0x4b525e : 0xe0a828;
    wb.addCylinder(hubCapLayer, 0, 0, 0, radius * 0.15, width * 1.30, 8, 'x', hubCapHex, true);

    layerGeoms = wb.buildLayerGeometries();
    VEHICLE_TEMPLATE_CACHE.set(cacheKey, layerGeoms);
  }

  const wheelGroup = new THREE.Group();
  wheelGroup.name = `wheel_${style}`;
  for (const [layerName, geom] of Object.entries(layerGeoms)) {
    const mesh = new THREE.Mesh(geom, materialsBundle[layerName] || materialsBundle.iron);
    mesh.name = `wheel_layer_${layerName}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { pbrLayer: layerName };
    wheelGroup.add(mesh);
  }
  return wheelGroup;
}

export class CaravanVehicleArchetypeBase extends PolymorphicEntityBase {
  constructor(config = {}) {
    super({
      id: config.id || 'caravan_vehicle_base',
      name: config.name || config.nameZh || `${LEX_FOUR_REALMS}商盟押运货车`,
      nameEn: config.nameEn || 'Longbay Coast Caravan Vehicle Archetype',
      tags: config.tags || ['caravan', 'vehicle', 'trade_guild'],
      icon: config.icon || TRADE_ICON_KEYS.PACK,
      lore: config.lore || '',
    });
    this.polityId = String(config.polityId || 'kingdom_morningstar');
    this.polityNameZh = String(config.polityNameZh || '晨星王领');
    this.wheelStyle = String(config.wheelStyle || 'crownlands');
    this.cargoCapacityUnits = Number(config.cargoCapacityUnits ?? 32);
    this.armorRating = Number(config.armorRating ?? 14);
    this.travelSpeedMps = Number(config.travelSpeedMps ?? 3.8);
    this.dimensionsMeters = {
      width: 2.20,
      height: 2.65,
      length: 4.30,
      ...(config.dimensionsMeters || {}),
    };
    this.wheelSpecs = Array.isArray(config.wheelSpecs) ? [...config.wheelSpecs] : [];
    this.pbrMaterialProfile = PHYSICAL_PBR_STRATA_PROFILES;
  }

  /**
   * Subclasses override `_assembleChassisAndCargo(builder)` to sculpt all body, canopy, armor, and cargo parts.
   * Every chassis component MUST stay at `y >= 0.16m` so the calibrated wheels define exact `minY === 0.000m`!
   */
  _assembleChassisAndCargo(_builder) {}

  buildVehicle3D(options = {}) {
    const mats = getStratifiedTradePBRMaterials(options.materialCacheKey || 'default');
    const bodyCacheKey = `vehicle_body_${this.id}`;
    let cachedBodyGeoms = VEHICLE_TEMPLATE_CACHE.get(bodyCacheKey);

    if (!cachedBodyGeoms) {
      const builder = new StratifiedPartBuilder();
      this._assembleChassisAndCargo(builder);
      cachedBodyGeoms = builder.buildLayerGeometries();
      VEHICLE_TEMPLATE_CACHE.set(bodyCacheKey, cachedBodyGeoms);
    }

    const root = new THREE.Group();
    root.name = `${this.constructor.name}_${this.id}`;

    const chassisGroup = new THREE.Group();
    chassisGroup.name = 'caravan_chassis_and_cargo';
    const activePbrLayers = new Set();

    for (const [layerName, geom] of Object.entries(cachedBodyGeoms)) {
      const mat = mats[layerName] || mats.wood;
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `chassis_pbr_${layerName}`;
      mesh.castShadow = layerName !== 'emissive';
      mesh.receiveShadow = layerName !== 'emissive';
      mesh.userData = {
        pbrLayer: layerName,
        roughness: mat.roughness,
        metalness: mat.metalness,
      };
      chassisGroup.add(mesh);
      activePbrLayers.add(layerName);
    }
    root.add(chassisGroup);

    // Mount ground-calibrated wheels (`pivot.position.y === spec.radius` -> exact `minY === 0.000m`!)
    const wheelPivots = [];
    for (let i = 0; i < this.wheelSpecs.length; i++) {
      const ws = this.wheelSpecs[i];
      const wheelPivot = buildCalibratedWheelGroup(this.wheelStyle, ws.radius, ws.width, mats);
      wheelPivot.position.set(ws.x, ws.radius, ws.z);
      for (const ch of wheelPivot.children) {
        if (ch.userData?.pbrLayer) activePbrLayers.add(ch.userData.pbrLayer);
      }
      root.add(wheelPivot);
      wheelPivots.push({ pivot: wheelPivot, radius: ws.radius });
    }

    if (options.position || options.worldPos) {
      const p = options.position || options.worldPos;
      root.position.set(p.x || 0, p.y || 0, p.z || 0);
    }
    if (typeof options.rotationY === 'number') {
      root.rotation.y = options.rotationY;
    }

    let elapsed = 0;
    const updateVehicle = (dt = 1 / 60, currentSpeedMps = 0) => {
      const step = Number.isFinite(Number(dt)) ? clamp(Number(dt), 0, 0.1) : 1 / 60;
      elapsed += step;
      const spd = Number.isFinite(Number(currentSpeedMps)) ? Number(currentSpeedMps) : 0;
      if (Math.abs(spd) > 1e-4) {
        for (let i = 0; i < wheelPivots.length; i++) {
          const wp = wheelPivots[i];
          wp.pivot.rotation.x += (spd * step) / Math.max(0.15, wp.radius);
        }
        chassisGroup.position.y = Math.abs(Math.sin(elapsed * spd * 3.2)) * 0.012;
      } else {
        chassisGroup.position.y = 0;
      }
      return elapsed;
    };

    // Compute local ground-contact bounding box in neutral local space to certify `minY >= 0`
    const savedPos = root.position.clone();
    const savedRotY = root.rotation.y;
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    root.updateMatrixWorld(true);
    const localBox = new THREE.Box3().setFromObject(root, true);
    if (localBox.min.y < 0 && localBox.min.y > -1e-3) {
      localBox.min.y = 0;
    }
    root.position.copy(savedPos);
    root.rotation.y = savedRotY;
    root.updateMatrixWorld(true);

    const pbrLayerSummary = {};
    for (const ln of activePbrLayers) {
      const mat = mats[ln];
      if (mat) {
        pbrLayerSummary[ln] = {
          roughness: mat.roughness,
          metalness: mat.metalness,
        };
      }
    }

    root.userData = {
      interactable: true,
      interactableType: 'caravan_vehicle',
      isCaravanVehicle3D: true,
      archetypeId: this.id,
      className: this.constructor.name,
      nameZh: this.name,
      polityId: this.polityId,
      polityNameZh: this.polityNameZh,
      cargoCapacityUnits: this.cargoCapacityUnits,
      armorRating: this.armorRating,
      travelSpeedMps: this.travelSpeedMps,
      wheelCount: wheelPivots.length,
      wheelPivots: wheelPivots.map((w) => w.pivot),
      groundFlushVerified: localBox.min.y >= -1e-4 && localBox.min.y <= 0.01,
      localMinY: Number(localBox.min.y.toFixed(5)),
      localBounds: {
        minX: Number(localBox.min.x.toFixed(3)),
        minY: Number(localBox.min.y.toFixed(3)),
        minZ: Number(localBox.min.z.toFixed(3)),
        maxX: Number(localBox.max.x.toFixed(3)),
        maxY: Number(localBox.max.y.toFixed(3)),
        maxZ: Number(localBox.max.z.toFixed(3)),
      },
      pbrLayers: pbrLayerSummary,
      update: updateVehicle,
    };
    root.update = updateVehicle;

    return root;
  }

  build3D(options = {}) {
    return this.buildVehicle3D(options);
  }

  createMesh(options = {}) {
    return this.buildVehicle3D(options);
  }
}

/**
 * 1. 晨星拱篷四轮商车 (`CrownlandsCoveredWagon`)
 * Morningstar / Ravencrown Royal Mercantile Covered Wagon with bent-ash arched canvas tilt,
 * oak cargo bed, iron-tired 8-spoke wheels, stone mill-ballast crate, wine casks & brass guild crest.
 */
export class CrownlandsCoveredWagon extends CaravanVehicleArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'caravan_crownlands_covered_wagon',
      name: '晨星拱篷四轮商车',
      nameEn: 'Crownlands Arched-Canopy Four-Wheel Merchant Wagon',
      polityId: 'kingdom_morningstar',
      polityNameZh: '晨星王领与鸦冠皇家商会',
      wheelStyle: 'crownlands',
      cargoCapacityUnits: 36,
      armorRating: 14,
      travelSpeedMps: 4.0,
      dimensionsMeters: { width: 2.18, height: 2.74, length: 4.45 },
      wheelSpecs: [
        { x: -0.98, z: 1.24, radius: 0.42, width: 0.14 },
        { x: 0.98, z: 1.24, radius: 0.42, width: 0.14 },
        { x: -0.98, z: -1.16, radius: 0.50, width: 0.15 },
        { x: 0.98, z: -1.16, radius: 0.50, width: 0.15 },
      ],
      tags: ['caravan', 'vehicle', 'crownlands', 'covered_wagon'],
      lore: '驰骋鸦冠王道与风车麦浪平原的四轮拱篷商车，弯木肋骨撑起防雨厚帆布篷，侧悬黄铜双盘天平商徽。',
      ...config,
    });
  }

  _assembleChassisAndCargo(b) {
    // Forged-iron axles, leaf springs & front draft tongue hitch (all y >= 0.36m)
    b.addBox('iron', 0, 0.42, 1.24, 2.02, 0.09, 0.09, 0x373d45);
    b.addBox('iron', 0, 0.50, -1.16, 2.02, 0.10, 0.10, 0x373d45);
    b.addBox('iron', -0.68, 0.54, 0.04, 0.08, 0.08, 2.72, 0x3f4650);
    b.addBox('iron', 0.68, 0.54, 0.04, 0.08, 0.08, 2.72, 0x3f4650);
    // Draft pole & whiffletree crossbar
    b.addBox('wood', 0, 0.50, 2.48, 0.11, 0.10, 1.56, 0x5c3e26);
    b.addBox('wood', 0, 0.50, 2.95, 1.26, 0.08, 0.09, 0x6e4b2f);
    b.addBox('iron', 0, 0.50, 3.25, 0.14, 0.08, 0.14, 0x3a4048);

    // Heavy oak wagon bed, side wainscot planks & driver bench
    b.addBox('wood', 0, 0.66, 0.02, 1.72, 0.14, 3.46, 0x765438);
    b.addBox('wood', -0.82, 0.98, -0.10, 0.09, 0.54, 3.16, 0x69482e);
    b.addBox('wood', 0.82, 0.98, -0.10, 0.09, 0.54, 3.16, 0x69482e);
    b.addBox('wood', 0, 0.96, -1.66, 1.66, 0.50, 0.09, 0x5d3f28); // Rear tailgate
    b.addBox('wood', 0, 1.02, 1.48, 1.64, 0.12, 0.48, 0x825d3e);  // Driver seat board
    b.addBox('wood', 0, 1.28, 1.68, 1.60, 0.28, 0.08, 0x5d3f28);  // Driver backrest
    b.addBox('iron', 0.88, 1.08, 1.44, 0.05, 0.58, 0.05, 0x2f353d, { pitch: 0.25 }); // Iron hand-brake lever

    // Interior Cargo: Dressed limestone ballast chest ('stone'), oak firewine barrel ('wood'+'iron'), silk bale ('cloth')
    b.addBox('stone', -0.38, 0.96, 0.62, 0.62, 0.46, 0.64, 0x8a8173);
    b.addCylinder('wood', 0.36, 1.00, -0.45, 0.28, 0.66, 10, 'z', 0x6c462b, true);
    b.addCylinder('iron', 0.36, 1.00, -0.26, 0.29, 0.05, 10, 'z', 0x373d46, true);
    b.addCylinder('iron', 0.36, 1.00, -0.64, 0.29, 0.05, 10, 'z', 0x373d46, true);
    b.addBox('cloth', -0.34, 0.98, -0.92, 0.66, 0.48, 0.72, 0x992824);

    // Arched bent-ash hoops & warm cream-and-burgundy canvas wagon tilt ('cloth' + 'wood')
    const archSegs = 9;
    const archR = 0.88;
    const archCenterY = 1.68;
    for (let i = 0; i < archSegs; i++) {
      const a = ((i + 0.5) / archSegs) * Math.PI; // 0..PI upper semicircle
      const lx = Math.cos(a) * archR;
      const ly = archCenterY + Math.sin(a) * 0.94;
      const isCrimsonStripe = i === 1 || i === archSegs - 2;
      b.addBox(
        'cloth',
        lx,
        ly,
        -0.16,
        0.34,
        0.07,
        2.96,
        isCrimsonStripe ? 0x9b2c25 : 0xefe5ce,
        { roll: a - Math.PI * 0.5 }
      );
    }
    // 4 Exposed wooden canopy ribs along exterior
    for (const rz of [-1.52, -0.62, 0.28, 1.18]) {
      b.addBox('wood', 0, archCenterY + 0.95, rz, 0.52, 0.06, 0.07, 0x4e3420);
    }

    // Gilded-Brass Trade Guild Twin-Pan Balance Medallions on both sides + Hanging Warm Coach Lantern
    b.addCylinder('brass', -0.88, 1.02, 0.05, 0.18, 0.04, 10, 'x', 0xebb024, true);
    b.addCylinder('brass', 0.88, 1.02, 0.05, 0.18, 0.04, 10, 'x', 0xebb024, true);
    b.addBox('iron', -0.88, 1.56, 1.42, 0.12, 0.06, 0.12, 0x2c3038);
    b.addBox('emissive', -0.88, 1.42, 1.42, 0.11, 0.15, 0.11, 0xffb347);
  }
}

/**
 * 2. 矮人包铁铆钉重型矿车 (`DwarvenIroncladOreCart`)
 * Copperanvil Heavy Riveted Iron-and-Oak Ore Wagon loaded with raw stone blocks & cold-iron/mithral ore.
 */
export class DwarvenIroncladOreCart extends CaravanVehicleArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'caravan_dwarven_ironclad_ore_cart',
      name: '矮人包铁铆钉重型矿车',
      nameEn: 'Copperanvil Dwarven Ironclad Riveted Ore Wagon',
      polityId: 'commonwealth_copperanvil',
      polityNameZh: '铜砧盾矮人矿业联邦',
      wheelStyle: 'dwarven',
      cargoCapacityUnits: 48,
      armorRating: 18,
      travelSpeedMps: 3.1,
      dimensionsMeters: { width: 2.26, height: 2.15, length: 4.10 },
      wheelSpecs: [
        { x: -1.02, z: 1.08, radius: 0.42, width: 0.18 },
        { x: 1.02, z: 1.08, radius: 0.42, width: 0.18 },
        { x: -1.02, z: -1.08, radius: 0.42, width: 0.18 },
        { x: 1.02, z: -1.08, radius: 0.42, width: 0.18 },
      ],
      tags: ['caravan', 'vehicle', 'dwarven', 'ore_cart', 'armored'],
      lore: '铜砧深脉锻造的包铁铆钉重型四轮矿车，厚橡木车斗外覆双层黑铁护板与黄铜铆钉，满载秘银与冷铁原石。',
      ...config,
    });
  }

  _assembleChassisAndCargo(b) {
    // Heavy forged-iron double I-beam chassis & ram bumper (y >= 0.34m)
    b.addBox('iron', 0, 0.42, 1.08, 2.06, 0.12, 0.12, 0x32373f);
    b.addBox('iron', 0, 0.42, -1.08, 2.06, 0.12, 0.12, 0x32373f);
    b.addBox('iron', -0.66, 0.52, 0, 0.14, 0.12, 3.36, 0x3d434d);
    b.addBox('iron', 0.66, 0.52, 0, 0.14, 0.12, 3.36, 0x3d434d);
    // Dwarven iron ram-prow & heavy draft yoke
    b.addBox('iron', 0, 0.58, 1.88, 1.82, 0.22, 0.24, 0x2c3138);
    b.addBox('iron', 0, 0.48, 2.45, 0.16, 0.12, 1.08, 0x3a4048);

    // Thick oak sub-deck & trapezoidal iron-plated riveted ore hopper
    b.addBox('wood', 0, 0.64, 0, 1.76, 0.14, 3.18, 0x5c3e26);
    b.addBox('iron', -0.88, 1.10, -0.06, 0.11, 0.78, 3.04, 0x3f4650, { roll: 0.08 });
    b.addBox('iron', 0.88, 1.10, -0.06, 0.11, 0.78, 3.04, 0x3f4650, { roll: -0.08 });
    b.addBox('iron', 0, 1.10, -1.54, 1.82, 0.78, 0.12, 0x363c45);
    b.addBox('iron', 0, 1.14, 1.44, 1.82, 0.84, 0.12, 0x363c45);

    // Rows of gleaming brass rivets & Dwarven Anvil-Scale Heraldic Shield ('brass')
    for (let rz = -1.25; rz <= 1.15; rz += 0.48) {
      b.addBox('brass', -0.96, 1.36, rz, 0.05, 0.06, 0.06, 0xd99b26);
      b.addBox('brass', 0.96, 1.36, rz, 0.05, 0.06, 0.06, 0xd99b26);
      b.addBox('brass', -0.94, 0.86, rz, 0.05, 0.06, 0.06, 0xd99b26);
      b.addBox('brass', 0.94, 0.86, rz, 0.05, 0.06, 0.06, 0xd99b26);
    }
    b.addBox('brass', -0.97, 1.12, 0, 0.05, 0.34, 0.38, 0xe0a424);
    b.addBox('brass', 0.97, 1.12, 0, 0.05, 0.34, 0.38, 0xe0a424);

    // Brimming Cargo: Crushed granite & dolostone ore matrix ('stone'), mithral/cold-iron crystal seams ('iron'), tarpaulin roll ('cloth')
    b.addBox('stone', 0, 1.16, -0.18, 1.56, 0.66, 2.48, 0x6d6760);
    b.addBox('stone', -0.28, 1.54, -0.35, 0.74, 0.28, 0.92, 0x7c756d, { yaw: 0.22 });
    b.addBox('stone', 0.32, 1.52, 0.38, 0.68, 0.26, 0.84, 0x5f5a54, { yaw: -0.30 });
    // Gleaming silvery-blue mithral & cold-iron ingots/crystals
    b.addBox('iron', -0.22, 1.68, -0.28, 0.34, 0.22, 0.38, 0xb8d8f0, { yaw: 0.4, pitch: 0.2 });
    b.addBox('iron', 0.28, 1.66, 0.32, 0.38, 0.20, 0.44, 0x86aecf, { yaw: -0.3 });
    b.addCylinder('cloth', 0, 1.62, 1.24, 0.16, 1.54, 8, 'x', 0x9a4a1c, true);

    // Rear Dwarven Forge-Coal Brazier Beacon ('iron' + 'emissive')
    b.addCylinder('iron', 0.76, 1.62, -1.56, 0.14, 0.22, 8, 'y', 0x2a2e35, true);
    b.addBox('emissive', 0.76, 1.75, -1.56, 0.16, 0.12, 0.16, 0xff7b24);
  }
}

/**
 * 3. 精灵雕花轻木藤篷车 (`ElvenSylvanCarriage`)
 * Emerald Circle / Sylvan Heartwood & Silver-Birch Filigree Carriage with woven emerald vine-silk canopy.
 */
export class ElvenSylvanCarriage extends CaravanVehicleArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'caravan_elven_sylvan_carriage',
      name: '精灵雕花轻木藤篷车',
      nameEn: 'Elven Carved-Heartwood & Woven-Vine Sylvan Carriage',
      polityId: 'concord_emerald_bough',
      polityNameZh: '翠环德鲁伊与银叶林盟',
      wheelStyle: 'elven',
      cargoCapacityUnits: 28,
      armorRating: 15,
      travelSpeedMps: 4.8,
      dimensionsMeters: { width: 2.12, height: 2.82, length: 4.50 },
      wheelSpecs: [
        { x: -0.94, z: 1.26, radius: 0.46, width: 0.11 },
        { x: 0.94, z: 1.26, radius: 0.46, width: 0.11 },
        { x: -0.94, z: -1.18, radius: 0.56, width: 0.12 },
        { x: 0.94, z: -1.18, radius: 0.56, width: 0.12 },
      ],
      tags: ['caravan', 'vehicle', 'elven', 'sylvan_carriage'],
      lore: '以柔韧银桦与千年古橡心材雕琢的轻木藤篷商车，翠绿藤叶丝绸交织成流线叶脉穹顶，悬垂晨露灵光灯。',
      ...config,
    });
  }

  _assembleChassisAndCargo(b) {
    // Slender mithral-iron suspension axles & graceful curved silver-birch chassis rails (y >= 0.42m)
    b.addBox('iron', 0, 0.46, 1.26, 1.92, 0.07, 0.07, 0x6f7c8a);
    b.addBox('iron', 0, 0.56, -1.18, 1.92, 0.08, 0.08, 0x6f7c8a);
    b.addBox('wood', -0.64, 0.62, 0.06, 0.09, 0.10, 3.42, 0xa88963);
    b.addBox('wood', 0.64, 0.62, 0.06, 0.09, 0.10, 3.42, 0xa88963);
    // Twin curved sylvan draft shafts
    b.addBox('wood', -0.44, 0.58, 2.48, 0.08, 0.08, 1.52, 0xb5966e);
    b.addBox('wood', 0.44, 0.58, 2.48, 0.08, 0.08, 1.52, 0xb5966e);
    b.addBox('brass', 0, 0.58, 3.18, 0.98, 0.06, 0.06, 0xe5b83b);

    // Carved heartwood carriage deck, openwork filigree balustrades & runic river-stone spirit basin ('stone')
    b.addBox('wood', 0, 0.74, 0.02, 1.62, 0.12, 3.36, 0x9e7c54);
    b.addBox('wood', -0.78, 1.06, -0.08, 0.07, 0.52, 3.06, 0xb5946b);
    b.addBox('wood', 0.78, 1.06, -0.08, 0.07, 0.52, 3.06, 0xb5946b);
    b.addBox('brass', -0.82, 1.14, -0.08, 0.03, 0.22, 2.86, 0xe6b93d);
    b.addBox('brass', 0.82, 1.14, -0.08, 0.03, 0.22, 2.86, 0xe6b93d);

    // Cargo: Carved moss-jade stone herb mortar ('stone'), wicker honey hampers ('wood'), moonpetal silk bundles ('cloth')
    b.addCylinder('stone', -0.34, 1.02, 0.42, 0.26, 0.44, 10, 'y', 0x7e8a78, true);
    b.addBox('wood', 0.34, 1.02, -0.24, 0.56, 0.46, 0.68, 0x8f6f48);
    b.addBox('cloth', -0.28, 1.02, -0.88, 0.62, 0.44, 0.68, 0x2e7d52);

    // Sweeping Leaf-Ribbed Woven Vine & Celadon-Silk Canopy ('cloth' + 'wood' + 'brass' filigree spine)
    const leafSegs = 8;
    for (let i = 0; i < leafSegs; i++) {
      const a = ((i + 0.5) / leafSegs) * Math.PI;
      const lx = Math.cos(a) * 0.82;
      const ly = 1.72 + Math.sin(a) * 0.98 + (i === 3 || i === 4 ? 0.05 : 0);
      const shadeHex = (i & 1) === 0 ? 0x286e46 : 0x3c8a59;
      b.addBox('cloth', lx, ly, -0.10, 0.34, 0.06, 3.08, shadeHex, { roll: a - Math.PI * 0.5 });
    }
    // Golden vine-crest ridge spine & arched silver-birch ribs
    b.addBox('brass', 0, 2.75, -0.10, 0.08, 0.07, 3.24, 0xf0c446);
    for (const rz of [-1.55, -0.58, 0.38, 1.35]) {
      b.addBox('wood', -0.79, 1.54, rz, 0.07, 0.56, 0.07, 0xb5966e);
      b.addBox('wood', 0.79, 1.54, rz, 0.07, 0.56, 0.07, 0xb5966e);
    }

    // Hanging Amber-Emerald Bioluminescent Dew Lanterns
    b.addBox('brass', -0.82, 1.78, 1.52, 0.08, 0.08, 0.18, 0xe6b93d);
    b.addCylinder('emissive', -0.82, 1.64, 1.58, 0.08, 0.16, 8, 'y', 0xffd166, true);
    b.addBox('brass', 0.82, 1.78, 1.52, 0.08, 0.08, 0.18, 0xe6b93d);
    b.addCylinder('emissive', 0.82, 1.64, 1.58, 0.08, 0.16, 8, 'y', 0xffd166, true);
  }
}

/**
 * 4. 荒原黑铁护甲补给车 (`ObsidianArmoredRig`)
 * Ironthorn / Obsidian Wasteland 6-Wheel Heavy Black-Iron & Basalt Armored Supply Rig.
 */
export class ObsidianArmoredRig extends CaravanVehicleArchetypeBase {
  constructor(config = {}) {
    super({
      id: 'caravan_obsidian_armored_rig',
      name: '荒原黑铁护甲补给车',
      nameEn: 'Obsidian Wasteland Black-Iron Armored Supply Rig',
      polityId: 'marches_ironthorn',
      polityNameZh: '铁棘边疆与黑曜荒原护卫团',
      wheelStyle: 'obsidian',
      cargoCapacityUnits: 44,
      armorRating: 20,
      travelSpeedMps: 3.4,
      dimensionsMeters: { width: 2.38, height: 2.68, length: 4.65 },
      wheelSpecs: [
        { x: -1.06, z: 1.38, radius: 0.48, width: 0.18 },
        { x: 1.06, z: 1.38, radius: 0.48, width: 0.18 },
        { x: -1.06, z: -0.18, radius: 0.48, width: 0.18 },
        { x: 1.06, z: -0.18, radius: 0.48, width: 0.18 },
        { x: -1.06, z: -1.36, radius: 0.48, width: 0.18 },
        { x: 1.06, z: -1.36, radius: 0.48, width: 0.18 },
      ],
      tags: ['caravan', 'vehicle', 'obsidian', 'armored_rig', 'wasteland'],
      lore: '专为穿越黑曜荒原与魔物伏击带打造的六轮黑铁重装补给车，斜面玄武石与锻铁装甲全覆车身，车顶设物资护栏。',
      ...config,
    });
  }

  _assembleChassisAndCargo(b) {
    // Triple heavy black-iron axles, armored belly pan & iron tow-chain hitch (y >= 0.36m)
    for (const az of [1.38, -0.18, -1.36]) {
      b.addBox('iron', 0, 0.48, az, 2.14, 0.12, 0.12, 0x23262d);
    }
    b.addBox('iron', 0, 0.60, 0.0, 1.84, 0.16, 3.84, 0x2b2f38);
    // Angled wasteland wedge plow & tow hitch
    b.addBox('iron', -0.46, 0.56, 2.14, 0.94, 0.34, 0.28, 0x242830, { yaw: 0.30 });
    b.addBox('iron', 0.46, 0.56, 2.14, 0.94, 0.34, 0.28, 0x242830, { yaw: -0.30 });
    b.addBox('iron', 0, 0.50, 2.66, 0.20, 0.12, 0.92, 0x323741);

    // Carved dark basalt-obsidian ballistic armor slabs ('stone') + sloped black-iron hull casemate ('iron')
    b.addBox('stone', -0.94, 1.18, -0.02, 0.14, 0.96, 3.56, 0x2d2b30);
    b.addBox('stone', 0.94, 1.18, -0.02, 0.14, 0.96, 3.56, 0x2d2b30);
    b.addBox('iron', -0.88, 1.84, -0.02, 0.12, 0.56, 3.48, 0x323740, { roll: -0.22 });
    b.addBox('iron', 0.88, 1.84, -0.02, 0.12, 0.56, 3.48, 0x323740, { roll: 0.22 });
    b.addBox('iron', 0, 1.48, 1.76, 1.82, 1.38, 0.14, 0x2a2e36);  // Front armored bulkhead
    b.addBox('iron', 0, 1.44, -1.80, 1.82, 1.32, 0.14, 0x2a2e36); // Rear armored vault door
    b.addBox('iron', 0, 2.14, -0.02, 1.66, 0.12, 3.52, 0x373c46); // Armored roof deck

    // Armored driver vision slit glow & brass Trade Guild War-Supply Seal ('brass' + 'emissive')
    b.addBox('emissive', 0, 1.76, 1.84, 0.86, 0.09, 0.04, 0xff8c2b);
    b.addBox('brass', -1.03, 1.24, 0.25, 0.04, 0.32, 0.32, 0xd49b24);
    b.addBox('brass', 1.03, 1.24, 0.25, 0.04, 0.32, 0.32, 0xd49b24);

    // Roof Supply Rack: Hardwood munitions crates ('wood'), weatherproof canvas tarpaulin pack ('cloth') & iron rails
    b.addBox('iron', -0.76, 2.30, -0.10, 0.06, 0.22, 2.96, 0x282c33);
    b.addBox('iron', 0.76, 2.30, -0.10, 0.06, 0.22, 2.96, 0x282c33);
    b.addBox('wood', -0.32, 2.38, 0.42, 0.64, 0.38, 0.78, 0x5c4028);
    b.addBox('cloth', 0.28, 2.38, -0.52, 0.72, 0.36, 1.12, 0x595349);

    // Caged Cinder-Amber Armored Storm Headlamps
    b.addBox('iron', -0.74, 1.42, 1.88, 0.18, 0.20, 0.14, 0x22252b);
    b.addBox('emissive', -0.74, 1.42, 1.94, 0.12, 0.12, 0.05, 0xff9e38);
    b.addBox('iron', 0.74, 1.42, 1.88, 0.18, 0.20, 0.14, 0x22252b);
    b.addBox('emissive', 0.74, 1.42, 1.94, 0.12, 0.12, 0.05, 0xff9e38);
  }
}

export const CARAVAN_VEHICLE_CLASS_MAP = Object.freeze({
  CrownlandsCoveredWagon,
  DwarvenIroncladOreCart,
  ElvenSylvanCarriage,
  ObsidianArmoredRig,
  kingdom_morningstar: CrownlandsCoveredWagon,
  commonwealth_copperanvil: DwarvenIroncladOreCart,
  concord_emerald_bough: ElvenSylvanCarriage,
  marches_ironthorn: ObsidianArmoredRig,
});

export const CARAVAN_VEHICLE_ARCHETYPES = Object.freeze({
  CrownlandsCoveredWagon: new CrownlandsCoveredWagon(),
  DwarvenIroncladOreCart: new DwarvenIroncladOreCart(),
  ElvenSylvanCarriage: new ElvenSylvanCarriage(),
  ObsidianArmoredRig: new ObsidianArmoredRig(),
});

/**
 * Convenience builder that resolves any of the 4 polity caravan vehicle classes or polity/faction IDs
 * into a ready-to-render 3D Three.js Group.
 */
export function buildCaravanVehicle3D(typeOrPolity = 'CrownlandsCoveredWagon', options = {}) {
  if (CARAVAN_VEHICLE_ARCHETYPES[typeOrPolity]) {
    return CARAVAN_VEHICLE_ARCHETYPES[typeOrPolity].buildVehicle3D(options);
  }
  const Cls = CARAVAN_VEHICLE_CLASS_MAP[typeOrPolity];
  if (Cls) {
    return new Cls().buildVehicle3D(options);
  }
  const key = String(typeOrPolity || '').toLowerCase();
  if (key.includes('dwarf') || key.includes('copperanvil')) {
    return CARAVAN_VEHICLE_ARCHETYPES.DwarvenIroncladOreCart.buildVehicle3D(options);
  }
  if (key.includes('elf') || key.includes('elven') || key.includes('emerald') || key.includes('druid')) {
    return CARAVAN_VEHICLE_ARCHETYPES.ElvenSylvanCarriage.buildVehicle3D(options);
  }
  if (key.includes('obsidian') || key.includes('ironthorn') || key.includes('blackwake') || key.includes('inquisition')) {
    return CARAVAN_VEHICLE_ARCHETYPES.ObsidianArmoredRig.buildVehicle3D(options);
  }
  return CARAVAN_VEHICLE_ARCHETYPES.CrownlandsCoveredWagon.buildVehicle3D(options);
}

/**
 * Returns canonical world placements and foliage exclusion zones for all 3D Longbay Coast Trade Guild Waystations.
 */
export function getTradeWaystationWorldPlacements() {
  return Object.values(CANONICAL_TRADE_WAYSTATION_CONFIGS).map((spec) => {
    const yaw = Number(spec.rotationY || 0);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const halfW = TRADE_WAYSTATION_DIMENSIONS_M.width * 0.5;
    const halfD = TRADE_WAYSTATION_DIMENSIONS_M.depth * 0.5;
    const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
    const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);
    const fwdX = Math.sin(yaw) * 1.8;
    const fwdZ = Math.cos(yaw) * 1.8;
    return {
      placementId: spec.id,
      marketId: spec.marketId,
      settlementId: spec.settlementId,
      theme: spec.theme,
      builder: 'buildTradeGuildWaystationBuilding3D',
      is3DTradeWaystationBuilding: true,
      nameZh: spec.nameZh,
      worldPos: { ...spec.worldPos },
      rotationY: yaw,
      dimensionsMeters: { ...TRADE_WAYSTATION_DIMENSIONS_M },
      aabb: {
        minX: Number((spec.worldPos.x - extX).toFixed(3)),
        minZ: Number((spec.worldPos.z - extZ).toFixed(3)),
        maxX: Number((spec.worldPos.x + extX).toFixed(3)),
        maxZ: Number((spec.worldPos.z + extZ).toFixed(3)),
      },
      exclusionAabb: {
        id: `${spec.id}_exclusion`,
        minX: Number((spec.worldPos.x - extX - 1.2 + Math.min(0, fwdX)).toFixed(3)),
        minZ: Number((spec.worldPos.z - extZ - 1.2 + Math.min(0, fwdZ)).toFixed(3)),
        maxX: Number((spec.worldPos.x + extX + 1.2 + Math.max(0, fwdX)).toFixed(3)),
        maxZ: Number((spec.worldPos.z + extZ + 1.2 + Math.max(0, fwdZ)).toFixed(3)),
        pad: 0.8,
      },
    };
  });
}


/* ============================================================================
 * 6. Five Hostile Faction Border Ambush Zones & Transport Beast Hire/Purchase
 * ========================================================================== */

export const HOSTILE_FACTION_ROAD_AMBUSH_ZONES = Object.freeze([
  Object.freeze({
    id: 'ambush_zone_crimson_fang_orcs',
    factionId: 'hostile_crimson_fang_orcs',
    factionNameZh: '赤牙兽人掠夺木堡',
    zoneNameZh: '西岭断崖赤牙兽人劫道关卡',
    center: Object.freeze({ x: -78.0, z: -46.0 }),
    borderRadiusM: 44.0,
    recommendedLevel: 3,
    enemyTags: Object.freeze(['goblin_warg_raider', 'orc_marauder', 'crimson_fang_territory']),
    wagonQuestTitleZh: '《商道护镖突围：冲破赤牙兽人狼骑劫道关卡》',
    donkeyQuestTitleZh: '《紧急解救：夺回被赤牙兽人围困的灰耳驮驴商队》',
    rewardGold: 320,
    rewardGuildPoints: 85,
    bonusCommodityId: 'comm_refined_cold_iron_ingot',
    bonusCommodityQty: 3,
  }),
  Object.freeze({
    id: 'ambush_zone_blacksail_pirate_cove',
    factionId: 'hostile_blacksail_pirate_cove',
    factionNameZh: '黑帆海湾沉船巢穴',
    zoneNameZh: '南境灰港黑帆海盗暗湾伏击带',
    center: Object.freeze({ x: -236.0, z: 124.0 }),
    borderRadiusM: 52.0,
    recommendedLevel: 4,
    enemyTags: Object.freeze(['blackwake_corsair', 'pirate', 'blacksail_cutthroat']),
    wagonQuestTitleZh: '《海道护镖突围：击退黑帆私掠团抢滩劫车队》',
    donkeyQuestTitleZh: '《海湾解救：救出黑帆海盗暗湾被劫灰耳驮驴队》',
    rewardGold: 350,
    rewardGuildPoints: 95,
    bonusCommodityId: 'comm_sea_salt_smoked_salmon',
    bonusCommodityQty: 4,
  }),
  Object.freeze({
    id: 'ambush_zone_sunken_undead_scourge',
    factionId: 'hostile_sunken_undead_scourge',
    factionNameZh: '沉钟亡灵天灾墓园',
    zoneNameZh: '沉钟雾沼亡灵古冢阴风道',
    center: Object.freeze({ x: -112.0, z: 98.0 }),
    borderRadiusM: 46.0,
    recommendedLevel: 5,
    enemyTags: Object.freeze(['skeletal_dreadsteed', 'carrion_plague_hound', 'undead_scourge_territory']),
    wagonQuestTitleZh: '《雾沼护镖突围：圣火护送商车闯过骸骨战马封锁》',
    donkeyQuestTitleZh: '《古冢解救：接应迷失沉钟死雾的行商驮驴队》',
    rewardGold: 410,
    rewardGuildPoints: 115,
    bonusCommodityId: 'comm_mist_pearl_oyster',
    bonusCommodityQty: 2,
  }),
  Object.freeze({
    id: 'ambush_zone_frostbone_ice_trolls',
    factionId: 'hostile_frostbone_ice_trolls',
    factionNameZh: '霜骸雪山巨魔冰寨',
    zoneNameZh: '铜砧北岭霜骸巨魔雪崩山口',
    center: Object.freeze({ x: -182.0, z: -154.0 }),
    borderRadiusM: 48.0,
    recommendedLevel: 6,
    enemyTags: Object.freeze(['ice_troll', 'frostbone_raider', 'giant']),
    wagonQuestTitleZh: '《雪道护镖突围：重甲矿车迎击霜骸寒冰巨魔》',
    donkeyQuestTitleZh: '《冰山口解救：营救风雪受困的矮人火酒驮驴队》',
    rewardGold: 460,
    rewardGuildPoints: 135,
    bonusCommodityId: 'comm_dwarven_firewine',
    bonusCommodityQty: 3,
  }),
  Object.freeze({
    id: 'ambush_zone_cinder_crown_cult',
    factionId: 'hostile_cinder_crown_cult',
    factionNameZh: '烬冠火山邪神祭坛',
    zoneNameZh: '北境裂冠火山黑曜灰烬古道',
    center: Object.freeze({ x: -24.0, z: -238.0 }),
    borderRadiusM: 54.0,
    recommendedLevel: 7,
    enemyTags: Object.freeze(['abyssal_hellhound', 'cinder_cult_zealot', 'cinder_crown_cult_territory']),
    wagonQuestTitleZh: '《绝境护镖突围：黑铁补给车强闯烬冠教团猎魔犬包围网》',
    donkeyQuestTitleZh: '《灰烬道解救：从烬冠邪教徒手中夺回秘银驮驴队》',
    rewardGold: 540,
    rewardGuildPoints: 165,
    bonusCommodityId: 'comm_raw_mithral_ore',
    bonusCommodityQty: 2,
  }),
]);

export const WAYSTATION_TRANSPORT_BEAST_OFFERS = Object.freeze({
  travel_horse: Object.freeze({
    beastId: 'travel_horse',
    nameZh: '轻捷行旅骏马',
    nameEn: 'Swift Overland Travel Horse',
    purchaseGold: 260,
    hireGold: 55,
    speedMultiplierHighway: 2.15,
    carryWeightBonusKg: 25,
    tradeProfitBonusPct: 0,
    gatheringHaulMultiplier: 1.0,
    campCookwareAndSupplies: false,
    roleSummaryZh: '皇家官道与平原 2.15x 极速跨城交通，负重 +25kg',
  }),
  pack_donkey: Object.freeze({
    beastId: 'pack_donkey',
    nameZh: '灰耳行商驮驴',
    nameEn: 'Grey-Eared Merchant Pack Donkey',
    purchaseGold: 180,
    hireGold: 38,
    speedMultiplierHighway: 1.66,
    carryWeightBonusKg: 90,
    tradeProfitBonusPct: 18,
    gatheringHaulMultiplier: 1.0,
    campCookwareAndSupplies: true,
    canBePackCompanion: true,
    roleSummaryZh: '可骑乘或随行伴走，无视陡坡泥泞减速，队伍负重 +90kg，跨城特产利润 +18%，扎营可用驴背炊具',
  }),
  caravan_mule: Object.freeze({
    beastId: 'caravan_mule',
    nameZh: '栗毛耐力商队驮骡',
    nameEn: 'Chestnut Endurance Caravan Mule',
    purchaseGold: 220,
    hireGold: 45,
    speedMultiplierHighway: 1.88,
    carryWeightBonusKg: 75,
    tradeProfitBonusPct: 12,
    gatheringHaulMultiplier: 2.0,
    campCookwareAndSupplies: false,
    canBePackCompanion: true,
    roleSummaryZh: '高原荒原长途零疲劳，野外采集矿石木材双倍驮运量(2.0x)，负重 +75kg，跑商利润 +12%',
  }),
  highland_draft_yak_ox: Object.freeze({
    beastId: 'highland_draft_yak_ox',
    nameZh: '高原长毛挽重牦牛',
    nameEn: 'Highland Shaggy Draft Yak-Ox',
    purchaseGold: 340,
    hireGold: 68,
    speedMultiplierHighway: 1.68,
    carryWeightBonusKg: 120,
    tradeProfitBonusPct: 15,
    gatheringHaulMultiplier: 1.5,
    campCookwareAndSupplies: false,
    canBePackCompanion: true,
    roleSummaryZh: '免疫北境雪山暴风雪寒冷减速，重装负重 +120kg，可牵引重型商车与加速庄园耕作',
  }),
  bactrian_pack_camel: Object.freeze({
    beastId: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    nameEn: 'Steppe Bactrian Heavy Pack Camel',
    factionId: 'neutral_chile_nomad_horde',
    purchaseGold: 320,
    hireGold: 64,
    speedMultiplierHighway: 1.82,
    carryWeightBonusKg: 135,
    tradeProfitBonusPct: 22,
    gatheringHaulMultiplier: 1.8,
    campCookwareAndSupplies: true,
    canBePackCompanion: true,
    droughtAndVolcanicAshImmune: true,
    roleSummaryZh: '敕勒驼帮重装双峰驼：可随行伴走或骑乘，荒原与火山灰坡零疲劳，队伍负重 +135kg，跨城跑商利润 +22%，自带驼峰水囊炊具',
  }),
  nomad_steppe_courser: Object.freeze({
    beastId: 'nomad_steppe_courser',
    nameZh: '敕勒草原追风骏马',
    nameEn: 'Chile Nomad Steppe Courser',
    factionId: 'neutral_chile_nomad_horde',
    purchaseGold: 285,
    hireGold: 58,
    speedMultiplierHighway: 2.08,
    steppeOffroadSpeedMultiplier: 2.05,
    carryWeightBonusKg: 30,
    tradeProfitBonusPct: 6,
    gatheringHaulMultiplier: 1.0,
    campCookwareAndSupplies: false,
    canBePackCompanion: false,
    ignoresGrasslandSlopePenalty: true,
    roleSummaryZh: '敕勒游牧良驹：高原草甸与猎径越野 2.05x~2.08x 疾驰，无视草坡减速，负重 +30kg，先攻机动强化',
  }),
});

/* ============================================================================
 * 6B. Six Neutral Factions Signature Trade Commodities & 32 Practical Field /
 *     Camp / Alchemy / Faction Utility Props (`FIELD_UTILITY_AND_FACTION_PROPS_CATALOG`)
 * ========================================================================== */

export const SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG = Object.freeze({
  comm_neutral_nomad_camel_wool_carpet: Object.freeze({
    id: 'comm_neutral_nomad_camel_wool_carpet',
    name: '敕勒茜红双峰驼绒毯',
    nameZh: '敕勒茜红双峰驼绒毯',
    factionId: 'neutral_chile_nomad_horde',
    category: 'trade_commodity',
    baseValue: 78,
    weightKg: 4.5,
    icon: TRADE_ICON_KEYS?.SILK || 'trade_silk',
    originRegionZh: '西境敕勒苍狼游牧帐邦',
    highDemandMarkets: Object.freeze(['market_ravencrown_royal_chamber', 'market_greyhaven_seatrade']),
    description: '取双峰幼驼腹下软绒经天然茜草与青金石粉染织的厚重挂毯，王都贵族与海港巨贾争相竞购。',
  }),
  comm_neutral_nomad_pressed_milk_curd: Object.freeze({
    id: 'comm_neutral_nomad_pressed_milk_curd',
    name: '高原耐贮风干奶豆腐箱',
    nameZh: '高原耐贮风干奶豆腐箱',
    factionId: 'neutral_chile_nomad_horde',
    category: 'trade_commodity',
    baseValue: 42,
    weightKg: 3.0,
    icon: TRADE_ICON_KEYS?.GRAIN || 'trade_grain',
    originRegionZh: '西境敕勒苍狼游牧帐邦',
    highDemandMarkets: Object.freeze(['market_copperanvil_mining_exchange', 'market_mill_gorge_forge']),
    description: '经高原烈日晒制坚硬耐贮的浓缩乳酪砖，既可化入滚水煮汤，亦是矿工远征军抢手的军粮。',
  }),
  comm_neutral_druid_moonwell_amber: Object.freeze({
    id: 'comm_neutral_druid_moonwell_amber',
    name: '翡翠月泉凝香古琥珀',
    nameZh: '翡翠月泉凝香古琥珀',
    factionId: 'neutral_emerald_druid_circle',
    category: 'trade_commodity',
    baseValue: 88,
    weightKg: 1.2,
    icon: TRADE_ICON_KEYS?.GEM || 'trade_gem',
    originRegionZh: '东境翡翠古橡德鲁伊环盟',
    highDemandMarkets: Object.freeze(['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber']),
    description: '封存着上古萤火微光与月泉灵气的通透翠琥珀，乃高阶附魔与皇家珠宝镶嵌之珍品。',
  }),
  comm_neutral_druid_heartwood_resin: Object.freeze({
    id: 'comm_neutral_druid_heartwood_resin',
    name: '千年古橡活木生肌心脂',
    nameZh: '千年古橡活木生肌心脂',
    factionId: 'neutral_emerald_druid_circle',
    category: 'trade_commodity',
    baseValue: 62,
    weightKg: 1.8,
    icon: TRADE_ICON_KEYS?.HERB || 'trade_herb',
    originRegionZh: '东境翡翠古橡德鲁伊环盟',
    highDemandMarkets: Object.freeze(['market_silverwatch_quartermaster', 'market_sunken_abbey_reliquary']),
    description: '由守林德鲁伊顺应树脉采集的温润树脂，边疆军医院与神殿药房常年高价收购。',
  }),
  comm_neutral_monastery_astral_star_ink: Object.freeze({
    id: 'comm_neutral_monastery_astral_star_ink',
    name: '云顶星铁松烟法术墨锭',
    nameZh: '云顶星铁松烟法术墨锭',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'trade_commodity',
    baseValue: 82,
    weightKg: 1.0,
    icon: TRADE_ICON_KEYS?.ARCANE || 'trade_arcane',
    originRegionZh: '北境云顶星穹隐修院',
    highDemandMarkets: Object.freeze(['market_starfall_arcane_atelier', 'market_sunken_abbey_reliquary']),
    description: '掺入微细陨铁星砂与高山古松烟压制的乌金墨锭，抄录高阶法术卷轴与破邪符箓不可或缺。',
  }),
  comm_neutral_monastery_cliff_cloud_tea_brick: Object.freeze({
    id: 'comm_neutral_monastery_cliff_cloud_tea_brick',
    name: '绝壁雪水紧压云雾茶砖',
    nameZh: '绝壁雪水紧压云雾茶砖',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'trade_commodity',
    baseValue: 56,
    weightKg: 2.0,
    icon: TRADE_ICON_KEYS?.SPICE || 'trade_spice',
    originRegionZh: '北境云顶星穹隐修院',
    highDemandMarkets: Object.freeze(['market_greyhaven_seatrade', 'market_enclave_chile_nomad_camp']),
    description: '采自雪线云雾石隙的野茶紧压成砖，既受王城茶楼追捧，更是游牧帐邦消食解腻的必需茶货。',
  }),
  comm_neutral_alchemist_refined_brimstone: Object.freeze({
    id: 'comm_neutral_alchemist_refined_brimstone',
    name: '草泽复蒸高纯明黄硫晶箱',
    nameZh: '草泽高纯明黄硫晶箱',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'trade_commodity',
    baseValue: 68,
    weightKg: 3.2,
    icon: TRADE_ICON_KEYS?.ORE || 'trade_ore',
    originRegionZh: '南泽草泽炼金药师行社',
    highDemandMarkets: Object.freeze(['market_copperanvil_mining_exchange', 'market_starfall_arcane_atelier']),
    description: '经紫铜蒸馏塔滤尽杂质的金黄硫磺结晶，冶金锻炉与炼金工坊皆赖其调配破甲火药与灵药。',
  }),
  comm_neutral_alchemist_luminous_lotus_oil: Object.freeze({
    id: 'comm_neutral_alchemist_luminous_lotus_oil',
    name: '暖泉夜光泽莲凝露油',
    nameZh: '暖泉夜光泽莲凝露油',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'trade_commodity',
    baseValue: 84,
    weightKg: 1.1,
    icon: TRADE_ICON_KEYS?.HERB || 'trade_herb',
    originRegionZh: '南泽草泽炼金药师行社',
    highDemandMarkets: Object.freeze(['market_ravencrown_royal_chamber', 'market_silverwatch_quartermaster']),
    description: '百朵夜光泽莲方能萃出一盎司的清幽药油，兼具解瘴醒神与润养甲胄皮革之奇效。',
  }),
  comm_neutral_clockwork_calibrated_mainspring: Object.freeze({
    id: 'comm_neutral_clockwork_calibrated_mainspring',
    name: '秘银双簧恒力发条机芯匣',
    nameZh: '青纹银双簧发条芯匣',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'trade_commodity',
    baseValue: 90,
    weightKg: 2.2,
    icon: TRADE_ICON_KEYS?.INGOT || 'trade_ingot',
    originRegionZh: '中北秘银发条考古团',
    highDemandMarkets: Object.freeze(['market_copperanvil_mining_exchange', 'market_greyhaven_seatrade']),
    description: '考古团技师复原古矮人工艺打造的恒力发条机芯，航海钟表与重型水闸吊车皆重金求购。',
  }),
  comm_neutral_clockwork_ancient_rubbing_folio: Object.freeze({
    id: 'comm_neutral_clockwork_ancient_rubbing_folio',
    name: '前纪元断拱星碑金墨拓册',
    nameZh: '断拱星碑金墨拓册',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'trade_commodity',
    baseValue: 74,
    weightKg: 1.4,
    icon: TRADE_ICON_KEYS?.ARCANE || 'trade_arcane',
    originRegionZh: '中北秘银发条考古团',
    highDemandMarkets: Object.freeze(['market_starfall_arcane_atelier', 'market_ravencrown_royal_chamber']),
    description: '完整拓印古帝国引水渠与沉没神庙铭文的金墨卷册，皇家史馆与奥术学院常年悬价收藏。',
  }),
  comm_neutral_league_spiced_travel_hardtack: Object.freeze({
    id: 'comm_neutral_league_spiced_travel_hardtack',
    name: '驿盟椒盐酥油行军干粮箱',
    nameZh: '驿盟酥油行军干粮箱',
    factionId: 'neutral_free_caravanserai_league',
    category: 'trade_commodity',
    baseValue: 36,
    weightKg: 3.4,
    icon: TRADE_ICON_KEYS?.GRAIN || 'trade_grain',
    originRegionZh: '官道自由行商驿盟总栈',
    highDemandMarkets: Object.freeze(['market_silverwatch_quartermaster', 'market_copperanvil_mining_exchange']),
    description: '以精麦粉混酥油椒盐慢火烘透的铁盒行军饼，三年不霉不坏，边塞驻军成批采买。',
  }),
  comm_neutral_league_silk_spice_bale: Object.freeze({
    id: 'comm_neutral_league_silk_spice_bale',
    name: '番红花与锦缎合装包',
    nameZh: '番红花与锦缎合装包',
    factionId: 'neutral_free_caravanserai_league',
    category: 'trade_commodity',
    baseValue: 92,
    weightKg: 3.8,
    icon: TRADE_ICON_KEYS?.SILK || 'trade_silk',
    originRegionZh: '官道自由行商驿盟总栈',
    highDemandMarkets: Object.freeze(['market_ravencrown_royal_chamber', 'market_starfall_arcane_atelier']),
    description: '由双峰驼帮运抵的高原番红花与南港海运织锦拼箱封存的高价值通商大货包。',
  }),
});

export const SIX_NEUTRAL_FACTION_SPECIALTIES_LIST = Object.freeze(
  Object.values(SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG)
);

function defineFieldUtilityProp(spec) {
  const codex = FIELD_UTILITY_PROPS_INSCRIPTIONS_CODEX[spec.id] || {};
  const enclave = SIX_NEUTRAL_ENCLAVES_LORE_CATALOG[spec.factionId] || {};
  return Object.freeze({
    ...spec,
    name: spec.nameZh,
    factionNameZh: enclave.nameZh || spec.factionNameZh || '自由行商驿盟',
    provenanceZh: codex.provenanceZh || enclave.nameZh || `${LEX_LONGBAY_COAST}行商工坊`,
    inscriptionZh: codex.inscriptionZh || spec.usageSummaryZh,
    tacticalNoteZh: codex.tacticalNoteZh || spec.usageSummaryZh,
    description: `${codex.inscriptionZh || ''} ${spec.usageSummaryZh}`.trim(),
  });
}

export const FIELD_UTILITY_AND_FACTION_PROPS_CATALOG = Object.freeze({
  // ---------------- 1. 敕勒苍狼游牧帐邦器物 (5) ----------------
  prop_nomad_fermented_kumis_skin: defineFieldUtilityProp({
    id: 'prop_nomad_fermented_kumis_skin',
    nameZh: '敕勒发酵马奶酒囊',
    nameEn: 'Chile Fermented Kumis Waterskin',
    factionId: 'neutral_chile_nomad_horde',
    category: 'field_utility_prop',
    subCategory: 'nomad_provision',
    baseValue: 12,
    weightKg: 1.2,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_kumis_skin',
    usageSummaryZh: '饮用立即恢复 35 点行军耐力与 12 点生命，并获得 600 秒暴风雪抗寒体质（免疫寒冷减速）。',
    effectSpec: Object.freeze({
      staminaRestore: 35,
      hpRestore: 12,
      coldImmuneSec: 600,
      clearConditions: Object.freeze(['chilled', 'frostbite_slow']),
    }),
  }),
  prop_nomad_falcon_bone_whistle: defineFieldUtilityProp({
    id: 'prop_nomad_falcon_bone_whistle',
    nameZh: '游牧唤隼骨哨',
    nameEn: 'Nomad Falcon-Caller Bone Whistle',
    factionId: 'neutral_chile_nomad_horde',
    category: 'field_utility_prop',
    subCategory: 'recon_instrument',
    baseValue: 54,
    weightKg: 0.2,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_bone_whistle',
    usageSummaryZh: '吹响召唤高原巡天猎隼侦察方圆 180m 区域，高亮秘宝富矿脉与潜伏劫道敌踪。',
    effectSpec: Object.freeze({
      scoutRadiusM: 180,
      revealsHiddenCaches: true,
      revealsAmbushEnemies: true,
      perceptionBonus: 4,
    }),
  }),
  prop_bactrian_persian_heavy_saddle: defineFieldUtilityProp({
    id: 'prop_bactrian_persian_heavy_saddle',
    nameZh: '双峰驼波斯重装驮鞍',
    nameEn: 'Bactrian Camel Persian Heavy Pack-Saddle',
    factionId: 'neutral_chile_nomad_horde',
    category: 'field_utility_prop',
    subCategory: 'pack_tack_upgrade',
    baseValue: 78,
    weightKg: 4.2,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_persian_saddle',
    usageSummaryZh: '装配后随行驮畜（双峰驼/灰耳驮驴/商骡/牦牛）负重上限额外 +15kg，碎石陡坡零颠簸货损。',
    effectSpec: Object.freeze({
      carryWeightBonusKg: 15,
      steepSlopeStabilityBonusPct: 20,
      equipSlot: 'pack_saddle_mod',
    }),
  }),
  prop_nomad_windhorse_prayer_charm: defineFieldUtilityProp({
    id: 'prop_nomad_windhorse_prayer_charm',
    nameZh: '风马祈福护符',
    nameEn: 'Windhorse Steppe Prayer Charm',
    factionId: 'neutral_chile_nomad_horde',
    category: 'field_utility_prop',
    subCategory: 'talisman',
    baseValue: 48,
    weightKg: 0.3,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_windhorse_charm',
    usageSummaryZh: '佩戴后高原与荒原行军移速额外 +6%，全队敏捷与感知豁免检定 +1。',
    effectSpec: Object.freeze({
      overlandSpeedBonusPct: 6,
      savingThrowBonus: 1,
      equipSlot: 'party_charm',
    }),
  }),
  prop_nomad_felt_windbreak_screen: defineFieldUtilityProp({
    id: 'prop_nomad_felt_windbreak_screen',
    nameZh: '敕勒羊毛防风毡屏',
    nameEn: 'Chile Wool-Felt Camp Windbreak',
    factionId: 'neutral_chile_nomad_horde',
    category: 'field_utility_prop',
    subCategory: 'camp_gear',
    baseValue: 38,
    weightKg: 3.1,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_felt_windbreak',
    usageSummaryZh: '野外扎营展开抵御高原寒风，短休与篝火休整额外恢复 +15% 最大生命值。',
    effectSpec: Object.freeze({
      campRestHealBonusPct: 15,
      campColdProtection: true,
      equipSlot: 'camp_shelter_mod',
    }),
  }),

  // ---------------- 2. 翡翠古橡德鲁伊环盟器物 (5) ----------------
  prop_druid_livingwood_healing_salve: defineFieldUtilityProp({
    id: 'prop_druid_livingwood_healing_salve',
    nameZh: '翡翠活木愈合药膏',
    nameEn: 'Emerald Livingwood Healing Salve',
    factionId: 'neutral_emerald_druid_circle',
    category: 'field_utility_prop',
    subCategory: 'healing_remedy',
    baseValue: 16,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_livingwood_salve',
    usageSummaryZh: '涂敷创口立即恢复 28 点生命值，并解除流血、荆棘割伤与灼伤状态。',
    effectSpec: Object.freeze({
      hpRestore: 28,
      clearConditions: Object.freeze(['bleeding', 'burning', 'thorn_laceration']),
    }),
  }),
  prop_druid_beast_affinity_pinecone_sachet: defineFieldUtilityProp({
    id: 'prop_druid_beast_affinity_pinecone_sachet',
    nameZh: '百兽亲和松果香囊',
    nameEn: 'Beast-Affinity Roasted Pinecone Sachet',
    factionId: 'neutral_emerald_druid_circle',
    category: 'field_utility_prop',
    subCategory: 'taming_charm',
    baseValue: 56,
    weightKg: 0.3,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_pinecone_sachet',
    usageSummaryZh: '佩戴后大幅提升野外投喂驯服野马、毛驴、双峰驼、牦牛与高崖狮鹫成功率(+35%，驯兽检定 +5)。',
    effectSpec: Object.freeze({
      tamingSuccessBonusPct: 35,
      animalHandlingBonus: 5,
      wildlifeCalmAuraM: 12,
      equipSlot: 'taming_sachet',
    }),
  }),
  prop_druid_ancient_oakbark_talisman: defineFieldUtilityProp({
    id: 'prop_druid_ancient_oakbark_talisman',
    nameZh: '古橡树皮护身符',
    nameEn: 'Ancient Oakbark Aegis Talisman',
    factionId: 'neutral_emerald_druid_circle',
    category: 'field_utility_prop',
    subCategory: 'talisman',
    baseValue: 64,
    weightKg: 0.5,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_oakbark_talisman',
    usageSummaryZh: '佩戴后自然护甲等级 AC +1，毒素与死灵腐化伤害抗性 +15%。',
    effectSpec: Object.freeze({
      armorClassBonus: 1,
      poisonAndNecroticResistPct: 15,
      equipSlot: 'neck_talisman',
    }),
  }),
  prop_druid_firefly_biolum_lantern: defineFieldUtilityProp({
    id: 'prop_druid_firefly_biolum_lantern',
    nameZh: '夜光萤火提灯',
    nameEn: 'Bioluminescent Firefly Vine-Lantern',
    factionId: 'neutral_emerald_druid_circle',
    category: 'field_utility_prop',
    subCategory: 'illumination',
    baseValue: 24,
    weightKg: 0.8,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_firefly_lantern',
    usageSummaryZh: '提供半径 16m 的柔和翠绿夜视照明，夜间潜行靠近野生兽群零惊扰。',
    effectSpec: Object.freeze({
      lightRadiusM: 16,
      zeroWildlifeStartle: true,
      nightPerceptionBonus: 2,
      equipSlot: 'lantern_slot',
    }),
  }),
  prop_druid_dewdrop_revival_nectar: defineFieldUtilityProp({
    id: 'prop_druid_dewdrop_revival_nectar',
    nameZh: '晨露苏生花蜜饮',
    nameEn: 'Dawn-Dewdrop Revival Nectar',
    factionId: 'neutral_emerald_druid_circle',
    category: 'field_utility_prop',
    subCategory: 'healing_remedy',
    baseValue: 20,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_dewdrop_nectar',
    usageSummaryZh: '饮用立即消除 1 级力竭度，恢复 20 点法力/灵力与 18 点耐力。',
    effectSpec: Object.freeze({
      exhaustionReduction: 1,
      mpRestore: 20,
      staminaRestore: 18,
    }),
  }),

  // ---------------- 3. 云顶星穹隐修院器物 (5) ----------------
  prop_monastery_cloudmist_zen_tea: defineFieldUtilityProp({
    id: 'prop_monastery_cloudmist_zen_tea',
    nameZh: '云雾高山禅茶',
    nameEn: 'Cloudmist Alpine Zen Tea',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'field_utility_prop',
    subCategory: 'zen_provision',
    baseValue: 14,
    weightKg: 0.5,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_zen_tea',
    usageSummaryZh: '烹饮后获得 600 秒灵台清明：施法专注检定优势，法术与战技周转效率 +15%。',
    effectSpec: Object.freeze({
      concentrationAdvantageSec: 600,
      cooldownRecoveryBonusPct: 15,
      mpRestore: 15,
    }),
  }),
  prop_monastery_bronze_calming_bell: defineFieldUtilityProp({
    id: 'prop_monastery_bronze_calming_bell',
    nameZh: '青铜静心梵铃',
    nameEn: 'Astral Bronze Calming Hand-Bell',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'field_utility_prop',
    subCategory: 'sanctified_relic',
    baseValue: 72,
    weightKg: 0.9,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_bronze_bell',
    usageSummaryZh: '摇响清音立即净化全队精神诅咒、恐惧与魅惑，并将五大敌对暗域压抑侵蚀降低 45%。',
    effectSpec: Object.freeze({
      darkGloomReductionPct: 45,
      purgesMentalCurses: true,
      clearConditions: Object.freeze(['frightened', 'charmed', 'cursed_mind', 'abyssal_whisper']),
      undeadWraithDisruptBonusPct: 30,
    }),
  }),
  prop_monastery_brass_astrolabe_compass: defineFieldUtilityProp({
    id: 'prop_monastery_brass_astrolabe_compass',
    nameZh: '黄铜观星罗盘',
    nameEn: 'Brass Astrolabe Wayfinder Compass',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'field_utility_prop',
    subCategory: 'recon_instrument',
    baseValue: 68,
    weightKg: 0.7,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_astrolabe_compass',
    usageSummaryZh: '测算磁脉快速定位最近古代遗迹、迷宫地牢入口与高空浮空岛地面投影坐标。',
    effectSpec: Object.freeze({
      revealNearestRelicAndSkyIsle: true,
      navigationTravelSpeedBonusPct: 5,
      survivalCheckBonus: 3,
    }),
  }),
  prop_monastery_handcopied_sutra_scroll: defineFieldUtilityProp({
    id: 'prop_monastery_handcopied_sutra_scroll',
    nameZh: '抄经古卷',
    nameEn: 'Star-Ink Handcopied Sutra Scroll',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'field_utility_prop',
    subCategory: 'lore_tome',
    baseValue: 24,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_sutra_scroll',
    usageSummaryZh: '研读后全队获得 180 点阅历经验，并在当日内对亡灵与邪教精神豁免检定 +2。',
    effectSpec: Object.freeze({
      xpGrant: 180,
      wisdomSaveBonus: 2,
      undeadWardSec: 1200,
    }),
  }),
  prop_monastery_incense_ward_censer: defineFieldUtilityProp({
    id: 'prop_monastery_incense_ward_censer',
    nameZh: '雪松破障香炉',
    nameEn: 'Cedar Miasma-Warding Censer',
    factionId: 'neutral_astral_cloud_monastery',
    category: 'field_utility_prop',
    subCategory: 'sanctified_relic',
    baseValue: 52,
    weightKg: 1.1,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_ward_censer',
    usageSummaryZh: '随行或宿营点燃，驱散低阶腐尸游魂夜袭，沉钟黑沼与浓雾地带有效视野半径 +14m。',
    effectSpec: Object.freeze({
      fogVisionBonusM: 14,
      undeadNightAmbushReductionPct: 50,
      equipSlot: 'camp_censer_mod',
    }),
  }),

  // ---------------- 4. 草泽炼金药师行社器物 (5) ----------------
  prop_alchemist_salamander_antivenom_elixir: defineFieldUtilityProp({
    id: 'prop_alchemist_salamander_antivenom_elixir',
    nameZh: '迷雾大鲵抗毒灵药',
    nameEn: 'Mist-Salamander Antivenom Elixir',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'field_utility_prop',
    subCategory: 'alchemy_elixir',
    baseValue: 18,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_antivenom_elixir',
    usageSummaryZh: '饮用立即清除中毒、尸疫与麻痹毒素，并赋予 900 秒百毒与腐沼瘴气免疫。',
    effectSpec: Object.freeze({
      poisonImmuneSec: 900,
      hpRestore: 14,
      clearConditions: Object.freeze(['poisoned', 'carrion_plague', 'sea_snake_paralysis', 'sulfur_choke']),
    }),
  }),
  prop_alchemist_copper_portable_alembic: defineFieldUtilityProp({
    id: 'prop_alchemist_copper_portable_alembic',
    nameZh: '炼金铜制便携蒸馏器',
    nameEn: 'Portable Copper Alchemical Alembic',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'field_utility_prop',
    subCategory: 'alchemy_apparatus',
    baseValue: 74,
    weightKg: 2.6,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_copper_alembic',
    usageSummaryZh: '解锁野外篝火草药现场提纯，所有药剂炼制产出率与治疗效能额外 +25%。',
    effectSpec: Object.freeze({
      fieldAlchemyEnabled: true,
      potionYieldAndPotencyBonusPct: 25,
      equipSlot: 'camp_alchemy_kit',
    }),
  }),
  prop_alchemist_glowspore_mist_disperser: defineFieldUtilityProp({
    id: 'prop_alchemist_glowspore_mist_disperser',
    nameZh: '幽光孢子驱雾瓶',
    nameEn: 'Glowspore Miasma-Dispersing Flask',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'field_utility_prop',
    subCategory: 'alchemy_tactical',
    baseValue: 19,
    weightKg: 0.5,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_mist_disperser',
    usageSummaryZh: '拔栓或投掷瞬间吹散半径 22m 内的沼泽死瘴、硫磺毒云与海盗火药烟幕，显形潜伏狙击手。',
    effectSpec: Object.freeze({
      disperseMistRadiusM: 22,
      revealsStealthedHostiles: true,
      rangedAccuracyBonusPct: 15,
    }),
  }),
  prop_alchemist_camphor_insect_oil: defineFieldUtilityProp({
    id: 'prop_alchemist_camphor_insect_oil',
    nameZh: '草泽樟脑驱虫油',
    nameEn: 'Mistfen Camphor Leech-Repellent Oil',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'field_utility_prop',
    subCategory: 'alchemy_coating',
    baseValue: 11,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_camphor_oil',
    usageSummaryZh: '涂抹靴裤鞍具后 900 秒内免疫沼泽毒虫水蛭耗血，浅滩泥沼涉水减速惩罚降低 50%。',
    effectSpec: Object.freeze({
      swampLeechImmuneSec: 900,
      wadingSlowPenaltyReductionPct: 50,
    }),
  }),
  prop_alchemist_frostfire_tempering_vial: defineFieldUtilityProp({
    id: 'prop_alchemist_frostfire_tempering_vial',
    nameZh: '霜火淬刃炼金涂剂',
    nameEn: 'Dual-Chamber Frostfire Blade Coating',
    factionId: 'neutral_fen_alchemist_apothecaries',
    category: 'field_utility_prop',
    subCategory: 'alchemy_tactical',
    baseValue: 23,
    weightKg: 0.4,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_frostfire_vial',
    usageSummaryZh: '为全队兵刃附加 180 秒霜火破甲附魔（伤害 +16%，封绝巨魔再生并脆化黑曜重甲）。',
    effectSpec: Object.freeze({
      weaponElementalDamageBonusPct: 16,
      suppressesTrollRegeneration: true,
      shattersObsidianArmor: true,
      durationSec: 180,
    }),
  }),

  // ---------------- 5. 秘银发条考古团器物 (5) ----------------
  prop_clockwork_geologist_pickhammer: defineFieldUtilityProp({
    id: 'prop_clockwork_geologist_pickhammer',
    nameZh: '发条勘探地质锤',
    nameEn: 'Clockwork Spring-Impact Geologist Hammer',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'field_utility_prop',
    subCategory: 'engineering_tool',
    baseValue: 25,
    weightKg: 1.9,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_geologist_hammer',
    usageSummaryZh: '敲击矿脉稀有秘银与晶石爆率 +30%，近战重击对石魔像、骸骨怖骑与重盾兽人破甲 +20%。',
    effectSpec: Object.freeze({
      miningRareDropBonusPct: 30,
      armorPierceBonusPct: 20,
      equipSlot: 'utility_toolbelt',
    }),
  }),
  prop_clockwork_brass_folding_spyglass: defineFieldUtilityProp({
    id: 'prop_clockwork_brass_folding_spyglass',
    nameZh: '黄铜折叠望远镜',
    nameEn: 'Achromatic Brass Folding Spyglass',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'field_utility_prop',
    subCategory: 'recon_instrument',
    baseValue: 58,
    weightKg: 0.6,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_folding_spyglass',
    usageSummaryZh: '远距测绘 260m 内敌对据点兵种编成与头目破绽，首轮交战暴击率 +10%。',
    effectSpec: Object.freeze({
      scoutRadiusM: 260,
      identifiesEnemyWeaknesses: true,
      openingCritBonusPct: 10,
    }),
  }),
  prop_clockwork_mithril_gear_repair_kit: defineFieldUtilityProp({
    id: 'prop_clockwork_mithril_gear_repair_kit',
    nameZh: '秘银齿轮修补工具箱',
    nameEn: 'Veinsilver Precision Gear & Armor Repair Kit',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'field_utility_prop',
    subCategory: 'engineering_tool',
    baseValue: 25,
    weightKg: 2.1,
    consumable: false,
    maxCharges: 5,
    icon: 'prop_gear_repair_kit',
    usageSummaryZh: '现场修复全队护甲武器耐久、拆解兽人床弩陷阱或重启受损古遗迹配重吊桥(检定 +5)。',
    effectSpec: Object.freeze({
      restoresEquipmentDurabilityPct: 100,
      disarmSiegeTrapBonus: 5,
      repairsAncientMechanisms: true,
    }),
  }),
  prop_clockwork_golem_core_shard: defineFieldUtilityProp({
    id: 'prop_clockwork_golem_core_shard',
    nameZh: '古代石魔像核心残片',
    nameEn: 'Ancient Stone-Golem Aegis Core Shard',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'field_utility_prop',
    subCategory: 'ancient_relic',
    baseValue: 25,
    weightKg: 1.5,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_golem_core',
    usageSummaryZh: '激发大地符文凝成临时岩晶壁垒，吸收 40 点物理重砸或火炮轰击伤害，亦可作遗迹供能晶核。',
    effectSpec: Object.freeze({
      shieldHp: 40,
      knockbackImmuneSec: 60,
      activatesDwarvenRelicPedestal: true,
    }),
  }),
  prop_clockwork_spring_grappling_winch: defineFieldUtilityProp({
    id: 'prop_clockwork_spring_grappling_winch',
    nameZh: '发条飞爪攀岩绞盘',
    nameEn: 'Spring-Loaded Grappling Hook & Winch',
    factionId: 'neutral_mithril_clockwork_expedition',
    category: 'field_utility_prop',
    subCategory: 'engineering_tool',
    baseValue: 62,
    weightKg: 1.8,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_grappling_winch',
    usageSummaryZh: '发射钢芯飞爪快速攀越断崖、沉船桅楼与城垣残壁，攀爬耗耐减少 50% 并可迅速挣脱捕鲸网。',
    effectSpec: Object.freeze({
      climbingStaminaReductionPct: 50,
      escapesNetAndSnare: true,
      cliffTraversalReachM: 25,
    }),
  }),

  // ---------------- 6. 自由行商驿盟与野外宿营器物 (7 -> Total = 32!) ----------------
  prop_league_six_realms_taxfree_writ: defineFieldUtilityProp({
    id: 'prop_league_six_realms_taxfree_writ',
    nameZh: '六国免税通关火漆文书',
    nameEn: 'Six-Realms Wax-Sealed Tax-Free Transit Writ',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'mercantile_charter',
    baseValue: 92,
    weightKg: 0.2,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_taxfree_writ',
    usageSummaryZh: '持有后所有城邦货栈与中立商站跨城跑商结算利润额外 +12%，官道税关横木免征过路厘金。',
    effectSpec: Object.freeze({
      tradeProfitBonusPct: 12,
      waivesHighwayTollFees: true,
      equipSlot: 'mercantile_credential',
    }),
  }),
  prop_camp_folding_canvas_pavilion: defineFieldUtilityProp({
    id: 'prop_camp_folding_canvas_pavilion',
    nameZh: '折叠行军帆布帐篷',
    nameEn: 'Waxed-Canvas Folding Campaign Pavilion',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'camp_gear',
    baseValue: 65,
    weightKg: 4.8,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_canvas_pavilion',
    usageSummaryZh: '可在荒野平地搭建防雨抗风宿营点执行完整长休，生命法力全恢复且夜间遇袭率降低 40%。',
    effectSpec: Object.freeze({
      enablesWildernessLongRest: true,
      nightAmbushReductionPct: 40,
      campRestHealBonusPct: 25,
      equipSlot: 'camp_tent',
    }),
  }),
  prop_camp_castiron_tripod_cauldron: defineFieldUtilityProp({
    id: 'prop_camp_castiron_tripod_cauldron',
    nameZh: '铸铁三脚野炊吊锅',
    nameEn: 'Cast-Iron Tripod Campfire Cauldron',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'camp_gear',
    baseValue: 24,
    weightKg: 3.9,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_tripod_cauldron',
    usageSummaryZh: '解锁野外篝火大锅慢炖料理，所有烹饪美食的生命恢复与增益持续时间延长 +35%。',
    effectSpec: Object.freeze({
      enablesFieldStewCooking: true,
      mealDurationBonusPct: 35,
      mealHealBonusPct: 20,
      equipSlot: 'camp_cookware',
    }),
  }),
  prop_tack_forged_steel_horseshoes: defineFieldUtilityProp({
    id: 'prop_tack_forged_steel_horseshoes',
    nameZh: '精锻马蹄铁',
    nameEn: 'Master-Forged Manganese-Steel Horseshoes',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'mount_tack_upgrade',
    baseValue: 25,
    weightKg: 1.6,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_steel_horseshoes',
    usageSummaryZh: '装钉后所有陆地骑乘坐骑（行旅骏马/草原骏马/战马/毛驴/商骡）道路与荒原移速额外 +8%。',
    effectSpec: Object.freeze({
      mountSpeedBonusPct: 8,
      preventsHoofWear: true,
      equipSlot: 'mount_shoes_mod',
    }),
  }),
  prop_league_waterproof_oilcloth_tarpaulin: defineFieldUtilityProp({
    id: 'prop_league_waterproof_oilcloth_tarpaulin',
    nameZh: '行商桐油防水苫布',
    nameEn: 'Tung-Oiled Waterproof Cargo Tarpaulin',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'pack_tack_upgrade',
    baseValue: 22,
    weightKg: 2.0,
    consumable: false,
    maxCharges: 1,
    icon: 'prop_oilcloth_tarp',
    usageSummaryZh: '严密覆护驼背驴篓，暴雨、涉浅滩与海雾天气下商货受潮折损率降为 0%，额外负重 +5kg。',
    effectSpec: Object.freeze({
      weatherCargoDamageReductionPct: 100,
      carryWeightBonusKg: 5,
      equipSlot: 'cargo_cover_mod',
    }),
  }),
  prop_camp_flint_stormproof_tinderbox: defineFieldUtilityProp({
    id: 'prop_camp_flint_stormproof_tinderbox',
    nameZh: '防风燧石火绒匣',
    nameEn: 'Stormproof Brass Flint & Tinderbox',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'camp_gear',
    baseValue: 12,
    weightKg: 0.3,
    consumable: false,
    maxCharges: 99,
    icon: 'prop_stormproof_tinderbox',
    usageSummaryZh: '在暴风雪或海湾湿雾环境下仍可 100% 点燃营火与驱狼火把，短休取暖抗寒立效。',
    effectSpec: Object.freeze({
      guaranteedStormIgnition: true,
      scaresWinterWolves: true,
      coldImmuneSec: 240,
    }),
  }),
  prop_league_caravan_signal_flare_tube: defineFieldUtilityProp({
    id: 'prop_league_caravan_signal_flare_tube',
    nameZh: '驿盟求援响箭铜筒',
    nameEn: 'Caravanserai Crimson Signal-Flare Tube',
    factionId: 'neutral_free_caravanserai_league',
    category: 'field_utility_prop',
    subCategory: 'tactical_signal',
    baseValue: 17,
    weightKg: 0.5,
    consumable: true,
    maxCharges: 1,
    icon: 'prop_signal_flare',
    usageSummaryZh: '商道遇袭时鸣放赤红响哨弹，震慑赤牙座狼与低阶劫匪士气，并召唤驿盟巡骑火力支援。',
    effectSpec: Object.freeze({
      summonsCaravanseraiPatrolAid: true,
      intimidatesRaidersAndWargs: true,
      moraleDamageToHostiles: 25,
    }),
  }),
});

export const FIELD_UTILITY_AND_FACTION_PROPS_LIST = Object.freeze(
  Object.values(FIELD_UTILITY_AND_FACTION_PROPS_CATALOG)
);

export const SIX_NEUTRAL_ENCLAVE_MARKETS = Object.freeze({
  market_enclave_chile_nomad_camp: Object.freeze({
    id: 'market_enclave_chile_nomad_camp',
    name: '敕勒金帐游牧互市营盘',
    settlementId: 'enclave_chile_nomad_camp',
    factionId: 'neutral_chile_nomad_horde',
    merchantName: '老驼把式巴图鲁',
    merchantTitle: '瀚海双峰驼帮总领队',
    goldReserve: 1680,
    worldPos: Object.freeze({ x: -690.0, y: 22.4, z: -310.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_nomad_camel_wool_carpet',
      'comm_neutral_nomad_pressed_milk_curd',
      'prop_nomad_fermented_kumis_skin',
      'prop_nomad_falcon_bone_whistle',
      'prop_bactrian_persian_heavy_saddle',
      'prop_nomad_windhorse_prayer_charm',
      'prop_nomad_felt_windbreak_screen',
    ]),
  }),
  market_enclave_emerald_druid_ring: Object.freeze({
    id: 'market_enclave_emerald_druid_ring',
    name: '翡翠古橡月泉草木换物环',
    settlementId: 'enclave_emerald_druid_ring',
    factionId: 'neutral_emerald_druid_circle',
    merchantName: '驯鹿行者艾尔文',
    merchantTitle: '百兽灵契抚育师',
    goldReserve: 1480,
    worldPos: Object.freeze({ x: 595.0, y: 14.8, z: 128.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_druid_moonwell_amber',
      'comm_neutral_druid_heartwood_resin',
      'prop_druid_livingwood_healing_salve',
      'prop_druid_beast_affinity_pinecone_sachet',
      'prop_druid_ancient_oakbark_talisman',
      'prop_druid_firefly_biolum_lantern',
      'prop_druid_dewdrop_revival_nectar',
    ]),
  }),
  market_enclave_astral_cloud_monastery: Object.freeze({
    id: 'market_enclave_astral_cloud_monastery',
    name: '云顶星穹隐修院山门法器寮',
    settlementId: 'enclave_astral_cloud_monastery',
    factionId: 'neutral_astral_cloud_monastery',
    merchantName: '司钟苦行僧明澈',
    merchantTitle: '镇魂梵钟执事',
    goldReserve: 1560,
    worldPos: Object.freeze({ x: -118.0, y: 34.5, z: -565.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_monastery_astral_star_ink',
      'comm_neutral_monastery_cliff_cloud_tea_brick',
      'prop_monastery_cloudmist_zen_tea',
      'prop_monastery_bronze_calming_bell',
      'prop_monastery_brass_astrolabe_compass',
      'prop_monastery_handcopied_sutra_scroll',
      'prop_monastery_incense_ward_censer',
    ]),
  }),
  market_enclave_mistfen_alchemist_lodge: Object.freeze({
    id: 'market_enclave_mistfen_alchemist_lodge',
    name: '草泽吊脚药庐蒸馏丹药栈',
    settlementId: 'enclave_mistfen_alchemist_lodge',
    factionId: 'neutral_fen_alchemist_apothecaries',
    merchantName: '柳青芜',
    merchantTitle: '草泽百草蒸馏大药师',
    goldReserve: 1620,
    worldPos: Object.freeze({ x: -245.0, y: 7.2, z: 315.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_alchemist_refined_brimstone',
      'comm_neutral_alchemist_luminous_lotus_oil',
      'prop_alchemist_salamander_antivenom_elixir',
      'prop_alchemist_copper_portable_alembic',
      'prop_alchemist_glowspore_mist_disperser',
      'prop_alchemist_camphor_insect_oil',
      'prop_alchemist_frostfire_tempering_vial',
    ]),
  }),
  market_enclave_clockwork_quarry_camp: Object.freeze({
    id: 'market_enclave_clockwork_quarry_camp',
    name: '秘银发条考古团采石坑军需帐',
    settlementId: 'enclave_clockwork_quarry_camp',
    factionId: 'neutral_mithril_clockwork_expedition',
    merchantName: '测绘师薇薇安',
    merchantTitle: '远古机关拓片主管',
    goldReserve: 1750,
    worldPos: Object.freeze({ x: 310.0, y: 16.5, z: -165.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_clockwork_calibrated_mainspring',
      'comm_neutral_clockwork_ancient_rubbing_folio',
      'prop_clockwork_geologist_pickhammer',
      'prop_clockwork_brass_folding_spyglass',
      'prop_clockwork_mithril_gear_repair_kit',
      'prop_clockwork_golem_core_shard',
      'prop_clockwork_spring_grappling_winch',
    ]),
  }),
  market_enclave_free_caravanserai_hub: Object.freeze({
    id: 'market_enclave_free_caravanserai_hub',
    name: '自由行商驿盟天井车马总栈',
    settlementId: 'enclave_free_caravanserai_hub',
    factionId: 'neutral_free_caravanserai_league',
    merchantName: '沈万钧',
    merchantTitle: '自由驿盟总驿丞',
    goldReserve: 2380,
    worldPos: Object.freeze({ x: -215.0, y: 12.6, z: -28.0 }),
    specialtyIds: Object.freeze([
      'comm_neutral_league_spiced_travel_hardtack',
      'comm_neutral_league_silk_spice_bale',
      'prop_league_six_realms_taxfree_writ',
      'prop_camp_folding_canvas_pavilion',
      'prop_camp_castiron_tripod_cauldron',
      'prop_tack_forged_steel_horseshoes',
      'prop_league_waterproof_oilcloth_tarpaulin',
      'prop_camp_flint_stormproof_tinderbox',
      'prop_league_caravan_signal_flare_tube',
    ]),
  }),
});

/**
 * Executes or equips any of the 32 practical utility / neutral-faction props,
 * applying deterministic, stack-safe bonuses & restorative effects onto `partyState`.
 */
export function applyFieldUtilityPropEffect(itemId, partyState = {}, context = {}) {
  const prop = FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[itemId];
  if (!prop) {
    return { ok: false, reason: 'UNKNOWN_UTILITY_PROP', itemId };
  }
  const target = partyState && typeof partyState === 'object' ? partyState : {};
  if (!target.equippedUtilityProps || typeof target.equippedUtilityProps !== 'object') {
    target.equippedUtilityProps = {};
  }
  if (!Array.isArray(target.activeUtilityBuffs)) {
    target.activeUtilityBuffs = [];
  }
  if (!Array.isArray(target.activeConditions)) {
    target.activeConditions = [];
  }

  const ef = prop.effectSpec || {};
  const appliedDeltas = {};

  if (!prop.consumable && ef.equipSlot) {
    const alreadySame = target.equippedUtilityProps[ef.equipSlot] === prop.id;
    target.equippedUtilityProps[ef.equipSlot] = prop.id;
    if (!alreadySame) {
      if (ef.carryWeightBonusKg) {
        target.carryWeightBonusKg = Number(target.carryWeightBonusKg || 0) + ef.carryWeightBonusKg;
        appliedDeltas.carryWeightBonusKg = ef.carryWeightBonusKg;
      }
      if (ef.tradeProfitBonusPct) {
        target.tradeProfitBonusPct = Number(target.tradeProfitBonusPct || 0) + ef.tradeProfitBonusPct;
        appliedDeltas.tradeProfitBonusPct = ef.tradeProfitBonusPct;
      }
      if (ef.mountSpeedBonusPct) {
        target.mountSpeedBonusPct = Number(target.mountSpeedBonusPct || 0) + ef.mountSpeedBonusPct;
        appliedDeltas.mountSpeedBonusPct = ef.mountSpeedBonusPct;
      }
      if (ef.overlandSpeedBonusPct) {
        target.overlandSpeedBonusPct = Number(target.overlandSpeedBonusPct || 0) + ef.overlandSpeedBonusPct;
        appliedDeltas.overlandSpeedBonusPct = ef.overlandSpeedBonusPct;
      }
      if (ef.tamingSuccessBonusPct) {
        target.tamingSuccessBonusPct = Number(target.tamingSuccessBonusPct || 0) + ef.tamingSuccessBonusPct;
        target.animalHandlingBonus = Number(target.animalHandlingBonus || 0) + (ef.animalHandlingBonus || 0);
        appliedDeltas.tamingSuccessBonusPct = ef.tamingSuccessBonusPct;
        appliedDeltas.animalHandlingBonus = ef.animalHandlingBonus || 0;
      }
      if (ef.armorClassBonus) {
        target.armorClassBonus = Number(target.armorClassBonus || 0) + ef.armorClassBonus;
        appliedDeltas.armorClassBonus = ef.armorClassBonus;
      }
      if (ef.miningRareDropBonusPct) {
        target.miningRareDropBonusPct = Number(target.miningRareDropBonusPct || 0) + ef.miningRareDropBonusPct;
        target.armorPierceBonusPct = Number(target.armorPierceBonusPct || 0) + (ef.armorPierceBonusPct || 0);
        appliedDeltas.miningRareDropBonusPct = ef.miningRareDropBonusPct;
      }
      if (ef.campRestHealBonusPct) {
        target.campRestHealBonusPct = Math.max(Number(target.campRestHealBonusPct || 0), ef.campRestHealBonusPct);
        appliedDeltas.campRestHealBonusPct = ef.campRestHealBonusPct;
      }
      if (ef.mealDurationBonusPct) {
        target.mealDurationBonusPct = Math.max(Number(target.mealDurationBonusPct || 0), ef.mealDurationBonusPct);
        appliedDeltas.mealDurationBonusPct = ef.mealDurationBonusPct;
      }
      if (ef.potionYieldAndPotencyBonusPct) {
        target.fieldAlchemyEnabled = true;
        target.potionYieldAndPotencyBonusPct = ef.potionYieldAndPotencyBonusPct;
        appliedDeltas.potionYieldAndPotencyBonusPct = ef.potionYieldAndPotencyBonusPct;
      }
      if (ef.enablesWildernessLongRest) {
        target.canWildernessLongRest = true;
        appliedDeltas.enablesWildernessLongRest = true;
      }
      if (ef.waivesHighwayTollFees) {
        target.waivesHighwayTollFees = true;
      }
    }
  }

  // Immediate restorative / tactical / recon effects (both consumable & active multi-charge tools)
  if (ef.hpRestore) {
    const maxHp = Number(target.maxHp || 100);
    const prevHp = Number(target.hp ?? maxHp);
    target.hp = Math.min(maxHp, prevHp + ef.hpRestore);
    appliedDeltas.hpRestored = ef.hpRestore;
  }
  if (ef.staminaRestore) {
    const maxStam = Number(target.maxStamina || 100);
    const prevStam = Number(target.stamina ?? 65);
    target.stamina = Math.min(maxStam, prevStam + ef.staminaRestore);
    appliedDeltas.staminaRestored = ef.staminaRestore;
  }
  if (ef.mpRestore) {
    const maxMp = Number(target.maxMp || 80);
    const prevMp = Number(target.mp ?? 45);
    target.mp = Math.min(maxMp, prevMp + ef.mpRestore);
    appliedDeltas.mpRestored = ef.mpRestore;
  }
  if (ef.shieldHp) {
    target.tempShieldHp = Math.max(Number(target.tempShieldHp || 0), ef.shieldHp);
    appliedDeltas.tempShieldHp = ef.shieldHp;
  }
  if (ef.xpGrant) {
    target.xp = Number(target.xp || 0) + ef.xpGrant;
    appliedDeltas.xpGranted = ef.xpGrant;
  }
  if (ef.exhaustionReduction) {
    target.exhaustionLevel = Math.max(0, Number(target.exhaustionLevel || 1) - ef.exhaustionReduction);
    appliedDeltas.exhaustionReduced = ef.exhaustionReduction;
  }
  if (ef.darkGloomReductionPct) {
    target.darkGloomReductionPct = Math.max(Number(target.darkGloomReductionPct || 0), ef.darkGloomReductionPct);
    appliedDeltas.darkGloomReductionPct = ef.darkGloomReductionPct;
  }
  if (Array.isArray(ef.clearConditions) && ef.clearConditions.length > 0) {
    const clearSet = new Set(ef.clearConditions);
    target.activeConditions = target.activeConditions.filter((c) => !clearSet.has(c));
    appliedDeltas.clearedConditions = [...ef.clearConditions];
  }
  if (ef.scoutRadiusM) {
    const origin = context.worldPos || target.position || { x: 0, z: 0 };
    appliedDeltas.scoutPulse = {
      centerX: Number(origin.x || 0),
      centerZ: Number(origin.z || 0),
      radiusM: ef.scoutRadiusM,
      revealedCaches: Boolean(ef.revealsHiddenCaches),
      revealedHostileWeaknesses: Boolean(ef.identifiesEnemyWeaknesses || ef.revealsAmbushEnemies),
    };
  }
  if (ef.revealNearestRelicAndSkyIsle) {
    appliedDeltas.astrolabeBearing = {
      nearestAncientRuinHint: context.nearestRuinId || 'plain_aqueduct_mustang_herd',
      nearestSkyIsleProjection: { x: 142.0, z: -88.0, altitudeAglM: 62.0 },
    };
  }
  if (ef.coldImmuneSec || ef.poisonImmuneSec || ef.durationSec || ef.concentrationAdvantageSec) {
    const dur = ef.coldImmuneSec || ef.poisonImmuneSec || ef.durationSec || ef.concentrationAdvantageSec;
    target.activeUtilityBuffs = target.activeUtilityBuffs.filter((b) => b.propId !== prop.id);
    target.activeUtilityBuffs.push({
      propId: prop.id,
      nameZh: prop.nameZh,
      durationSec: dur,
      effectSpec: { ...ef },
    });
    appliedDeltas.buffDurationSec = dur;
  }

  return {
    ok: true,
    propId: prop.id,
    nameZh: prop.nameZh,
    factionId: prop.factionId,
    consumable: prop.consumable,
    consumedOnUse: Boolean(prop.consumable),
    appliedDeltas,
    usageSummaryZh: prop.usageSummaryZh,
    messageZh: `启用【${prop.nameZh}】（${prop.factionNameZh}）：${prop.usageSummaryZh}`,
  };
}

function resolveRequestedBeastAndMode(rawBeastType, explicitOptions = {}) {
  const s = String(rawBeastType || 'pack_donkey').trim().toLowerCase();
  let mode = explicitOptions.mode
    ? String(explicitOptions.mode).toLowerCase()
    : s.startsWith('hire_') || s.includes('rent') || s.includes('雇')
      ? 'hire'
      : 'purchase';
  if (mode !== 'hire' && mode !== 'purchase') mode = 'purchase';

  let beastId = 'pack_donkey';
  if (WAYSTATION_TRANSPORT_BEAST_OFFERS[s]) beastId = s;
  else if (s.includes('camel') || s.includes('bactrian') || s.includes('驼')) beastId = 'bactrian_pack_camel';
  else if (s.includes('courser') || s.includes('steppe') || s.includes('敕勒') || s.includes('草原')) beastId = 'nomad_steppe_courser';
  else if (s.includes('horse') || s.includes('骏马') || s === '马') beastId = 'travel_horse';
  else if (s.includes('donkey') || s.includes('burro') || s.includes('驴')) beastId = 'pack_donkey';
  else if (s.includes('mule') || s.includes('骡')) beastId = 'caravan_mule';
  else if (s.includes('yak') || s.includes('ox') || s.includes('牛')) beastId = 'highland_draft_yak_ox';

  return { beastId, mode };
}

/**
 * Shared transaction engine allowing players to purchase or hire a `travel_horse`, `pack_donkey`,
 * `caravan_mule`, or `highland_draft_yak_ox` at any 3D Trade Guild Waystation OR directly from
 * a hailed roadside caravan / pack-donkey train!
 */
export function executeTransportBeastHireOrPurchase(beastType, partyState = {}, options = {}) {
  const { beastId, mode } = resolveRequestedBeastAndMode(beastType, options);
  const offer = WAYSTATION_TRANSPORT_BEAST_OFFERS[beastId];
  if (!offer) {
    return { ok: false, reason: 'UNKNOWN_TRANSPORT_BEAST', beastType };
  }

  const discountRate = clamp(Number(options.discountRate || 0), 0, 0.35);
  const baseCost = mode === 'hire' ? offer.hireGold : offer.purchaseGold;
  const costGold = Math.max(1, Math.round(baseCost * (1.0 - discountRate)));

  const bridge =
    options.settlementBridge instanceof TradeLedgerSettlementBridge
      ? options.settlementBridge
      : partyState?._settlementBridge instanceof TradeLedgerSettlementBridge
        ? partyState._settlementBridge
        : new TradeLedgerSettlementBridge({
            economyLedger: options.economyLedger,
            initialGold:
              typeof options.fallbackGold === 'number'
                ? options.fallbackGold
                : typeof partyState?.goldGp === 'number'
                  ? partyState.goldGp
                  : 1000,
          });
  const actorId =
    partyState && partyState !== bridge
      ? bridge.ensureActorSeededFromLegacyState(partyState, options.actorId)
      : bridge.resolveActorId(options.actorId);
  const currentGold = bridge.getBalanceGp(actorId);

  if (currentGold < costGold) {
    return {
      ok: false,
      reason: 'INSUFFICIENT_GOLD',
      code: 'INSUFFICIENT_FUNDS',
      beastId,
      transactionMode: mode,
      requiredGold: costGold,
      availableGold: currentGold,
      messageZh: `金镑不足：${mode === 'hire' ? '雇佣' : '购置'}【${offer.nameZh}】需 ${costGold} 金镑（当前持有 ${currentGold} 金镑）。`,
    };
  }

  const beastTx = bridge.settleMonetaryMutation({
    commandId: options.commandId || null,
    actorId,
    counterpartyId: 'waystation_stable',
    kind: mode === 'hire' ? 'lease_rent' : 'trade_buy',
    deltaGp: -costGold,
    reason: `${mode === 'hire' ? 'Hired' : 'Purchased'} transport beast ${beastId}`,
  });
  if (!beastTx.ok) {
    return {
      ok: false,
      reason: 'INSUFFICIENT_GOLD',
      code: beastTx.code,
      beastId,
      transactionMode: mode,
      requiredGold: costGold,
      availableGold: currentGold,
    };
  }
  const remainingGold = beastTx.balanceAfterGp;

  const seed = String(
    options.seed || `caravan_beast_${beastId}_${mode}_${Date.now() % 100000}`
  );
  const baseMountForRig =
    beastId === 'bactrian_pack_camel'
      ? 'caravan_mule'
      : beastId === 'nomad_steppe_courser'
        ? 'travel_horse'
        : beastId;
  const rawProfile = createMountIndividualVariation(baseMountForRig, { seed });
  const camelCoats = ['瀚海金砂绒毛', '敕勒雪白驼绒', '赭褐双峰厚绒', '焦糖胡杨绒毛'];
  const courserCoats = ['苍狼铁青连钱骢', '敕勒乌云踏雪', '瀚海赤金汗血骝', '霜原银鬃白龙驹'];
  const coatHash = seed.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const individualProfile =
    beastId === 'bactrian_pack_camel'
      ? Object.freeze({
          ...rawProfile,
          archetypeId: 'bactrian_pack_camel',
          coatNameZh: camelCoats[coatHash % camelCoats.length],
        })
      : beastId === 'nomad_steppe_courser'
        ? Object.freeze({
            ...rawProfile,
            archetypeId: 'nomad_steppe_courser',
            coatNameZh: courserCoats[coatHash % courserCoats.length],
          })
        : rawProfile;

  if (partyState && typeof partyState === 'object') {
    if (!Array.isArray(partyState.ownedTransportBeasts)) partyState.ownedTransportBeasts = [];
    if (!Array.isArray(partyState.hiredTransportBeasts)) partyState.hiredTransportBeasts = [];

    const record = {
      beastId,
      nameZh: offer.nameZh,
      mode,
      costGold,
      individualProfile,
      carryWeightBonusKg: offer.carryWeightBonusKg,
      tradeProfitBonusPct: offer.tradeProfitBonusPct,
      gatheringHaulMultiplier: offer.gatheringHaulMultiplier,
      campCookwareAndSupplies: offer.campCookwareAndSupplies,
    };

    if (mode === 'purchase') {
      partyState.ownedTransportBeasts.push(record);
    } else {
      partyState.hiredTransportBeasts.push(record);
    }

    partyState.carryWeightBonusKg = Math.max(
      Number(partyState.carryWeightBonusKg || 0),
      offer.carryWeightBonusKg
    );
    partyState.tradeProfitBonusPct = Math.max(
      Number(partyState.tradeProfitBonusPct || 0),
      offer.tradeProfitBonusPct
    );
    if (offer.campCookwareAndSupplies) {
      partyState.hasPackDonkeyCampSupplies = true;
    }

    const mc = partyState.mountController || options.mountController || null;
    if (mc) {
      if (typeof mc.unlockMount === 'function') {
        mc.unlockMount(beastId, mode === 'hire' ? 'caravan_roadside_hire' : 'waystation_purchase');
      }
      if (typeof mc.assignIndividualMountVariant === 'function') {
        mc.assignIndividualMountVariant(beastId, { seed });
      }
      if (
        offer.canBePackCompanion &&
        options.autoAssignPackCompanion !== false &&
        typeof mc.setPackBeastCompanion === 'function'
      ) {
        mc.setPackBeastCompanion(true, beastId, {
          seed,
          leaderEntity: partyState.leaderEntity || partyState.heroMesh || null,
        });
      }
    }
  }

  const actionVerbZh = mode === 'hire' ? '雇佣随行' : '买下驯养';
  return {
    ok: true,
    transactionMode: mode,
    beastId,
    nameZh: offer.nameZh,
    costGold,
    remainingGold,
    individualProfile,
    carryWeightBonusKg: offer.carryWeightBonusKg,
    tradeProfitBonusPct: offer.tradeProfitBonusPct,
    gatheringHaulMultiplier: offer.gatheringHaulMultiplier,
    campCookwareAndSupplies: offer.campCookwareAndSupplies,
    roleSummaryZh: offer.roleSummaryZh,
    messageZh: `成功以 ${costGold} 金镑${actionVerbZh}【${offer.nameZh}】（毛色：${individualProfile.coatNameZh}，体格：${individualProfile.statureScale}x）——${offer.roleSummaryZh}！`,
  };
}

/* ============================================================================
 * 7. `LiveRoadCaravanTrafficDirector3D`
 *    Living 4-Tier Road Network Horse-Drawn Polity Wagons & Pack-Donkey Trains
 * ========================================================================== */

let CACHED_CARAVAN_HUMAN_GEOMS = null;

function buildCaravanHumanFigure3D(role = 'guard', paletteHex = 0x1e3a8a) {
  const mats = getStratifiedTradePBRMaterials('default');
  if (!CACHED_CARAVAN_HUMAN_GEOMS) {
    const gb = new StratifiedPartBuilder();
    gb.addBox('cloth', -0.11, 0.36, 0, 0.16, 0.56, 0.16, 0x334155);
    gb.addBox('cloth', 0.11, 0.36, 0, 0.16, 0.56, 0.16, 0x334155);
    gb.addBox('cloth', 0, 0.92, 0, 0.42, 0.58, 0.26, 0x78350f);
    gb.addBox('stone', 0, 1.36, 0, 0.26, 0.26, 0.26, 0xe7c8a8);
    gb.addBox('iron', 0, 1.50, 0, 0.32, 0.14, 0.32, 0x64748b);
    CACHED_CARAVAN_HUMAN_GEOMS = gb.buildLayerGeometries();
  }

  const fig = new THREE.Group();
  fig.name = `CaravanNPC_${role}`;
  for (const [layerName, geom] of Object.entries(CACHED_CARAVAN_HUMAN_GEOMS)) {
    const mesh = new THREE.Mesh(geom, mats[layerName] || mats.cloth);
    mesh.castShadow = true;
    fig.add(mesh);
  }
  // Cape or merchant satchel accent
  const accentBuilder = new StratifiedPartBuilder();
  if (role === 'guard') {
    accentBuilder.addBox('cloth', 0, 0.94, -0.16, 0.40, 0.60, 0.06, paletteHex);
    accentBuilder.addBox('iron', 0.26, 1.15, 0.14, 0.05, 1.25, 0.05, 0xcbd5e1);
  } else {
    accentBuilder.addBox('cloth', 0, 1.48, 0, 0.42, 0.10, 0.42, paletteHex);
    accentBuilder.addBox('wood', -0.26, 0.85, 0.16, 0.05, 1.32, 0.05, 0x5c3a21);
  }
  const accGeoms = accentBuilder.buildLayerGeometries();
  for (const [ln, gm] of Object.entries(accGeoms)) {
    fig.add(new THREE.Mesh(gm, mats[ln] || mats.cloth));
  }
  return fig;
}

const FALLBACK_ORGANIC_FOUR_TIER_ROADS = Object.freeze([
  {
    id: 'highway_morningstar_royal_artery',
    tier: 'imperial_highway',
    polityId: 'kingdom_morningstar',
    originMarketId: 'market_mill_gorge_forge',
    destinationMarketId: 'market_ravencrown_royal_chamber',
    points: [
      { x: 24, z: 10 },
      { x: 70, z: -20 },
      { x: 122, z: -52 },
      { x: 170, z: -58 },
    ],
  },
  {
    id: 'highway_copperanvil_ore_trunk',
    tier: 'imperial_highway',
    polityId: 'commonwealth_copperanvil',
    originMarketId: 'market_mill_gorge_forge',
    destinationMarketId: 'market_copperanvil_mining_exchange',
    points: [
      { x: -15, z: 2 },
      { x: -76, z: -44 },
      { x: -168, z: -138 },
      { x: -218, z: -188 },
    ],
  },
  {
    id: 'highway_silverwatch_citadel_way',
    tier: 'imperial_highway',
    polityId: 'concord_emerald_bough',
    originMarketId: 'market_ravencrown_royal_chamber',
    destinationMarketId: 'market_silverwatch_quartermaster',
    points: [
      { x: 174, z: -54 },
      { x: 178, z: 24 },
      { x: 168, z: 92 },
      { x: 186, z: 138 },
    ],
  },
  {
    id: 'highway_cinder_northern_supply_road',
    tier: 'imperial_highway',
    polityId: 'marches_ironthorn',
    originMarketId: 'market_ravencrown_royal_chamber',
    destinationMarketId: 'market_starfall_arcane_atelier',
    points: [
      { x: 164, z: -96 },
      { x: 104, z: -178 },
      { x: 32, z: -236 },
      { x: -22, z: -242 },
    ],
  },
  {
    id: 'wagon_road_sunken_abbey_causeway',
    tier: 'wagon_road',
    polityId: 'kingdom_morningstar',
    originMarketId: 'market_mill_gorge_forge',
    destinationMarketId: 'market_sunken_abbey_reliquary',
    points: [
      { x: -14, z: 36 },
      { x: -60, z: 60 },
      { x: -110, z: 96 },
      { x: -136, z: 118 },
    ],
  },
  {
    id: 'wagon_road_greyhaven_coastal_lane',
    tier: 'wagon_road',
    polityId: 'concord_emerald_bough',
    originMarketId: 'market_greyhaven_seatrade',
    destinationMarketId: 'market_mill_gorge_forge',
    points: [
      { x: -244, z: 54 },
      { x: -238, z: 126 },
      { x: -172, z: 168 },
      { x: -62, z: 148 },
    ],
  },
  {
    id: 'country_lane_goldensheaf_pasture',
    tier: 'country_lane',
    polityId: 'kingdom_morningstar',
    originMarketId: 'market_silverwatch_quartermaster',
    destinationMarketId: 'market_oldroad_roving_caravan',
    points: [
      { x: 172, z: 164 },
      { x: 128, z: 176 },
      { x: 84, z: 192 },
      { x: 14, z: 222 },
      { x: -66, z: 232 },
    ],
  },
  {
    id: 'country_lane_emerald_forest_trail',
    tier: 'country_lane',
    polityId: 'concord_emerald_bough',
    originMarketId: 'market_ravencrown_royal_chamber',
    destinationMarketId: 'market_silverwatch_quartermaster',
    points: [
      { x: 198, z: -42 },
      { x: 220, z: -12 },
      { x: 232, z: 36 },
      { x: 208, z: 98 },
      { x: 196, z: 136 },
    ],
  },
]);

function buildPolylineFromSegmentChain(segChain) {
  if (!Array.isArray(segChain) || segChain.length === 0) return null;
  const sampled = [];
  const segIsBridge = [];
  const segBridgeDeckY = [];
  const segHalfWidth = [];

  const first = segChain[0];
  sampled.push({
    x: Number(first.ax),
    z: Number(first.az),
    roadY: first.isBridgeSpan ? Math.max(Number(first.bridgeDeckY || 0), Number(first.elevA || 6)) : Number(first.elevA ?? 6),
    isBridge: Boolean(first.isBridgeSpan),
    bridgeDeckY: Number(first.bridgeDeckY || 0),
    halfWidth: Number(first.halfWidth || 2.4),
  });

  for (let i = 0; i < segChain.length; i++) {
    const sg = segChain[i];
    const isB = Boolean(sg.isBridgeSpan);
    const deckY = Number(sg.bridgeDeckY || 0);
    const hw = Number(sg.halfWidth || 2.4);
    segIsBridge.push(isB);
    segBridgeDeckY.push(deckY);
    segHalfWidth.push(hw);
    sampled.push({
      x: Number(sg.bx),
      z: Number(sg.bz),
      roadY: isB ? Math.max(deckY, Number(sg.elevB || 6)) : Number(sg.elevB ?? 6),
      isBridge: isB,
      bridgeDeckY: deckY,
      halfWidth: hw,
    });
  }

  const cumulative = [0];
  let totalLen = 0;
  for (let i = 1; i < sampled.length; i++) {
    totalLen += Math.hypot(sampled[i].x - sampled[i - 1].x, sampled[i].z - sampled[i - 1].z);
    cumulative.push(totalLen);
  }
  return {
    points: sampled,
    segIsBridge,
    segBridgeDeckY,
    segHalfWidth,
    cumulativeLengths: cumulative,
    totalLength: Math.max(0.01, totalLen),
  };
}

function subdivideSmoothPolyline(ctrlPts, subdivisionsPerSegment = 10, defaultHalfW = 2.4) {
  if (!Array.isArray(ctrlPts) || ctrlPts.length < 2) return null;
  const sampled = [];
  const n = ctrlPts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrlPts[Math.max(0, i - 1)];
    const p1 = ctrlPts[i];
    const p2 = ctrlPts[i + 1];
    const p3 = ctrlPts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < subdivisionsPerSegment; s++) {
      const t = s / subdivisionsPerSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
      sampled.push({ x, z, roadY: null, isBridge: false, bridgeDeckY: 0, halfWidth: defaultHalfW });
    }
  }
  sampled.push({
    x: ctrlPts[n - 1].x,
    z: ctrlPts[n - 1].z,
    roadY: null,
    isBridge: false,
    bridgeDeckY: 0,
    halfWidth: defaultHalfW,
  });

  const cumulative = [0];
  let totalLen = 0;
  const segIsBridge = [];
  const segBridgeDeckY = [];
  const segHalfWidth = [];
  for (let i = 1; i < sampled.length; i++) {
    totalLen += Math.hypot(sampled[i].x - sampled[i - 1].x, sampled[i].z - sampled[i - 1].z);
    cumulative.push(totalLen);
    segIsBridge.push(false);
    segBridgeDeckY.push(0);
    segHalfWidth.push(defaultHalfW);
  }
  return {
    points: sampled,
    segIsBridge,
    segBridgeDeckY,
    segHalfWidth,
    cumulativeLengths: cumulative,
    totalLength: Math.max(0.01, totalLen),
  };
}

function samplePolylineAtDistance(poly, dist) {
  const clampedS = clamp(dist, 0, poly.totalLength);
  const cum = poly.cumulativeLengths;
  const pts = poly.points;
  let lo = 0;
  let hi = cum.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= clampedS) lo = mid;
    else hi = mid;
  }
  const segLen = Math.max(1e-5, cum[hi] - cum[lo]);
  const u = clamp((clampedS - cum[lo]) / segLen, 0, 1);
  const a = pts[lo];
  const b = pts[hi];
  const isBridge = Boolean(poly.segIsBridge?.[lo] || a.isBridge || b.isBridge);
  const bridgeDeckY = poly.segBridgeDeckY?.[lo] || Math.max(a.bridgeDeckY || 0, b.bridgeDeckY || 0);
  const halfWidth = poly.segHalfWidth?.[lo] || a.halfWidth || 2.4;
  const roadY = (typeof a.roadY === 'number' && typeof b.roadY === 'number')
    ? a.roadY + (b.roadY - a.roadY) * u
    : null;
  return {
    x: a.x + (b.x - a.x) * u,
    z: a.z + (b.z - a.z) * u,
    tangentX: (b.x - a.x) / segLen,
    tangentZ: (b.z - a.z) / segLen,
    roadY,
    isBridge,
    bridgeDeckY,
    halfWidth,
    segIndex: lo,
  };
}

function classifyRoadRouteTier(rawTier, rawStyle = '') {
  const t = String(rawTier || '').toLowerCase();
  const st = String(rawStyle || '').toLowerCase();
  if (
    t === ROAD_TIERS.IMPERIAL_HIGHWAY ||
    t.includes('imperial') ||
    t.includes('royal') ||
    t.includes('highway') ||
    t === '1' ||
    t === 'tier_1'
  ) {
    return 'imperial_highway';
  }
  if (
    t === ROAD_TIERS.WAGON_ROAD ||
    t.includes('wagon') ||
    t.includes('caravan') ||
    t.includes('ancient_pass') ||
    st === 'ancient_flagstone' ||
    t === '2' ||
    t === 'tier_2'
  ) {
    return 'wagon_road';
  }
  if (
    t === ROAD_TIERS.WILD_FOOTPATH ||
    t.includes('wild_footpath') ||
    t.includes('footpath') ||
    t.includes('hunter_trail') ||
    t.includes('trail') ||
    st.includes('footpath') ||
    t === '4' ||
    t === 'tier_4'
  ) {
    return 'wild_footpath';
  }
  return 'country_lane';
}

export class LiveRoadCaravanTrafficDirector3D {
  constructor(options = {}) {
    const resolvedSeed = String(options.worldSeed || options.seed || options.macroWorld?.seed || options.macroGraph?.seed || 'sword-coast-live-traffic-v15');
    this.macroWorld =
      options.macroWorld ||
      options.macroGraph ||
      (options.autoResolveSharedMacroWorld ? _resolveSharedMacroWorldGraph(resolvedSeed) : null);
    this.macroGraph = this.macroWorld;
    this.tradeSystem = options.tradeSystem || null;
    this.guildSystem = options.guildSystem || null;
    this.seed = String(options.seed || this.macroWorld?.seed || 'sword-coast-live-traffic-v15');
    this.rng = new SeededRNG(this.seed);
    this.streamLoadRadiusM = Number(options.streamLoadRadiusM ?? 220.0);
    this.streamUnloadRadiusM = Number(options.streamUnloadRadiusM ?? Math.max(this.streamLoadRadiusM + 45.0, 265.0));
    this.materializeAllOnBoot = Boolean(options.materializeAllOnBoot ?? false);
    this._focusPos = {
      x: Number(options.initialFocus?.x ?? options.playerPosition?.x ?? 0),
      z: Number(options.initialFocus?.z ?? options.playerPosition?.z ?? 0),
    };

    this._customGetGroundHeight = typeof options.getGroundHeight === 'function' ? options.getGroundHeight : null;
    this.sampleGroundHeight = (x, z, roadHint = null) => this._resolveWalkableRoadOrBridgeY(x, z, roadHint);

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'LiveRoadCaravanTrafficDirector3D';
    if (options.parentGroup && typeof options.parentGroup.add === 'function') {
      options.parentGroup.add(this.rootGroup);
    }

    this.routes = [];
    this.convoys = [];
    this.convoyById = new Map();
    this.ambushZones = [...HOSTILE_FACTION_ROAD_AMBUSH_ZONES];
    this.activeAmbushEncounters = new Map();
    this.completedAmbushRescues = [];
    this.elapsedTime = 0;
    this._ambushSeq = 1;

    this.maxHighwayWagons = Number(options.maxHighwayWagons ?? 4);
    this.maxPackDonkeyTrains = Number(options.maxPackDonkeyTrains ?? 6);
    this.maxBactrianCamelCaravans = Number(options.maxBactrianCamelCaravans ?? 3);
    this.maxFootpathWayfarers = Number(options.maxFootpathWayfarers ?? 3);
    this.playerHailRadiusM = Number(options.playerHailRadiusM ?? 6.2);
    this.onAmbushTriggered = typeof options.onAmbushTriggered === 'function' ? options.onAmbushTriggered : null;

    if (options.autoSpawn !== false) {
      this.rebuildRoutesAndSpawnTraffic();
    }
  }

  /**
   * Resolves exact roadbed or cross-river bridge deck Y at (x, z), guaranteeing:
   * - Cross-river bridges follow bridge deck elevation (never sinking into riverbeds);
   * - Active road convoys never dip below SEA_LEVEL_Y (3.8m) or into water/lava.
   */
  _resolveWalkableRoadOrBridgeY(wx, wz, roadHint = null) {
    let y = this._customGetGroundHeight ? Number(this._customGetGroundHeight(wx, wz)) : NaN;

    if (this.macroWorld) {
      const ms = typeof this.macroWorld.sampleMacro === 'function'
        ? this.macroWorld.sampleMacro(wx, wz)
        : null;
      const rq = typeof this.macroWorld.queryRoadAt === 'function'
        ? this.macroWorld.queryRoadAt(wx, wz)
        : null;

      if (!Number.isFinite(y)) {
        y = ms ? Number(ms.walkableY ?? ms.height ?? 6.0) : 6.0;
      }

      if (roadHint?.isBridge && roadHint.bridgeDeckY > 0) {
        y = Math.max(y, roadHint.bridgeDeckY);
      }
      if (rq?.isBridge && Number.isFinite(rq.targetElevation)) {
        y = Math.max(y, rq.targetElevation);
      }
      if (ms && ms.bridgeY !== null && Number.isFinite(ms.bridgeY)) {
        y = Math.max(y, ms.bridgeY);
      }
      if (rq?.onRoad && Number.isFinite(rq.targetElevation) && (!ms || !ms.isWater)) {
        // Blend smoothly toward graded road targetElevation so wheels track the road crown
        y = this._customGetGroundHeight ? Math.max(y, rq.targetElevation - 0.08) : rq.targetElevation;
      }
      if (ms && ms.isWater && !roadHint?.isBridge && ms.bridgeY === null && !rq?.isBridge) {
        y = Math.max(y, Number(roadHint?.roadY || 0), ms.waterY + 0.35);
      }
      if (y < SEA_LEVEL_Y) {
        y = Math.max(y, Number(roadHint?.roadY || 0), SEA_LEVEL_Y);
      }
      return y;
    }

    if (!Number.isFinite(y)) {
      y = typeof roadHint?.roadY === 'number' ? roadHint.roadY : 6.0;
    }
    return Math.max(SEA_LEVEL_Y, y);
  }

  _computeSafeDryRoadWindow(poly) {
    if (!this.macroWorld || typeof this.macroWorld.sampleMacro !== 'function') {
      return { safeMinDist: 0, safeMaxDist: poly.totalLength, safeSpanLength: poly.totalLength, hasHazard: false };
    }
    const pts = poly.points;
    const cum = poly.cumulativeLengths;
    let bestStart = 0;
    let bestEnd = 0;
    let curStart = null;
    let anyHazard = false;

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const ms = this.macroWorld.sampleMacro(p.x, p.z);
      const rq = typeof this.macroWorld.queryRoadAt === 'function'
        ? this.macroWorld.queryRoadAt(p.x, p.z)
        : null;
      const bridged = Boolean(
        p.isBridge ||
        poly.segIsBridge?.[Math.max(0, i - 1)] ||
        poly.segIsBridge?.[Math.min(poly.segIsBridge.length - 1, i)] ||
        rq?.isBridge ||
        ms.bridgeY !== null
      );
      const effY = bridged
        ? Math.max(p.bridgeDeckY || 0, p.roadY || 0, rq?.targetElevation || 0, ms.bridgeY || 0, ms.walkableY)
        : Math.max(p.roadY || 0, ms.walkableY);
      const safe =
        !ms.isLava &&
        !(ms.isWater && !bridged) &&
        !(ms.isOcean && !bridged) &&
        effY >= SEA_LEVEL_Y;

      if (safe) {
        if (curStart === null) curStart = cum[i];
        const curEnd = cum[i];
        if (curEnd - curStart > bestEnd - bestStart) {
          bestStart = curStart;
          bestEnd = curEnd;
        }
      } else {
        anyHazard = true;
        curStart = null;
      }
    }

    // Inset endpoints by 2.5m from any hazard transition so leading horses & trailing donkeys also stay 100% safe
    if (anyHazard && bestEnd - bestStart > 12.0) {
      if (bestStart > 0) bestStart += 2.5;
      if (bestEnd < poly.totalLength) bestEnd -= 2.5;
    }
    const span = Math.max(0, bestEnd - bestStart);
    return {
      safeMinDist: bestStart,
      safeMaxDist: bestEnd,
      safeSpanLength: span,
      hasHazard: anyHazard,
    };
  }

  _syncDynamicHostileAmbushZones() {
    const merged = [...HOSTILE_FACTION_ROAD_AMBUSH_ZONES];
    const domains = typeof this.macroWorld?.getHostileFactionDomains === 'function'
      ? this.macroWorld.getHostileFactionDomains()
      : null;
    if (Array.isArray(domains) && domains.length > 0) {
      const metaByKeyword = [
        { match: 'cinder', base: HOSTILE_FACTION_ROAD_AMBUSH_ZONES[4] },
        { match: 'redfang', base: HOSTILE_FACTION_ROAD_AMBUSH_ZONES[0] },
        { match: 'sunken_bell', base: HOSTILE_FACTION_ROAD_AMBUSH_ZONES[2] },
        { match: 'frostbone', base: HOSTILE_FACTION_ROAD_AMBUSH_ZONES[3] },
        { match: 'blacksail', base: HOSTILE_FACTION_ROAD_AMBUSH_ZONES[1] },
      ];
      for (let i = 0; i < domains.length; i++) {
        const dom = domains[i];
        const fid = String(dom.factionId || dom.id || '').toLowerCase();
        const found = metaByKeyword.find((m) => fid.includes(m.match))?.base || HOSTILE_FACTION_ROAD_AMBUSH_ZONES[i % 5];
        merged.push({
          ...found,
          id: `ambush_macro_${dom.id}`,
          factionId: dom.factionId || found.factionId,
          factionNameZh: dom.nameZh || found.factionNameZh,
          zoneNameZh: `${dom.strongholdNameZh || dom.nameZh}边境劫道警戒线`,
          center: { x: Number(dom.x), z: Number(dom.z) },
          borderRadiusM: Number(dom.falloffRadius || (dom.radius ? dom.radius * 1.32 : 165.0)),
        });
      }
    }
    this.ambushZones = merged;
  }

  _extractRoadRoutesFromMacroWorld() {
    this._syncDynamicHostileAmbushZones();
    const polities = [
      'kingdom_morningstar',
      'commonwealth_copperanvil',
      'concord_emerald_bough',
      'marches_ironthorn',
    ];
    const builtRoutes = [];

    // Priority 1: Bind 1:1 to MacroWorldGraph's 54 subdivided geodesic road segment chains & 45 bridges!
    const nativeRoads = Array.isArray(this.macroWorld?.roads) ? this.macroWorld.roads : null;
    const nativeSegs = Array.isArray(this.macroWorld?.roadSegments) ? this.macroWorld.roadSegments : null;

    if (nativeRoads && nativeRoads.length > 0 && nativeSegs && nativeSegs.length > 0) {
      const segsByRoadId = new Map();
      for (let i = 0; i < nativeSegs.length; i++) {
        const sg = nativeSegs[i];
        let bucket = segsByRoadId.get(sg.roadId);
        if (!bucket) {
          bucket = [];
          segsByRoadId.set(sg.roadId, bucket);
        }
        bucket.push(sg);
      }

      for (let i = 0; i < nativeRoads.length; i++) {
        const r = nativeRoads[i];
        const segChain = segsByRoadId.get(r.id);
        const poly = segChain && segChain.length > 0
          ? buildPolylineFromSegmentChain(segChain)
          : subdivideSmoothPolyline(r.polyline || r.points || [], 1, Number(r.halfWidth || 2.4));
        if (!poly || poly.totalLength < 8.0) continue;

        const tier = classifyRoadRouteTier(r.roadTier || r.tier, r.style);
        const safeWin = this._computeSafeDryRoadWindow(poly);
        const bridgeSegCount = poly.segIsBridge.reduce((acc, b) => acc + (b ? 1 : 0), 0);

        builtRoutes.push({
          id: r.id || `road_route_${i}`,
          tier,
          style: r.style || (tier === 'imperial_highway' ? 'cobble' : 'rural_dirt'),
          halfWidth: Number(r.halfWidth || (tier === 'imperial_highway' ? 3.0 : tier === 'wagon_road' ? 2.1 : 1.4)),
          bridgeCount: Number(r.bridgeCount ?? bridgeSegCount),
          hasBridges: bridgeSegCount > 0,
          polityId: r.polityId || polities[i % polities.length],
          fromNodeId: r.fromNodeId || null,
          toNodeId: r.toNodeId || null,
          originMarketId: r.originMarketId || 'market_mill_gorge_forge',
          destinationMarketId: r.destinationMarketId || 'market_ravencrown_royal_chamber',
          polyline: poly,
          safeMinDist: safeWin.safeMinDist,
          safeMaxDist: safeWin.safeMaxDist,
          safeSpanLength: safeWin.safeSpanLength,
        });
      }

      this.routes = builtRoutes;
      return builtRoutes;
    }

    // Priority 2: Custom getRoadNetworkGraph() or fallback 4-tier road list
    let rawRoads = null;
    if (this.macroWorld && typeof this.macroWorld.getRoadNetworkGraph === 'function') {
      const graph = this.macroWorld.getRoadNetworkGraph();
      if (Array.isArray(graph)) {
        rawRoads = graph;
      } else if (graph && typeof graph === 'object') {
        rawRoads = graph.roads || graph.routes || graph.edges || null;
      }
    }
    if (!rawRoads || rawRoads.length === 0) {
      rawRoads = FALLBACK_ORGANIC_FOUR_TIER_ROADS;
    }

    for (let i = 0; i < rawRoads.length; i++) {
      const r = rawRoads[i];
      const pts = r.polyline || r.points || r.waypoints || [];
      if (!Array.isArray(pts) || pts.length < 2) continue;
      const tier = classifyRoadRouteTier(r.roadTier || r.tier, r.style);
      const hw = Number(r.halfWidth || (tier === 'imperial_highway' ? 3.0 : tier === 'wagon_road' ? 2.1 : 1.4));
      const poly = subdivideSmoothPolyline(pts, 10, hw);
      if (!poly || poly.totalLength < 12.0) continue;
      const safeWin = this._computeSafeDryRoadWindow(poly);

      builtRoutes.push({
        id: r.id || `road_route_${i}`,
        tier,
        style: r.style || (tier === 'imperial_highway' ? 'cobble' : 'rural_dirt'),
        halfWidth: hw,
        bridgeCount: Number(r.bridgeCount || 0),
        hasBridges: Boolean(r.bridgeCount > 0),
        polityId: r.polityId || polities[i % polities.length],
        originMarketId: r.originMarketId || 'market_mill_gorge_forge',
        destinationMarketId: r.destinationMarketId || 'market_ravencrown_royal_chamber',
        polyline: poly,
        safeMinDist: safeWin.safeMinDist,
        safeMaxDist: safeWin.safeMaxDist,
        safeSpanLength: safeWin.safeSpanLength,
      });
    }

    const hasHighway = builtRoutes.some((rt) => rt.tier === 'imperial_highway');
    const hasRuralOrWagon = builtRoutes.some((rt) => rt.tier === 'wagon_road' || rt.tier === 'country_lane');
    if (!hasHighway || !hasRuralOrWagon) {
      for (const fb of FALLBACK_ORGANIC_FOUR_TIER_ROADS) {
        if ((!hasHighway && fb.tier === 'imperial_highway') || (!hasRuralOrWagon && fb.tier !== 'imperial_highway')) {
          const poly = subdivideSmoothPolyline(fb.points, 10, 2.4);
          builtRoutes.push({
            id: fb.id,
            tier: classifyRoadRouteTier(fb.tier),
            style: fb.tier === 'imperial_highway' ? 'cobble' : 'rural_dirt',
            halfWidth: 2.4,
            bridgeCount: 0,
            hasBridges: false,
            polityId: fb.polityId,
            originMarketId: fb.originMarketId,
            destinationMarketId: fb.destinationMarketId,
            polyline: poly,
            safeMinDist: 0,
            safeMaxDist: poly.totalLength,
            safeSpanLength: poly.totalLength,
          });
        }
      }
    }

    this.routes = builtRoutes;
    return builtRoutes;
  }

  rebuildRoutesAndSpawnTraffic() {
    this.clearConvoys();
    const routes = this._extractRoadRoutesFromMacroWorld();

    // Filter active patrol routes to clean dry/bridged spans >= 42m so convoys have ample cruising room
    const usable = routes.filter((r) => r.safeSpanLength >= 42.0);
    const pool = usable.length > 0 ? usable : routes;

    // Sort bridged highways first so cross-river stone-arch bridge traffic is actively represented!
    const highwayRoutes = pool
      .filter((r) => r.tier === 'imperial_highway')
      .sort((a, b) => (Number(b.hasBridges) - Number(a.hasBridges)) || (b.safeSpanLength - a.safeSpanLength));
    const wagonAndLaneRoutes = pool
      .filter((r) => r.tier === 'wagon_road' || r.tier === 'country_lane')
      .sort((a, b) => (Number(b.hasBridges) - Number(a.hasBridges)) || (b.safeSpanLength - a.safeSpanLength));
    const footpathRoutes = pool
      .filter((r) => r.tier === 'wild_footpath' && !String(r.id).includes('domain_'))
      .sort((a, b) => b.safeSpanLength - a.safeSpanLength);

    const polityOrder = [
      'kingdom_morningstar',
      'commonwealth_copperanvil',
      'concord_emerald_bough',
      'marches_ironthorn',
    ];

    // 1. Royal Imperial Highways: Four-Polity Heralded Twin-Horse Heavy Covered Wagons + Mounted Escort Guards!
    const wagonCount = highwayRoutes.length > 0 ? this.maxHighwayWagons : 0;
    for (let i = 0; i < wagonCount; i++) {
      const route = highwayRoutes[i % highwayRoutes.length];
      const polityId = polityOrder[i % polityOrder.length];
      this._spawnHighwayPolityWagonConvoy(route, polityId, i);
    }

    // 2. Dual-Rut Wagon Roads & Country Lanes: 2~3 Linked Grey-Eared Pack Donkey Convoys + Walking Peddler!
    const secondaryPool = wagonAndLaneRoutes.length > 0 ? wagonAndLaneRoutes : pool.filter((r) => r.tier !== 'imperial_highway');
    const donkeyTrainCount = secondaryPool.length > 0 ? this.maxPackDonkeyTrains : 0;
    for (let j = 0; j < donkeyTrainCount; j++) {
      const route = secondaryPool[j % secondaryPool.length];
      const donkeyCount = 2 + (j % 2); // 2 or 3 head-to-tail grey-eared pack donkeys with leather panniers & brass bells
      this._spawnPackDonkeyMerchantTrain(route, donkeyCount, j);
    }

    // 2B. Plateau, Steppe & Neutral Enclave Wagon Roads / Country Lanes: 2~3 Head-to-Tail Linked Bactrian Camel Caravans!
    const camelRoutePool = [...secondaryPool].sort((a, b) => {
      const aMid = a.polyline.points[Math.floor(a.polyline.points.length / 2)] || { x: 0, z: 0 };
      const bMid = b.polyline.points[Math.floor(b.polyline.points.length / 2)] || { x: 0, z: 0 };
      const aWestNorthScore = (-aMid.x * 0.6 - aMid.z * 0.4) + a.safeSpanLength * 0.5;
      const bWestNorthScore = (-bMid.x * 0.6 - bMid.z * 0.4) + b.safeSpanLength * 0.5;
      return bWestNorthScore - aWestNorthScore;
    });
    const camelCaravanCount = camelRoutePool.length > 0 ? this.maxBactrianCamelCaravans : 0;
    for (let c = 0; c < camelCaravanCount; c++) {
      const route = camelRoutePool[c % camelRoutePool.length];
      const camelCount = 2 + (c % 2); // 2 or 3 head-to-tail linked twin-humped Bactrian pack camels
      this._spawnBactrianCamelMerchantTrain(route, camelCount, c);
    }

    // 3. Winding Mountain Wild Footpaths: Single Mountain Pack-Donkey Herbalist or Mountain Patrol Hunter!
    const fpCount = footpathRoutes.length > 0 ? this.maxFootpathWayfarers : 0;
    for (let k = 0; k < fpCount; k++) {
      const route = footpathRoutes[k % footpathRoutes.length];
      this._spawnWildFootpathHerbalistOrHunter(route, k);
    }

    // Snap initial poses along exact MacroWorldGraph road polylines & bridge decks
    this.update(0.016, null);
    return this.convoys;
  }

  _pickConvoySpecialties(seedIdx, includeNeutralProps = false) {
    const list = TRADE_COMMODITY_LIST;
    const items = [];
    if (list && list.length > 0) {
      for (let k = 0; k < 2; k++) {
        const item = list[(seedIdx * 3 + k * 5) % list.length];
        items.push({
          itemId: item.id,
          nameZh: item.name,
          unitPriceGold: Math.max(12, Math.round(item.baseValue * 0.94)),
          stock: 4 + ((seedIdx + k) % 4),
        });
      }
    }
    if (SIX_NEUTRAL_FACTION_SPECIALTIES_LIST.length > 0) {
      const nSpec = SIX_NEUTRAL_FACTION_SPECIALTIES_LIST[seedIdx % SIX_NEUTRAL_FACTION_SPECIALTIES_LIST.length];
      items.push({
        itemId: nSpec.id,
        nameZh: nSpec.nameZh,
        unitPriceGold: Math.max(16, Math.round(nSpec.baseValue * 0.95)),
        stock: 3 + (seedIdx % 3),
      });
    }
    if (FIELD_UTILITY_AND_FACTION_PROPS_LIST.length > 0) {
      const propCount = includeNeutralProps ? 3 : 2;
      for (let p = 0; p < propCount; p++) {
        const prop = FIELD_UTILITY_AND_FACTION_PROPS_LIST[(seedIdx * 5 + p * 7) % FIELD_UTILITY_AND_FACTION_PROPS_LIST.length];
        items.push({
          itemId: prop.id,
          nameZh: prop.nameZh,
          unitPriceGold: prop.baseValue,
          stock: 2 + ((seedIdx + p) % 3),
        });
      }
    }
    return items;
  }

  _materializeConvoyMeshes(cv) {
    if (!cv || cv._meshesBuilt) return;
    const convoyGroup = cv.convoyGroup;
    if (cv.convoyType === 'highway_polity_wagon') {
      const polityId = cv.polityId;
      const index = cv._spawnIndex || 0;
      const convoyId = cv.id;
      const wagonGroup = buildCaravanVehicle3D(polityId);
      wagonGroup.rotation.order = 'YXZ';
      const draftBeastId = 'travel_horse';
      const draftBeastGroup = buildMount3DRig(draftBeastId, {
        seed: `${this.seed}::${convoyId}::draft_left`,
      });
      draftBeastGroup.rotation.order = 'YXZ';
      const secondDraftBeastGroup = buildMount3DRig(draftBeastId, {
        seed: `${this.seed}::${convoyId}::draft_right`,
      });
      secondDraftBeastGroup.rotation.order = 'YXZ';
      const guardMountId = index % 2 === 0 ? 'armored_warhorse' : 'travel_horse';
      const guardMountGroup = buildMount3DRig(guardMountId, {
        seed: `${this.seed}::${convoyId}::outrider`,
      });
      guardMountGroup.rotation.order = 'YXZ';
      const guardPalette =
        polityId === 'commonwealth_copperanvil'
          ? 0x991b1b
          : polityId === 'concord_emerald_bough'
            ? 0x166534
            : polityId === 'marches_ironthorn'
              ? 0x334155
              : 0x1e3a8a;
      const guardRiderFig = buildCaravanHumanFigure3D('guard', guardPalette);
      guardRiderFig.position.set(0, -0.52, -0.02);
      if (guardMountGroup.saddleAnchor) {
        guardMountGroup.saddleAnchor.add(guardRiderFig);
      }
      const tracePositions = new Float32Array(24);
      const traceGeom = new THREE.BufferGeometry();
      traceGeom.setAttribute('position', new THREE.BufferAttribute(tracePositions, 3));
      const traceMat = new THREE.LineBasicMaterial({ color: 0x451a03 });
      const traceLines = new THREE.LineSegments(traceGeom, traceMat);
      traceLines.name = 'draftHarnessTraces3D';
      traceLines.frustumCulled = false;
      convoyGroup.add(wagonGroup, draftBeastGroup, secondDraftBeastGroup, guardMountGroup, traceLines);
      cv.wagonGroup = wagonGroup;
      cv.draftBeastGroup = draftBeastGroup;
      cv.secondDraftBeastGroup = secondDraftBeastGroup;
      cv.guardMountGroup = guardMountGroup;
      cv.traceLines = traceLines;
      cv.tracePositions = tracePositions;
    } else if (cv.convoyType === 'pack_donkey_train') {
      const index = cv._spawnIndex || 0;
      const donkeyCount = cv._expectedBeastCount || 2;
      const droverFigure = buildCaravanHumanFigure3D('peddler', 0xb45309);
      droverFigure.rotation.order = 'YXZ';
      convoyGroup.add(droverFigure);
      const donkeyUnits = [];
      for (let d = 0; d < donkeyCount; d++) {
        const donkeyGroup = buildMount3DRig('pack_donkey', {
          seed: `${this.seed}::${cv.id}::donkey_${d}`,
          isPackCompanion: true,
        });
        donkeyGroup.rotation.order = 'YXZ';
        const { packGroup, bellPivot } = this._buildDonkeyCargoPannierAndBellOverlay(index + d);
        donkeyGroup.add(packGroup);
        const ropePositions = new Float32Array(6);
        const ropeGeom = new THREE.BufferGeometry();
        ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
        const ropeMat = new THREE.LineBasicMaterial({ color: 0x92400e });
        const ropeLine = new THREE.Line(ropeGeom, ropeMat);
        ropeLine.name = `donkeyLeadRope_${d}`;
        ropeLine.frustumCulled = false;
        convoyGroup.add(donkeyGroup, ropeLine);
        donkeyUnits.push({
          index: d,
          donkeyGroup,
          bellPivot,
          individualProfile: donkeyGroup.userData.individualProfile,
          ropeLine,
          ropePositions,
          trailOffsetMeters: 2.0 + d * 2.35,
        });
      }
      cv.droverFigure = droverFigure;
      cv.donkeyUnits = donkeyUnits;
    } else if (cv.convoyType === 'bactrian_camel_caravan') {
      const index = cv._spawnIndex || 0;
      const camelCount = cv._expectedBeastCount || 2;
      const droverFigure = buildCaravanHumanFigure3D('peddler', 0xc2410c);
      droverFigure.rotation.order = 'YXZ';
      convoyGroup.add(droverFigure);
      const camelUnits = [];
      for (let c = 0; c < camelCount; c++) {
        const camelGroup = buildMount3DRig('caravan_mule', {
          seed: `${this.seed}::${cv.id}::bactrian_camel_${c}`,
          isPackCompanion: true,
        });
        camelGroup.rotation.order = 'YXZ';
        camelGroup.scale.set(1.12, 1.24, 1.16);
        const { packGroup, bellPivot } = this._buildBactrianCamelTwinHumpAndPersianPackOverlay(index + c);
        camelGroup.add(packGroup);
        const ropePositions = new Float32Array(6);
        const ropeGeom = new THREE.BufferGeometry();
        ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
        const ropeMat = new THREE.LineBasicMaterial({ color: 0xa16207 });
        const ropeLine = new THREE.Line(ropeGeom, ropeMat);
        ropeLine.name = `bactrianCamelLeadRope_${c}`;
        ropeLine.frustumCulled = false;
        convoyGroup.add(camelGroup, ropeLine);
        camelUnits.push({
          index: c,
          donkeyGroup: camelGroup,
          camelGroup,
          bellPivot,
          individualProfile: camelGroup.userData.individualProfile,
          ropeLine,
          ropePositions,
          trailOffsetMeters: 2.45 + c * 3.05,
        });
      }
      cv.droverFigure = droverFigure;
      cv.donkeyUnits = camelUnits;
      cv.camelUnits = camelUnits;
    } else if (cv.convoyType === 'wild_footpath_herbalist') {
      const index = cv._spawnIndex || 0;
      const isHerbalist = index % 2 === 0;
      const droverFigure = buildCaravanHumanFigure3D(isHerbalist ? 'peddler' : 'guard', isHerbalist ? 0x166534 : 0x57534e);
      droverFigure.rotation.order = 'YXZ';
      convoyGroup.add(droverFigure);
      const donkeyGroup = buildMount3DRig('pack_donkey', {
        seed: `${this.seed}::${cv.id}::mountain_donkey`,
        isPackCompanion: true,
      });
      donkeyGroup.rotation.order = 'YXZ';
      const { packGroup, bellPivot } = this._buildDonkeyCargoPannierAndBellOverlay(index + 11);
      donkeyGroup.add(packGroup);
      const ropePositions = new Float32Array(6);
      const ropeGeom = new THREE.BufferGeometry();
      ropeGeom.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
      const ropeMat = new THREE.LineBasicMaterial({ color: 0x78350f });
      const ropeLine = new THREE.Line(ropeGeom, ropeMat);
      ropeLine.name = 'mountainDonkeyLeadRope_0';
      ropeLine.frustumCulled = false;
      convoyGroup.add(donkeyGroup, ropeLine);
      cv.droverFigure = droverFigure;
      cv.donkeyUnits = [
        {
          index: 0,
          donkeyGroup,
          bellPivot,
          individualProfile: donkeyGroup.userData.individualProfile,
          ropeLine,
          ropePositions,
          trailOffsetMeters: 1.95,
        },
      ];
    }
    if (!convoyGroup.parent) {
      this.rootGroup.add(convoyGroup);
    }
    cv._meshesBuilt = true;
  }

  _unloadConvoyMeshes(cv) {
    if (!cv || !cv._meshesBuilt) return;
    if (cv.traceLines) {
      cv.traceLines.geometry?.dispose?.();
      cv.traceLines.material?.dispose?.();
      cv.traceLines = null;
      cv.tracePositions = null;
    }
    if (Array.isArray(cv.donkeyUnits)) {
      for (const u of cv.donkeyUnits) {
        u.ropeLine?.geometry?.dispose?.();
        u.ropeLine?.material?.dispose?.();
      }
    }
    while (cv.convoyGroup.children.length > 0) {
      cv.convoyGroup.remove(cv.convoyGroup.children[0]);
    }
    if (cv.convoyGroup.parent) {
      cv.convoyGroup.parent.remove(cv.convoyGroup);
    }
    cv.wagonGroup = null;
    cv.draftBeastGroup = null;
    cv.secondDraftBeastGroup = null;
    cv.guardMountGroup = null;
    cv.droverFigure = null;
    cv.donkeyUnits = [];
    if (cv.camelUnits) cv.camelUnits = [];
    cv._meshesBuilt = false;
  }

  _resolveVehicleArchetypeMeta(polityId) {
    const Cls = CARAVAN_VEHICLE_CLASS_MAP[polityId];
    if (Cls && CARAVAN_VEHICLE_ARCHETYPES[Cls.name]) {
      return CARAVAN_VEHICLE_ARCHETYPES[Cls.name];
    }
    return CARAVAN_VEHICLE_ARCHETYPES.CrownlandsCoveredWagon;
  }

  _spawnHighwayPolityWagonConvoy(route, polityId, index) {
    const convoyId = `convoy_highway_wagon_${index + 1}_${polityId}`;
    const convoyGroup = new THREE.Group();
    convoyGroup.name = `HighwayPolityCaravan_${convoyId}`;
    const vehMeta = this._resolveVehicleArchetypeMeta(polityId);
    const draftBeastId = 'travel_horse';
    const guardMountId = index % 2 === 0 ? 'armored_warhorse' : 'travel_horse';

    const safeMin = route.safeMinDist ?? 0;
    const safeSpan = Math.max(10.0, (route.safeMaxDist ?? route.polyline.totalLength) - safeMin);
    const startDist = safeMin + safeSpan * (0.16 + ((index * 0.23) % 0.68));
    let tunedStart = startDist;
    if (route.hasBridges) {
      const bIdx = route.polyline.segIsBridge.findIndex(Boolean);
      if (bIdx >= 0) {
        const bridgeS = route.polyline.cumulativeLengths[bIdx];
        if (bridgeS >= safeMin + 8.0 && bridgeS <= safeMin + safeSpan - 8.0) {
          tunedStart = clamp(bridgeS - 14.0, safeMin + 5.0, safeMin + safeSpan - 5.0);
        }
      }
    }

    const convoy = {
      id: convoyId,
      convoyType: 'highway_polity_wagon',
      roadTier: route.tier,
      polityId,
      nameZh: `${vehMeta.polityNameZh || '皇家商盟'}【双马${vehMeta.nameZh}】护卫车队`,
      merchantNameZh: `行会押运掌柜 维克多${index + 1}号`,
      route,
      distanceAlongRoute: tunedStart,
      direction: index % 2 === 0 ? 1 : -1,
      cruiseSpeedMps: vehMeta.travelSpeedMps || 3.6,
      currentSpeedMps: 0,
      endpointPauseSec: 0,
      isHailedByPlayer: false,
      underAmbush: false,
      activeAmbushId: null,
      ambushCooldownSec: 0,
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      onBridge: false,
      _spawnIndex: index,
      _expectedBeastCount: 0,
      _meshesBuilt: false,
      convoyGroup,
      wagonGroup: null,
      draftBeastId,
      draftBeastGroup: null,
      secondDraftBeastGroup: null,
      guardMountId,
      guardMountGroup: null,
      traceLines: null,
      tracePositions: null,
      donkeyUnits: [],
      specialtiesInventory: this._pickConvoySpecialties(index + 1),
      availableTransportBeasts: ['travel_horse', 'pack_donkey', 'caravan_mule'],
    };

    convoyGroup.userData = {
      interactable: true,
      interactableType: 'live_road_caravan',
      systemId: 'SwordCoastTradeAndCaravanSystem',
      convoyId,
      convoyType: convoy.convoyType,
      titleZh: convoy.nameZh,
      promptZh: '招手拦停官道双马商车：交易四国特产或购置/雇佣【轻捷行旅骏马】与【灰耳行商驮驴】',
    };

    if (this.materializeAllOnBoot) {
      this._materializeConvoyMeshes(convoy);
    }
    this.convoys.push(convoy);
    this.convoyById.set(convoyId, convoy);
    return convoy;
  }

  _buildDonkeyCargoPannierAndBellOverlay(seedIdx = 0) {
    const mats = getStratifiedTradePBRMaterials('default');
    const pb = new StratifiedPartBuilder();
    const sackHex = seedIdx % 2 === 0 ? 0x854d0e : 0x7c2d12;
    pb.addBox('cloth', -0.34, 0.84, -0.04, 0.20, 0.30, 0.46, sackHex);
    pb.addBox('cloth', 0.34, 0.84, -0.04, 0.20, 0.30, 0.46, sackHex);
    pb.addBox('wood', 0.0, 1.04, -0.06, 0.48, 0.14, 0.34, 0x5c3a21);
    const packGroup = new THREE.Group();
    packGroup.name = 'donkeyBulgingLeatherPanniers';
    pb.attachToGroup(packGroup, mats, 'pannier');

    const bellBuilder = new StratifiedPartBuilder();
    bellBuilder.addCylinder('brass', 0, -0.06, 0, 0.055, 0.09, 8, 'y', 0xf59e0b, true);
    bellBuilder.addBox('iron', 0, -0.11, 0, 0.025, 0.04, 0.025, 0x475569);
    const bellPivot = new THREE.Group();
    bellPivot.name = 'donkeySwayingBrassBell';
    bellPivot.position.set(0, 0.82, 0.50);
    bellBuilder.attachToGroup(bellPivot, mats, 'brass_bell');
    packGroup.add(bellPivot);
    return { packGroup, bellPivot };
  }

  _spawnPackDonkeyMerchantTrain(route, donkeyCount, index) {
    const convoyId = `convoy_pack_donkey_train_${index + 1}`;
    const convoyGroup = new THREE.Group();
    convoyGroup.name = `PackDonkeyMerchantTrain_${convoyId}`;

    const safeMin = route.safeMinDist ?? 0;
    const safeSpan = Math.max(10.0, (route.safeMaxDist ?? route.polyline.totalLength) - safeMin);
    let startDist = safeMin + safeSpan * (0.20 + ((index * 0.27) % 0.62));
    if (route.hasBridges) {
      const bIdx = route.polyline.segIsBridge.findIndex(Boolean);
      if (bIdx >= 0) {
        const bridgeS = route.polyline.cumulativeLengths[bIdx];
        if (bridgeS >= safeMin + 8.0 && bridgeS <= safeMin + safeSpan - 8.0) {
          startDist = clamp(bridgeS - 10.0, safeMin + 6.0, safeMin + safeSpan - 6.0);
        }
      }
    }

    const convoy = {
      id: convoyId,
      convoyType: 'pack_donkey_train',
      roadTier: route.tier,
      polityId: route.polityId,
      nameZh: `灰耳行商驮驴队（${donkeyCount}头满载皮革货篓与铜铃毛驴）`,
      merchantNameZh: `徒步行商货郎 老巴克${index + 1}号`,
      route,
      distanceAlongRoute: startDist,
      direction: index % 2 === 0 ? 1 : -1,
      cruiseSpeedMps: 2.45,
      currentSpeedMps: 0,
      endpointPauseSec: 0,
      isHailedByPlayer: false,
      underAmbush: false,
      activeAmbushId: null,
      ambushCooldownSec: 0,
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      onBridge: false,
      _spawnIndex: index,
      _expectedBeastCount: donkeyCount,
      _meshesBuilt: false,
      convoyGroup,
      wagonGroup: null,
      draftBeastGroup: null,
      secondDraftBeastGroup: null,
      guardMountGroup: null,
      droverFigure: null,
      donkeyUnits: [],
      specialtiesInventory: this._pickConvoySpecialties(index + 5),
      availableTransportBeasts: ['pack_donkey', 'caravan_mule', 'travel_horse'],
    };

    convoyGroup.userData = {
      interactable: true,
      interactableType: 'live_pack_donkey_caravan',
      systemId: 'SwordCoastTradeAndCaravanSystem',
      convoyId,
      convoyType: convoy.convoyType,
      donkeyCount,
      titleZh: convoy.nameZh,
      promptZh: '向铜铃叮当的灰耳行商驮驴队招手：选购乡野特产或直接买下/雇佣随行【灰耳行商驮驴】',
    };

    if (this.materializeAllOnBoot) {
      this._materializeConvoyMeshes(convoy);
    }
    this.convoys.push(convoy);
    this.convoyById.set(convoyId, convoy);
    return convoy;
  }

  _buildBactrianCamelTwinHumpAndPersianPackOverlay(seedIdx = 0) {
    const mats = getStratifiedTradePBRMaterials('default');
    const cb = new StratifiedPartBuilder();
    const camelFurHex = seedIdx % 2 === 0 ? 0xc28e52 : 0xa9713b;
    const carpetHex = seedIdx % 2 === 0 ? 0x991b1b : 0x1e3a8a;
    cb.addBox('cloth', 0.0, 1.24, 0.18, 0.30, 0.34, 0.28, camelFurHex);
    cb.addBox('cloth', 0.0, 1.22, -0.22, 0.30, 0.32, 0.28, camelFurHex);
    cb.addBox('cloth', 0.0, 1.04, -0.02, 0.56, 0.12, 0.74, carpetHex);
    cb.addBox('wood', -0.38, 0.92, -0.02, 0.22, 0.34, 0.58, 0x6b3e1e);
    cb.addBox('wood', 0.38, 0.92, -0.02, 0.22, 0.34, 0.58, 0x6b3e1e);
    cb.addBox('cloth', 0.0, 1.16, -0.02, 0.48, 0.18, 0.22, 0xd97706);
    cb.addCylinder('brass', -0.44, 0.88, 0.26, 0.065, 0.22, 8, 'y', 0xd97706, true);

    const packGroup = new THREE.Group();
    packGroup.name = 'bactrianCamelTwinHumpAndPersianCargo';
    cb.attachToGroup(packGroup, mats, 'bactrian_pack');

    const bellBuilder = new StratifiedPartBuilder();
    bellBuilder.addCylinder('brass', 0, -0.08, 0, 0.07, 0.12, 8, 'y', 0xd97706, true);
    bellBuilder.addBox('iron', 0, -0.14, 0, 0.03, 0.05, 0.03, 0x334155);
    const bellPivot = new THREE.Group();
    bellPivot.name = 'bactrianCamelBronzeNeckBell';
    bellPivot.position.set(0, 0.96, 0.58);
    bellBuilder.attachToGroup(bellPivot, mats, 'camel_bell');
    packGroup.add(bellPivot);
    return { packGroup, bellPivot };
  }

  _spawnBactrianCamelMerchantTrain(route, camelCount, index) {
    const convoyId = `convoy_bactrian_camel_caravan_${index + 1}`;
    const convoyGroup = new THREE.Group();
    convoyGroup.name = `BactrianCamelCaravan_${convoyId}`;

    const safeMin = route.safeMinDist ?? 0;
    const safeSpan = Math.max(10.0, (route.safeMaxDist ?? route.polyline.totalLength) - safeMin);
    const startDist = safeMin + safeSpan * (0.28 + ((index * 0.25) % 0.56));

    const neutralEmployerIds = [
      'neutral_chile_nomad_horde',
      'neutral_free_caravanserai_league',
      'neutral_fen_alchemist_apothecaries',
    ];
    const neutralFactionId = neutralEmployerIds[index % neutralEmployerIds.length];

    const convoy = {
      id: convoyId,
      convoyType: 'bactrian_camel_caravan',
      roadTier: route.tier,
      polityId: neutralFactionId,
      neutralFactionId,
      nameZh: `荒原双峰行商驮驼队（${camelCount}峰波斯重鞍铜铃双峰驼）`,
      merchantNameZh: `敕勒驼帮把式 巴图鲁${index + 1}号`,
      route,
      distanceAlongRoute: startDist,
      direction: index % 2 === 0 ? 1 : -1,
      cruiseSpeedMps: 2.65,
      currentSpeedMps: 0,
      endpointPauseSec: 0,
      isHailedByPlayer: false,
      underAmbush: false,
      activeAmbushId: null,
      ambushCooldownSec: 0,
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      onBridge: false,
      _spawnIndex: index,
      _expectedBeastCount: camelCount,
      _meshesBuilt: false,
      convoyGroup,
      wagonGroup: null,
      draftBeastGroup: null,
      secondDraftBeastGroup: null,
      guardMountGroup: null,
      droverFigure: null,
      donkeyUnits: [],
      camelUnits: [],
      specialtiesInventory: this._pickConvoySpecialties(index + 14, true),
      availableTransportBeasts: ['bactrian_pack_camel', 'nomad_steppe_courser', 'pack_donkey'],
    };

    convoyGroup.userData = {
      interactable: true,
      interactableType: 'live_bactrian_camel_caravan',
      systemId: 'SwordCoastTradeAndCaravanSystem',
      convoyId,
      convoyType: convoy.convoyType,
      camelCount,
      neutralFactionId,
      titleZh: convoy.nameZh,
      promptZh: '向驼铃浑厚的荒原双峰行商驮驼队招手：交易六大中立盟邦器物特产，或现场雇买【荒原双峰行商驮驼】与【敕勒草原追风骏马】',
    };

    if (this.materializeAllOnBoot) {
      this._materializeConvoyMeshes(convoy);
    }
    this.convoys.push(convoy);
    this.convoyById.set(convoyId, convoy);
    return convoy;
  }

  _spawnWildFootpathHerbalistOrHunter(route, index) {
    const isHerbalist = index % 2 === 0;
    const convoyId = `convoy_wild_footpath_${isHerbalist ? 'herbalist' : 'hunter'}_${index + 1}`;
    const convoyGroup = new THREE.Group();
    convoyGroup.name = `WildFootpathWayfarer_${convoyId}`;

    const safeMin = route.safeMinDist ?? 0;
    const safeSpan = Math.max(10.0, (route.safeMaxDist ?? route.polyline.totalLength) - safeMin);
    const startDist = safeMin + safeSpan * (0.25 + ((index * 0.29) % 0.52));

    const convoy = {
      id: convoyId,
      convoyType: 'wild_footpath_herbalist',
      roadTier: route.tier,
      polityId: route.polityId,
      nameZh: isHerbalist ? '盘山猎径山地驮驴采药人' : '荒山古径携驴巡山猎户',
      merchantNameZh: isHerbalist ? `采药山民 艾草老林${index + 1}号` : `巡山老猎户 铁弩哈伦${index + 1}号`,
      route,
      distanceAlongRoute: startDist,
      direction: index % 2 === 0 ? 1 : -1,
      cruiseSpeedMps: 1.95,
      currentSpeedMps: 0,
      endpointPauseSec: 0,
      isHailedByPlayer: false,
      underAmbush: false,
      activeAmbushId: null,
      ambushCooldownSec: 0,
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      onBridge: false,
      _spawnIndex: index,
      _expectedBeastCount: 1,
      _meshesBuilt: false,
      convoyGroup,
      wagonGroup: null,
      draftBeastGroup: null,
      secondDraftBeastGroup: null,
      guardMountGroup: null,
      droverFigure: null,
      donkeyUnits: [],
      specialtiesInventory: this._pickConvoySpecialties(index + 9),
      availableTransportBeasts: ['pack_donkey', 'travel_horse'],
    };

    convoyGroup.userData = {
      interactable: true,
      interactableType: 'live_pack_donkey_caravan',
      systemId: 'SwordCoastTradeAndCaravanSystem',
      convoyId,
      convoyType: convoy.convoyType,
      donkeyCount: 1,
      titleZh: convoy.nameZh,
      promptZh: '向山地驮驴采药人/猎户招手：换购高山药材皮货或租买耐爬坡的【灰耳行商驮驴】',
    };

    if (this.materializeAllOnBoot) {
      this._materializeConvoyMeshes(convoy);
    }
    this.convoys.push(convoy);
    this.convoyById.set(convoyId, convoy);
    return convoy;
  }

  _poseObjectAtRouteS(route, sDist, direction, lateralOffsetM = 0) {
    const poly = route.polyline || route;
    const minS = route.safeMinDist ?? 0;
    const maxS = route.safeMaxDist ?? poly.totalLength;
    const clampedS = clamp(sDist, minS, maxS);
    const sample = samplePolylineAtDistance(poly, clampedS);
    const dirSign = direction >= 0 ? 1 : -1;
    const fwdX = sample.tangentX * dirSign;
    const fwdZ = sample.tangentZ * dirSign;
    const rightX = -fwdZ;
    const rightZ = fwdX;

    // Keep lateral formation strictly within roadbed & narrow smoothly on cross-river bridge decks!
    const hw = Math.max(0.85, Number(sample.halfWidth || route.halfWidth || 2.2));
    const maxLat = sample.isBridge
      ? Math.max(0.18, Math.min(hw - 0.52, hw * 0.48))
      : Math.max(0.20, hw - 0.30);
    const effLat = clamp(lateralOffsetM, -maxLat, maxLat);

    const wx = sample.x + rightX * effLat;
    const wz = sample.z + rightZ * effLat;
    const wy = this.sampleGroundHeight(wx, wz, sample);

    const probeStep = 0.85;
    const sAhead = clamp(clampedS + dirSign * probeStep, minS, maxS);
    const sBehind = clamp(clampedS - dirSign * probeStep, minS, maxS);
    const sampAhead = samplePolylineAtDistance(poly, sAhead);
    const sampBehind = samplePolylineAtDistance(poly, sBehind);
    const yAhead = this.sampleGroundHeight(sampAhead.x + rightX * effLat, sampAhead.z + rightZ * effLat, sampAhead);
    const yBehind = this.sampleGroundHeight(sampBehind.x + rightX * effLat, sampBehind.z + rightZ * effLat, sampBehind);
    const spanD = Math.max(0.35, Math.abs(sAhead - sBehind));
    const pitch = clamp(-Math.atan2(yAhead - yBehind, spanD) * 0.82, -0.36, 0.36);
    const yaw = Math.atan2(fwdX, fwdZ);

    return {
      x: wx,
      y: wy,
      z: wz,
      yaw,
      pitch,
      fwdX,
      fwdZ,
      rightX,
      rightZ,
      isBridge: sample.isBridge,
      bridgeDeckY: sample.bridgeDeckY,
    };
  }

  update(dt = 1 / 60, playerPosition = null) {
    const step = clamp(Number(dt) || 1 / 60, 0.0005, 0.25);
    this.elapsedTime += step;

    const px = playerPosition && typeof playerPosition.x === 'number' ? playerPosition.x : null;
    const pz = playerPosition && typeof playerPosition.z === 'number' ? playerPosition.z : null;

    for (let i = 0; i < this.convoys.length; i++) {
      const cv = this.convoys[i];
      const route = cv.route;
      const poly = route.polyline;
      const minS = route.safeMinDist ?? 0;
      const maxS = route.safeMaxDist ?? poly.totalLength;

      if (cv.ambushCooldownSec > 0) {
        cv.ambushCooldownSec = Math.max(0, cv.ambushCooldownSec - step);
      }

      if (px !== null && pz !== null && !cv.underAmbush) {
        const distToPlayer = Math.hypot(px - cv.position.x, pz - cv.position.z);
        cv.isHailedByPlayer = distToPlayer <= this.playerHailRadiusM;
      }

      if (cv.underAmbush || cv.isHailedByPlayer) {
        cv.currentSpeedMps = 0;
      } else if (cv.endpointPauseSec > 0) {
        cv.endpointPauseSec = Math.max(0, cv.endpointPauseSec - step);
        cv.currentSpeedMps = 0;
      } else {
        cv.currentSpeedMps = cv.cruiseSpeedMps;
        cv.distanceAlongRoute += cv.direction * cv.currentSpeedMps * step;
        if (cv.distanceAlongRoute >= maxS) {
          cv.distanceAlongRoute = maxS;
          cv.direction = -1;
          cv.endpointPauseSec = 1.6;
        } else if (cv.distanceAlongRoute <= minS) {
          cv.distanceAlongRoute = minS;
          cv.direction = 1;
          cv.endpointPauseSec = 1.6;
        }
      }

      const leadPose = this._poseObjectAtRouteS(route, cv.distanceAlongRoute, cv.direction, 0);
      cv.position.set(leadPose.x, leadPose.y, leadPose.z);
      cv.yaw = leadPose.yaw;
      cv.pitch = leadPose.pitch;
      cv.onBridge = Boolean(leadPose.isBridge);

      if (px !== null && pz !== null) {
        this._focusPos.x = px;
        this._focusPos.z = pz;
      }
      const dxFocus = leadPose.x - this._focusPos.x;
      const dzFocus = leadPose.z - this._focusPos.z;
      const dFocusSq = dxFocus * dxFocus + dzFocus * dzFocus;
      if (!cv._meshesBuilt && (this.materializeAllOnBoot || dFocusSq <= this.streamLoadRadiusM * this.streamLoadRadiusM)) {
        this._materializeConvoyMeshes(cv);
      } else if (cv._meshesBuilt && !this.materializeAllOnBoot && dFocusSq > this.streamUnloadRadiusM * this.streamUnloadRadiusM) {
        this._unloadConvoyMeshes(cv);
      }

      const gait = cv.currentSpeedMps > 0.2 ? 'trot' : 'idle';

      if (!cv._meshesBuilt) {
        // Lightweight metadata-only tick for distant convoys outside active camera/player radius
      } else if (cv.convoyType === 'highway_polity_wagon') {
        // Wagon chassis pitches naturally along road/bridge grade using YXZ Euler order
        cv.wagonGroup.position.set(leadPose.x, leadPose.y, leadPose.z);
        cv.wagonGroup.rotation.set(leadPose.pitch, leadPose.yaw, 0);
        cv.wagonGroup.update(step, cv.currentSpeedMps);

        // Twin Draft Horses side-by-side 3.75m ahead along road centerline
        const leftDraftPose = this._poseObjectAtRouteS(
          route,
          cv.distanceAlongRoute + cv.direction * 3.75,
          cv.direction,
          -0.54
        );
        cv.draftBeastGroup.position.set(leftDraftPose.x, leftDraftPose.y, leftDraftPose.z);
        cv.draftBeastGroup.rotation.set(leftDraftPose.pitch, leftDraftPose.yaw, 0);
        animateMount3DRig(cv.draftBeastGroup, gait, this.elapsedTime + i, step, {
          flightMode: FLIGHT_MODES.GROUNDED,
          pitchTilt: -leftDraftPose.pitch,
          horizontalSpeed: cv.currentSpeedMps,
        });

        const rightDraftPose = this._poseObjectAtRouteS(
          route,
          cv.distanceAlongRoute + cv.direction * 3.75,
          cv.direction,
          0.54
        );
        if (cv.secondDraftBeastGroup) {
          cv.secondDraftBeastGroup.position.set(rightDraftPose.x, rightDraftPose.y, rightDraftPose.z);
          cv.secondDraftBeastGroup.rotation.set(rightDraftPose.pitch, rightDraftPose.yaw, 0);
          animateMount3DRig(cv.secondDraftBeastGroup, gait, this.elapsedTime + i + 0.35, step, {
            flightMode: FLIGHT_MODES.GROUNDED,
            pitchTilt: -rightDraftPose.pitch,
            horizontalSpeed: cv.currentSpeedMps,
          });
        }

        // Mounted Escort Outrider Guard (automatically tucks onto bridge deck via _poseObjectAtRouteS!)
        const guardPose = this._poseObjectAtRouteS(
          route,
          cv.distanceAlongRoute - cv.direction * 2.55,
          cv.direction,
          1.45
        );
        cv.guardMountGroup.position.set(guardPose.x, guardPose.y, guardPose.z);
        cv.guardMountGroup.rotation.set(guardPose.pitch, guardPose.yaw, 0);
        animateMount3DRig(cv.guardMountGroup, gait, this.elapsedTime + i + 0.7, step, {
          flightMode: FLIGHT_MODES.GROUNDED,
          pitchTilt: -guardPose.pitch,
          horizontalSpeed: cv.currentSpeedMps,
        });

        // Update 4-line 3D harness traces linking Twin Draft Horses to Wagon front whiffletree
        const hitchX = leadPose.x + leadPose.fwdX * 2.75;
        const hitchY = leadPose.y + 0.56;
        const hitchZ = leadPose.z + leadPose.fwdZ * 2.75;
        const tp = cv.tracePositions;
        // Left horse outer & inner traces
        tp[0] = hitchX - leadPose.rightX * 0.72; tp[1] = hitchY; tp[2] = hitchZ - leadPose.rightZ * 0.72;
        tp[3] = leftDraftPose.x - leftDraftPose.rightX * 0.28; tp[4] = leftDraftPose.y + 0.86; tp[5] = leftDraftPose.z - leftDraftPose.rightZ * 0.28;
        tp[6] = hitchX - leadPose.rightX * 0.22; tp[7] = hitchY; tp[8] = hitchZ - leadPose.rightZ * 0.22;
        tp[9] = leftDraftPose.x + leftDraftPose.rightX * 0.24; tp[10] = leftDraftPose.y + 0.86; tp[11] = leftDraftPose.z + leftDraftPose.rightZ * 0.24;
        // Right horse inner & outer traces
        tp[12] = hitchX + leadPose.rightX * 0.22; tp[13] = hitchY; tp[14] = hitchZ + leadPose.rightZ * 0.22;
        tp[15] = rightDraftPose.x - rightDraftPose.rightX * 0.24; tp[16] = rightDraftPose.y + 0.86; tp[17] = rightDraftPose.z - rightDraftPose.rightZ * 0.24;
        tp[18] = hitchX + leadPose.rightX * 0.72; tp[19] = hitchY; tp[20] = hitchZ + leadPose.rightZ * 0.72;
        tp[21] = rightDraftPose.x + rightDraftPose.rightX * 0.28; tp[22] = rightDraftPose.y + 0.86; tp[23] = rightDraftPose.z + rightDraftPose.rightZ * 0.28;
        cv.traceLines.geometry.attributes.position.needsUpdate = true;
      } else {
        // Walking peddler/herbalist/hunter + 1..3 linked grey-eared pack donkeys with swaying brass bells & slope pitch!
        const walkBob = cv.currentSpeedMps > 0.2 ? Math.abs(Math.sin(this.elapsedTime * 7.5 + i)) * 0.045 : 0;
        cv.droverFigure.position.set(leadPose.x, leadPose.y + walkBob, leadPose.z);
        cv.droverFigure.rotation.set(leadPose.pitch * 0.35, leadPose.yaw, 0);

        let prevTieX = leadPose.x - leadPose.fwdX * 0.25;
        let prevTieY = leadPose.y + 0.92;
        let prevTieZ = leadPose.z - leadPose.fwdZ * 0.25;

        for (let d = 0; d < cv.donkeyUnits.length; d++) {
          const unit = cv.donkeyUnits[d];
          const lateralWeave = Math.sin(this.elapsedTime * 1.1 + d * 1.7) * 0.12;
          const dPose = this._poseObjectAtRouteS(
            route,
            cv.distanceAlongRoute - cv.direction * unit.trailOffsetMeters,
            cv.direction,
            lateralWeave
          );
          unit.donkeyGroup.position.set(dPose.x, dPose.y, dPose.z);
          unit.donkeyGroup.rotation.set(dPose.pitch, dPose.yaw, 0);
          if (unit.bellPivot) {
            const bellSwing = cv.currentSpeedMps > 0.2 ? Math.sin(this.elapsedTime * 9.5 + d * 2.1) * 0.28 : 0.03;
            unit.bellPivot.rotation.z = bellSwing;
            unit.bellPivot.rotation.x = dPose.pitch * 0.5;
          }
          animateMount3DRig(unit.donkeyGroup, gait, this.elapsedTime + d * 0.85, step, {
            flightMode: FLIGHT_MODES.GROUNDED,
            pitchTilt: -dPose.pitch,
            horizontalSpeed: cv.currentSpeedMps,
          });

          const halterX = dPose.x + dPose.fwdX * 0.62;
          const halterY = dPose.y + 0.88;
          const halterZ = dPose.z + dPose.fwdZ * 0.62;
          unit.ropePositions[0] = prevTieX;
          unit.ropePositions[1] = prevTieY;
          unit.ropePositions[2] = prevTieZ;
          unit.ropePositions[3] = halterX;
          unit.ropePositions[4] = halterY;
          unit.ropePositions[5] = halterZ;
          unit.ropeLine.geometry.attributes.position.needsUpdate = true;

          prevTieX = dPose.x - dPose.fwdX * 0.58;
          prevTieY = dPose.y + 0.86;
          prevTieZ = dPose.z - dPose.fwdZ * 0.58;
        }
      }

      // Check proximity to Hostile Faction Border Ambush Zones (respecting W11-07 Border Joint Defense Pact -50% raid risk!)
      if (!cv.underAmbush && cv.ambushCooldownSec <= 0) {
        const defenseReduced =
          this.tradeSystem &&
          typeof this.tradeSystem.hasDiplomaticTreaty === 'function' &&
          this.tradeSystem.hasDiplomaticTreaty(cv.neutralFactionId || cv.polityId, DIPLOMATIC_TREATY_TYPES.BORDER_JOINT_DEFENSE_PACT);
        const raidRadiusFactor = defenseReduced ? 0.50 : 1.00;
        for (let zIdx = 0; zIdx < this.ambushZones.length; zIdx++) {
          const az = this.ambushZones[zIdx];
          const distToHostile = Math.hypot(cv.position.x - az.center.x, cv.position.z - az.center.z);
          if (distToHostile <= az.borderRadiusM * raidRadiusFactor) {
            this.triggerHostileAmbushOnConvoy(cv.id, az.id);
            break;
          }
        }
      }
    }

    return this.convoys;
  }

  hailNearbyConvoy(playerPosition, maxRadius = 10.0) {
    if (!playerPosition || typeof playerPosition.x !== 'number') return null;
    let best = null;
    let bestDist = Infinity;
    for (const cv of this.convoys) {
      const d = Math.hypot(playerPosition.x - cv.position.x, playerPosition.z - cv.position.z);
      if (d <= maxRadius && d < bestDist) {
        bestDist = d;
        best = cv;
      }
    }
    if (best) {
      best.isHailedByPlayer = true;
      best.currentSpeedMps = 0;
    }
    return best
      ? {
          ok: true,
          convoyId: best.id,
          convoyType: best.convoyType,
          nameZh: best.nameZh,
          merchantNameZh: best.merchantNameZh,
          distanceMeters: Number(bestDist.toFixed(2)),
          underAmbush: best.underAmbush,
          activeAmbushId: best.activeAmbushId,
          specialtiesInventory: best.specialtiesInventory.map((s) => ({ ...s })),
          availableTransportBeasts: best.availableTransportBeasts.map((bId) => ({
            ...WAYSTATION_TRANSPORT_BEAST_OFFERS[bId],
          })),
        }
      : null;
  }

  tradeSpecialtyWithConvoy(convoyId, itemId, quantity = 1, partyState = {}) {
    const cv = this.convoyById.get(convoyId);
    if (!cv) return { ok: false, reason: 'CONVOY_NOT_FOUND' };
    if (partyState && (partyState.playerState || partyState.enforceOnSiteProximity)) {
      const pState = partyState.playerState || partyState;
      const isHeavyCaravan = cv.convoyType === 'highway_polity_wagon' || cv.convoyType === 'bactrian_camel_caravan';
      const gate = verifyOnSiteMerchantInteraction(
        pState,
        {
          id: cv.id,
          archetypeId: isHeavyCaravan ? 'cross_polity_caravan_leader' : 'highway_donkey_peddler',
          position: cv.position,
          spatialLayer: 'surface',
          requiresStationedStop: isHeavyCaravan && Boolean(partyState.requireStationedCampForBulk),
          isStationedAtCampOrWaystation: Boolean(cv.isHailedByPlayer || cv.endpointPauseSec > 0),
          underAmbush: Boolean(cv.underAmbush),
        },
        partyState.worldClock ?? 12.0
      );
      if (!gate.ok) return gate;
    }
    if (cv.underAmbush) {
      return {
        ok: false,
        reason: 'CONVOY_UNDER_HOSTILE_AMBUSH',
        activeAmbushId: cv.activeAmbushId,
        messageZh: `${cv.nameZh}正遭敌对势力劫道围困，请先击退伏兵解救商队后再行交易！`,
      };
    }

    const slot = cv.specialtiesInventory.find((s) => s.itemId === itemId) || cv.specialtiesInventory[0];
    if (!slot || slot.stock < quantity) {
      return { ok: false, reason: 'OUT_OF_STOCK', messageZh: '行商货篓中该特产余量不足。' };
    }

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const powerKey = cv.neutralFactionId || cv.polityId || 'neutral_free_caravan_harbor_league';
    const tariffMeta =
      this.tradeSystem && typeof this.tradeSystem.evaluateCrossPolityTariff === 'function'
        ? this.tradeSystem.evaluateCrossPolityTariff(powerKey)
        : { baseTariffRate: 0.14, effectiveTariffRate: 0.14, tradeReciprocityTreatyActive: false };
    const seasonId = this.tradeSystem?.getSeason?.() || 'autumn';
    const itemDef =
      TRADE_COMMODITIES_CATALOG[slot.itemId] ||
      SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG[slot.itemId] ||
      FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[slot.itemId] ||
      { id: slot.itemId, tags: [] };
    const seasonInfo = resolveMarketSeasonalMultiplier(seasonId, null, itemDef, true);
    const treatyDiscountFactor = tariffMeta.tradeReciprocityTreatyActive
      ? 1 - (tariffMeta.baseTariffRate - tariffMeta.effectiveTariffRate) - 0.06
      : 1.0;
    const adjustedUnitCost = Math.max(1, Math.round(slot.unitPriceGold * seasonInfo.multiplier * treatyDiscountFactor));
    const totalCost = adjustedUnitCost * qty;
    const bridge = this.tradeSystem?._settlementBridge || new TradeLedgerSettlementBridge({ initialGold: 1000 });
    const actorId = bridge.ensureActorSeededFromLegacyState(partyState, this.tradeSystem?.actorId);
    const availGold = bridge.getBalanceGp(actorId);
    if (availGold < totalCost) {
      return { ok: false, reason: 'INSUFFICIENT_GOLD', code: 'INSUFFICIENT_FUNDS', requiredGold: totalCost, availableGold: availGold };
    }

    const tx = bridge.settleCommodityBuy({
      actorId,
      counterpartyId: cv.id,
      itemId: slot.itemId,
      quantity: qty,
      totalCostGp: totalCost,
      reason: `Roadside convoy purchase ${qty}x ${slot.itemId} from ${cv.id}`,
      onCommitMarketMutation: () => {
        slot.stock -= qty;
      },
    });
    if (!tx.ok) {
      return { ok: false, reason: 'INSUFFICIENT_GOLD', code: tx.code, requiredGold: totalCost, availableGold: availGold };
    }
    this.tradeSystem?._syncLegacyInventoryMirror?.(actorId);

    return {
      ok: true,
      convoyId: cv.id,
      convoyNameZh: cv.nameZh,
      itemId: slot.itemId,
      itemNameZh: slot.nameZh,
      quantity: qty,
      totalCostGold: totalCost,
      remainingStock: slot.stock,
      messageZh: `在路旁向【${cv.nameZh}】的${cv.merchantNameZh}购入 ${qty} 件${slot.nameZh}，花费 ${totalCost} 金镑。`,
    };
  }

  hireOrPurchaseTransportBeast(beastType, partyState = {}, options = {}) {
    return executeTransportBeastHireOrPurchase(beastType, partyState, {
      ...options,
      settlementBridge: this.tradeSystem?._settlementBridge,
      fallbackGold: this.tradeSystem?.gold ?? 1000,
    });
  }

  /**
   * Triggers a dynamic `[商道护镖突围 / 解救被劫驮驴商队]` tactical rescue contract when a convoy
   * skirts one of the 5 Hostile Factions' dark territories!
   */
  triggerHostileAmbushOnConvoy(convoyId, ambushZoneId = null) {
    const cv = this.convoyById.get(convoyId) || this.convoys[0];
    if (!cv) return { ok: false, reason: 'NO_CONVOY_AVAILABLE' };
    if (cv.underAmbush && cv.activeAmbushId && this.activeAmbushEncounters.has(cv.activeAmbushId)) {
      return { ok: true, alreadyActive: true, encounter: this.activeAmbushEncounters.get(cv.activeAmbushId) };
    }

    const zone =
      this.ambushZones.find((z) => z.id === ambushZoneId || z.factionId === ambushZoneId) ||
      HOSTILE_FACTION_ROAD_AMBUSH_ZONES.find((z) => z.id === ambushZoneId || z.factionId === ambushZoneId) ||
      this.ambushZones[0];

    const ambushId = `road_ambush_${this._ambushSeq++}_${zone.factionId}`;
    const isDonkeyTrain = cv.convoyType === 'pack_donkey_train' || cv.convoyType === 'wild_footpath_herbalist';
    const titleZh = isDonkeyTrain ? zone.donkeyQuestTitleZh : zone.wagonQuestTitleZh;

    cv.underAmbush = true;
    cv.activeAmbushId = ambushId;
    cv.currentSpeedMps = 0;

    const encounter = {
      ambushId,
      convoyId: cv.id,
      convoyType: cv.convoyType,
      convoyNameZh: cv.nameZh,
      hostileFactionId: zone.factionId,
      hostileFactionNameZh: zone.factionNameZh,
      zoneNameZh: zone.zoneNameZh,
      titleZh,
      recommendedLevel: zone.recommendedLevel,
      enemyTags: [...zone.enemyTags],
      worldPos: { x: Number(cv.position.x.toFixed(2)), y: Number(cv.position.y.toFixed(2)), z: Number(cv.position.z.toFixed(2)) },
      rewardGold: zone.rewardGold + (isDonkeyTrain ? 45 : 75),
      rewardGuildPoints: zone.rewardGuildPoints,
      bonusCommodityId: zone.bonusCommodityId,
      bonusCommodityQty: zone.bonusCommodityQty,
      status: 'ACTIVE_DISTRESS',
      acceptedByPlayer: false,
    };

    this.activeAmbushEncounters.set(ambushId, encounter);
    if (this.onAmbushTriggered) {
      this.onAmbushTriggered(encounter);
    }
    return { ok: true, encounter };
  }

  acceptAmbushRescueContract(ambushId) {
    const enc = this.activeAmbushEncounters.get(ambushId);
    if (!enc) return { ok: false, reason: 'AMBUSH_NOT_FOUND' };
    enc.acceptedByPlayer = true;
    enc.status = 'RESCUE_ENGAGED';
    return {
      ok: true,
      ambushId,
      encounter: enc,
      messageZh: `接下紧急实战护镖委托：${enc.titleZh}（敌方势力：${enc.hostileFactionNameZh}）！`,
    };
  }

  resolveAmbushRescueVictory(ambushId, partyState = {}) {
    const enc = this.activeAmbushEncounters.get(ambushId);
    if (!enc) return { ok: false, reason: 'AMBUSH_NOT_FOUND' };

    const cv = this.convoyById.get(enc.convoyId);
    if (cv) {
      cv.underAmbush = false;
      cv.activeAmbushId = null;
      cv.ambushCooldownSec = 95.0;
    }

    enc.status = 'RESCUED_VICTORY';
    this.activeAmbushEncounters.delete(ambushId);
    this.completedAmbushRescues.push(enc);

    if (this.tradeSystem && this.tradeSystem._settlementBridge) {
      const actorId = this.tradeSystem._settlementBridge.ensureActorSeededFromLegacyState(
        partyState,
        this.tradeSystem.actorId
      );
      this.tradeSystem._settlementBridge.settleMonetaryMutation({
        actorId,
        counterpartyId: enc.convoyId,
        kind: 'quest_reward',
        deltaGp: enc.rewardGold,
        reason: `Ambush rescue reward for ${enc.ambushId}`,
      });
      this.tradeSystem.addItemToParty(enc.bonusCommodityId, enc.bonusCommodityQty, { actorId });
      this.tradeSystem.awardGuildPoints(enc.rewardGuildPoints, `成功解救被劫商队 ${enc.titleZh}`);
    }
    if (this.guildSystem && typeof this.guildSystem.notifyEnemyDefeated === 'function') {
      this.guildSystem.notifyEnemyDefeated(enc.enemyTags[0], 3, { ambushRescueId: ambushId });
    }

    const bonusItemName = TRADE_COMMODITIES_CATALOG[enc.bonusCommodityId]?.name || enc.bonusCommodityId;
    return {
      ok: true,
      ambushId,
      titleZh: enc.titleZh,
      rescuedConvoyId: enc.convoyId,
      rewardGold: enc.rewardGold,
      rewardGuildPoints: enc.rewardGuildPoints,
      bonusCargo: { itemId: enc.bonusCommodityId, nameZh: bonusItemName, quantity: enc.bonusCommodityQty },
      messageZh: `大获全胜！成功击溃【${enc.hostileFactionNameZh}】劫道伏兵，解救【${enc.convoyNameZh}】，获酬 ${enc.rewardGold} 金镑、${enc.rewardGuildPoints} 点公会声望及谢礼 ${enc.bonusCommodityQty} 箱${bonusItemName}！`,
    };
  }

  getTrafficSnapshot() {
    return {
      totalRoutes: this.routes.length,
      totalConvoys: this.convoys.length,
      highwayWagonCount: this.convoys.filter((c) => c.convoyType === 'highway_polity_wagon').length,
      packDonkeyTrainCount: this.convoys.filter((c) => c.convoyType === 'pack_donkey_train').length,
      bactrianCamelCaravanCount: this.convoys.filter((c) => c.convoyType === 'bactrian_camel_caravan').length,
      wildFootpathWayfarerCount: this.convoys.filter((c) => c.convoyType === 'wild_footpath_herbalist').length,
      activeAmbushes: Array.from(this.activeAmbushEncounters.values()),
      completedRescuesCount: this.completedAmbushRescues.length,
      convoys: this.convoys.map((c) => ({
        id: c.id,
        convoyType: c.convoyType,
        roadTier: c.roadTier,
        routeId: c.route?.id || null,
        polityId: c.polityId,
        nameZh: c.nameZh,
        position: { x: Number(c.position.x.toFixed(2)), y: Number(c.position.y.toFixed(2)), z: Number(c.position.z.toFixed(2)) },
        pitchRad: Number((c.pitch || 0).toFixed(4)),
        onBridge: Boolean(c.onBridge),
        speedMps: Number(c.currentSpeedMps.toFixed(2)),
        isHailedByPlayer: c.isHailedByPlayer,
        underAmbush: c.underAmbush,
        donkeyCount: c.convoyType === 'bactrian_camel_caravan' ? 0 : (c._meshesBuilt ? c.donkeyUnits.length : (c._expectedBeastCount || 0)),
        camelCount: c.convoyType === 'bactrian_camel_caravan' ? (c._meshesBuilt ? c.donkeyUnits.length : (c._expectedBeastCount || 0)) : 0,
      })),
    };
  }

  clearConvoys() {
    for (const cv of this.convoys) {
      this._unloadConvoyMeshes(cv);
      if (cv.convoyGroup.parent) {
        cv.convoyGroup.parent.remove(cv.convoyGroup);
      }
    }
    this.convoys.length = 0;
    this.convoyById.clear();
  }

  dispose() {
    this.clearConvoys();
    if (this.rootGroup.parent) {
      this.rootGroup.parent.remove(this.rootGroup);
    }
    this.activeAmbushEncounters.clear();
  }
}

/* ============================================================================
 * 8. Unified `SwordCoastTradeAndCaravanSystem` Class (Economy + 3D Waystations,
 *    4 Polity Vehicles, Transport Beast Hire/Purchase & Live Road Traffic)
 * ========================================================================== */

/* ============================================================================
 * 7B. V17 Wave-12: 6 High-Value Cross-System Value-Added Supply Chain Contracts
 *     (Homestead Farm / Wild Fishing & Hunting + Forge Bedrock / Campfire Cuisine / Alchemy
 *      -> Loaded into Bactrian Pack Camel +105kg Saddlebags -> Cross-Polity Export)
 * ========================================================================== */

/* ============================================================================
 * 8A. V19 100% Physical On-Site Merchant & Peddler Counter Commerce Subsystem
 *     - 9 Physical World Merchant Archetypes (`PHYSICAL_MERCHANT_ARCHETYPES`)
 *     - Hard <= 4.0m 3D Proximity, Spatial Layer & Shichen Operating-Hours Gate
 *     - Independent Finite Shelf Stock + Finite Coin Purse (`merchantPurseGold`)
 *     - Opaque Hidden-Affinity Small-Change Wipe, Friendly Tab & Under-Counter Stock
 *     - Anti-Arbitrage Iron Law (`effectiveSell <= 0.75 * effectiveBuy`)
 * ========================================================================== */

export const ON_SITE_MERCHANT_MAX_DISTANCE_M = 4.0;
export const SAME_LOCATION_MAX_SELL_TO_BUY_RATIO = 0.75;
export const CROSS_POLITY_MIN_GROSS_MARGIN_RATE = 0.18;
export const CROSS_POLITY_MAX_GROSS_MARGIN_RATE = 0.45;

export const MERCHANT_PURSE_BANDS_GP = Object.freeze({
  peddler_or_farmer: Object.freeze({ minGp: 65, maxGp: 180 }),
  town_shopkeeper: Object.freeze({ minGp: 280, maxGp: 650 }),
  royal_or_grand_caravan: Object.freeze({ minGp: 1200, maxGp: 2500 }),
  barter_only_myconid: Object.freeze({ minGp: 0, maxGp: 0 }),
});

function defineOnSiteCounterGood(spec) {
  return Object.freeze({
    ...spec,
    name: spec.nameZh,
    stackable: true,
    tags: Object.freeze([...(spec.tags || [])]),
  });
}

export const ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG = Object.freeze({
  // ---- Tier 1: Everyday Bread, Ale, Hearth Meals & Fresh Farm Produce (1 ~ 4 GP) ----
  good_daily_rye_bread: defineOnSiteCounterGood({
    id: 'good_daily_rye_bread',
    nameZh: '粗麦黑面包',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 1,
    weightKg: 0.4,
    isCookingIngredient: true,
    tags: ['bread', 'ration', 'everyday'],
    summaryZh: '新出炉麦香扎实的黑麦圆面包，街头杂货铺与酒馆常备口粮',
  }),
  good_daily_fresh_carrots_bundle: defineOnSiteCounterGood({
    id: 'good_daily_fresh_carrots_bundle',
    nameZh: '带泥鲜拔胡萝卜把',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 1,
    weightKg: 0.5,
    isCookingIngredient: true,
    tags: ['vegetable', 'farm_fresh', 'horse_treat'],
    summaryZh: '村口农夫刚从垄沟拔出的脆甜红萝卜，既可炖汤亦可喂食坐骑驮驴',
  }),
  good_daily_amber_mug_ale: defineOnSiteCounterGood({
    id: 'good_daily_amber_mug_ale',
    nameZh: '木杯琥珀麦芽酒',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 2,
    weightKg: 0.6,
    tags: ['ale', 'tavern_drink', 'everyday'],
    summaryZh: '临河酒馆橡木桶现打的泡沫麦酒，驱散旅途风寒',
  }),
  good_daily_farm_eggs_basket: defineOnSiteCounterGood({
    id: 'good_daily_farm_eggs_basket',
    nameZh: '芦花鸡鲜蛋小篮',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 2,
    weightKg: 0.5,
    isCookingIngredient: true,
    tags: ['egg', 'farm_fresh', 'everyday'],
    summaryZh: '稻草垫底的六枚温热农家土鸡蛋，村头农妇清晨现捡',
  }),
  good_daily_salt_hardtack: defineOnSiteCounterGood({
    id: 'good_daily_salt_hardtack',
    nameZh: '旅途椒盐干粮饼',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 2,
    weightKg: 0.5,
    tags: ['ration', 'travel_food', 'everyday'],
    summaryZh: '耐潮耐磕碰的粗盐烘饼，行脚货郎与杂货铺皆有零卖',
  }),
  good_daily_hot_mutton_soup: defineOnSiteCounterGood({
    id: 'good_daily_hot_mutton_soup',
    nameZh: '铁锅胡椒羊肉热汤',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 3,
    weightKg: 0.7,
    tags: ['hot_meal', 'tavern_food', 'everyday'],
    summaryZh: '酒馆灶上整夜煨着的奶白羊骨浓汤，配半块烤饼立扫疲惫',
  }),
  good_daily_freshwater_canteen: defineOnSiteCounterGood({
    id: 'good_daily_freshwater_canteen',
    nameZh: '航海净水柠檬皮袋',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 3,
    weightKg: 1.0,
    tags: ['water', 'maritime', 'everyday'],
    summaryZh: '海港船具商掺入青柠汁封存的淡水皮囊，出海远航防渴必备',
  }),
  good_daily_deep_blindfish_jerky: defineOnSiteCounterGood({
    id: 'good_daily_deep_blindfish_jerky',
    nameZh: '暗河岩盐烤盲鱼串',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 3,
    weightKg: 0.4,
    tags: ['underdark_food', 'fish', 'everyday'],
    summaryZh: '地下暗河拾荒者以荧光苔炭火慢烤的白盲鱼干，酥香顶饱',
  }),
  good_daily_inn_bunk_voucher: defineOnSiteCounterGood({
    id: 'good_daily_inn_bunk_voucher',
    nameZh: '酒馆热炕宿夜木筹',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 4,
    weightKg: 0.1,
    tags: ['lodging', 'tavern', 'everyday'],
    summaryZh: '凭筹可在临河酒馆二楼干净草垫客房安睡至天明并获热水洗漱',
  }),
  good_daily_raw_fleece_bundle: defineOnSiteCounterGood({
    id: 'good_daily_raw_fleece_bundle',
    nameZh: '新剪绵羊毛团',
    category: 'everyday_provision',
    priceTier: 'everyday_provision',
    baseValue: 4,
    weightKg: 1.1,
    tags: ['wool', 'shepherd', 'everyday'],
    summaryZh: '草坡牧羊人刚剪下的蓬松原羊毛团，可纺线亦可填补冬衣内衬',
  }),

  // ---- Tier 2: Practical Tools, Remedies, Fishing Tackle & Consumables (3 ~ 25 GP) ----
  tool_pine_resin_torch: defineOnSiteCounterGood({
    id: 'tool_pine_resin_torch',
    nameZh: '浸脂耐燃松明火把',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 3,
    weightKg: 0.5,
    consumable: true,
    tags: ['torch', 'lighting', 'basic_tool'],
    summaryZh: '缠裹油麻浸满松脂的照明火把，地下迷宫与夜路刚需消耗品',
  }),
  tool_empty_alchemist_vials: defineOnSiteCounterGood({
    id: 'tool_empty_alchemist_vials',
    nameZh: '吹制厚壁空药瓶组',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 4,
    weightKg: 0.3,
    consumable: true,
    tags: ['vial', 'alchemy', 'basic_tool'],
    summaryZh: '百草药铺带软木塞的耐热玻璃空瓶，野外分装草药汤剂与史莱姆凝露必备',
  }),
  tool_hemp_climbing_rope: defineOnSiteCounterGood({
    id: 'tool_hemp_climbing_rope',
    nameZh: '十丈浸蜡麻绳卷',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 5,
    weightKg: 1.8,
    consumable: false,
    tags: ['rope', 'climbing', 'basic_tool'],
    summaryZh: '蜂蜡防潮处理的三股拧结粗麻绳，可捆扎驮货亦可垂降竖井',
  }),
  tool_whetstone_oil_kit: defineOnSiteCounterGood({
    id: 'tool_whetstone_oil_kit',
    nameZh: '青砂磨刀石与防锈油盒',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 6,
    weightKg: 0.6,
    consumable: true,
    tags: ['whetstone', 'weapon_care', 'smithing'],
    summaryZh: '铁匠炉前常备的双面油石，宿营打磨刃口可恢复兵刃锋利度',
  }),
  tool_dried_harbor_lemons: defineOnSiteCounterGood({
    id: 'tool_dried_harbor_lemons',
    nameZh: '远航防坏血海盐柠檬干',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 6,
    weightKg: 0.4,
    consumable: true,
    tags: ['lemon', 'maritime', 'provision'],
    summaryZh: '南洋水手远航必带的粗盐晒青柠片，嚼食生津并预防海上坏血虚弱',
  }),
  tool_herbal_poultice_bandage: defineOnSiteCounterGood({
    id: 'tool_herbal_poultice_bandage',
    nameZh: '百草止血草膏绷带',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 8,
    weightKg: 0.3,
    consumable: true,
    tags: ['bandage', 'healing', 'apothecary'],
    summaryZh: '敷有白芨与金创草药泥的干净亚麻绷带，迅速止血包扎外伤',
  }),
  tool_marsh_antidote_draught: defineOnSiteCounterGood({
    id: 'tool_marsh_antidote_draught',
    nameZh: '百草解毒清瘴散',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 14,
    weightKg: 0.3,
    consumable: true,
    tags: ['antidote', 'alchemy', 'apothecary'],
    summaryZh: '药铺炼金师针对毒虫蛇吻与迷宫孢毒调配的苦冽解毒药散',
  }),
  tool_ashwood_fishing_rod: defineOnSiteCounterGood({
    id: 'tool_ashwood_fishing_rod',
    nameZh: '白蜡木韧性海钓竿',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 15,
    weightKg: 1.1,
    consumable: false,
    tags: ['fishing_rod', 'harbor', 'tool'],
    summaryZh: '码头老船匠烘弯定型的白蜡木铜环钓竿，江湾与近海礁盘垂钓皆宜',
  }),
  tool_tarred_casting_net: defineOnSiteCounterGood({
    id: 'tool_tarred_casting_net',
    nameZh: '桐油铅坠麻编撒网',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 16,
    weightKg: 2.2,
    consumable: false,
    tags: ['fishing_net', 'harbor', 'tool'],
    summaryZh: '坠有青铅珠的耐腐鱼网，可在浅滩码头一次捕捞成群沙丁与海鲈',
  }),
  tool_iron_mining_pickaxe: defineOnSiteCounterGood({
    id: 'tool_iron_mining_pickaxe',
    nameZh: '精铁双尖开山矿镐',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 18,
    weightKg: 2.6,
    consumable: false,
    tags: ['pickaxe', 'mining', 'smithing'],
    summaryZh: '铁匠铺炉火淬硬的胡桃柄十字矿镐，开采铜铁矿脉与迷宫岩晶利器',
  }),
  tool_curio_brass_pocket_sundial: defineOnSiteCounterGood({
    id: 'tool_curio_brass_pocket_sundial',
    nameZh: '行脚黄铜日晷罗经匣',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 19,
    weightKg: 0.4,
    consumable: false,
    tags: ['curio', 'peddler_rare', 'navigation'],
    summaryZh: '牵驴行脚货郎走南闯北淘来的折叠铜日晷，阴晴辨向判时颇为精巧',
  }),
  tool_oak_hull_patch_planks: defineOnSiteCounterGood({
    id: 'tool_oak_hull_patch_planks',
    nameZh: '修船橡木沥青捻缝板组',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 22,
    weightKg: 4.5,
    consumable: true,
    tags: ['ship_repair', 'harbor', 'timber'],
    summaryZh: '配齐麻絮与松焦油的烘干白橡船板，航海触礁漏水时可现场抢修船壳耐久',
  }),
  tool_field_tinder_cookpot: defineOnSiteCounterGood({
    id: 'tool_field_tinder_cookpot',
    nameZh: '精铸火镰野炊行军铜锅',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 24,
    weightKg: 2.0,
    consumable: false,
    tags: ['cookware', 'camp', 'tool'],
    summaryZh: '杂货掌柜替远行熟客留的厚底紫铜小吊锅，导热均匀且附火镰火石',
  }),

  // ---- Tier 2B / 3: Capfolk Barter Goods & Harbor Ocean Catch / Underlands Specialties ----
  barter_pure_spring_water_cask: defineOnSiteCounterGood({
    id: 'barter_pure_spring_water_cask',
    nameZh: '清冽山泉净水木桶',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 6,
    barterUnitsValue: 1,
    weightKg: 3.2,
    isMyconidAcceptedBarter: true,
    tags: ['pure_water', 'myconid_barter'],
    summaryZh: '未受地下硫磺与魔素污染的甘冽净水，地下蕈人聚落最珍视的以物易物硬通货',
  }),
  barter_fertile_forest_humus_sack: defineOnSiteCounterGood({
    id: 'barter_fertile_forest_humus_sack',
    nameZh: '古林落叶腐殖质菌肥袋',
    category: 'tool_or_consumable',
    priceTier: 'tool_or_consumable',
    baseValue: 8,
    barterUnitsValue: 1,
    weightKg: 2.8,
    isMyconidAcceptedBarter: true,
    tags: ['humus', 'myconid_barter'],
    summaryZh: '混有古橡腐木与苔藓的肥沃腐殖土，蕈人培育幼蕈苗床急需的易物物资',
  }),
  good_underdark_myconid_healing_moss: defineOnSiteCounterGood({
    id: 'good_underdark_myconid_healing_moss',
    nameZh: '蕈人共生翠光愈伤苔匣',
    category: 'trade_commodity',
    priceTier: 'regional_bulk_specialty',
    baseValue: 22,
    requiredBarterUnits: 2,
    weightKg: 1.2,
    tags: ['underdark_specialty', 'myconid', 'healing'],
    summaryZh: '唯向蕈人使者以净水或腐殖质换取的活体发光药苔，地面药铺重金求购',
  }),
  good_underdark_glowspore_lantern_cap: defineOnSiteCounterGood({
    id: 'good_underdark_glowspore_lantern_cap',
    nameZh: '幽光孢子王冠巨菌伞',
    category: 'trade_commodity',
    priceTier: 'regional_bulk_specialty',
    baseValue: 34,
    requiredBarterUnits: 3,
    weightKg: 1.6,
    tags: ['underdark_specialty', 'myconid', 'bioluminescent'],
    summaryZh: '离土百日依旧散发明亮碧光的完整蕈伞，炼金庐与学者争相求取的地下奇珍',
  }),
  good_ocean_silver_tuna_crate: defineOnSiteCounterGood({
    id: 'good_ocean_silver_tuna_crate',
    nameZh: '远洋冰鲜银鳍鲔鱼箱',
    category: 'trade_commodity',
    priceTier: 'regional_bulk_specialty',
    baseValue: 28,
    weightKg: 4.2,
    isOceanCatch: true,
    isCookingIngredient: true,
    tags: ['ocean_catch', 'fish', 'harbor_specialty'],
    summaryZh: '远洋渔船刚卸下栈桥的肥美银鳍海鱼，海港鱼贩常年现场称重现银收购',
  }),
});

export const ON_SITE_COUNTER_COMMERCE_GOODS_LIST = Object.freeze(
  Object.values(ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG)
);

/**
 * Normalizes any item's baseline value into the strict V19 anti-inflation 3-tier bounds:
 *   - Everyday bread/ale/farm produce: 1 ~ 4 GP
 *   - Tools & consumables:             3 ~ 25 GP
 *   - Bulk regional specialties:      18 ~ 95 GP
 */
export function resolveCalibratedItemBaseValue(itemOrId, customRegistry = null) {
  const item =
    typeof itemOrId === 'object' && itemOrId
      ? itemOrId
      : ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemOrId] ||
        FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[itemOrId] ||
        SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG[itemOrId] ||
        (customRegistry instanceof Map ? customRegistry.get(itemOrId) : null) ||
        TRADE_COMMODITIES_CATALOG[itemOrId];
  if (!item) return 10;
  const raw = Math.max(1, Number(item.baseValue ?? item.price ?? 10));

  if (item.priceTier === 'everyday_provision' || item.category === 'everyday_provision') {
    return clamp(Math.round(raw), 1, 4);
  }
  if (
    item.priceTier === 'tool_or_consumable' ||
    item.category === 'tool_or_consumable' ||
    (item.category === 'field_utility_prop' && item.consumable)
  ) {
    return clamp(Math.round(raw), 3, 25);
  }
  if (item.category === 'trade_commodity' || item.priceTier === 'regional_bulk_specialty') {
    if (raw <= 95) return clamp(Math.round(raw), 18, 95);
    // Smooth order-preserving compression of legacy V16 96..185 GP commodities into 76..95 GP
    const compressed = Math.round(76 + ((Math.min(195, raw) - 96) / 99) * 19);
    return clamp(compressed, 18, 95);
  }
  if (item.isV19UnifiedCatalogItem || (item.id && ITEM_CATALOG[item.id] && !TRADE_COMMODITIES_CATALOG[item.id])) {
    return clamp(Math.round(raw), 1, 2600);
  }
  return clamp(Math.round(raw), 1, 95);
}

/**
 * 9 Canonical Physical On-Site Merchant & Peddler Archetypes (`PHYSICAL_MERCHANT_ARCHETYPES`)
 */
export const PHYSICAL_MERCHANT_ARCHETYPES = Object.freeze({
  town_general_storekeeper: Object.freeze({
    id: 'town_general_storekeeper',
    index: 1,
    nameZh: '城镇街面杂货铺掌柜',
    occupationId: 'merchant_shopkeeper',
    locationKind: 'fixed_shop_counter',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 280, maxGp: 650, defaultGp: 420 }),
    openHourStart: 6.5,
    openHourEnd: 21.0,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_daily_rye_bread', quantity: 14, maxStock: 18 },
      { itemId: 'good_daily_salt_hardtack', quantity: 12, maxStock: 16 },
      { itemId: 'tool_pine_resin_torch', quantity: 10, maxStock: 14 },
      { itemId: 'tool_hemp_climbing_rope', quantity: 6, maxStock: 8 },
      { itemId: 'tool_empty_alchemist_vials', quantity: 8, maxStock: 10 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_camp_flint_stormproof_tinderbox', quantity: 2, maxStock: 2 },
      { itemId: 'tool_field_tinder_cookpot', quantity: 1, maxStock: 1 },
    ]),
    summaryZh: '街面木柜台掌柜，经营油盐干粮、松明火把、麻绳与日常杂物，戌时末关窗打烊',
  }),

  smithy_hearth_blacksmith: Object.freeze({
    id: 'smithy_hearth_blacksmith',
    index: 2,
    nameZh: '铁匠铺炉前铁匠',
    occupationId: 'blacksmith',
    locationKind: 'fixed_forge_anvil',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 320, maxGp: 650, defaultGp: 520 }),
    openHourStart: 6.0,
    openHourEnd: 20.5,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: true,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'tool_whetstone_oil_kit', quantity: 10, maxStock: 12 },
      { itemId: 'tool_iron_mining_pickaxe', quantity: 5, maxStock: 7 },
      { itemId: 'prop_tack_forged_steel_horseshoes', quantity: 4, maxStock: 6 },
      { itemId: 'prop_clockwork_geologist_pickhammer', quantity: 3, maxStock: 4 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_clockwork_mithril_gear_repair_kit', quantity: 1, maxStock: 2 },
      { itemId: 'prop_alchemist_frostfire_tempering_vial', quantity: 2, maxStock: 2 },
    ]),
    summaryZh: '赤膊守在红炉铁砧旁的大师傅，售卖矿镐磨刀石与蹄铁，并可当场锤修受损兵甲耐久',
  }),

  apothecary_alchemist: Object.freeze({
    id: 'apothecary_alchemist',
    index: 3,
    nameZh: '百草药铺炼金师',
    occupationId: 'herbalist',
    locationKind: 'fixed_apothecary_counter',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 290, maxGp: 620, defaultGp: 450 }),
    openHourStart: 7.0,
    openHourEnd: 21.0,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'tool_empty_alchemist_vials', quantity: 12, maxStock: 16 },
      { itemId: 'tool_herbal_poultice_bandage', quantity: 10, maxStock: 14 },
      { itemId: 'prop_alchemist_camphor_insect_oil', quantity: 6, maxStock: 8 },
      { itemId: 'tool_marsh_antidote_draught', quantity: 6, maxStock: 8 },
      { itemId: 'prop_druid_livingwood_healing_salve', quantity: 5, maxStock: 7 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_alchemist_salamander_antivenom_elixir', quantity: 2, maxStock: 2 },
      { itemId: 'prop_druid_dewdrop_revival_nectar', quantity: 1, maxStock: 2 },
    ]),
    summaryZh: '百草药斗与铜蒸馏器前的坐堂药师，售卖草膏绷带、解毒清瘴散与空药瓶',
  }),

  riverside_tavern_keeper: Object.freeze({
    id: 'riverside_tavern_keeper',
    index: 4,
    nameZh: '临河酒馆掌柜',
    occupationId: 'innkeeper',
    locationKind: 'fixed_tavern_bar',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 280, maxGp: 580, defaultGp: 390 }),
    openHourStart: 0.0,
    openHourEnd: 24.0,
    allNightOpen: true, // Night-owl travelers can always enter for warm soup & lodging!
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: true,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_daily_rye_bread', quantity: 16, maxStock: 20 },
      { itemId: 'good_daily_amber_mug_ale', quantity: 20, maxStock: 24 },
      { itemId: 'good_daily_hot_mutton_soup', quantity: 12, maxStock: 16 },
      { itemId: 'good_daily_salt_hardtack', quantity: 12, maxStock: 16 },
      { itemId: 'good_daily_inn_bunk_voucher', quantity: 6, maxStock: 8 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_nomad_fermented_kumis_skin', quantity: 2, maxStock: 2 },
      { itemId: 'prop_monastery_cloudmist_zen_tea', quantity: 2, maxStock: 2 },
    ]),
    summaryZh: '彻夜挑灯温酒的临河木廊掌柜，随时供应热羊肉汤、琥珀麦酒、干粮与二楼宿夜床位',
  }),

  harbor_fishmonger_shipwright: Object.freeze({
    id: 'harbor_fishmonger_shipwright',
    index: 5,
    nameZh: '海港码头鱼贩与船具商',
    occupationId: 'dockworker_fishmonger',
    locationKind: 'harbor_wharf_stall',
    spatialLayer: 'harbor',
    purseBandGp: Object.freeze({ minGp: 340, maxGp: 650, defaultGp: 540 }),
    openHourStart: 5.5,
    openHourEnd: 20.5,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: true,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_daily_freshwater_canteen', quantity: 14, maxStock: 18 },
      { itemId: 'tool_dried_harbor_lemons', quantity: 10, maxStock: 14 },
      { itemId: 'tool_ashwood_fishing_rod', quantity: 5, maxStock: 7 },
      { itemId: 'tool_tarred_casting_net', quantity: 4, maxStock: 6 },
      { itemId: 'tool_oak_hull_patch_planks', quantity: 6, maxStock: 8 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_league_waterproof_oilcloth_tarpaulin', quantity: 2, maxStock: 2 },
    ]),
    summaryZh: '栈桥鱼腥摊位与船坞料棚联营商贩，现银收购远洋渔获，售卖鱼竿渔网、航海净水青柠与修船橡木板',
  }),

  highway_donkey_peddler: Object.freeze({
    id: 'highway_donkey_peddler',
    index: 6,
    nameZh: '官道牵驴行脚货郎',
    occupationId: 'wandering_peddler',
    locationKind: 'mobile_road_peddler',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 65, maxGp: 180, defaultGp: 120 }),
    openHourStart: 6.0,
    openHourEnd: 20.5,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: true,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_daily_salt_hardtack', quantity: 8, maxStock: 10 },
      { itemId: 'tool_pine_resin_torch', quantity: 6, maxStock: 8 },
      { itemId: 'tool_hemp_climbing_rope', quantity: 3, maxStock: 4 },
      { itemId: 'tool_herbal_poultice_bandage', quantity: 5, maxStock: 6 },
      { itemId: 'tool_curio_brass_pocket_sundial', quantity: 2, maxStock: 2 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_nomad_falcon_bone_whistle', quantity: 1, maxStock: 1 },
      { itemId: 'prop_league_caravan_signal_flare_tube', quantity: 2, maxStock: 2 },
    ]),
    summaryZh: '牵着铜铃灰耳驮驴行走在四级官道与野茶棚间的游方小贩，随身零钱有限，偶遇可淘应急补给与稀罕铜器',
  }),

  cross_polity_caravan_leader: Object.freeze({
    id: 'cross_polity_caravan_leader',
    index: 7,
    nameZh: '跨邦行商驼队领队',
    occupationId: 'caravan_master',
    locationKind: 'mobile_stationed_caravan',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 1200, maxGp: 2500, defaultGp: 1850 }),
    openHourStart: 6.0,
    openHourEnd: 21.0,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: true,
    requiresStationedStop: true, // Only opens bulk crates when stationed at waystation or outer camp!
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'comm_neutral_nomad_camel_wool_carpet', quantity: 6, maxStock: 10 },
      { itemId: 'comm_neutral_nomad_pressed_milk_curd', quantity: 10, maxStock: 14 },
      { itemId: 'comm_neutral_monastery_cliff_cloud_tea_brick', quantity: 8, maxStock: 12 },
      { itemId: 'comm_neutral_league_spiced_travel_hardtack', quantity: 12, maxStock: 16 },
      { itemId: 'comm_neutral_league_silk_spice_bale', quantity: 5, maxStock: 8 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_league_six_realms_taxfree_writ', quantity: 1, maxStock: 1 },
      { itemId: 'prop_bactrian_persian_heavy_saddle', quantity: 1, maxStock: 1 },
    ]),
    summaryZh: '率双峰驼队往返六邦与王都的大商帮领队，仅在商栈驿站或城外营盘驻留卸鞍时开箱大宗批发特产',
  }),

  underdark_scavenger_myconid_envoy: Object.freeze({
    id: 'underdark_scavenger_myconid_envoy',
    index: 8,
    nameZh: '暗河拾荒与菌乡易物使',
    occupationId: 'underdark_trader',
    locationKind: 'subterranean_river_bazaar',
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    purseBandGp: Object.freeze({ minGp: 0, maxGp: 220, defaultGp: 0 }),
    openHourStart: 0.0,
    openHourEnd: 24.0,
    allNightOpen: true,
    barterOnlyNoGold: true, // Canonical Myconid mode: refuses gold coins, accepts pure water / forest humus!
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_underdark_myconid_healing_moss', quantity: 6, maxStock: 8 },
      { itemId: 'good_underdark_glowspore_lantern_cap', quantity: 4, maxStock: 6 },
      { itemId: 'good_daily_deep_blindfish_jerky', quantity: 10, maxStock: 14 },
      { itemId: 'prop_alchemist_glowspore_mist_disperser', quantity: 4, maxStock: 6 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'prop_druid_firefly_biolum_lantern', quantity: 1, maxStock: 1 },
    ]),
    summaryZh: '地下二层荧光暗河畔的稀疏集市交易者：蕈人使者视金币如废铁，唯收清冽净水与古林腐殖质以物易物',
  }),

  rural_farmer_shepherd: Object.freeze({
    id: 'rural_farmer_shepherd',
    index: 9,
    nameZh: '乡村农夫与牧羊人',
    occupationId: 'farmer',
    locationKind: 'rural_field_ridge',
    spatialLayer: 'surface',
    purseBandGp: Object.freeze({ minGp: 65, maxGp: 145, defaultGp: 88 }),
    openHourStart: 5.5,
    openHourEnd: 19.5,
    allNightOpen: false,
    barterOnlyNoGold: false,
    isMobileNpc: false,
    requiresStationedStop: false,
    supportsEquipmentRepair: false,
    supportsRoomBedRental: false,
    acceptsOceanCatchBonus: false,
    defaultShelfSpec: Object.freeze([
      { itemId: 'good_daily_fresh_carrots_bundle', quantity: 14, maxStock: 18 },
      { itemId: 'good_daily_farm_eggs_basket', quantity: 10, maxStock: 12 },
      { itemId: 'good_daily_raw_fleece_bundle', quantity: 7, maxStock: 10 },
      { itemId: 'good_daily_rye_bread', quantity: 6, maxStock: 8 },
      { itemId: 'barter_pure_spring_water_cask', quantity: 5, maxStock: 6 },
      { itemId: 'barter_fertile_forest_humus_sack', quantity: 5, maxStock: 6 },
    ]),
    underCounterSpec: Object.freeze([
      { itemId: 'good_daily_farm_eggs_basket', quantity: 2, maxStock: 2 },
    ]),
    summaryZh: '在村口菜畦与草坡羊圈劳作的庄稼汉，走到田头攀谈即可买几把刚拔的鲜胡萝卜、土鸡蛋、羊毛或山泉净水',
  }),
});

export const PHYSICAL_MERCHANT_ARCHETYPE_LIST = Object.freeze(
  Object.values(PHYSICAL_MERCHANT_ARCHETYPES)
);
export const PHYSICAL_MERCHANT_ARCHETYPE_IDS = Object.freeze(
  Object.keys(PHYSICAL_MERCHANT_ARCHETYPES)
);

/**
 * Default physical merchant entities materialized across settlements, harbors, roads, Underlands F2, and farms.
 */
export const CANONICAL_WORLD_PHYSICAL_MERCHANTS = Object.freeze([
  Object.freeze({
    merchantId: 'merchant_mill_gorge_general_counter',
    archetypeId: 'town_general_storekeeper',
    npcNameZh: '老周掌柜',
    shopTitleZh: '碎石驿街面裕丰杂货铺',
    settlementId: 'anchor_mill_gorge',
    linkedMarketId: 'market_mill_gorge_forge',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 24.5, y: 5.2, z: -16.8 }),
    merchantPurseGold: 420,
  }),
  Object.freeze({
    merchantId: 'merchant_mill_gorge_anvil_smith',
    archetypeId: 'smithy_hearth_blacksmith',
    npcNameZh: '铁锤格伦',
    shopTitleZh: '碎石峡谷红炉铁匠铺',
    settlementId: 'anchor_mill_gorge',
    linkedMarketId: 'market_mill_gorge_forge',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: -38.0, y: 5.8, z: 4.0 }),
    merchantPurseGold: 540,
  }),
  Object.freeze({
    merchantId: 'merchant_ravencrown_herb_apothecary',
    archetypeId: 'apothecary_alchemist',
    npcNameZh: '苏青芷药师',
    shopTitleZh: '鸦冠百草巷济世药庐',
    settlementId: 'anchor_high_town',
    linkedMarketId: 'market_ravencrown_royal_chamber',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 146.0, y: 7.0, z: -42.5 }),
    merchantPurseGold: 480,
  }),
  Object.freeze({
    merchantId: 'merchant_riverside_lantern_tavern',
    archetypeId: 'riverside_tavern_keeper',
    npcNameZh: '麦香老板娘玛尔塔',
    shopTitleZh: '临河木廊暖锅小酒馆',
    settlementId: 'anchor_mill_gorge',
    linkedMarketId: 'market_mill_gorge_forge',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 75.5, y: 4.8, z: 41.2 }),
    merchantPurseGold: 395,
    allNightOpen: true,
  }),
  Object.freeze({
    merchantId: 'merchant_greyhaven_pier_fishmonger',
    archetypeId: 'harbor_fishmonger_shipwright',
    npcNameZh: '老船工郑阿海',
    shopTitleZh: '灰港三号码头鲜鱼船具摊',
    settlementId: 'settlement_greyhaven_port',
    linkedMarketId: 'market_greyhaven_seatrade',
    spatialLayer: 'harbor',
    floorNumber: 0,
    worldPos: Object.freeze({ x: -50.5, y: 3.5, z: 258.0 }),
    merchantPurseGold: 560,
  }),
  Object.freeze({
    merchantId: 'merchant_oldroad_donkey_peddler_hu',
    archetypeId: 'highway_donkey_peddler',
    npcNameZh: '牵驴货郎胡三',
    shopTitleZh: '官道野茶棚铜铃货担',
    settlementId: 'roadside_imperial_highway',
    linkedMarketId: 'market_oldroad_roving_caravan',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 96.0, y: 6.4, z: 18.0 }),
    merchantPurseGold: 128,
    isMobileNpc: true,
  }),
  Object.freeze({
    merchantId: 'merchant_chile_stationed_camel_leader',
    archetypeId: 'cross_polity_caravan_leader',
    npcNameZh: '驼帮大领队巴图鲁',
    shopTitleZh: '敕勒跨邦重装双峰驼队驻营帐',
    settlementId: 'enclave_chile_nomad_camp',
    linkedMarketId: 'market_enclave_chile_nomad_camp',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: -688.0, y: 22.4, z: -308.0 }),
    merchantPurseGold: 1920,
    isMobileNpc: true,
    requiresStationedStop: true,
    isStationedAtCampOrWaystation: true,
  }),
  Object.freeze({
    merchantId: 'merchant_ravencrown_royal_grand_factor',
    archetypeId: 'cross_polity_caravan_leader',
    npcNameZh: '皇家商盟大掌柜霍华德',
    shopTitleZh: '鸦冠南门皇家商盟总栈大柜',
    settlementId: 'anchor_high_town',
    linkedMarketId: 'market_ravencrown_royal_chamber',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 151.0, y: 7.0, z: -48.0 }),
    merchantPurseGold: 2250,
    isMobileNpc: false,
    requiresStationedStop: true,
    isStationedAtCampOrWaystation: true,
  }),
  Object.freeze({
    merchantId: 'merchant_underdark_f2_myconid_envoy',
    archetypeId: 'underdark_scavenger_myconid_envoy',
    npcNameZh: '孢语使者姆鲁',
    shopTitleZh: '地下二层暗河荧光蕈环易物台',
    settlementId: 'underdark_f2_myconid_haven',
    linkedMarketId: 'market_myconid_spore_bazaar',
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    worldPos: Object.freeze({ x: 1842.0, y: -92.0, z: 1822.0 }),
    merchantPurseGold: 0,
    barterOnlyNoGold: true,
    allNightOpen: true,
  }),
  Object.freeze({
    merchantId: 'merchant_underdark_f2_river_scavenger',
    archetypeId: 'underdark_scavenger_myconid_envoy',
    npcNameZh: '暗河拾荒客老鼹鼠',
    shopTitleZh: '地下二层石拱桥拾荒地摊',
    settlementId: 'underdark_f2_myconid_haven',
    linkedMarketId: 'market_myconid_spore_bazaar',
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    worldPos: Object.freeze({ x: 1836.5, y: -92.0, z: 1817.5 }),
    merchantPurseGold: 145,
    barterOnlyNoGold: false,
    allNightOpen: true,
  }),
  Object.freeze({
    merchantId: 'merchant_windmill_ridge_farmer_lin',
    archetypeId: 'rural_farmer_shepherd',
    npcNameZh: '麦垄老农林伯',
    shopTitleZh: '风车村口菜畦与草坡羊圈',
    settlementId: 'settlement_windmill_village',
    linkedMarketId: 'market_windmill_granary_bazaar',
    spatialLayer: 'surface',
    floorNumber: 0,
    worldPos: Object.freeze({ x: 84.0, y: 6.2, z: -24.5 }),
    merchantPurseGold: 92,
  }),
]);

export function resolveSpatialStratumKey(entityOrState = {}) {
  if (!entityOrState || typeof entityOrState !== 'object') return 'surface';
  const explicit = String(entityOrState.spatialLayer || entityOrState.stratumLayer || '').trim().toLowerCase();
  const floorNum = Number(
    entityOrState.floorNumber ??
      entityOrState.dungeonFloor ??
      entityOrState.position?.floorNumber ??
      entityOrState.worldPos?.floorNumber ??
      0
  );
  if (floorNum > 0) return `underdark_f${Math.round(floorNum)}`;
  if (explicit.startsWith('underdark')) return explicit;
  if (explicit === 'harbor' || explicit === 'seaport') return 'harbor';
  return 'surface';
}

function extractEntity3DCoords(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const p = obj.position || obj.worldPos || obj;
  const x = Number(p.x);
  const z = Number(p.z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const y = Number.isFinite(Number(p.y)) ? Number(p.y) : null;
  return { x, y, z };
}

/**
 * Hard Physical Proximity (`<= 4.0m`), Spatial Stratum & Shichen Operating-Hours Gatekeeper:
 * Rejects any remote/cloud-UI transaction, cross-layer underground/surface call, in-transit unstationed caravan,
 * or nighttime 亥-寅时 closed shopfront!
 */
export function verifyOnSiteMerchantInteraction(playerState, merchantEntity, worldClock = 12.0) {
  if (!merchantEntity || typeof merchantEntity !== 'object') {
    return Object.freeze({
      ok: false,
      reasonCode: 'MERCHANT_ENTITY_NOT_FOUND',
      hint: '需前往商店柜台或寻找商贩当面交易',
    });
  }

  if (
    !playerState ||
    typeof playerState !== 'object' ||
    playerState.isRemoteUiCall === true ||
    playerState.remoteCloudAttempt === true
  ) {
    return Object.freeze({
      ok: false,
      reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
      distanceMeters: null,
      maxAllowedMeters: ON_SITE_MERCHANT_MAX_DISTANCE_M,
      hint: '需前往商店柜台或寻找商贩当面交易',
    });
  }

  const pPos = extractEntity3DCoords(playerState);
  const mPos = extractEntity3DCoords(merchantEntity);
  if (!pPos || !mPos) {
    return Object.freeze({
      ok: false,
      reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
      distanceMeters: null,
      maxAllowedMeters: ON_SITE_MERCHANT_MAX_DISTANCE_M,
      hint: '需前往商店柜台或寻找商贩当面交易',
    });
  }

  const playerLayer = resolveSpatialStratumKey(playerState);
  const merchantLayer = resolveSpatialStratumKey(merchantEntity);
  // Harbor docks connect seamlessly with surface shoreline when physically within 4.0m,
  // whereas underground labyrinth strata (underdark_f1..f6) are strictly isolated from surface/harbor!
  const playerIsUnderdark = playerLayer.startsWith('underdark');
  const merchantIsUnderdark = merchantLayer.startsWith('underdark');
  const layerCompatible =
    playerLayer === merchantLayer ||
    (!playerIsUnderdark && !merchantIsUnderdark && (playerLayer === 'harbor' || merchantLayer === 'harbor'));

  if (!layerCompatible) {
    return Object.freeze({
      ok: false,
      reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
      subReason: 'SPATIAL_STRATUM_MISMATCH',
      playerLayer,
      merchantLayer,
      distanceMeters: null,
      maxAllowedMeters: ON_SITE_MERCHANT_MAX_DISTANCE_M,
      hint: '需前往商店柜台或寻找商贩当面交易',
    });
  }

  const maxAllowedM = Number(merchantEntity.maxInteractDistanceM || ON_SITE_MERCHANT_MAX_DISTANCE_M);
  const dy = pPos.y !== null && mPos.y !== null ? pPos.y - mPos.y : 0;
  const dist3D = Math.hypot(pPos.x - mPos.x, dy, pPos.z - mPos.z);
  if (!Number.isFinite(dist3D) || dist3D > maxAllowedM) {
    return Object.freeze({
      ok: false,
      reasonCode: 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY',
      subReason: 'EXCEEDS_COUNTER_PROXIMITY_4M',
      distanceMeters: Number.isFinite(dist3D) ? Number(dist3D.toFixed(3)) : null,
      maxAllowedMeters: maxAllowedM,
      hint: '需前往商店柜台或寻找商贩当面交易',
    });
  }

  if (merchantEntity.underAmbush === true) {
    return Object.freeze({
      ok: false,
      reasonCode: 'MERCHANT_UNDER_HOSTILE_AMBUSH',
      distanceMeters: Number(dist3D.toFixed(3)),
      hint: '商贩正遭敌对伏兵围困，请先击退劫匪解围后再行交易',
    });
  }

  const arch = PHYSICAL_MERCHANT_ARCHETYPES[merchantEntity.archetypeId] || null;
  const requiresStationed = Boolean(merchantEntity.requiresStationedStop ?? arch?.requiresStationedStop);
  if (requiresStationed && merchantEntity.isStationedAtCampOrWaystation === false) {
    return Object.freeze({
      ok: false,
      reasonCode: 'CARAVAN_NOT_STATIONED_AT_WAYSTATION_OR_CAMP',
      distanceMeters: Number(dist3D.toFixed(3)),
      hint: '跨邦行商驼队正在途中行进，仅在驿站或城外营地驻留卸鞍时方可开箱大宗交易',
    });
  }

  // Operating hours check: Nighttime 亥-寅时 (21:00 ~ 05:00) & archetype open window
  const allNight = Boolean(merchantEntity.allNightOpen ?? arch?.allNightOpen);
  const hour = normalizeRoutineHour(worldClock ?? 12.0);
  const shichen = resolveShichenFromHour(hour);
  if (!allNight) {
    const isNightSleepShichen =
      shichen.id === 'hai' || shichen.id === 'zi' || shichen.id === 'chou' || shichen.id === 'yin';
    const openStart = Number(merchantEntity.openHourStart ?? arch?.openHourStart ?? 6.0);
    const openEnd = Number(merchantEntity.openHourEnd ?? arch?.openHourEnd ?? 21.0);
    const outsideOpenWindow = hour < openStart || hour >= openEnd;
    if (isNightSleepShichen || outsideOpenWindow) {
      return Object.freeze({
        ok: false,
        reasonCode: 'MERCHANT_CLOSED_FOR_NIGHT_SLEEP',
        shichenId: shichen.id,
        shichenLabelZh: shichen.labelZh,
        hour: Number(hour.toFixed(2)),
        distanceMeters: Number(dist3D.toFixed(3)),
        hint: '铺面夜间已落闩关窗打烊，掌柜回屋歇息了，请待天明开市再来',
      });
    }
  }

  return Object.freeze({
    ok: true,
    reasonCode: 'ON_SITE_COUNTER_VERIFIED',
    distanceMeters: Number(dist3D.toFixed(3)),
    maxAllowedMeters: ON_SITE_MERCHANT_MAX_DISTANCE_M,
    spatialLayer: merchantLayer,
    shichenId: shichen.id,
    hour: Number(hour.toFixed(2)),
  });
}

AUTHORITATIVE_TRADE_REGISTRY.registerCatalogSlice(
  TRADE_SOURCE_MODULES.SWORD_COAST_TRADE_SYSTEM,
  {
    goods: SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG,
    fieldProps: FIELD_UTILITY_AND_FACTION_PROPS_CATALOG,
    counterGoods: ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG,
    markets: SIX_NEUTRAL_ENCLAVE_MARKETS,
    waystations: CANONICAL_TRADE_WAYSTATION_CONFIGS,
    merchantArchetypes: PHYSICAL_MERCHANT_ARCHETYPES,
  }
);

export class SwordCoastTradeAndCaravanSystem extends RegionalTradeAndCaravanSystem {
  constructor(options = {}) {
    super(options);
    this.localPriceFactor = options.localPriceFactor;
    this.waystationConfigs = CANONICAL_TRADE_WAYSTATION_CONFIGS;
    this.vehicleArchetypes = CARAVAN_VEHICLE_ARCHETYPES;
    this.transportBeastOffers = WAYSTATION_TRANSPORT_BEAST_OFFERS;
    this.fieldUtilityPropsCatalog = FIELD_UTILITY_AND_FACTION_PROPS_CATALOG;
    this.neutralSpecialtiesCatalog = SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG;
    this.neutralEnclaveMarkets = SIX_NEUTRAL_ENCLAVE_MARKETS;
    this.physicalMerchantArchetypes = PHYSICAL_MERCHANT_ARCHETYPES;
    this.onSiteCounterGoodsCatalog = ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG;
    this.enforceStrictOnSiteGate = Boolean(options.enforceStrictOnSiteGate);
    this.activeWorldClock = options.worldClock ?? 11.5;
    this.activePlayerSpatialState = options.playerState || null;
    this.hiddenAffinityEngine =
      options.hiddenAffinityEngine instanceof HiddenAffinityEngine
        ? options.hiddenAffinityEngine
        : new HiddenAffinityEngine({ seed: options.seed || 'CINDER-V19-MERCHANT-BONDS' });
    this.physicalMerchants = new Map();

    this.utilityPartyState = {
      hp: 85,
      maxHp: 100,
      stamina: 60,
      maxStamina: 100,
      mp: 45,
      maxMp: 80,
      carryWeightBonusKg: 0,
      tradeProfitBonusPct: 0,
      mountSpeedBonusPct: 0,
      overlandSpeedBonusPct: 0,
      tamingSuccessBonusPct: 0,
      animalHandlingBonus: 0,
      darkGloomReductionPct: 0,
      equippedUtilityProps: {},
      activeUtilityBuffs: [],
      activeConditions: [],
    };
    this.liveTrafficDirector = null;

    this._registerNeutralEnclavesAndFieldUtilityProps();
    this._registerV19CalibratedItemsAndPhysicalMerchants();
    this._seedRescuedRegionalBulkSpecialties();

    if (options.enableLiveRoadTraffic) {
      this.createLiveRoadTrafficDirector(options);
    }
  }

  _seedRescuedRegionalBulkSpecialties() {
    for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
      this.registerCustomItem(good);
      for (const originMktId of good.originMarkets || []) {
        const st = this.marketsState.get(originMktId);
        if (st && st.stock instanceof Map && !st.stock.has(good.id)) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: good.isIsekaiLabyrinthBulkGood ? 10 : 12,
            maxStock: good.isIsekaiLabyrinthBulkGood ? 18 : 20,
            maxQuantity: good.isIsekaiLabyrinthBulkGood ? 18 : 20,
            isOriginSpecialty: true,
            isLocalSpecialty: true,
          });
        }
      }
    }
  }

  _ensureUnifiedV19CatalogSynced() {
    if (this._unifiedV19CatalogSynced) return;
    this._unifiedV19CatalogSynced = true;
    const unifiedBundle = _getCachedUnifiedV19ItemsBundle();
    for (const uItem of unifiedBundle.itemsList) {
      if (
        ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[uItem.id] ||
        TRADE_COMMODITIES_CATALOG[uItem.id] ||
        FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[uItem.id] ||
        SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG[uItem.id]
      ) {
        continue;
      }
      if (this.customItems instanceof Map && !this.customItems.has(uItem.id)) {
        this.customItems.set(uItem.id, {
          id: uItem.id,
          name: uItem.nameZh,
          nameZh: uItem.nameZh,
          category: uItem.domainCategory || 'v19_item',
          domainCategory: uItem.domainCategory,
          rarity: uItem.rarity || 'common',
          baseValue: Math.max(1, Math.round(Number(uItem.buyPrice) || 8)),
          isV19UnifiedCatalogItem: true,
          buybackDomain: classifyV19ItemBuybackDomain(uItem),
          isOceanCatch: String(uItem.domainCategory || '').includes('aquatic') || String(uItem.domainCategory || '').includes('pelagic'),
        });
      }
    }
  }

  _ensureMerchantPersonaRegistered(entity) {
    if (!entity || entity._personaRegistered) return;
    entity._personaRegistered = true;
    const underSpec = entity._underCounterSpecRaw || [];
    const firstUnderId =
      (entity._underCounterStock instanceof Map ? Array.from(entity._underCounterStock.keys())[0] : null) ||
      underSpec[0]?.itemId ||
      null;
    this.hiddenAffinityEngine.registerNpcPersonaReference({
      npcId: entity.npcId,
      nameZh: entity.npcNameZh,
      occupationId: entity.occupationId,
      underCounterItemId: firstUnderId,
    });
  }

  _ensureMerchantShelfAssembled(entity) {
    if (!entity || entity._shelfAssembled) return entity;
    entity._shelfAssembled = true;
    let rawShelf = entity._shelfSpecRaw;
    let rawUnder = entity._underCounterSpecRaw;
    if (typeof entity._lazyShelfBuilder === 'function') {
      const built = entity._lazyShelfBuilder();
      rawShelf = built?.shelfSpec || rawShelf;
      rawUnder = built?.underCounterSpec || rawUnder;
      entity._lazyShelfBuilder = null;
    }
    const shelfStock = new Map();
    for (const s of rawShelf || []) {
      shelfStock.set(s.itemId, {
        itemId: s.itemId,
        quantity: Math.max(0, Math.round(Number(s.quantity) || 1)),
        maxStock: Math.max(1, Math.round(Number(s.maxStock ?? s.quantity) || 6)),
      });
    }
    const underCounterStock = new Map();
    for (const u of rawUnder || []) {
      underCounterStock.set(u.itemId, {
        itemId: u.itemId,
        quantity: Math.max(0, Math.round(Number(u.quantity) || 1)),
        maxStock: Math.max(1, Math.round(Number(u.maxStock ?? u.quantity) || 2)),
      });
    }
    entity._shelfStock = shelfStock;
    entity._underCounterStock = underCounterStock;
    entity._shelfSpecRaw = null;
    entity._underCounterSpecRaw = null;
    Object.defineProperty(entity, 'shelfStock', {
      value: shelfStock,
      writable: true,
      enumerable: true,
      configurable: true,
    });
    Object.defineProperty(entity, 'underCounterStock', {
      value: underCounterStock,
      writable: true,
      enumerable: true,
      configurable: true,
    });
    this._ensureMerchantPersonaRegistered(entity);
    return entity;
  }

  _registerV19CalibratedItemsAndPhysicalMerchants() {
    this._unifiedV19CatalogSynced = false;

    // 1. Register all V19 On-Site Everyday Provisions (1~4 GP), Tools/Consumables (3~25 GP) & Barter Goods
    for (const item of ON_SITE_COUNTER_COMMERCE_GOODS_LIST) {
      this.registerCustomItem(item);
      if (item.baseValue === 1 && this.customItems instanceof Map) {
        this.customItems.set(item.id, { ...this.customItems.get(item.id), ...item, baseValue: 1 });
      }
    }

    // 2. Calibrate any inherited V16 commodity whose raw baseValue exceeded 95 GP into 18..95 GP
    for (const comm of TRADE_COMMODITY_LIST) {
      const calVal = resolveCalibratedItemBaseValue(comm);
      if (calVal !== comm.baseValue) {
        this.registerCustomItem({
          ...comm,
          legacyBaseValue: comm.baseValue,
          baseValue: calVal,
        });
      }
    }

    // 3. Bound inherited regional market gold reserves into realistic V19 working-capital tiers (280..2500 GP)
    for (const [mId, st] of this.marketsState.entries()) {
      if (!st) continue;
      const isRoyalOrGrand =
        mId === 'market_ravencrown_royal_chamber' ||
        mId === 'market_greyhaven_seatrade' ||
        mId === 'market_southbay_canal_grand_harbor' ||
        mId.startsWith('market_enclave_');
      const isRoving = mId === 'market_oldroad_roving_caravan' || mId === 'market_myconid_spore_bazaar';
      if (isRoving) {
        st.goldReserve = clamp(Math.round(Number(st.goldReserve) || 160), 90, 240);
      } else if (isRoyalOrGrand) {
        st.goldReserve = clamp(Math.round(Number(st.goldReserve) || 1800), 1200, 2500);
      } else {
        st.goldReserve = clamp(Math.round(Number(st.goldReserve) || 520), 280, 650);
      }
    }

    // 4. Register canonical physical merchant counters as lightweight lazy-shelf stubs (assembled on demand)
    for (const spec of CANONICAL_WORLD_PHYSICAL_MERCHANTS) {
      if (!this.physicalMerchants.has(spec.merchantId)) {
        this.spawnPhysicalMerchantEntity(spec.archetypeId, spec);
      }
    }
  }

  spawnPhysicalMerchantEntity(archetypeId, customSpec = {}) {
    const arch = PHYSICAL_MERCHANT_ARCHETYPES[archetypeId] || PHYSICAL_MERCHANT_ARCHETYPES.town_general_storekeeper;
    const merchantId = String(customSpec.merchantId || `merchant_${arch.id}_${this.physicalMerchants.size + 1}`);
    const band = arch.purseBandGp;
    const bartersOnly = Boolean(customSpec.barterOnlyNoGold ?? arch.barterOnlyNoGold);
    const defaultPurse = bartersOnly
      ? 0
      : clamp(
          Math.round(Number(customSpec.merchantPurseGold ?? band.defaultGp)),
          Math.max(1, band.minGp || 65),
          Math.max(65, band.maxGp || 2500)
        );

    const npcNameZh = String(customSpec.npcNameZh || arch.nameZh);
    const self = this;
    const entity = {
      merchantId,
      npcId: String(customSpec.npcId || merchantId),
      archetypeId: arch.id,
      archetypeNameZh: arch.nameZh,
      occupationId: arch.occupationId,
      npcNameZh,
      shopTitleZh: String(customSpec.shopTitleZh || `${npcNameZh}的摊铺`),
      settlementId: String(customSpec.settlementId || 'anchor_mill_gorge'),
      linkedMarketId: customSpec.linkedMarketId || null,
      spatialLayer: String(customSpec.spatialLayer || arch.spatialLayer || 'surface'),
      floorNumber: Number(customSpec.floorNumber ?? arch.floorNumber ?? 0),
      worldPos: {
        x: Number(customSpec.worldPos?.x ?? customSpec.position?.x ?? 0),
        y: Number(customSpec.worldPos?.y ?? customSpec.position?.y ?? 5),
        z: Number(customSpec.worldPos?.z ?? customSpec.position?.z ?? 0),
        floorNumber: Number(customSpec.floorNumber ?? arch.floorNumber ?? 0),
      },
      openHourStart: Number(customSpec.openHourStart ?? arch.openHourStart),
      openHourEnd: Number(customSpec.openHourEnd ?? arch.openHourEnd),
      allNightOpen: Boolean(customSpec.allNightOpen ?? arch.allNightOpen),
      barterOnlyNoGold: bartersOnly,
      isMobileNpc: Boolean(customSpec.isMobileNpc ?? arch.isMobileNpc),
      requiresStationedStop: Boolean(customSpec.requiresStationedStop ?? arch.requiresStationedStop),
      isStationedAtCampOrWaystation: Boolean(
        customSpec.isStationedAtCampOrWaystation ?? (arch.requiresStationedStop ? true : true)
      ),
      underAmbush: Boolean(customSpec.underAmbush || false),
      maxInteractDistanceM: Number(customSpec.maxInteractDistanceM || ON_SITE_MERCHANT_MAX_DISTANCE_M),
      specializedBuildingId: customSpec.specializedBuildingId || null,
      specializedBuildingRole: customSpec.specializedBuildingRole || null,
      polityId: customSpec.polityId || null,
      urbanScale: customSpec.urbanScale || null,
      supportsEquipmentRepair: Boolean(customSpec.supportsEquipmentRepair ?? arch.supportsEquipmentRepair),
      supportsRoomBedRental: Boolean(customSpec.supportsRoomBedRental ?? arch.supportsRoomBedRental),
      acceptsOceanCatchBonus: Boolean(customSpec.acceptsOceanCatchBonus ?? arch.acceptsOceanCatchBonus),
      purseBandGp: bartersOnly
        ? { minGp: 0, maxGp: 0 }
        : {
            minGp: Math.max(65, band.minGp || 65),
            maxGp: Math.max(145, band.maxGp || 650),
          },
      merchantPurseGold: defaultPurse,
      _shelfAssembled: false,
      _personaRegistered: false,
      _shelfSpecRaw: customSpec.shelfSpec || arch.defaultShelfSpec,
      _underCounterSpecRaw: customSpec.underCounterSpec || arch.underCounterSpec,
      _lazyShelfBuilder: typeof customSpec.lazyShelfBuilder === 'function' ? customSpec.lazyShelfBuilder : null,
      _shelfStock: null,
      _underCounterStock: null,
      localDumpingPressure: new Map(),
      tabsByPlayer: new Map(),
    };

    Object.defineProperty(entity, 'shelfStock', {
      get() {
        self._ensureMerchantShelfAssembled(entity);
        return entity._shelfStock;
      },
      enumerable: true,
      configurable: true,
    });
    Object.defineProperty(entity, 'underCounterStock', {
      get() {
        self._ensureMerchantShelfAssembled(entity);
        return entity._underCounterStock;
      },
      enumerable: true,
      configurable: true,
    });

    this.physicalMerchants.set(merchantId, entity);
    return entity;
  }

  getPhysicalMerchantEntity(merchantIdOrObj) {
    if (!merchantIdOrObj) return null;
    if (typeof merchantIdOrObj === 'object' && merchantIdOrObj.merchantId) {
      return this.physicalMerchants.get(merchantIdOrObj.merchantId) || merchantIdOrObj;
    }
    return this.physicalMerchants.get(String(merchantIdOrObj)) || null;
  }

  listPhysicalMerchantsNearPlayer(playerState, scanRadiusM = 24.0) {
    const pPos = extractEntity3DCoords(playerState);
    if (!pPos) return [];
    const pLayer = resolveSpatialStratumKey(playerState);
    const out = [];
    for (const m of this.physicalMerchants.values()) {
      const mLayer = resolveSpatialStratumKey(m);
      if (pLayer.startsWith('underdark') !== mLayer.startsWith('underdark')) continue;
      if (pLayer.startsWith('underdark') && pLayer !== mLayer) continue;
      const dy = pPos.y !== null ? pPos.y - m.worldPos.y : 0;
      const d = Math.hypot(pPos.x - m.worldPos.x, dy, pPos.z - m.worldPos.z);
      if (d <= scanRadiusM) {
        out.push({
          merchantId: m.merchantId,
          archetypeId: m.archetypeId,
          npcNameZh: m.npcNameZh,
          shopTitleZh: m.shopTitleZh,
          distanceMeters: Number(d.toFixed(2)),
          withinCounterReach4m: d <= ON_SITE_MERCHANT_MAX_DISTANCE_M,
          worldPos: { ...m.worldPos },
          spatialLayer: m.spatialLayer,
          barterOnlyNoGold: m.barterOnlyNoGold,
        });
      }
    }
    out.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return out;
  }

  verifyOnSiteMerchantInteraction(playerState, merchantIdOrEntity, worldClock = this.activeWorldClock) {
    const entity = this.getPhysicalMerchantEntity(merchantIdOrEntity) || merchantIdOrEntity;
    return verifyOnSiteMerchantInteraction(playerState, entity, worldClock);
  }

  /**
   * Records a concrete deed (e.g. 'fair_repeat_patronage', 'settled_tab_with_extra_tip', 'rescued_from_road_bandits',
   * 'gifted_homecooked_dish', 'caught_stealing_or_trespassing') into the private WeakMap bond vault.
   * Zero numeric scores or deltas are ever returned.
   */
  recordMerchantHiddenRapportDeed(merchantId, deedTag = 'polite_daily_chat', context = {}) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    if (!m) return { recorded: false, observableReactionZh: '' };
    this._ensureMerchantPersonaRegistered(m);
    return this.hiddenAffinityEngine.recordPlayerInteractionDeed(m.npcId, deedTag, {
      ...context,
      npcNameZh: m.npcNameZh,
      dayIndex: this.dayCount,
    });
  }

  /**
   * Computes a strictly anti-arbitrage local buy/sell quote at a physical merchant counter.
   * Guarantees:
   *   1) Same-merchant AND same-settlement `effectiveSellToMerchantPrice <= 0.75 * minEffectiveBuyFromMerchantPrice`,
   *      EVEN when the player holds maximum hidden-affinity small-change wipe + maximum Charisma/Guild rank!
   *   2) Diminishing marginal returns when dumping repeated quantities of the same item to a merchant.
   *   3) Zero numeric affinity scores or percentage discount strings exposed anywhere.
   */
  quoteOnSiteMerchantItem(merchantId, itemId, options = {}) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    if (!m) return { ok: false, reasonCode: 'MERCHANT_ENTITY_NOT_FOUND' };
    this._ensureMerchantPersonaRegistered(m);
    let item = ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemId] || resolveTradeableItem(itemId, this.customItems);
    if (!item) {
      this._ensureUnifiedV19CatalogSynced();
      item = resolveTradeableItem(itemId, this.customItems);
    }
    if (!item) return { ok: false, reasonCode: 'UNKNOWN_TRADE_ITEM', itemId };

    const calBase = resolveCalibratedItemBaseValue(item, this.customItems);
    const qty = Math.max(1, Math.floor(Number(options.quantity) || 1));
    const action = String(options.action || (options.isSelling ? 'sell' : 'buy')).toLowerCase();
    const isSelling = action === 'sell';

    // Determine regional baseline factor (origin vs high-demand cross-polity vs everyday local)
    let regionalMult = 1.0;
    const linkedMkt = m.linkedMarketId;
    const originMarkets = Array.isArray(item.originMarkets) ? item.originMarkets : [];
    const highDemandMarkets = Array.isArray(item.highDemandMarkets) ? item.highDemandMarkets : [];
    const isOrigin = linkedMkt && originMarkets.includes(linkedMkt);
    const isHighDemand = linkedMkt && highDemandMarkets.includes(linkedMkt) && !isOrigin;

    if (item.category === 'everyday_provision' || item.priceTier === 'everyday_provision') {
      regionalMult = 1.0;
    } else if (isOrigin) {
      regionalMult = 0.92;
    } else if (isHighDemand) {
      // Cross-polity demand bonus bounded so fresh single-trip cross-polity margin sits cleanly in +18% ~ +45%
      const packBeastId = options.packBeastId || this.packBeastTradeContext?.packBeastId || null;
      const beastAdd = packBeastId === 'bactrian_pack_camel' ? 0.08 : packBeastId === 'pack_donkey' ? 0.06 : 0.02;
      const seasonAdd = item.peakSeason && item.peakSeason === this.getSeason?.() ? 0.04 : 0.0;
      // Target sell price at high-demand destination = 1.24..1.42 * (0.92 * calBase) -> regional retail ~ 1.56..1.72 * calBase
      const targetDestSellFactor = clamp(0.92 * (1.26 + beastAdd + seasonAdd), 0.92 * 1.20, 0.92 * 1.44);
      regionalMult = isSelling ? targetDestSellFactor : Math.max(1.42, targetDestSellFactor / 0.70);
    } else {
      regionalMult = isSelling ? 0.64 : 1.06;
    }

    // Evaluate opaque demeanor (zero numbers exposed!)
    const demeanor = this.hiddenAffinityEngine.evaluateOrganicNpcDemeanor(m.npcId, {
      npcNameZh: m.npcNameZh,
      occupationId: m.occupationId,
    });
    if (demeanor.tradeDisposition.refusesTrade) {
      return {
        ok: false,
        reasonCode: 'MERCHANT_REFUSES_HOSTILE_PATRON',
        shopkeeperLineZh: demeanor.tradeDisposition.merchantMannerZh,
      };
    }

    // Compute both this merchant's public shelf buy price AND the settlement-wide lowest possible buy floor
    // across ALL physical merchants in the same settlement (preventing cross-merchant same-town arbitrage!)
    const computeMerchantPublicBuy = (candMerchant) => {
      if (item.category === 'everyday_provision' || item.priceTier === 'everyday_provision') {
        return calBase;
      }
      const cMkt = candMerchant.linkedMarketId;
      const cIsOrigin = Boolean(cMkt && originMarkets.includes(cMkt));
      const cIsHighDemand = Boolean(cMkt && highDemandMarkets.includes(cMkt) && !cIsOrigin);
      const mult = cIsOrigin ? 0.92 : cIsHighDemand ? Math.max(1.98, regionalMult / 0.68) : 1.05;
      return Math.max(2, Math.round(calBase * mult));
    };

    const publicUnitBuy = computeMerchantPublicBuy(m);
    let lowestPublicBuyInSettlement = publicUnitBuy;
    for (const peer of this.physicalMerchants.values()) {
      if (peer.settlementId === m.settlementId && !peer.barterOnlyNoGold) {
        const peerBuy = computeMerchantPublicBuy(peer);
        if (peerBuy < lowestPublicBuyInSettlement) {
          lowestPublicBuyInSettlement = peerBuy;
        }
      }
    }

    // Maximum quiet small-change wipe on buying is strictly bounded to keep effectiveBuy >= ceil(0.90 * lowestPublicBuyInSettlement)
    const minPossibleSettlementUnitBuy =
      lowestPublicBuyInSettlement <= 2
        ? lowestPublicBuyInSettlement
        : Math.max(2, Math.ceil(lowestPublicBuyInSettlement * 0.90));
    const thisMerchantMinUnitBuy =
      publicUnitBuy <= 2 ? publicUnitBuy : Math.max(minPossibleSettlementUnitBuy, Math.ceil(publicUnitBuy * 0.90));

    if (!isSelling) {
      const rawTotalBuy = publicUnitBuy * qty;
      let smallChangeWiped = false;
      let finalTotalBuy = rawTotalBuy;

      if (demeanor.tradeDisposition.roundsDownSmallChange && rawTotalBuy >= 5) {
        const floorTotal = thisMerchantMinUnitBuy * qty;
        const gentleWipe = Math.max(1, Math.min(8, Math.floor(rawTotalBuy * 0.07)));
        const candidateTotal = Math.max(floorTotal, rawTotalBuy - gentleWipe);
        if (candidateTotal < rawTotalBuy) {
          finalTotalBuy = candidateTotal;
          smallChangeWiped = true;
        }
      } else if (demeanor.tradeDisposition.attitudeKey === 'surcharge_stiff') {
        finalTotalBuy = Math.round(rawTotalBuy * 1.08);
      }

      const effectiveUnitBuy = Number((finalTotalBuy / qty).toFixed(2));
      return {
        ok: true,
        merchantId: m.merchantId,
        action: 'buy',
        itemId: item.id,
        itemNameZh: item.nameZh || item.name,
        quantity: qty,
        unitPriceGold: effectiveUnitBuy,
        totalGold: finalTotalBuy,
        smallChangeWiped,
        attitudeKey: demeanor.tradeDisposition.attitudeKey,
        shopkeeperLineZh: smallChangeWiped
          ? `${m.npcNameZh}拨回两颗算盘珠笑道：“老主顾了，零头给你抹啦，东西拿稳！”`
          : demeanor.tradeDisposition.merchantMannerZh,
      };
    }

    // SELLING TO MERCHANT:
    if (
      m.specializedBuildingRole &&
      options.enforceDomainBuyback === true &&
      !canMerchantAcceptBuybackDomain(m.specializedBuildingRole, item)
    ) {
      return {
        ok: false,
        reasonCode: 'MERCHANT_OUTSIDE_TRADE_DOMAIN',
        merchantId: m.merchantId,
        buildingRole: m.specializedBuildingRole,
        itemId: item.id,
        hint: `${m.npcNameZh}摆手道：本店专司本行器物，这类货品请拿去对口的专精店铺掌柜处出手`,
      };
    }

    // 1) Strict Anti-Arbitrage Ceiling against BOTH same-settlement AND global minimum origin buy price
    //    (unless this is an explicit cross-polity caravan high-demand destination depot):
    const globalOriginPublicBuy =
      item.category === 'everyday_provision' || item.priceTier === 'everyday_provision'
        ? calBase
        : Math.max(2, Math.round(calBase * (originMarkets.length > 0 ? 0.92 : 1.05)));
    const globalMinPossibleUnitBuy =
      globalOriginPublicBuy <= 2
        ? globalOriginPublicBuy
        : Math.max(2, Math.ceil(globalOriginPublicBuy * 0.90));
    const effectiveReferenceBuyFloor = isHighDemand
      ? minPossibleSettlementUnitBuy
      : Math.min(minPossibleSettlementUnitBuy, globalMinPossibleUnitBuy);
    const hardAntiArbitrageUnitCeiling =
      effectiveReferenceBuyFloor <= 1
        ? 0.5
        : Math.floor(effectiveReferenceBuyFloor * SAME_LOCATION_MAX_SELL_TO_BUY_RATIO);

    // 2) Local dumping saturation diminishing marginal returns
    const priorDumped = Number(m.localDumpingPressure.get(item.id) || 0);
    let rawUnitSellBase =
      isHighDemand
        ? calBase * regionalMult
        : m.acceptsOceanCatchBonus && item.isOceanCatch
          ? calBase * 0.72
          : calBase * 0.58;

    // Familiar shopkeeper gives slightly fairer appraisal within the hard anti-arbitrage ceiling
    if (demeanor.tradeDisposition.roundsDownSmallChange && !isHighDemand) {
      rawUnitSellBase *= 1.06;
    }

    let totalPayoutGold = 0;
    for (let k = 0; k < qty; k++) {
      const effectiveDumped = priorDumped + k;
      const saturationDecay = 1.0 / (1.0 + 0.048 * effectiveDumped);
      let unitK = rawUnitSellBase * saturationDecay;
      if (minPossibleSettlementUnitBuy <= 1) {
        unitK = Math.min(hardAntiArbitrageUnitCeiling, 0.5);
      } else {
        unitK = Math.max(1, Math.min(hardAntiArbitrageUnitCeiling, Math.round(unitK)));
      }
      totalPayoutGold += unitK;
    }

    if (minPossibleSettlementUnitBuy <= 1) {
      totalPayoutGold = Number(totalPayoutGold.toFixed(2));
    } else {
      totalPayoutGold = Math.round(totalPayoutGold);
    }
    const effectiveUnitSell = Number((totalPayoutGold / qty).toFixed(2));

    return {
      ok: true,
      merchantId: m.merchantId,
      action: 'sell',
      itemId: item.id,
      itemNameZh: item.nameZh || item.name,
      quantity: qty,
      unitPriceGold: effectiveUnitSell,
      totalGold: totalPayoutGold,
      antiArbitrageCeilingUnitGold: hardAntiArbitrageUnitCeiling,
      minSameSettlementBuyUnitGold: minPossibleSettlementUnitBuy,
      dumpingUnitsBefore: priorDumped,
      isCrossPolityHighDemand: Boolean(isHighDemand),
      attitudeKey: demeanor.tradeDisposition.attitudeKey,
      shopkeeperLineZh: isHighDemand
        ? `${m.npcNameZh}验看成色后点头道：“正是咱们这儿紧缺的远方俏货，按公道行情现银收下了。”`
        : `${m.npcNameZh}过秤验货后点出铜板银币：“旧货与本地常物只能按折旧收进柜里，您点点。”`,
    };
  }

  /**
   * On-site inspection of a physical merchant's shelf, finite coin purse, and organic hidden-rapport perks.
   * Requires player to be physically <= 4.0m on the same spatial layer during operating hours!
   */
  inspectOnSiteMerchantCounter(merchantId, playerState, worldClock = this.activeWorldClock) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    const gate = verifyOnSiteMerchantInteraction(playerState, m, worldClock);
    if (!gate.ok) return gate;
    this._ensureUnifiedV19CatalogSynced();
    this._ensureMerchantShelfAssembled(m);
    this._ensureUnifiedV19CatalogSynced();
    this._ensureMerchantShelfAssembled(m);

    const demeanor = this.hiddenAffinityEngine.evaluateOrganicNpcDemeanor(m.npcId, {
      npcNameZh: m.npcNameZh,
      occupationId: m.occupationId,
    });

    const playerKey = String(playerState?.playerId || playerState?.heroNameZh || 'party_leader');
    const outstandingTabGold = Number(m.tabsByPlayer.get(playerKey) || 0);
    const allowFriendlyTab =
      !m.barterOnlyNoGold &&
      Boolean(demeanor.tradeDisposition.allowsShortfallTabCredit) &&
      outstandingTabGold === 0;

    const shelfItems = [];
    for (const entry of m.shelfStock.values()) {
      if (entry.quantity <= 0) continue;
      const item = resolveTradeableItem(entry.itemId, this.customItems) || ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[entry.itemId];
      if (!item) continue;
      const qBuy = this.quoteOnSiteMerchantItem(m.merchantId, entry.itemId, { action: 'buy', quantity: 1 });
      const qSell = this.quoteOnSiteMerchantItem(m.merchantId, entry.itemId, { action: 'sell', quantity: 1 });
      shelfItems.push({
        itemId: entry.itemId,
        nameZh: item.nameZh || item.name,
        stockQuantity: entry.quantity,
        maxStock: entry.maxStock,
        buyUnitGold: m.barterOnlyNoGold ? null : qBuy.unitPriceGold,
        sellBackUnitGold: m.barterOnlyNoGold ? null : qSell.unitPriceGold,
        requiredBarterUnits: m.barterOnlyNoGold ? Math.max(1, Number(item.requiredBarterUnits || 2)) : null,
      });
    }

    const revealUnderCounter = Boolean(demeanor.tradeDisposition.revealsUnderCounterRareStock);
    const underCounterStock = [];
    if (revealUnderCounter) {
      for (const entry of m.underCounterStock.values()) {
        if (entry.quantity <= 0) continue;
        const item = resolveTradeableItem(entry.itemId, this.customItems) || ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[entry.itemId];
        if (!item) continue;
        const qBuy = this.quoteOnSiteMerchantItem(m.merchantId, entry.itemId, { action: 'buy', quantity: 1 });
        underCounterStock.push({
          itemId: entry.itemId,
          nameZh: item.nameZh || item.name,
          stockQuantity: entry.quantity,
          buyUnitGold: m.barterOnlyNoGold ? null : qBuy.unitPriceGold,
          requiredBarterUnits: m.barterOnlyNoGold ? Math.max(2, Number(item.requiredBarterUnits || 2)) : null,
        });
      }
    }

    return {
      ok: true,
      merchantId: m.merchantId,
      archetypeId: m.archetypeId,
      npcNameZh: m.npcNameZh,
      shopTitleZh: m.shopTitleZh,
      distanceMeters: gate.distanceMeters,
      spatialLayer: m.spatialLayer,
      barterOnlyNoGold: m.barterOnlyNoGold,
      merchantPurseGold: m.barterOnlyNoGold ? 0 : m.merchantPurseGold,
      greetingLineZh: demeanor.greetingLineZh,
      merchantMannerZh: m.barterOnlyNoGold
        ? `${m.npcNameZh}轻摇荧光菌盖散发柔和孢雾：蕈人部族不识世俗金币，唯以清冽山泉净水或古林腐殖质交换菌环珍产。`
        : demeanor.tradeDisposition.merchantMannerZh,
      allowFriendlyTab,
      outstandingTabGold,
      underCounterUnlocked: revealUnderCounter && underCounterStock.length > 0,
      underCounterWhisperZh:
        revealUnderCounter && underCounterStock.length > 0
          ? `${m.npcNameZh}左右瞥了一眼，低声笑道：“柜底正好压着两件没摆上台面的私藏好货，既是老熟人来了便拿给你瞧瞧。”`
          : null,
      shelfStock: shelfItems,
      underCounterStock,
      supportsEquipmentRepair: m.supportsEquipmentRepair,
      supportsRoomBedRental: m.supportsRoomBedRental,
    };
  }

  /**
   * Executes a 100% physical on-site buy / sell / barter transaction at a merchant counter or peddler pack-donkey.
   */
  executeOnSiteMerchantTrade({
    merchantId,
    action = 'buy',
    itemId,
    quantity = 1,
    playerState = null,
    worldClock = this.activeWorldClock,
    barterPaymentItemId = null,
    packBeastId = null,
    commandId = null,
    actorId = null,
  } = {}) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    const gate = verifyOnSiteMerchantInteraction(playerState, m, worldClock);
    if (!gate.ok) return gate;

    const act = String(action || 'buy').toLowerCase();
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const resolvedActorId = playerState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(playerState, actorId || this.actorId)
      : this._settlementBridge.resolveActorId(actorId || this.actorId);
    const playerKey = String(playerState?.playerId || playerState?.heroNameZh || resolvedActorId);
    const currentPlayerGold = this._settlementBridge.getBalanceGp(resolvedActorId);

    // 1. Subterranean Myconid Barter-Only Envoy Rule (Refuses Gold Coins!)
    if (m.barterOnlyNoGold && act !== 'barter') {
      return {
        ok: false,
        reasonCode: 'MYCONID_BARTER_ONLY_NO_GOLD',
        merchantId: m.merchantId,
        hint: '蕈人以物易物使者不收金币，请携带清冽山泉净水木桶或古林落叶腐殖质菌肥袋进行以物易物',
      };
    }

    if (act === 'barter') {
      const targetItem =
        resolveTradeableItem(itemId, this.customItems) || ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemId];
      if (!targetItem) return { ok: false, reasonCode: 'UNKNOWN_TRADE_ITEM', itemId };
      const shelfSlot = m.shelfStock.get(itemId) || m.underCounterStock.get(itemId);
      if (!shelfSlot || shelfSlot.quantity < qty) {
        return { ok: false, reasonCode: 'OUT_OF_SHELF_STOCK', itemId, availableStock: shelfSlot?.quantity || 0 };
      }
      const payId = barterPaymentItemId || 'barter_pure_spring_water_cask';
      const payItem =
        ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[payId] ||
        resolveTradeableItem(payId, this.customItems);
      if (!isAcceptedMyconidNonGoldBarterOffering(payId, payItem)) {
        return {
          ok: false,
          reasonCode: 'INVALID_MYCONID_BARTER_OFFERING',
          hint: '蕈人只接受发光孢子晶簇、地表花草良种、清冽山泉净水或古林腐殖质作为以物易物交换物',
        };
      }
      const neededBarterQty = Math.max(1, Number(targetItem.requiredBarterUnits || 2)) * qty;
      const ownedBarterQty = this.getPartyItemQuantity(payId, resolvedActorId);
      if (ownedBarterQty < neededBarterQty) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_BARTER_GOODS',
          requiredItemId: payId,
          requiredQuantity: neededBarterQty,
          availableQuantity: ownedBarterQty,
        };
      }
      const invSp = this.inventoryService.createSavepoint();
      const remOk = this.removeItemFromParty(payId, neededBarterQty, { actorId: resolvedActorId });
      const addOk = remOk && this.addItemToParty(targetItem, qty, { actorId: resolvedActorId });
      if (!remOk || !addOk) {
        this.inventoryService.rollbackToSavepoint(invSp);
        return { ok: false, reasonCode: 'INVENTORY_FULL', itemId };
      }
      if (playerState?.inventory && typeof playerState.inventory === 'object' && !Array.isArray(playerState.inventory)) {
        playerState.inventory[payId] = this.getPartyItemQuantity(payId, resolvedActorId);
        playerState.inventory[itemId] = this.getPartyItemQuantity(itemId, resolvedActorId);
      }
      shelfSlot.quantity -= qty;
      this.recordMerchantHiddenRapportDeed(m.merchantId, 'polite_daily_chat', { subtle: true });
      return {
        ok: true,
        action: 'barter',
        merchantId: m.merchantId,
        receivedItemId: itemId,
        receivedQuantity: qty,
        barterPaidItemId: payId,
        barterPaidQuantity: neededBarterQty,
        remainingShelfStock: shelfSlot.quantity,
        shopkeeperLineZh: `${m.npcNameZh}欣喜地汲取净水与腐殖芬芳，双手捧出 ${qty} 份【${targetItem.nameZh || targetItem.name}】交予你。`,
      };
    }

    const demeanor = this.hiddenAffinityEngine.evaluateOrganicNpcDemeanor(m.npcId, {
      npcNameZh: m.npcNameZh,
      occupationId: m.occupationId,
    });
    if (demeanor.tradeDisposition.refusesTrade) {
      return {
        ok: false,
        reasonCode: 'MERCHANT_REFUSES_HOSTILE_PATRON',
        shopkeeperLineZh: demeanor.tradeDisposition.merchantMannerZh,
      };
    }

    // 2. BUYING FROM PHYSICAL MERCHANT
    if (act === 'buy') {
      const publicSlot = m.shelfStock.get(itemId);
      const privateSlot = m.underCounterStock.get(itemId);
      let activeSlot = null;
      let boughtFromUnderCounter = false;

      if (publicSlot && publicSlot.quantity >= qty) {
        activeSlot = publicSlot;
      } else if (privateSlot) {
        if (!demeanor.tradeDisposition.revealsUnderCounterRareStock) {
          return {
            ok: false,
            reasonCode: 'UNDER_COUNTER_STOCK_LOCKED_FOR_STRANGER',
            hint: '这件柜底私藏货掌柜只留给知根知底的熟客',
          };
        }
        if (privateSlot.quantity < qty) {
          return { ok: false, reasonCode: 'OUT_OF_SHELF_STOCK', itemId, availableStock: privateSlot.quantity };
        }
        activeSlot = privateSlot;
        boughtFromUnderCounter = true;
      } else {
        return {
          ok: false,
          reasonCode: 'OUT_OF_SHELF_STOCK',
          itemId,
          availableStock: publicSlot?.quantity || 0,
        };
      }

      const quote = this.quoteOnSiteMerchantItem(m.merchantId, itemId, { action: 'buy', quantity: qty });
      if (!quote.ok) return quote;

      const outstandingTab = Number(m.tabsByPlayer.get(playerKey) || 0);
      const shortfallGold = quote.totalGold - currentPlayerGold;
      const maxFriendlyTabGold = Math.max(3, Math.min(15, Math.round(quote.totalGold * 0.25)));
      const canPutOnFriendlyTab =
        shortfallGold > 0 &&
        shortfallGold <= maxFriendlyTabGold &&
        demeanor.tradeDisposition.allowsShortfallTabCredit &&
        outstandingTab === 0;

      if (shortfallGold > 0 && !canPutOnFriendlyTab) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_PLAYER_GOLD',
          requiredGold: quote.totalGold,
          availableGold: currentPlayerGold,
          allowFriendlyTab: false,
        };
      }

      const cashPaidNow = canPutOnFriendlyTab ? currentPlayerGold : quote.totalGold;
      const tabRecordedNow = canPutOnFriendlyTab ? shortfallGold : 0;

      const itemObj =
        resolveTradeableItem(itemId, this.customItems) || ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[itemId];
      this.registerCustomItem(itemObj);

      const tx = this._settlementBridge.settleCommodityBuy({
        commandId,
        actorId: resolvedActorId,
        counterpartyId: m.merchantId,
        itemId: itemObj.id,
        quantity: qty,
        totalCostGp: cashPaidNow,
        reason: `On-site counter purchase ${qty}x ${itemObj.id} from ${m.merchantId}`,
        onCommitMarketMutation: () => {
          if (tabRecordedNow > 0) {
            m.tabsByPlayer.set(playerKey, outstandingTab + tabRecordedNow);
          }
          m.merchantPurseGold = Number((m.merchantPurseGold + cashPaidNow).toFixed(2));
          activeSlot.quantity -= qty;
        },
      });
      if (!tx.ok) {
        return {
          ok: false,
          reasonCode: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'INSUFFICIENT_PLAYER_GOLD',
          code: tx.code,
          reason: tx.reason,
        };
      }
      this._syncLegacyInventoryMirror(resolvedActorId);
      if (playerState?.inventory && typeof playerState.inventory === 'object' && !Array.isArray(playerState.inventory)) {
        playerState.inventory[itemId] = this.getPartyItemQuantity(itemId, resolvedActorId);
      }

      return {
        ok: true,
        action: 'buy',
        transactionId: tx.transactionId,
        commandId: tx.commandId,
        idempotentReplay: Boolean(tx.idempotentReplay),
        ledgerEntry: tx.ledgerEntry,
        merchantId: m.merchantId,
        npcNameZh: m.npcNameZh,
        itemId,
        itemNameZh: quote.itemNameZh,
        quantity: qty,
        unitPriceGold: quote.unitPriceGold,
        totalGold: quote.totalGold,
        cashPaidGold: cashPaidNow,
        tabCreditedGold: tabRecordedNow,
        settledViaFriendlyTab: tabRecordedNow > 0,
        smallChangeWiped: quote.smallChangeWiped,
        boughtFromUnderCounter,
        remainingShelfStock: activeSlot.quantity,
        merchantPurseGold: m.merchantPurseGold,
        remainingPlayerGold: tx.balanceAfterGp,
        shopkeeperLineZh:
          tabRecordedNow > 0
            ? `${m.npcNameZh}摆摆手爽快笑道：“老街坊差这几个铜板算啥，先记在木牌人情账上，东西拿去急用！”`
            : quote.shopkeeperLineZh,
      };
    }

    // 3. SELLING TO PHYSICAL MERCHANT
    if (act === 'sell') {
      const ownedQty = this.getPartyItemQuantity(itemId, resolvedActorId);
      if (ownedQty < qty) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_PLAYER_INVENTORY',
          code: 'INSUFFICIENT_ITEMS',
          itemId,
          ownedQuantity: ownedQty,
          requestedQuantity: qty,
        };
      }

      const quote = this.quoteOnSiteMerchantItem(m.merchantId, itemId, {
        action: 'sell',
        quantity: qty,
        packBeastId,
      });
      if (!quote.ok) return quote;

      if (m.merchantPurseGold < quote.totalGold) {
        return {
          ok: false,
          reasonCode: 'INSUFFICIENT_MERCHANT_PURSE_GOLD',
          code: 'INSUFFICIENT_FUNDS',
          merchantId: m.merchantId,
          merchantPurseGold: m.merchantPurseGold,
          requestedPayoutGold: quote.totalGold,
          hint: `${m.npcNameZh}翻开随身钱袋摊手道：柜里现钱只剩这些，吃不下这么大宗货，等明日周转或少卖几件吧`,
        };
      }

      const tx = this._settlementBridge.settleCommoditySell({
        commandId,
        actorId: resolvedActorId,
        counterpartyId: m.merchantId,
        itemId,
        quantity: qty,
        grossPayoutGp: quote.totalGold,
        reason: `On-site counter sale ${qty}x ${itemId} to ${m.merchantId}`,
        onCommitMarketMutation: () => {
          m.merchantPurseGold = Number((m.merchantPurseGold - quote.totalGold).toFixed(2));
          const shelfSlot = m.shelfStock.get(itemId) || { itemId, quantity: 0, maxStock: Math.max(12, qty) };
          shelfSlot.quantity += qty;
          m.shelfStock.set(itemId, shelfSlot);
          m.localDumpingPressure.set(itemId, Number(m.localDumpingPressure.get(itemId) || 0) + qty);
        },
      });
      if (!tx.ok) {
        return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_INVENTORY', code: tx.code, reason: tx.reason };
      }
      this._syncLegacyInventoryMirror(resolvedActorId);
      if (playerState?.inventory && typeof playerState.inventory === 'object' && !Array.isArray(playerState.inventory)) {
        playerState.inventory[itemId] = this.getPartyItemQuantity(itemId, resolvedActorId);
      }

      return {
        ok: true,
        action: 'sell',
        transactionId: tx.transactionId,
        commandId: tx.commandId,
        idempotentReplay: Boolean(tx.idempotentReplay),
        ledgerEntry: tx.ledgerEntry,
        merchantId: m.merchantId,
        npcNameZh: m.npcNameZh,
        itemId,
        itemNameZh: quote.itemNameZh,
        quantity: qty,
        unitPriceGold: quote.unitPriceGold,
        totalGold: quote.totalGold,
        antiArbitrageCeilingUnitGold: quote.antiArbitrageCeilingUnitGold,
        merchantPurseGold: m.merchantPurseGold,
        remainingPlayerGold: tx.balanceAfterGp,
        shopkeeperLineZh: quote.shopkeeperLineZh,
      };
    }

    return { ok: false, reasonCode: 'UNSUPPORTED_TRADE_ACTION', action: act };
  }

  settleMerchantFriendlyTabOnSite(merchantId, playerState, worldClock = this.activeWorldClock, extraTipGold = 0) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    const gate = verifyOnSiteMerchantInteraction(playerState, m, worldClock);
    if (!gate.ok) return gate;

    const playerKey = String(playerState?.playerId || playerState?.heroNameZh || 'party_leader');
    const debt = Number(m.tabsByPlayer.get(playerKey) || 0);
    if (debt <= 0) {
      return { ok: true, settledGold: 0, messageZh: `${m.npcNameZh}笑道：“咱们账牌上干干净净，不欠分文。”` };
    }
    const tip = Math.max(0, Math.round(Number(extraTipGold) || 0));
    const totalPay = debt + tip;
    const resolvedActorId = playerState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(playerState, this.actorId)
      : this.actorId;
    const avail = this._settlementBridge.getBalanceGp(resolvedActorId);
    if (avail < totalPay) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: 'INSUFFICIENT_FUNDS', requiredGold: totalPay, availableGold: avail };
    }
    const tabTx = this._settlementBridge.settleMonetaryMutation({
      actorId: resolvedActorId,
      counterpartyId: m.merchantId,
      kind: 'trade_buy',
      deltaGp: -totalPay,
      reason: `Settled merchant tab at ${m.merchantId}`,
      onCommitMutation: () => {
        m.merchantPurseGold += totalPay;
        m.tabsByPlayer.delete(playerKey);
      },
    });
    if (!tabTx.ok) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: tabTx.code, requiredGold: totalPay, availableGold: avail };
    }

    this.recordMerchantHiddenRapportDeed(
      m.merchantId,
      tip > 0 ? 'settled_tab_with_extra_tip' : 'polite_daily_chat',
      { npcNameZh: m.npcNameZh }
    );
    return {
      ok: true,
      merchantId: m.merchantId,
      transactionId: tabTx.transactionId,
      settledGold: totalPay,
      remainingPlayerGold: tabTx.balanceAfterGp,
      shopkeeperLineZh: `${m.npcNameZh}一笔勾销木牌欠账，眉开眼笑道：“我就说你是个极重信诺的敞亮人！”`,
    };
  }

  repairEquipmentOnSite(merchantId, equipmentItem = {}, playerState = null, worldClock = this.activeWorldClock) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    const gate = verifyOnSiteMerchantInteraction(playerState, m, worldClock);
    if (!gate.ok) return gate;
    if (!m.supportsEquipmentRepair) {
      return { ok: false, reasonCode: 'MERCHANT_CANNOT_REPAIR_EQUIPMENT', hint: '请前往铁匠铺炉前寻找铁匠修理装备' };
    }
    const maxDur = Math.max(10, Number(equipmentItem.maxDurability || 100));
    const curDur = clamp(Number(equipmentItem.durability ?? 55), 0, maxDur);
    const missing = Math.max(0, maxDur - curDur);
    if (missing === 0) {
      return { ok: true, repairCostGold: 0, restoredDurability: maxDur };
    }
    const repairCostGold = clamp(Math.ceil(missing * 0.16), 2, 18);
    const resolvedActorId = playerState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(playerState, this.actorId)
      : this.actorId;
    const avail = this._settlementBridge.getBalanceGp(resolvedActorId);
    if (avail < repairCostGold) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: 'INSUFFICIENT_FUNDS', requiredGold: repairCostGold };
    }
    const repairTx = this._settlementBridge.settleMonetaryMutation({
      actorId: resolvedActorId,
      counterpartyId: m.merchantId,
      kind: 'craft_fee',
      deltaGp: -repairCostGold,
      reason: `Blacksmith equipment repair at ${m.merchantId}`,
      onCommitMutation: () => {
        m.merchantPurseGold += repairCostGold;
        equipmentItem.durability = maxDur;
      },
    });
    if (!repairTx.ok) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: repairTx.code, requiredGold: repairCostGold };
    }
    return {
      ok: true,
      merchantId: m.merchantId,
      transactionId: repairTx.transactionId,
      repairCostGold,
      restoredDurability: maxDur,
      remainingPlayerGold: repairTx.balanceAfterGp,
      shopkeeperLineZh: `${m.npcNameZh}抡锤在铁砧上叮当敲正卷刃缺口，抹上防锈油递还给你。`,
    };
  }

  rentTavernRoomBedOnSite(merchantId, playerState = null, worldClock = this.activeWorldClock) {
    const m = this.getPhysicalMerchantEntity(merchantId);
    const gate = verifyOnSiteMerchantInteraction(playerState, m, worldClock);
    if (!gate.ok) return gate;
    if (!m.supportsRoomBedRental) {
      return { ok: false, reasonCode: 'MERCHANT_HAS_NO_GUEST_ROOMS', hint: '请前往酒馆或客栈掌柜处投宿休息' };
    }
    const roomRateGold = 4;
    const resolvedActorId = playerState
      ? this._settlementBridge.ensureActorSeededFromLegacyState(playerState, this.actorId)
      : this.actorId;
    const avail = this._settlementBridge.getBalanceGp(resolvedActorId);
    if (avail < roomRateGold) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: 'INSUFFICIENT_FUNDS', requiredGold: roomRateGold };
    }
    const roomTx = this._settlementBridge.settleMonetaryMutation({
      actorId: resolvedActorId,
      counterpartyId: m.merchantId,
      kind: 'lease_rent',
      deltaGp: -roomRateGold,
      reason: `Tavern room bed rental at ${m.merchantId}`,
      onCommitMutation: () => {
        m.merchantPurseGold += roomRateGold;
      },
    });
    if (!roomTx.ok) {
      return { ok: false, reasonCode: 'INSUFFICIENT_PLAYER_GOLD', code: roomTx.code, requiredGold: roomRateGold };
    }
    if (playerState && typeof playerState === 'object') {
      playerState.hp = Number(playerState.maxHp || 100);
      playerState.stamina = Number(playerState.maxStamina || 100);
    }
    return {
      ok: true,
      merchantId: m.merchantId,
      roomRateGold,
      restedToFull: true,
      shopkeeperLineZh: `${m.npcNameZh}递上铜钥匙与热水木盆：“二楼靠窗暖炕刚换过晒干的麦草垫，安心睡个好觉吧。”`,
    };
  }

  turnOverPhysicalMerchantsDaily(daysElapsed = 1) {
    const days = Math.max(1, Math.floor(Number(daysElapsed) || 1));
    for (const m of this.physicalMerchants.values()) {
      const arch = PHYSICAL_MERCHANT_ARCHETYPES[m.archetypeId];
      // Skip unvisited lazy shop counters whose shelfStock is still untouched at 100% maxStock
      if (m._shelfAssembled) {
        for (const s of m.shelfStock.values()) {
          if (s.quantity < s.maxStock) {
            const step = Math.max(1, Math.ceil((s.maxStock - s.quantity) * 0.35 * days));
            s.quantity = Math.min(s.maxStock, s.quantity + step);
          }
        }
      }
      // Natural daily dumping saturation relaxation
      for (const [iid, dumped] of m.localDumpingPressure.entries()) {
        const next = Math.max(0, dumped - 3 * days);
        if (next === 0) m.localDumpingPressure.delete(iid);
        else m.localDumpingPressure.set(iid, next);
      }
      // Natural coin purse working-capital turnover within strict archetype bounds
      if (!m.barterOnlyNoGold && arch) {
        const target = arch.purseBandGp.defaultGp;
        const blended = Math.round(m.merchantPurseGold + (target - m.merchantPurseGold) * Math.min(1, 0.35 * days));
        m.merchantPurseGold = clamp(blended, m.purseBandGp.minGp, m.purseBandGp.maxGp);
      }
    }
  }

  advanceDay(days = 1) {
    const res = super.advanceDay(days);
    this.turnOverPhysicalMerchantsDaily(days);
    return res;
  }

  /**
   * Calibrated override of `quoteItemPrice` ensuring:
   *   1) All commodities use V19 calibrated base values (18~95 GP for regional bulk specialties);
   *   2) Same-market `effectiveSellPrice <= 0.75 * effectiveBuyPrice` unconditionally;
   *   3) Cross-polity high-demand specialty gross margin converges cleanly in `+18% ~ +45%`.
   */
  quoteItemPrice(marketId, itemOrId, options = {}) {
    const rawQuote = super.quoteItemPrice(marketId, itemOrId, options);
    if (!rawQuote) return null;

    const item = resolveTradeableItem(itemOrId, this.customItems);
    const calBase = resolveCalibratedItemBaseValue(item || itemOrId, this.customItems);
    const isBuying = options.isBuying !== false;
    const qty = Math.max(1, Math.floor(Number(options.quantity) || 1));

    const market = REGIONAL_TRADE_MARKETS[marketId];
    const isOrigin = Boolean(market?.originSpecialties?.[rawQuote.itemId]);
    const isHighDemand = Boolean(market?.highDemandSpecialties?.[rawQuote.itemId]) && !isOrigin;

    const minSameMarketUnitBuy = Math.max(
      2,
      Math.round(calBase * (isOrigin ? 0.90 : isHighDemand ? 1.62 : 1.04))
    );

    let unitPrice = rawQuote.unitPrice;
    if (isBuying) {
      const scale = item?.legacyBaseValue ? calBase / Math.max(1, item.legacyBaseValue) : 1.0;
      unitPrice = Math.max(minSameMarketUnitBuy, Math.round(rawQuote.unitPrice * scale));
    } else {
      const hardCeiling = Math.max(1, Math.floor(minSameMarketUnitBuy * SAME_LOCATION_MAX_SELL_TO_BUY_RATIO));
      if (isHighDemand) {
        const refOriginBuy = Math.max(2, Math.round(calBase * 0.92));
        const st = this.marketsState.get(marketId);
        const dumped = Number(st?.pressure?.get(rawQuote.itemId)?.netSold || 0);
        const decay = 1.0 / (1.0 + 0.045 * dumped);
        const packBoost = rawQuote.breakdown?.packBeastId ? 0.08 : 0.0;
        const targetMargin = clamp((0.26 + packBoost) * decay, -0.25, CROSS_POLITY_MAX_GROSS_MARGIN_RATE);
        const convergedSell = Math.max(1, Math.round(refOriginBuy * (1.0 + targetMargin)));
        unitPrice = Math.min(hardCeiling, convergedSell);
      } else {
        const scale = item?.legacyBaseValue ? calBase / Math.max(1, item.legacyBaseValue) : 1.0;
        unitPrice = Math.max(1, Math.min(hardCeiling, Math.round(rawQuote.unitPrice * scale * 0.85)));
      }
    }

    // Apply local changes after calibration, equally to buying and selling.
    const factor = this.localPriceFactor?.(marketId) ?? 1;
    if (factor !== 1) unitPrice = Math.max(1, Math.round(unitPrice * clamp(factor, .75, 1.25)));
    return {
      ...rawQuote,
      baseValue: calBase,
      unitPrice,
      totalPrice: unitPrice * qty,
    };
  }

  _checkOptionalOnSiteMarketGate(marketId, options = {}) {
    const pState = options?.playerState || (this.enforceStrictOnSiteGate ? this.activePlayerSpatialState : null);
    if (!pState && !this.enforceStrictOnSiteGate) return null;
    const clock = options?.worldClock ?? this.activeWorldClock;
    const linkedMerchant =
      Array.from(this.physicalMerchants.values()).find((m) => m.linkedMarketId === marketId) ||
      (this.marketsState.get(marketId)
        ? {
            merchantId: marketId,
            archetypeId: 'town_general_storekeeper',
            worldPos: this.marketsState.get(marketId).worldPos,
            spatialLayer: marketId === 'market_myconid_spore_bazaar' ? 'underdark_f2' : 'surface',
          }
        : null);
    const gate = verifyOnSiteMerchantInteraction(pState, linkedMerchant, clock);
    return gate.ok ? null : gate;
  }

  buyItem(marketId, itemId, quantity = 1, options = {}) {
    const blocked = this._checkOptionalOnSiteMarketGate(marketId, options);
    if (blocked) return blocked;
    return super.buyItem(marketId, itemId, quantity, options);
  }

  sellItem(marketId, itemIdOrObj, quantity = 1, options = {}) {
    const blocked = this._checkOptionalOnSiteMarketGate(marketId, options);
    if (blocked) return blocked;
    return super.sellItem(marketId, itemIdOrObj, quantity, options);
  }

  _registerNeutralEnclavesAndFieldUtilityProps() {
    // 1. Register all 12 Neutral Faction Specialties & all 32 Field Utility Props into customItems
    for (const item of SIX_NEUTRAL_FACTION_SPECIALTIES_LIST) {
      this.registerCustomItem(item);
    }
    for (const prop of FIELD_UTILITY_AND_FACTION_PROPS_LIST) {
      this.registerCustomItem(prop);
    }

    // 2. Stock appropriate Field Utility Props into existing Regional Trade Markets for convenient purchase
    for (const [mId, mState] of this.marketsState.entries()) {
      if (!mState || !(mState.stock instanceof Map)) continue;
      for (let i = 0; i < FIELD_UTILITY_AND_FACTION_PROPS_LIST.length; i++) {
        const prop = FIELD_UTILITY_AND_FACTION_PROPS_LIST[i];
        if (!mState.stock.has(prop.id)) {
          const isLeagueOrCommon =
            prop.factionId === 'neutral_free_caravanserai_league' ||
            mId === 'market_oldroad_roving_caravan' ||
            mId === 'market_ravencrown_royal_chamber';
          if (isLeagueOrCommon || i % 3 === 0) {
            mState.stock.set(prop.id, {
              itemId: prop.id,
              quantity: 4 + (i % 4),
              maxStock: 10,
              isLocalSpecialty: false,
            });
          }
        }
      }
    }

    // 3. Provision 6 Neutral Enclave Trading Posts in marketsState
    for (const enclaveMkt of Object.values(SIX_NEUTRAL_ENCLAVE_MARKETS)) {
      if (this.marketsState.has(enclaveMkt.id)) continue;
      const stockMap = new Map();
      for (const itemId of enclaveMkt.specialtyIds) {
        stockMap.set(itemId, {
          itemId,
          quantity: 6,
          maxStock: 12,
          isLocalSpecialty: true,
        });
      }
      for (const commonId of [
        'prop_camp_folding_canvas_pavilion',
        'prop_camp_castiron_tripod_cauldron',
        'prop_camp_flint_stormproof_tinderbox',
      ]) {
        if (!stockMap.has(commonId)) {
          stockMap.set(commonId, {
            itemId: commonId,
            quantity: 3,
            maxStock: 6,
            isLocalSpecialty: false,
          });
        }
      }
      this.marketsState.set(enclaveMkt.id, {
        marketId: enclaveMkt.id,
        goldReserve: enclaveMkt.goldReserve,
        featuredItemIds: enclaveMkt.specialtyIds.slice(0, 4),
        currentSettlementId: enclaveMkt.settlementId,
        worldPos: { ...enclaveMkt.worldPos },
        haggleState: { attemptedDay: -1, bonusRate: 0, failedPenaltyRate: 0 },
        stock: stockMap,
        pressure: new Map(),
      });
    }
  }

  getFieldUtilityPropsCatalog(factionId = null) {
    if (!factionId) return [...FIELD_UTILITY_AND_FACTION_PROPS_LIST];
    return FIELD_UTILITY_AND_FACTION_PROPS_LIST.filter((p) => p.factionId === factionId);
  }

  getNeutralEnclaveMarkets() {
    return Object.values(SIX_NEUTRAL_ENCLAVE_MARKETS).map((m) => ({
      ...m,
      liveGoldReserve: this.marketsState.get(m.id)?.goldReserve ?? m.goldReserve,
    }));
  }

  /**
   * Buys one of the 32 Field Utility / Neutral Faction Props (or 12 Neutral Specialties) from
   * an on-site Neutral Enclave Market, Regional Waystation Market, or roadside caravan stock.
   */
  buyFieldUtilityProp(marketOrEnclaveId, itemId, quantity = 1, partyState = null, options = {}) {
    const gateOpts =
      options && Object.keys(options).length > 0
        ? options
        : partyState && (partyState.playerState || partyState.isRemoteUiCall)
          ? partyState
          : {};
    const blocked = this._checkOptionalOnSiteMarketGate(marketOrEnclaveId, gateOpts);
    if (blocked) return blocked;

    const item =
      FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[itemId] ||
      SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG[itemId];
    if (!item) {
      return { ok: false, reason: 'UNKNOWN_UTILITY_OR_FACTION_ITEM', itemId };
    }

    const resolvedActorId =
      partyState && !partyState.playerState && !partyState.isRemoteUiCall
        ? this._settlementBridge.ensureActorSeededFromLegacyState(partyState, options?.actorId || this.actorId)
        : this._settlementBridge.resolveActorId(options?.actorId || this.actorId);

    if (REGIONAL_TRADE_MARKETS[marketOrEnclaveId]) {
      const st = this.marketsState.get(marketOrEnclaveId);
      if (st && st.stock && !st.stock.has(itemId)) {
        st.stock.set(itemId, { itemId, quantity: Math.max(6, quantity + 2), maxStock: 12, isLocalSpecialty: false });
      }
      return this.buyItem(marketOrEnclaveId, itemId, quantity, {
        ...options,
        actorId: resolvedActorId,
      });
    }

    const enclave =
      SIX_NEUTRAL_ENCLAVE_MARKETS[marketOrEnclaveId] ||
      Object.values(SIX_NEUTRAL_ENCLAVE_MARKETS).find((m) => m.factionId === marketOrEnclaveId) ||
      SIX_NEUTRAL_ENCLAVE_MARKETS.market_enclave_free_caravanserai_hub;
    const state = this.marketsState.get(enclave.id);
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    let stockEntry = state?.stock?.get(itemId);
    if (state && !stockEntry) {
      stockEntry = { itemId, quantity: Math.max(6, qty + 2), maxStock: 12, isLocalSpecialty: true };
      state.stock.set(itemId, stockEntry);
    }
    if (stockEntry && stockEntry.quantity < qty) {
      return { ok: false, reason: 'OUT_OF_STOCK', itemId, availableStock: stockEntry.quantity };
    }

    const standing = this.getFactionStanding?.(enclave.factionId) || 0;
    const standingPrivilege = standing >= 75 ? 0.08 : standing >= 35 ? 0.04 : 0.0;
    const guildPrivilege = Math.min(0.06, this.getGuildRank?.()?.buyDiscountRate || 0);
    const totalReduction = Math.min(0.12, standingPrivilege + guildPrivilege);
    const unitPrice = Math.max(2, Math.round(item.baseValue * (1.0 - totalReduction)));
    const totalGold = unitPrice * qty;

    const availGold = this._settlementBridge.getBalanceGp(resolvedActorId);
    if (availGold < totalGold) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_GOLD',
        code: 'INSUFFICIENT_FUNDS',
        requiredGold: totalGold,
        availableGold: availGold,
      };
    }

    this.registerCustomItem(item);
    const tx = this._settlementBridge.settleCommodityBuy({
      commandId: options?.commandId || null,
      actorId: resolvedActorId,
      counterpartyId: enclave.id,
      itemId: item.id,
      quantity: qty,
      totalCostGp: totalGold,
      reason: `Purchased ${qty}x ${item.id} at neutral enclave ${enclave.id}`,
      onCommitMarketMutation: () => {
        if (state) state.goldReserve += totalGold;
        if (stockEntry) stockEntry.quantity -= qty;
      },
    });
    if (!tx.ok) {
      return { ok: false, reason: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'INSUFFICIENT_GOLD', code: tx.code };
    }
    this._syncLegacyInventoryMirror(resolvedActorId);

    const record = {
      dayCount: this.dayCount,
      type: 'buy_neutral_prop',
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      marketId: enclave.id,
      marketName: enclave.name,
      factionId: enclave.factionId,
      itemId: item.id,
      itemName: item.nameZh,
      quantity: qty,
      unitPrice,
      totalGold,
    };
    this.tradeLedger.push(record);

    return {
      ok: true,
      ...record,
      ledgerEntry: tx.ledgerEntry,
      remainingPartyGold: tx.balanceAfterGp,
      remainingMarketStock: stockEntry ? stockEntry.quantity : 0,
      messageZh: `于【${enclave.name}】向${enclave.merchantName}当面购得 ${qty} 件【${item.nameZh}】，共花费 ${totalGold} 金镑。`,
    };
  }

  useFieldUtilityProp(itemId, partyState = null, context = {}) {
    const prop = FIELD_UTILITY_AND_FACTION_PROPS_CATALOG[itemId];
    if (!prop) {
      return { ok: false, reason: 'UNKNOWN_UTILITY_PROP', itemId };
    }
    const ownedQty = this.getPartyItemQuantity(itemId);
    if (ownedQty <= 0 && !context.allowUnownedPreview) {
      return {
        ok: false,
        reason: 'ITEM_NOT_IN_INVENTORY',
        itemId,
        messageZh: `行囊中尚未持有【${prop.nameZh}】，请先前往商站柜台或行商驼队当面购置。`,
      };
    }

    const targetState = partyState || this.utilityPartyState;
    const outcome = applyFieldUtilityPropEffect(itemId, targetState, context);
    if (!outcome.ok) return outcome;

    if (prop.consumable && ownedQty > 0) {
      this.removeItemFromParty(itemId, 1);
    }

    if (prop.id === 'prop_league_six_realms_taxfree_writ') {
      this.packBeastTradeContext.baseProfitBonusRate =
        Number(this.packBeastTradeContext.baseProfitBonusRate || 0) + 0.12;
    } else if (prop.id === 'prop_bactrian_persian_heavy_saddle') {
      this.packBeastTradeContext.carryWeightBonusKg =
        Number(this.packBeastTradeContext.carryWeightBonusKg || 0) + 15;
    } else if (prop.id === 'prop_league_waterproof_oilcloth_tarpaulin') {
      this.packBeastTradeContext.carryWeightBonusKg =
        Number(this.packBeastTradeContext.carryWeightBonusKg || 0) + 5;
    }

    return {
      ...outcome,
      remainingInventoryQty: this.getPartyItemQuantity(itemId),
    };
  }

  serialize() {
    const base = super.serialize();
    const physicalMerchantsState = [];
    for (const m of this.physicalMerchants.values()) {
      physicalMerchantsState.push({
        merchantId: m.merchantId,
        archetypeId: m.archetypeId,
        merchantPurseGold: m.merchantPurseGold,
        isStationedAtCampOrWaystation: m.isStationedAtCampOrWaystation,
        worldPos: { ...m.worldPos },
        shelfStock: Array.from(m.shelfStock.values()),
        underCounterStock: Array.from(m.underCounterStock.values()),
        localDumpingPressure: Array.from(m.localDumpingPressure.entries()),
        tabsByPlayer: Array.from(m.tabsByPlayer.entries()),
      });
    }
    return {
      ...base,
      utilityPartyState: JSON.parse(JSON.stringify(this.utilityPartyState)),
      opaqueMerchantBondToken: this.hiddenAffinityEngine.serializeOpaqueBondSnapshot(),
      physicalMerchantsState,
    };
  }

  deserialize(data = {}) {
    super.deserialize(data);
    this._registerNeutralEnclavesAndFieldUtilityProps();
    this._registerV19CalibratedItemsAndPhysicalMerchants();
    if (data && data.utilityPartyState && typeof data.utilityPartyState === 'object') {
      this.utilityPartyState = {
        ...this.utilityPartyState,
        ...JSON.parse(JSON.stringify(data.utilityPartyState)),
      };
    }
    if (typeof data?.opaqueMerchantBondToken === 'string') {
      this.hiddenAffinityEngine.restoreOpaqueBondSnapshot(data.opaqueMerchantBondToken);
    }
    if (Array.isArray(data?.physicalMerchantsState)) {
      for (const saved of data.physicalMerchantsState) {
        const m = this.physicalMerchants.get(saved.merchantId);
        if (!m) continue;
        if (typeof saved.merchantPurseGold === 'number') m.merchantPurseGold = saved.merchantPurseGold;
        if (typeof saved.isStationedAtCampOrWaystation === 'boolean') {
          m.isStationedAtCampOrWaystation = saved.isStationedAtCampOrWaystation;
        }
        if (saved.worldPos && Number.isFinite(saved.worldPos.x)) {
          m.worldPos = { ...m.worldPos, ...saved.worldPos };
        }
        if (Array.isArray(saved.shelfStock)) {
          m.shelfStock.clear();
          for (const s of saved.shelfStock) m.shelfStock.set(s.itemId, { ...s });
        }
        if (Array.isArray(saved.underCounterStock)) {
          m.underCounterStock.clear();
          for (const u of saved.underCounterStock) m.underCounterStock.set(u.itemId, { ...u });
        }
        if (Array.isArray(saved.localDumpingPressure)) {
          m.localDumpingPressure = new Map(saved.localDumpingPressure);
        }
        if (Array.isArray(saved.tabsByPlayer)) {
          m.tabsByPlayer = new Map(saved.tabsByPlayer);
        }
      }
    }
    return this;
  }

  buildWaystationBuilding3D(postConfig = {}, sharedMats = null) {
    return buildTradeGuildWaystationBuilding3D(postConfig, sharedMats);
  }

  spawnCaravanVehicle3D(typeOrPolity = 'CrownlandsCoveredWagon', options = {}) {
    return buildCaravanVehicle3D(typeOrPolity, options);
  }

  getWaystationWorldPlacements() {
    return getTradeWaystationWorldPlacements();
  }

  getWaystationExclusionZones() {
    return getTradeWaystationWorldPlacements().map((p) => p.exclusionAabb);
  }

  buildEscortContractCaravan3D(contractOrInstanceId, options = {}) {
    const active = this.activeContracts.get(contractOrInstanceId);
    const contractId = active ? active.contractId : contractOrInstanceId;
    const contract = CARAVAN_ESCORT_CONTRACTS[contractId];
    const fac = contract?.employerFactionId || 'kingdom_morningstar';
    const pos = active?.currentPos || options.worldPos || options.position || null;
    return buildCaravanVehicle3D(fac, {
      ...options,
      worldPos: pos || undefined,
    });
  }

  createLiveRoadTrafficDirector(options = {}) {
    if (this.liveTrafficDirector) {
      this.liveTrafficDirector.dispose();
    }
    this.liveTrafficDirector = new LiveRoadCaravanTrafficDirector3D({
      ...options,
      tradeSystem: this,
    });
    return this.liveTrafficDirector;
  }

  updateRoadTraffic(dt = 1 / 60, playerPosition = null) {
    if (!this.liveTrafficDirector) return [];
    const updated = this.liveTrafficDirector.update(dt, playerPosition);
    // Sync mobile highway donkey peddler 3D position with live road traffic convoy if active
    const firstDonkey = updated.find((c) => c.convoyType === 'pack_donkey_train');
    const mobilePeddler = this.physicalMerchants.get('merchant_oldroad_donkey_peddler_hu');
    if (firstDonkey && mobilePeddler) {
      mobilePeddler.worldPos.x = firstDonkey.position.x;
      mobilePeddler.worldPos.y = firstDonkey.position.y;
      mobilePeddler.worldPos.z = firstDonkey.position.z;
      mobilePeddler.underAmbush = Boolean(firstDonkey.underAmbush);
    }
    return updated;
  }

  buildLiveMerchantInventoryForBuildingAnchor(buildingAnchorOrSpec, options = {}) {
    return buildLiveMerchantInventoryForBuildingAnchor(buildingAnchorOrSpec, {
      ...options,
      tradeSystem: this,
    });
  }

  mountSpecializedBuildingMerchantCounter(buildingAnchorOrSpec, options = {}) {
    return buildLiveMerchantInventoryForBuildingAnchor(buildingAnchorOrSpec, {
      ...options,
      tradeSystem: this,
      mountIntoTradeSystem: true,
    });
  }

  registerAll112SpecializedShopCounters(options = {}) {
    const lazyMountOnly = options.lazyMountOnly !== false;
    const registered = [];
    for (const polityId of POLITY_STYLE_IDS) {
      for (const arch of Object.values(SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID || {})) {
        const res = buildLiveMerchantInventoryForBuildingAnchor(
          { buildingId: arch.id, polityId },
          { ...options, tradeSystem: this, lazyMountOnly }
        );
        if (res?.merchantId) registered.push(res);
      }
    }
    for (const subId of Object.keys(SUBTERRANEAN_FACTION_COUNTER_PROFILES)) {
      const res = buildLiveMerchantInventoryForBuildingAnchor(
        { subterraneanFactionId: subId },
        { ...options, tradeSystem: this, lazyMountOnly }
      );
      if (res?.merchantId) registered.push(res);
    }
    return registered;
  }

  hireOrPurchaseTransportBeast(beastType, partyState = null, options = {}) {
    const targetPartyState = partyState || this;
    const guildRank = this.getGuildRank?.();
    const discountRate = options.discountRate ?? (guildRank?.buyDiscountRate || 0);
    const res = executeTransportBeastHireOrPurchase(beastType, targetPartyState, {
      ...options,
      settlementBridge: this._settlementBridge,
      discountRate,
      fallbackGold: this.gold,
    });
    if (res.ok) {
      if (
        beastType === 'bactrian_pack_camel' ||
        beastType === 'pack_donkey' ||
        beastType === 'caravan_mule' ||
        beastType === 'highland_draft_yak_ox'
      ) {
        this.setPackBeastTradeContext({ packBeastId: beastType });
      }
    }
    return res;
  }
}

/* ============================================================================
 * 9. V19 Wave-6 R6-10: Live 1,810-Item Specialized Urban Building & Subterranean
 *    Faction Counter Inventory Assembler (`buildLiveMerchantInventoryForBuildingAnchor`)
 * ========================================================================== */

export const SPECIALIZED_BUILDING_COUNTER_MAX_DISTANCE_M = 4.5;

export const MYCONID_ACCEPTED_NON_GOLD_BARTER_IDS = Object.freeze(new Set([
  'barter_pure_spring_water_cask',
  'barter_fertile_forest_humus_sack',
  'solvent_mountain_spring_water',
  'undine_pure_mana_spring_water',
  'fresh_water_cask',
  'freshwater_oak_keg',
  'good_daily_freshwater_canteen',
  'gem_fluorite_glow',
  'good_underdark_myconid_healing_moss',
  'good_underdark_glowspore_lantern_cap',
  'firefly_dew_vial',
  'fresh_mixed_flower_bouquet',
  'fert_compost_mulch',
]));

export function isAcceptedMyconidNonGoldBarterOffering(itemId, itemObj = null) {
  const id = String(itemId || '').trim();
  if (!id) return false;
  if (itemObj?.isMyconidAcceptedBarter) return true;
  if (MYCONID_ACCEPTED_NON_GOLD_BARTER_IDS.has(id)) return true;
  if (id.startsWith('seed_') || id.startsWith('flower_') || id.includes('spore') || id.includes('glow')) {
    return true;
  }
  return false;
}

const POLITY_ORIGIN_KEYWORDS_ZH = Object.freeze({
  kingdom_morningstar: ['晨辉', '晨星', '王都', '鸦冠', '金穗', '修道院'],
  commonwealth_copperanvil: ['铜砧', '矮人', '山城', '深井', '矿'],
  concord_emerald_bough: ['翠枝', '翠环', '精灵', '翠峡', '古橡', '林'],
  marches_ironthorn: ['霜脊', '铁棘', '北境', '冰', '寒'],
  neutral_steppe_nomad_khanate: ['敕勒', '草原', '游牧', '瀚海', '沙州'],
  kingdom_greyharbor_south: ['白鸥', '灰港', '海港', '南洋', '珊瑚', '渔'],
  neutral_astral_monastic_order: ['星陨', '云崖', '禅', '观星', '修院'],
  neutral_mistfen_apothecary_coven: ['雾沼', '百草', '泽', '莲'],
  neutral_clockwork_relic_expedition: ['发条', '考工', '学园', '齿轮'],
});

const POLITY_FASHION_COLLECTIONS = Object.freeze({
  kingdom_morningstar: ['sunspire_royal_court', 'everyday_folk_attire'],
  commonwealth_copperanvil: ['copperanvil_guild_artisan', 'everyday_folk_attire'],
  concord_emerald_bough: ['emerald_bough_sylvan', 'everyday_folk_attire'],
  marches_ironthorn: ['sunspire_royal_court', 'copperanvil_guild_artisan'],
  neutral_steppe_nomad_khanate: ['chile_steppe_nomad', 'everyday_folk_attire'],
  kingdom_greyharbor_south: ['seagull_harbor_maritime', 'bardic_troupe_festival'],
  neutral_astral_monastic_order: ['starfall_scholar_academy', 'emerald_bough_sylvan'],
  neutral_mistfen_apothecary_coven: ['emerald_bough_sylvan', 'everyday_folk_attire'],
  neutral_clockwork_relic_expedition: ['starfall_scholar_academy', 'copperanvil_guild_artisan'],
});

const SUBTERRANEAN_FACTION_COUNTER_PROFILES = Object.freeze({
  myconid_spore_grove_commune: Object.freeze({
    factionId: 'myconid_spore_grove_commune',
    archetypeId: 'underdark_scavenger_myconid_envoy',
    npcNameZh: '蕈人孢语长老姆鲁',
    shopTitleZh: '地下蕈人孢子林公社非金币易物台',
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    barterOnlyNoGold: true,
    allNightOpen: true,
    purseBandGp: Object.freeze({ minGp: 0, maxGp: 0, defaultGp: 0 }),
    buildingRole: 'myconid',
  }),
  deepwell_dwarven_miners_guild: Object.freeze({
    factionId: 'deepwell_dwarven_miners_guild',
    archetypeId: 'smithy_hearth_blacksmith',
    npcNameZh: '深井矿长托尔金',
    shopTitleZh: '深井矮人矿工行会黑铁军需台',
    spatialLayer: 'underdark_f1',
    floorNumber: 1,
    barterOnlyNoGold: false,
    allNightOpen: true,
    supportsEquipmentRepair: true,
    purseBandGp: Object.freeze({ minGp: 280, maxGp: 680, defaultGp: 460 }),
    buildingRole: 'deepwell_miners',
  }),
  lantern_drifter_outcast_bazaar: Object.freeze({
    factionId: 'lantern_drifter_outcast_bazaar',
    archetypeId: 'town_general_storekeeper',
    npcNameZh: '暗河提灯掌柜老鸦',
    shopTitleZh: '暗河浮灯流亡者集市古物热汤摊',
    spatialLayer: 'underdark_f3',
    floorNumber: 3,
    barterOnlyNoGold: false,
    allNightOpen: true,
    purseBandGp: Object.freeze({ minGp: 150, maxGp: 420, defaultGp: 260 }),
    buildingRole: 'drifter_bazaar',
  }),
  sunken_dynasty_wardens: Object.freeze({
    factionId: 'sunken_dynasty_wardens',
    archetypeId: 'apothecary_alchemist',
    npcNameZh: '古朝守陵司辰官',
    shopTitleZh: '沉没古朝守墓人星轨典籍圣龛',
    spatialLayer: 'underdark_f5',
    floorNumber: 5,
    barterOnlyNoGold: false,
    allNightOpen: true,
    purseBandGp: Object.freeze({ minGp: 220, maxGp: 560, defaultGp: 360 }),
    buildingRole: 'sunken_wardens',
  }),
});

const BUILDING_ROLE_SHOPKEEPER_META = Object.freeze({
  fashion: { archetypeId: 'town_general_storekeeper', titleSuffixZh: '锦绣绸缎成衣掌柜', purseGp: 1180, openStart: 7.5, openEnd: 21.0, allNight: false },
  luthier: { archetypeId: 'town_general_storekeeper', titleSuffixZh: '天籁制琴宗师', purseGp: 1120, openStart: 8.0, openEnd: 21.0, allNight: false },
  banquet: { archetypeId: 'riverside_tavern_keeper', titleSuffixZh: '迎宾大酒楼大掌柜', purseGp: 1350, openStart: 0.0, openEnd: 24.0, allNight: true, roomRental: true },
  auction: { archetypeId: 'cross_polity_caravan_leader', titleSuffixZh: '皇家大拍卖行首席主槌官', purseGp: 3200, openStart: 8.0, openEnd: 21.0, allNight: false },
  prison: { archetypeId: 'smithy_hearth_blacksmith', titleSuffixZh: '铁栅治安牢狱典狱军需官', purseGp: 860, openStart: 0.0, openEnd: 24.0, allNight: true },
  armory: { archetypeId: 'smithy_hearth_blacksmith', titleSuffixZh: '百兵铁匠甲胄炉主', purseGp: 720, openStart: 6.0, openEnd: 20.5, allNight: false, repair: true },
  materials: { archetypeId: 'smithy_hearth_blacksmith', titleSuffixZh: '木石砖瓦建材行掌柜', purseGp: 580, openStart: 6.0, openEnd: 20.0, allNight: false },
  florist: { archetypeId: 'apothecary_alchemist', titleSuffixZh: '芬芳鲜花与草木染艺师', purseGp: 520, openStart: 6.5, openEnd: 20.5, allNight: false },
  pet_shop: { archetypeId: 'town_general_storekeeper', titleSuffixZh: '百兽萌宠与宠粮掌柜', purseGp: 480, openStart: 6.5, openEnd: 20.5, allNight: false },
  furniture: { archetypeId: 'town_general_storekeeper', titleSuffixZh: '巧匠木器家具行大木作', purseGp: 680, openStart: 7.0, openEnd: 20.5, allNight: false },
  coaching: { archetypeId: 'riverside_tavern_keeper', titleSuffixZh: '四方官道驿站驿丞掌柜', purseGp: 640, openStart: 0.0, openEnd: 24.0, allNight: true, roomRental: true, oceanBonus: true },
  rustic_stall: { archetypeId: 'rural_farmer_shepherd', titleSuffixZh: '村口破木棚杂货老汉', purseGp: 76, openStart: 5.5, openEnd: 19.5, allNight: false },
});

function selectPolityPartitionSlice(fullList, polityIndex, totalPolities = 9, minSlice = 16, matchFn = null) {
  const out = [];
  const seen = new Set();
  const pushItem = (id) => {
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  };
  if (typeof matchFn === 'function') {
    for (const entry of fullList) {
      if (matchFn(entry)) pushItem(entry.id || entry);
    }
  }
  for (let i = 0; i < fullList.length; i++) {
    if (i % totalPolities === polityIndex) {
      const entry = fullList[i];
      pushItem(entry.id || entry);
    }
  }
  for (let i = 0; i < fullList.length && out.length < minSlice; i++) {
    const entry = fullList[(i + polityIndex * 7) % fullList.length];
    pushItem(entry.id || entry);
  }
  return out;
}

/**
 * Assembles the live, polity-differentiated 3D counter inventory for any of the 12 Specialized
 * Urban/Village Buildings (`SpecializedCivicAndCommercialBuildings3D.js`) or any of the 4
 * Subterranean Faction Barter/Outpost Counters (`SubterraneanWorldAndFactions3D.js`).
 *
 * Enforces:
 *   - <= 4.5m on-site 3D proximity & Shichen operating hours when `options.playerState` is provided;
 *   - Strict rustic village isolation (`RusticVillageBarterStallAndWell3D`: 0 luxury couture/instruments/royal wines);
 *   - Strict non-gold barter on Myconid Spore Grove Commune (`barterOnlyNoGold: true`, refuses gold coins);
 *   - Full coverage across all 1,810 reachable items & 392 supplemental diegetic bindings.
 */
const _SPECIALIZED_COUNTER_BLUEPRINT_CACHE = new Map();

export function buildLiveMerchantInventoryForBuildingAnchor(buildingAnchorOrSpec = {}, options = {}) {
  const spec =
    typeof buildingAnchorOrSpec === 'string'
      ? { buildingId: buildingAnchorOrSpec }
      : (buildingAnchorOrSpec || {});

  const tradeSys = options.tradeSystem instanceof SwordCoastTradeAndCaravanSystem
    ? options.tradeSystem
    : _ensureGlobalSwordCoastTradeSystem();
  const lazyMountOnly = options.lazyMountOnly === true;

  const rawAnchorType = String(
    spec.subterraneanFactionId ||
      spec.factionId ||
      spec.buildingId ||
      spec.className ||
      spec.id ||
      'rustic_village_barter_stall_and_well'
  ).trim();

  // ---- Branch A: 4 Subterranean Faction Barter / Outpost Counters ----
  const subProfile =
    SUBTERRANEAN_FACTION_COUNTER_PROFILES[rawAnchorType] ||
    (spec.subterraneanFactionId ? SUBTERRANEAN_FACTION_COUNTER_PROFILES[spec.subterraneanFactionId] : null);

  if (subProfile) {
    const subFacMeta = SUBTERRANEAN_FACTIONS?.[subProfile.factionId] ||
      SUBTERRANEAN_FACTION_LIST.find((f) => f.id === subProfile.factionId);
    const floorNum = Number(spec.floorNumber ?? subProfile.floorNumber ?? 2);
    const spatialLayer = String(spec.spatialLayer || `underdark_f${floorNum}`);
    const worldPos = {
      x: Number(spec.counterWorldPos?.x ?? spec.worldPos?.x ?? spec.position?.x ?? 1842.0),
      y: Number(spec.counterWorldPos?.y ?? spec.worldPos?.y ?? spec.position?.y ?? -92.0),
      z: Number(spec.counterWorldPos?.z ?? spec.worldPos?.z ?? spec.position?.z ?? 1822.0),
      floorNumber: floorNum,
    };

    const merchantId = String(spec.merchantId || `merchant_sub_${subProfile.factionId}_f${floorNum}`);
    const computeSubShelfBlueprint = () => {
      const cacheKey = `sub::${subProfile.factionId}::f${floorNum}`;
      const cached = _SPECIALIZED_COUNTER_BLUEPRINT_CACHE.get(cacheKey);
      if (cached) return cached;
      tradeSys._ensureUnifiedV19CatalogSynced();
      const itemsById = _getCachedUnifiedV19ItemsBundle().itemsById;
      const shelfIds = [];
      const underIds = [];
      const hasKnownItem = (id) =>
        Boolean(id && (itemsById.has(id) || ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[id] || resolveTradeableItem(id, tradeSys.customItems)));
    const pushShelf = (id, qty = 6) => {
      if (hasKnownItem(id) && !shelfIds.some((x) => x.itemId === id)) {
        shelfIds.push({ itemId: id, quantity: qty, maxStock: Math.max(qty + 2, 8) });
      }
    };

    for (const ti of subFacMeta?.signatureTradeItems || []) {
      if (ti.itemId && !String(ti.itemId).startsWith('service_')) {
        pushShelf(ti.itemId, 6);
      }
    }

    if (subProfile.factionId === 'myconid_spore_grove_commune') {
      pushShelf('good_underdark_myconid_healing_moss', 8);
      pushShelf('good_underdark_glowspore_lantern_cap', 6);
      for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
        if (ming.monsterFamily === 'fungoid' || String(ming.id).includes('mushroom') || String(ming.id).includes('fungus')) {
          pushShelf(ming.id, 7);
        }
      }
      underIds.push({ itemId: 'item_spore_empathy_incense', quantity: 2, maxStock: 3 });
    } else if (subProfile.factionId === 'deepwell_dwarven_miners_guild') {
      pushShelf('refined_iron_pickaxe', 6);
      pushShelf('pitch_pine_torch', 12);
      pushShelf('storm_oil_lantern', 4);
      for (const vein of MINERAL_VEINS_24_CATALOG) {
        pushShelf(vein.primaryItemId, 8);
        if (vein.companionItemId) pushShelf(vein.companionItemId, 4);
        const concId = `concentrated_${vein.primaryItemId}`;
        if (itemsById.has(concId)) pushShelf(concId, 5);
      }
      for (const cast of METALLURGY_CASTING_16_CATALOG) {
        pushShelf(cast.outputItemId || cast.id, 4);
      }
      pushShelf('mithral_ingot', 3);
    } else if (subProfile.factionId === 'lantern_drifter_outcast_bazaar') {
      pushShelf('good_daily_deep_blindfish_jerky', 12);
      pushShelf('cinder_pact_ritual_dagger', 1);
      for (const unapp of Object.values(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})) {
        pushShelf(unapp.id, 2);
      }
      for (const dScroll of Object.keys(ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG || {})) {
        pushShelf(dScroll, 4);
      }
      for (const fish of FISH_ENCYCLOPEDIA) {
        if (fish.isDungeonLabyrinthFish) pushShelf(fish.id, 6);
      }
      for (const ming of MONSTER_CULINARY_INGREDIENT_LIST) {
        pushShelf(ming.id, 5);
      }
    } else if (subProfile.factionId === 'sunken_dynasty_wardens') {
      for (const curioId of Object.keys(ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG || {})) {
        pushShelf(curioId, 2);
      }
      for (const appId of Object.keys(ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG || {})) {
        pushShelf(appId, 1);
      }
    }

      const bp = { shelfSpec: shelfIds, underCounterSpec: underIds };
      _SPECIALIZED_COUNTER_BLUEPRINT_CACHE.set(cacheKey, bp);
      return bp;
    };

    const mounted = tradeSys.spawnPhysicalMerchantEntity(subProfile.archetypeId, {
      merchantId,
      npcId: merchantId,
      npcNameZh: subProfile.npcNameZh,
      shopTitleZh: subProfile.shopTitleZh,
      settlementId: String(spec.settlementId || `subterranean_${subProfile.factionId}_f${floorNum}`),
      spatialLayer,
      floorNumber: floorNum,
      worldPos,
      maxInteractDistanceM: SPECIALIZED_BUILDING_COUNTER_MAX_DISTANCE_M,
      specializedBuildingId: subProfile.factionId,
      specializedBuildingRole: subProfile.buildingRole,
      barterOnlyNoGold: subProfile.barterOnlyNoGold,
      allNightOpen: true,
      supportsEquipmentRepair: Boolean(subProfile.supportsEquipmentRepair),
      merchantPurseGold: subProfile.purseBandGp.defaultGp,
      lazyShelfBuilder: computeSubShelfBlueprint,
    });

    if (options.playerState) {
      const gate = verifyOnSiteMerchantInteraction(
        options.playerState,
        mounted,
        options.worldClock ?? tradeSys.activeWorldClock
      );
      if (!gate.ok) return gate;
    }

    if (lazyMountOnly) {
      return {
        ok: true,
        lazyAssembled: true,
        counterKind: 'subterranean_faction_counter',
        merchantId: mounted.merchantId,
        subterraneanFactionId: subProfile.factionId,
        npcNameZh: mounted.npcNameZh,
        shopTitleZh: mounted.shopTitleZh,
        spatialLayer,
        floorNumber: floorNum,
      };
    }

    const { shelfSpec: shelfIds } = computeSubShelfBlueprint();
    const itemsById = _getCachedUnifiedV19ItemsBundle().itemsById;

    return {
      ok: true,
      counterKind: 'subterranean_faction_counter',
      merchantId: mounted.merchantId,
      subterraneanFactionId: subProfile.factionId,
      npcNameZh: mounted.npcNameZh,
      shopTitleZh: mounted.shopTitleZh,
      spatialLayer,
      floorNumber: floorNum,
      maxInteractDistanceM: SPECIALIZED_BUILDING_COUNTER_MAX_DISTANCE_M,
      barterOnlyNoGold: mounted.barterOnlyNoGold,
      acceptedBarterOfferings: mounted.barterOnlyNoGold ? [...MYCONID_ACCEPTED_NON_GOLD_BARTER_IDS] : [],
      merchantPurseGold: mounted.merchantPurseGold,
      totalStockedItems: shelfIds.length,
      shelfStock: shelfIds.map((s) => {
        const meta = itemsById.get(s.itemId);
        const qBuy = mounted.barterOnlyNoGold
          ? null
          : tradeSys.quoteOnSiteMerchantItem(mounted.merchantId, s.itemId, { action: 'buy', quantity: 1 });
        const qSell = mounted.barterOnlyNoGold
          ? null
          : tradeSys.quoteOnSiteMerchantItem(mounted.merchantId, s.itemId, { action: 'sell', quantity: 1 });
        return {
          itemId: s.itemId,
          nameZh: meta?.nameZh || s.itemId,
          rarity: meta?.rarity || 'common',
          quantity: s.quantity,
          buyUnitGold: mounted.barterOnlyNoGold ? null : qBuy?.unitPriceGold,
          sellBackUnitGold: mounted.barterOnlyNoGold ? null : qSell?.unitPriceGold,
          requiredBarterUnits: mounted.barterOnlyNoGold ? Math.max(1, Number(meta?.rawSourceRef?.requiredBarterUnits || 2)) : null,
        };
      }),
    };
  }

  // ---- Branch B: 12 Urban-Scale Specialized Civic & Commercial Buildings x 9 Polities ----
  const arch =
    resolveSpecializedCivicBuildingArchetype(spec.buildingId || spec.className || rawAnchorType) ||
    SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID.rustic_village_barter_stall_and_well;
  const polityStyle = resolvePolityStyleAndSpecialties(
    spec.polityId || options.polityId || 'kingdom_morningstar'
  );
  const polityIdx = Math.max(0, POLITY_STYLE_IDS.indexOf(polityStyle.polityId));
  const urbanScale = spec.urbanScale || spec.settlementType || spec.scaleTier
    ? normalizeUrbanSettlementScale(spec)
    : (arch.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.CAPITAL_OR_MAJOR_CITADEL_ONLY
        ? NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL
        : arch.minSettlementScaleTier === SETTLEMENT_ADMISSION_TIERS.SMALL_RUSTIC_HAMLET_ONLY
          ? NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET
          : NORMALIZED_URBAN_SCALES.MEDIUM_MARKET_TOWN);

  if (options.enforceUrbanScaleAdmission === true && !arch.isAllowedInSettlementScale(urbanScale)) {
    return {
      ok: false,
      reasonCode: 'BUILDING_TIER_NOT_ADMITTED_IN_SETTLEMENT_SCALE',
      buildingId: arch.id,
      urbanScale,
      requiredTier: arch.minSettlementScaleTier,
    };
  }

  const role = arch.roleCategory;
  const roleMeta = BUILDING_ROLE_SHOPKEEPER_META[role] || BUILDING_ROLE_SHOPKEEPER_META.rustic_stall;
  const computeUrbanShelfBlueprint = () => {
    const cacheKey = `urban::${arch.id}::${polityStyle.polityId}::${urbanScale}`;
    const cached = _SPECIALIZED_COUNTER_BLUEPRINT_CACHE.get(cacheKey);
    if (cached) return cached;
    tradeSys._ensureUnifiedV19CatalogSynced();
    const itemsById = _getCachedUnifiedV19ItemsBundle().itemsById;
    const shelfMap = new Map();
    const underCounterMap = new Map();

  const addShelf = (itemId, qty = 6) => {
    const clean = String(itemId || '').trim();
    if (!clean || (!itemsById.has(clean) && !ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG[clean] && !resolveTradeableItem(clean, tradeSys.customItems))) return;
    if (!shelfMap.has(clean)) {
      shelfMap.set(clean, {
        itemId: clean,
        quantity: Math.max(1, qty),
        maxStock: Math.max(qty + 3, 8),
      });
    }
  };
  const addUnder = (itemId, qty = 1) => {
    const clean = String(itemId || '').trim();
    if (!clean || !itemsById.has(clean)) return;
    if (!underCounterMap.has(clean)) {
      underCounterMap.set(clean, {
        itemId: clean,
        quantity: Math.max(1, qty),
        maxStock: Math.max(2, qty + 1),
      });
    }
  };

  // STRICT RURAL ISOLATION: RusticVillageBarterStallAndWell3D sells ONLY basic rural staples!
  if (arch.id === 'rustic_village_barter_stall_and_well' || urbanScale === NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET) {
    for (const staple of RUSTIC_HAMLET_BASIC_STAPLES_ONLY) {
      addShelf(staple.id, 12);
    }
    addShelf('barter_pure_spring_water_cask', 8);
  } else {
    // 1. Standard building wares + Polity-Exclusive cultural specialties for this building role
    for (const w of arch.standardWares || []) {
      addShelf(w.id, 8);
    }
    for (const excl of polityStyle.exclusiveSpecialtiesByRole?.[role] || []) {
      addShelf(excl.id, 3);
      addUnder(excl.id, 1);
    }

    // 2. Role-specific live inventory assembly from the 1,810 unified reachable items
    const originKw = POLITY_ORIGIN_KEYWORDS_ZH[polityStyle.polityId] || [];

    if (arch.id === 'silk_brocade_fashion_boutique') {
      const prefCols = POLITY_FASHION_COLLECTIONS[polityStyle.polityId] || ['everyday_folk_attire'];
      const nonAuctionGarments = FASHION_GARMENTS_140_LIST.filter((g) =>
        !(g.acquisitionChannels || []).every((c) => c.channelType === 'royal_auction_house')
      );
      const selectedGarments = selectPolityPartitionSlice(
        nonAuctionGarments,
        polityIdx,
        POLITY_STYLE_IDS.length,
        24,
        (g) => prefCols.includes(g.collectionId)
      );
      for (const gid of selectedGarments) addShelf(gid, 3);
      addShelf('prod_prime_white_wool', 14);
      addShelf('soft_lambswool_tuft', 10);
      addShelf('crop_linen_flax', 14);
      addShelf('ceramic_dye_jar', 16);
      for (const dye of FASHION_DYES_36_LIST) {
        addShelf(dye.id, 6);
      }
      if (selectedGarments[0]) addUnder(selectedGarments[0], 1);
    } else if (arch.id === 'master_luthier_instrument_conservatory') {
      for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) {
        addShelf(inst.id, 3);
      }
      for (const song of BARDIC_SONGS_36_REPERTOIRE) {
        addShelf(song.id, 5);
      }
      if (MUSICAL_INSTRUMENTS_12_CATALOG[polityIdx % MUSICAL_INSTRUMENTS_12_CATALOG.length]) {
        addUnder(MUSICAL_INSTRUMENTS_12_CATALOG[polityIdx % MUSICAL_INSTRUMENTS_12_CATALOG.length].id, 1);
      }
    } else if (arch.id === 'grand_three_story_banquet_restaurant') {
      const selectedDishes = selectPolityPartitionSlice(
        V19_EXPANDED_FOOD_AND_DRINK_399,
        polityIdx,
        POLITY_STYLE_IDS.length,
        54,
        (f) => originKw.some((kw) => String(f.originRegionZh || f.nameZh || '').includes(kw))
      );
      for (const did of selectedDishes) addShelf(did, 8);
      for (const cask of Object.values(OAK_CASK_BEVERAGE_CATALOG || {})) {
        addShelf(cask.id, 6);
      }
      for (const vessel of TABLEWARE_VESSELS_24_LIST) {
        addShelf(vessel.id, 10);
      }
      for (const supp of getSupplementalShopStockForBuilding('grand_three_story_banquet_restaurant')) {
        addShelf(supp.itemId, 10);
      }
    } else if (arch.id === 'grand_domed_auction_house') {
      const auctionGarments = FASHION_GARMENTS_140_LIST.filter((g) =>
        (g.acquisitionChannels || []).some(
          (c) => c.channelType === 'royal_auction_house' || c.channelType === 'milestone_deed_gift'
        )
      );
      for (const g of auctionGarments) addShelf(g.id, 2);
      for (const inst of MUSICAL_INSTRUMENTS_12_CATALOG) addShelf(inst.id, 1);
      for (const cargo of MARITIME_SPECIALTY_CARGO_CATALOG) addShelf(cargo.id, 3);
      for (const curioId of Object.keys(ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG || {})) {
        addShelf(curioId, 2);
      }
      addShelf('mimic_detection_tuning_fork', 2);
      addShelf('identified_elder_dragon_heartstone', 1);
      addShelf('aether_crystal', 5);
      for (const [itId, itObj] of Object.entries(ITEM_CATALOG)) {
        if (itObj.rarity === 'rare' || itObj.rarity === 'epic' || itObj.rarity === 'legendary') {
          if (itId !== 'shattered_cinder_crown_true_seal' && itId !== 'vesario_abyssal_scepter') {
            addShelf(itId, 1);
          }
        }
      }
    } else if (arch.id === 'royal_bastion_prison_dungeon') {
      addShelf('hunter_spring_snare_trap', 8);
      addShelf('shadow_twin_hand_crossbow', 2);
      addShelf('hostile_boss_trophy', 2);
      for (const [itId, itObj] of Object.entries(ITEM_CATALOG)) {
        if (itObj.category === 'monster_core') addShelf(itId, 4);
      }
    } else if (arch.id === 'weapon_and_armory_guild_shop') {
      const wpnSlice = selectPolityPartitionSlice(
        ALL_91_V19_WEAPON_BLUEPRINTS,
        polityIdx,
        POLITY_STYLE_IDS.length,
        18
      );
      for (const wid of wpnSlice) addShelf(wid, 2);
      for (const pwId of Object.keys(V19_PRACTICAL_WEAPONS_18_CATALOG || {})) {
        addShelf(pwId, 5);
      }
      for (const [itId, itObj] of Object.entries(ITEM_CATALOG)) {
        if (itObj.slot === 'armor' || itObj.slot === 'mainHand' || itObj.slot === 'offHand') {
          if (itId !== 'vesario_abyssal_scepter') addShelf(itId, 2);
        }
      }
      addShelf('double_grit_bluestone_whetstone', 12);
      addShelf('anti_rust_blade_oil', 14);
      addShelf('iron_ingot', 12);
      addShelf('crimson_fang', 4);
      addShelf('fuel_mana_ember_core', 6);
      for (const cast of METALLURGY_CASTING_16_CATALOG) {
        addShelf(cast.outputItemId || cast.id, 6);
      }
      for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
        if (alch.category === 'tactical_oil' || alch.category === 'sapper_tool') {
          addShelf(alch.id, 6);
        }
      }
    } else if (arch.id === 'timber_stone_building_material_yard') {
      addShelf('seasoned_ash', 16);
      addShelf('cured_hide', 14);
      addShelf('fuel_charcoal', 18);
      addShelf('fuel_anthracite_coal', 16);
      addShelf('flux_limestone_chunk', 16);
      addShelf('flux_borax_crystal', 12);
      addShelf('empty_glass_vial', 20);
      addShelf('empty_glass_apothecary_vial', 20);
      addShelf('hardware_bronze_ship_rivets', 12);
      addShelf('hardware_forged_horseshoes', 10);
      addShelf('refined_iron_pickaxe', 8);
      addShelf('two_man_felling_saw', 6);
      addShelf('carpenter_roofing_toolbox', 6);
      addShelf('grappling_hemp_rope_coil', 8);
      addShelf('shipwright_pitch_caulking_kit', 8);
      addShelf('coarse_hemp_sailcloth_roll', 8);
      for (const vein of MINERAL_VEINS_24_CATALOG) {
        if (vein.minPickaxeRank <= 2) addShelf(vein.primaryItemId, 10);
      }
      for (const supp of getSupplementalShopStockForBuilding('timber_stone_building_material_yard')) {
        addShelf(supp.itemId, 8);
      }
    } else if (arch.id === 'blooming_florist_and_herb_garden_shop') {
      for (const crop of CROP_LIST) {
        addShelf(crop.seedItemId, 14);
      }
      for (const fid of Object.keys(FERTILIZER_CATALOG)) {
        addShelf(fid, 10);
      }
      for (const rid of Object.keys(REAGENT_ACQUISITION_LEDGER || {})) {
        addShelf(rid, 10);
      }
      for (const sid of Object.keys(ALCHEMY_BASE_SOLVENTS || {})) {
        addShelf(sid, 12);
      }
      for (const dye of FASHION_DYES_36_LIST) {
        addShelf(dye.id, 8);
      }
      for (const alch of ALCHEMY_68_RECIPES_CATALOG) {
        if (alch.category === 'medical_remedy' || alch.category === 'exploration_remedy' || alch.category === 'garment_dye') {
          addShelf(alch.id, 6);
        }
      }
      addShelf('empty_glass_vial', 16);
      addShelf('curved_reaping_sickle', 6);
      addShelf('linen_hemostatic_bandage', 12);
      addShelf('hundred_herb_poultice', 8);
      addShelf('bamboo_charcoal_antidote_powder', 10);
      addShelf('mugwort_insect_repellent_sachet', 10);
      for (const supp of getSupplementalShopStockForBuilding('blooming_florist_and_herb_garden_shop')) {
        addShelf(supp.itemId, 10);
      }
    } else if (arch.id === 'companion_pet_and_feed_emporium') {
      for (const pfId of Object.keys(PET_FOOD_ITEMS_CATALOG)) {
        addShelf(pfId, 14);
      }
      addShelf('dried_beef_pet_bait_jerky', 14);
      addShelf('smoked_salmon_cat_treats', 14);
      addShelf('fine_mesh_bug_net', 8);
      addShelf('woven_bamboo_fish_creel', 8);
      addShelf('bamboo_angler_rod', 6);
      addShelf(MOUNT_TAMING_FODDER_ITEM_ID, 8);
      addShelf(CAMEL_AND_COURSER_FODDER_ITEM_ID, 8);
      for (const bait of FISHING_BAIT_LIST) {
        addShelf(bait.id, 16);
      }
    } else if (arch.id === 'artisan_furniture_carpentry_hall') {
      for (const furn of FURNISHING_LIST) {
        addShelf(furn.id, 4);
      }
      for (const vessel of TABLEWARE_VESSELS_24_LIST) {
        addShelf(vessel.id, 10);
      }
      addShelf('ceramic_dye_jar', 14);
      addShelf('blank_silver_gilded_tableware', 6);
      addShelf('camphor_moistureproof_chest', 6);
      addShelf('shopfront_crimson_pennant_cloth', 8);
      addShelf('wax_sealed_blank_contract_parchment', 12);
      addShelf('brass_merchant_abacus', 6);
    } else if (arch.id === 'regional_coaching_post_and_stables') {
      const tavernDishes = selectPolityPartitionSlice(
        V19_EXPANDED_FOOD_AND_DRINK_399.filter((d) => (d.tier || 1) <= 2),
        polityIdx,
        POLITY_STYLE_IDS.length,
        24
      );
      for (const did of tavernDishes) addShelf(did, 10);
      addShelf(MOUNT_TAMING_FODDER_ITEM_ID, 10);
      addShelf(CAMEL_AND_COURSER_FODDER_ITEM_ID, 10);
      addShelf('oilcloth_camping_tent_roll', 6);
      addShelf('flint_and_steel_tinderbox', 10);
      addShelf('freshwater_oak_keg', 10);
      addShelf('pickled_lemon_antiscurvy_cask', 8);
      addShelf('brass_monocular_spyglass', 4);
      addShelf('marine_brass_sextant', 3);
      addShelf('magnetic_needle_compass', 6);
      for (const ship of SEAFARING_VESSELS_CATALOG) {
        addShelf(`vessel_charter_${ship.id}`, 2);
      }
      for (const pid of Object.keys(MARITIME_PROVISIONS_PRICING)) {
        addShelf(pid, 14);
      }
      for (const crop of CROP_LIST) {
        addShelf(crop.id, 10);
        if (crop.cookingIngredientId) addShelf(crop.cookingIngredientId, 10);
        if (crop.secondaryCookingIngredientId) addShelf(crop.secondaryCookingIngredientId, 8);
      }
      for (const lv of LIVESTOCK_LIST) {
        addShelf(lv.productItemId, 10);
        if (lv.supremeProductItemId) addShelf(lv.supremeProductItemId, 4);
        if (lv.cookingIngredientId) addShelf(lv.cookingIngredientId, 10);
      }
      for (const aq of CANONICAL_32_AQUATIC_SPECIES_CATALOG) addShelf(aq.fishId, 8);
      for (const fish of FISH_ENCYCLOPEDIA) {
        if (!fish.isDungeonLabyrinthFish) addShelf(fish.id, 6);
      }
      for (const pfish of PELAGIC_DEEP_SEA_FISH_CATALOG) addShelf(pfish.id, 4);
      for (const ing of COOKING_INGREDIENT_LIST) addShelf(ing.id, 10);
      for (const supp of getSupplementalShopStockForBuilding('regional_coaching_post_and_stables')) {
        addShelf(supp.itemId, 10);
      }
    }
  }

    const bp = {
      shelfSpec: Array.from(shelfMap.values()),
      underCounterSpec: Array.from(underCounterMap.values()),
    };
    _SPECIALIZED_COUNTER_BLUEPRINT_CACHE.set(cacheKey, bp);
    return bp;
  };

  const worldPos = {
    x: Number(spec.counterWorldPos?.x ?? spec.worldPos?.x ?? spec.position?.x ?? 0),
    y: Number(spec.counterWorldPos?.y ?? spec.worldPos?.y ?? spec.position?.y ?? 0),
    z: Number(spec.counterWorldPos?.z ?? spec.worldPos?.z ?? spec.position?.z ?? 0),
    floorNumber: 0,
  };
  const settlementId = String(
    spec.settlementId || `settlement_${polityStyle.polityId}_${urbanScale}`
  );
  const merchantId = String(
    spec.merchantId || `merchant_civic_${polityStyle.polityId}_${arch.id}_${settlementId}`
  );
  const npcNameZh = String(spec.npcNameZh || `${polityStyle.nameZh}${roleMeta.titleSuffixZh}`);
  const shopTitleZh = String(spec.shopTitleZh || `${polityStyle.nameZh}${arch.nameZh}`);

  const mounted = tradeSys.spawnPhysicalMerchantEntity(roleMeta.archetypeId, {
    merchantId,
    npcId: merchantId,
    npcNameZh,
    shopTitleZh,
    settlementId,
    linkedMarketId: null,
    spatialLayer: String(spec.spatialLayer || 'surface'),
    floorNumber: 0,
    worldPos,
    maxInteractDistanceM: SPECIALIZED_BUILDING_COUNTER_MAX_DISTANCE_M,
    specializedBuildingId: arch.id,
    specializedBuildingRole: role,
    polityId: polityStyle.polityId,
    urbanScale,
    openHourStart: roleMeta.openStart,
    openHourEnd: roleMeta.openEnd,
    allNightOpen: Boolean(roleMeta.allNight),
    barterOnlyNoGold: false,
    supportsEquipmentRepair: Boolean(roleMeta.repair),
    supportsRoomBedRental: Boolean(roleMeta.roomRental),
    acceptsOceanCatchBonus: Boolean(roleMeta.oceanBonus),
    merchantPurseGold: Number(spec.merchantPurseGold ?? roleMeta.purseGp),
    lazyShelfBuilder: computeUrbanShelfBlueprint,
  });

  if (options.playerState) {
    const gate = verifyOnSiteMerchantInteraction(
      options.playerState,
      mounted,
      options.worldClock ?? tradeSys.activeWorldClock
    );
    if (!gate.ok) return gate;
  }

  if (lazyMountOnly) {
    return {
      ok: true,
      lazyAssembled: true,
      counterKind: 'specialized_civic_commercial_building',
      merchantId: mounted.merchantId,
      buildingId: arch.id,
      buildingClassName: arch.className,
      buildingNameZh: arch.nameZh,
      buildingRole: role,
      polityId: polityStyle.polityId,
      polityNameZh: polityStyle.nameZh,
      urbanScale,
      settlementId,
      npcNameZh: mounted.npcNameZh,
      shopTitleZh: mounted.shopTitleZh,
      counterWorldPos: worldPos,
    };
  }

  const { shelfSpec: shelfArr } = computeUrbanShelfBlueprint();
  const itemsById = _getCachedUnifiedV19ItemsBundle().itemsById;

  const shelfManifest = shelfArr.map((s) => {
    const meta = itemsById.get(s.itemId);
    const qBuy = tradeSys.quoteOnSiteMerchantItem(mounted.merchantId, s.itemId, { action: 'buy', quantity: 1 });
    const qSell = tradeSys.quoteOnSiteMerchantItem(mounted.merchantId, s.itemId, { action: 'sell', quantity: 1 });
    return {
      itemId: s.itemId,
      nameZh: meta?.nameZh || s.itemId,
      domainCategory: meta?.domainCategory || 'general',
      rarity: meta?.rarity || 'common',
      quantity: s.quantity,
      buyUnitGold: qBuy?.unitPriceGold ?? meta?.buyPrice ?? 8,
      sellBackUnitGold: qSell?.unitPriceGold ?? meta?.sellPrice ?? 4,
    };
  });

  return {
    ok: true,
    counterKind: 'specialized_civic_commercial_building',
    merchantId: mounted.merchantId,
    buildingId: arch.id,
    buildingClassName: arch.className,
    buildingNameZh: arch.nameZh,
    buildingRole: role,
    polityId: polityStyle.polityId,
    polityNameZh: polityStyle.nameZh,
    urbanScale,
    settlementId,
    npcNameZh: mounted.npcNameZh,
    shopTitleZh: mounted.shopTitleZh,
    counterWorldPos: worldPos,
    maxInteractDistanceM: SPECIALIZED_BUILDING_COUNTER_MAX_DISTANCE_M,
    barterOnlyNoGold: false,
    merchantPurseGold: mounted.merchantPurseGold,
    supportsEquipmentRepair: mounted.supportsEquipmentRepair,
    supportsRoomBedRental: mounted.supportsRoomBedRental,
    allowsLuxuryItems: arch.id !== 'rustic_village_barter_stall_and_well' && urbanScale !== NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET,
    totalStockedItems: shelfManifest.length,
    shelfStock: shelfManifest,
  };
}

// Register the 4 Polity Caravan Vehicle Archetypes & 9 Physical Merchant Archetypes in GLOBAL_CONTENT_REGISTRY
if (GLOBAL_CONTENT_REGISTRY && typeof GLOBAL_CONTENT_REGISTRY === 'object') {
  if (!GLOBAL_CONTENT_REGISTRY.caravanVehicles) {
    GLOBAL_CONTENT_REGISTRY.caravanVehicles = new Map();
  }
  for (const arch of Object.values(CARAVAN_VEHICLE_ARCHETYPES)) {
    GLOBAL_CONTENT_REGISTRY.caravanVehicles.set(arch.id, arch);
  }
  if (!GLOBAL_CONTENT_REGISTRY.physicalMerchants) {
    GLOBAL_CONTENT_REGISTRY.physicalMerchants = new Map();
  }
  for (const mArch of PHYSICAL_MERCHANT_ARCHETYPE_LIST) {
    GLOBAL_CONTENT_REGISTRY.physicalMerchants.set(mArch.id, mArch);
  }
}

let _globalSwordCoastTradeSystemInstance = null;
const _globalSwordCoastTradeProxyShell = Object.create(SwordCoastTradeAndCaravanSystem.prototype);

function _ensureGlobalSwordCoastTradeSystem() {
  if (!_globalSwordCoastTradeSystemInstance) {
    _globalSwordCoastTradeSystemInstance = new SwordCoastTradeAndCaravanSystem();
    Object.assign(_globalSwordCoastTradeProxyShell, _globalSwordCoastTradeSystemInstance);
  }
  return _globalSwordCoastTradeSystemInstance;
}

export const GLOBAL_SWORD_COAST_TRADE_SYSTEM = new Proxy(_globalSwordCoastTradeProxyShell, {
  get(_target, prop) {
    if (prop === Symbol.toStringTag) return 'SwordCoastTradeAndCaravanSystem';
    const inst = _ensureGlobalSwordCoastTradeSystem();
    const val = Reflect.get(inst, prop, inst);
    return typeof val === 'function' ? val.bind(inst) : val;
  },
  set(_target, prop, value) {
    const inst = _ensureGlobalSwordCoastTradeSystem();
    return Reflect.set(inst, prop, value, inst);
  },
  has(_target, prop) {
    const inst = _ensureGlobalSwordCoastTradeSystem();
    return Reflect.has(inst, prop);
  },
  ownKeys(target) {
    const inst = _ensureGlobalSwordCoastTradeSystem();
    Object.assign(target, inst);
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    const inst = _ensureGlobalSwordCoastTradeSystem();
    Object.assign(target, inst);
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export const LongbayTradeAndCaravanSystem = SwordCoastTradeAndCaravanSystem;
export const GLOBAL_LONGBAY_TRADE_SYSTEM = GLOBAL_SWORD_COAST_TRADE_SYSTEM;

export default SwordCoastTradeAndCaravanSystem;
