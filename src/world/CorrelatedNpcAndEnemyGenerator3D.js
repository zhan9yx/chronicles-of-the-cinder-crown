/**
 * src/world/CorrelatedNpcAndEnemyGenerator3D.js
 * Chronicles of the Cinder Crown — Lore-to-Voxel Causal Correlation Pipeline (SA-04)
 *
 * Enforces 100% Causal Coherence across:
 *   [Regional Ecology & Controlling Faction]
 *     -> [Weighted Race & Subrace Demographics]
 *     -> [3D Anatomical Stature Scaling (Height / Shoulder Width / Chest Depth / Head Ratio)]
 *     -> [Social Strata & Occupational Role]
 *     -> [0.042m 3D Outfit, Headgear, Cape, Artisan Tool / Weapon & Faction Heraldry Palette]
 *     -> [Correlated Backstory, Speech Register, Local Trade Specialties & Tactical Combat Kit]
 *
 * Core Exports:
 *   - SETTLEMENT_DEMOGRAPHIC_PROFILES (18 Canonical Sword-Coast Settlements + Guild Hall Aliases)
 *   - OCCUPATION_APPEARANCE_TEMPLATES (Artisan, Civilian, Clergy, Noble, Garrison & Guild Roles)
 *   - HOSTILE_HUMANOID_CATALOG (34 Distinct 0.042m 3D Hostile Humanoid Variants across 5 Families)
 *   - GUILD_RANK_HERALDRY (Ranks F ~ S Rival Adventurer Guild Emblems & Palettes)
 *   - generateCorrelatedNpc(context)
 *   - generateRivalAdventurerSquad(context)
 *   - generateCorrelatedEnemyEncounter(context)
 *   - populateContinentNpcsAndEnemies(seed, options)
 *   - instantiateCorrelatedActor3D(entitySpec, sculptorOrOptions)
 *
 * Strict Compliance: ZERO Unicode emojis anywhere; vector SVG icon keys only.
 */

import {
  HeroicMiniatureSculptor3D,
  CANONICAL_RACE_MORPHS,
  ANATOMICAL_STATURE_PROFILES,
  HEROIC_ARCHETYPE_PRESETS,
  HOSTILE_HUMANOID_VARIANT_IDS,
  CHARACTER_ACTION_STATES_V19,
  applyCharacterActionPose3D,
  getOrCreateCharacterPoseBlender,
} from './HeroicMiniatureSculptor3D.js';
import {
  NpcLifePersona,
  NpcDailyLifeRoutineDirector,
  applyNpcLifeRoutineToActor3D,
  NPC_LIFE_OCCUPATION_CATALOG,
  propagateNeighborhoodWordOfMouth,
} from '../systems/HiddenAffinityAndNpcLifeAI.js';
import {
  HEROIC_RIG_VOXEL_M,
  FASHION_SLOT_IDS,
  FASHION_GARMENTS_140_CATALOG,
  getFashionGarmentById,
  compileFashionGarmentMesh3D,
  getSharedFashionVoxelMaterial,
  mountOutfitOnHeroicRig3D,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import {
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_12,
  SPECIALIZED_CIVIC_COMMERCIAL_BUILDINGS_BY_ID,
  NORMALIZED_URBAN_SCALES,
  POLITY_STYLE_IDS,
  normalizeUrbanSettlementScale,
  planSettlementSpecializedBuildingsByScaleAndPolity,
} from './SpecializedCivicAndCommercialBuildings3D.js';
import {
  EXPANDED_PLAYABLE_RACES,
  resolveRaceAndSubrace,
} from '../rules/expansions/PlayableRacesAndMorphs.js';
import * as THREE from 'three';
import {
  MicroVoxelVolume,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import {
  GLOBAL_CONTENT_REGISTRY,
} from '../registry/PolymorphicBaseClasses.js';
import {
  SWORD_COAST_SETTLEMENT_ATLAS,
  SWORD_COAST_FACTION_MAP,
  FOUR_POLITY_CULTURAL_PALETTES,
  CANONICAL_SETTLEMENT_POLITY_SCALE_MAP,
  normalizeSettlementScaleTier,
  resolvePolityCulturalPalette,
  resolveSettlementPolityAndScale,
  resolveSettlementWorldPos,
} from '../factions/FactionTerritoriesAndDiplomacy.js';
import {
  MacroWorldGraph,
  WATER_LEVEL_Y,
  SEA_LEVEL_Y,
  ROAD_TIERS,
  HOSTILE_FACTIONS,
} from './MacroWorldGraph.js';
import {
  LocalAvoidanceSolver,
  AVOIDANCE_PRIORITY,
  areAgentsVerticallyCompatible,
} from '../physics/LocalAvoidance.js';

export const POLITY_CULTURAL_ATTIRE_PALETTES = FOUR_POLITY_CULTURAL_PALETTES;
export {
  CANONICAL_SETTLEMENT_POLITY_SCALE_MAP,
  normalizeSettlementScaleTier,
  resolvePolityCulturalPalette,
  resolveSettlementPolityAndScale,
};

/* ============================================================================
 * 1. Deterministic Seeded PRNG & Color Conversion Utilities
 * ========================================================================== */

function hashStringFNV1a(str) {
  const s = String(str ?? 'cinder_crown_seed');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createCausalRng(seedInput = 'cinder_crown_2026') {
  let state = (hashStringFNV1a(seedInput) || 0x9e3779b9) >>> 0;

  const nextFloat = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const nextInt = (min, max) => {
    if (max <= min) return min;
    return min + Math.floor(nextFloat() * (max - min + 1));
  };

  const pick = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[Math.floor(nextFloat() * arr.length)];
  };

  const pickWeighted = (entries) => {
    if (!Array.isArray(entries) || entries.length === 0) return null;
    let total = 0;
    for (let i = 0; i < entries.length; i++) {
      total += Math.max(0, Number(entries[i].weight ?? 1));
    }
    if (total <= 0) return entries[0];
    let r = nextFloat() * total;
    for (let i = 0; i < entries.length; i++) {
      r -= Math.max(0, Number(entries[i].weight ?? 1));
      if (r <= 0) return entries[i];
    }
    return entries[entries.length - 1];
  };

  return { nextFloat, nextInt, pick, pickWeighted };
}

function hexIntToCss(hexInt) {
  return `#${((Number(hexInt) >>> 0) & 0xffffff).toString(16).padStart(6, '0')}`;
}

function blendHexInt(hexA, hexB, t = 0.5) {
  const a = Number(hexA) & 0xffffff;
  const b = Number(hexB) & 0xffffff;
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(((a >>> 16) & 0xff) * (1 - k) + ((b >>> 16) & 0xff) * k);
  const g = Math.round(((a >>> 8) & 0xff) * (1 - k) + ((b >>> 8) & 0xff) * k);
  const bl = Math.round((a & 0xff) * (1 - k) + (b & 0xff) * k);
  return (r << 16) | (g << 8) | bl;
}

function getAbilityMod(score) {
  return Math.floor((Number(score || 10) - 10) / 2);
}

/* ============================================================================
 * 1B. V13 Hard Architectural & Homestead Exclusion Zones, Spiral Safe-Spawn
 *     & O(N) Spatial-Grid Pairwise Capsule Separation + Wall Sliding Solver
 * ========================================================================== */

export const HUMANOID_CAPSULE_RADIUS_M = 0.48;
export const LARGE_HUMANOID_CAPSULE_RADIUS_M = 0.56;
export const PACK_DONKEY_CAPSULE_RADIUS_M = 0.84;
export const POST_STEED_CAPSULE_RADIUS_M = 0.96;
export const CARAVAN_CAMEL_CAPSULE_RADIUS_M = 1.08;
export const CARAVAN_WAGON_CAPSULE_RADIUS_M = 1.65;
export const MAX_SPAWN_SLOPE_DELTA_M = 0.45;
export const EXPANDED_CONTINENT_ACTOR_BOUND_M = 1360;

export const SUNBEND_HOMESTEAD_EXCLUSION_ZONE = Object.freeze({
  id: 'homestead_sunbend_farmstead',
  tag: 'homestead',
  shape: 'box',
  minX: -34.5,
  maxX: -14.5,
  minZ: 5.5,
  maxZ: 23.5,
  radius: 0,
});

function buildRavencrownHighTownObstacles() {
  const highTown = resolveSettlementWorldPos('anchor_high_town') || { x: 168, y: 7.0, z: -96 };
  const tx = Number(highTown.x) || 168;
  const tz = Number(highTown.z) || -96;
  const mcx = tx - 10.0;
  const mcz = tz + 2.0;
  return [
    // Gothic Chapel solid exterior masonry walls
    { id: 'hightown_gothic_chapel_walls', tag: 'architecture', shape: 'box', minX: tx + 9.2, maxX: tx + 22.8, minZ: tz - 23.3, maxZ: tz - 5.7, radius: 0 },
    // Four striped market stall timber tables in Ravencrown Market Square
    { id: 'hightown_market_stall_sw', tag: 'market_stall', shape: 'box', minX: mcx - 12.1, maxX: mcx - 7.5, minZ: mcz + 7.3, maxZ: mcz + 10.3, radius: 0 },
    { id: 'hightown_market_stall_se', tag: 'market_stall', shape: 'box', minX: mcx + 2.5, maxX: mcx + 7.1, minZ: mcz + 7.7, maxZ: mcz + 10.7, radius: 0 },
    { id: 'hightown_market_stall_nw', tag: 'market_stall', shape: 'box', minX: mcx - 12.7, maxX: mcx - 9.7, minZ: mcz - 3.1, maxZ: mcz + 1.5, radius: 0 },
    { id: 'hightown_market_stall_ne', tag: 'market_stall', shape: 'box', minX: mcx + 3.7, maxX: mcx + 6.7, minZ: mcz - 2.8, maxZ: mcz + 1.8, radius: 0 },
    // Grey-Star Adventurers Guild Booth & Grand Counter in Ravencrown
    { id: 'hightown_guild_booth_square', tag: 'guild_booth', shape: 'box', minX: tx - 9.1, maxX: tx - 5.9, minZ: tz + 3.0, maxZ: tz + 6.0, radius: 0 },
    { id: 'hightown_guild_grand_counter', tag: 'guild_booth', shape: 'box', minX: tx - 12.2, maxX: tx - 7.8, minZ: tz - 3.6, maxZ: tz - 0.4, radius: 0 },
  ];
}

export const HARD_ARCHITECTURAL_EXCLUSION_ZONES = Object.freeze([
  // 1. Sunbend Riverbend Homestead & Goldensheaf Outskirts Homestead Protection Zones
  SUNBEND_HOMESTEAD_EXCLUSION_ZONE,
  Object.freeze({
    id: 'homestead_goldensheaf_outskirts',
    tag: 'homestead',
    shape: 'box',
    minX: 96.0,
    maxX: 120.0,
    minZ: 179.5,
    maxZ: 199.5,
    radius: 0,
  }),

  // 2. Mill Gorge Waterwheel Blacksmith Smithy Indoor Walls, Forge Bay & Flume
  Object.freeze({ id: 'mill_smithy_indoor_walls', tag: 'architecture', shape: 'box', minX: -22.2, maxX: -11.2, minZ: -11.0, maxZ: -1.55, radius: 0 }),
  Object.freeze({ id: 'mill_waterwheel_flume_walls', tag: 'architecture', shape: 'box', minX: -11.2, maxX: -5.0, minZ: -15.8, maxZ: -2.9, radius: 0 }),
  Object.freeze({ id: 'mill_smithy_bellows_rack', tag: 'market_stall', shape: 'circle', x: -15.6, z: -0.35, radius: 1.05 }),
  Object.freeze({ id: 'mill_smithy_beer_vat', tag: 'market_stall', shape: 'circle', x: -11.5, z: -0.55, radius: 0.88 }),
  Object.freeze({ id: 'mill_west_river_fence', tag: 'fence', shape: 'box', minX: -9.65, maxX: -9.05, minZ: -3.9, maxZ: 1.6, radius: 0 }),
  Object.freeze({ id: 'mill_upper_watchtower_ruin', tag: 'architecture', shape: 'circle', x: -17.5, z: -19.5, radius: 3.95 }),

  // 3. Mill Gorge Oak Barrel Tudor Inn Solid Walls, North Wing & Veranda Barrels
  Object.freeze({ id: 'mill_oak_barrel_inn_walls', tag: 'architecture', shape: 'box', minX: 15.7, maxX: 28.35, minZ: -10.35, maxZ: 6.35, radius: 0 }),
  Object.freeze({ id: 'mill_oak_barrel_inn_north_wing', tag: 'architecture', shape: 'box', minX: 14.1, maxX: 16.4, minZ: -10.35, maxZ: -5.7, radius: 0 }),
  Object.freeze({ id: 'mill_oak_barrel_inn_veranda_barrels', tag: 'architecture', shape: 'box', minX: 13.75, maxX: 15.7, minZ: 3.15, maxZ: 5.55, radius: 0 }),
  Object.freeze({ id: 'mill_east_river_fence_north', tag: 'fence', shape: 'box', minX: 7.45, maxX: 8.05, minZ: -9.85, maxZ: 1.85, radius: 0 }),
  Object.freeze({ id: 'mill_east_river_fence_south', tag: 'fence', shape: 'box', minX: 7.45, maxX: 8.05, minZ: 9.4, maxZ: 14.1, radius: 0 }),

  // 4. Mill Gorge Market Stalls, Courtyard Wooden Tables, Well & Carts
  Object.freeze({ id: 'mill_market_table_north', tag: 'market_stall', shape: 'box', minX: 11.4, maxX: 13.8, minZ: -6.15, maxZ: -3.45, radius: 0 }),
  Object.freeze({ id: 'mill_market_table_south', tag: 'market_stall', shape: 'box', minX: 11.2, maxX: 13.6, minZ: 7.05, maxZ: 9.75, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_hearth_table_west', tag: 'market_stall', shape: 'box', minX: 13.9, maxX: 15.7, minZ: 0.25, maxZ: 2.05, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_hearth_table_south', tag: 'market_stall', shape: 'box', minX: 18.1, maxX: 20.3, minZ: 6.7, maxZ: 8.5, radius: 0 }),
  Object.freeze({ id: 'mill_courtyard_well', tag: 'architecture', shape: 'circle', x: 12.6, z: -6.8, radius: 1.35 }),
  Object.freeze({ id: 'mill_bounty_notice_board', tag: 'market_stall', shape: 'box', minX: 13.1, maxX: 14.5, minZ: -4.45, maxZ: -3.35, radius: 0 }),
  Object.freeze({ id: 'mill_autumn_pumpkin_cart', tag: 'market_stall', shape: 'box', minX: 21.5, maxX: 24.1, minZ: 6.7, maxZ: 8.9, radius: 0 }),

  // 5. Grey-Star Adventurers Guild Reception Booth Wooden Platforms
  Object.freeze({ id: 'mill_guild_booth_west_plaza', tag: 'guild_booth', shape: 'box', minX: -12.15, maxX: -9.05, minZ: 7.0, maxZ: 9.8, radius: 0 }),
  Object.freeze({ id: 'mill_guild_booth_inn_plaza', tag: 'guild_booth', shape: 'box', minX: 12.0, maxX: 15.0, minZ: 1.1, maxZ: 3.9, radius: 0 }),

  // 6. Stone Arch Bridge Parapets & Piers + Upper Suspension Bridge Railings
  Object.freeze({ id: 'mill_stone_bridge_parapet_north', tag: 'bridge_parapet', shape: 'box', minX: -10.45, maxX: 10.45, minZ: 1.85, maxZ: 2.68, radius: 0 }),
  Object.freeze({ id: 'mill_stone_bridge_parapet_south', tag: 'bridge_parapet', shape: 'box', minX: -10.45, maxX: 10.45, minZ: 6.32, maxZ: 7.15, radius: 0 }),
  Object.freeze({ id: 'mill_bridge_lantern_nw', tag: 'bridge_parapet', shape: 'circle', x: -13.35, z: 1.65, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_sw', tag: 'bridge_parapet', shape: 'circle', x: -13.35, z: 7.35, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_ne', tag: 'bridge_parapet', shape: 'circle', x: 13.35, z: 1.65, radius: 0.62 }),
  Object.freeze({ id: 'mill_bridge_lantern_se', tag: 'bridge_parapet', shape: 'circle', x: 13.35, z: 7.35, radius: 0.62 }),
  Object.freeze({ id: 'mill_upper_plank_railing_north', tag: 'bridge_parapet', shape: 'box', minX: -11.6, maxX: 11.6, minZ: -12.95, maxZ: -12.18, radius: 0 }),
  Object.freeze({ id: 'mill_upper_plank_railing_south', tag: 'bridge_parapet', shape: 'box', minX: -11.6, maxX: 11.6, minZ: -10.82, maxZ: -10.05, radius: 0 }),

  // 7. Gorge Limestone Buttress Pillars
  Object.freeze({ id: 'mill_crag_buttress_nw1', tag: 'cliff_pillar', shape: 'box', minX: -5.6, maxX: -3.7, minZ: -10.1, maxZ: -7.7, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_ne1', tag: 'cliff_pillar', shape: 'box', minX: 3.7, maxX: 5.7, minZ: -10.3, maxZ: -7.5, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_nw2', tag: 'cliff_pillar', shape: 'box', minX: -5.3, maxX: -3.6, minZ: -2.5, maxZ: -0.3, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_ne2', tag: 'cliff_pillar', shape: 'box', minX: 3.8, maxX: 5.9, minZ: -4.9, maxZ: -2.3, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_sw1', tag: 'cliff_pillar', shape: 'box', minX: -5.7, maxX: -3.8, minZ: 6.9, maxZ: 8.9, radius: 0 }),
  Object.freeze({ id: 'mill_crag_buttress_se1', tag: 'cliff_pillar', shape: 'box', minX: 3.9, maxX: 5.9, minZ: 6.8, maxZ: 9.0, radius: 0 }),

  ...buildRavencrownHighTownObstacles().map((o) => Object.freeze(o)),
]);

const SHARED_OBSTACLE_REGISTRY_KEY = '__CINDER_V13_DYNAMIC_COLLISION_OBSTACLES__';

function getSharedDynamicObstacleStore() {
  if (!Array.isArray(globalThis[SHARED_OBSTACLE_REGISTRY_KEY])) {
    globalThis[SHARED_OBSTACLE_REGISTRY_KEY] = [];
  }
  return globalThis[SHARED_OBSTACLE_REGISTRY_KEY];
}

function normalizeObstacleSpec(obstacle = {}, fallbackIdx = 1) {
  if (!obstacle || typeof obstacle !== 'object') return null;
  const hasBox =
    obstacle.minX !== undefined &&
    obstacle.maxX !== undefined &&
    obstacle.minZ !== undefined &&
    obstacle.maxZ !== undefined &&
    Number.isFinite(Number(obstacle.minX)) &&
    Number.isFinite(Number(obstacle.maxX)) &&
    Number.isFinite(Number(obstacle.minZ)) &&
    Number.isFinite(Number(obstacle.maxZ));
  const hasRadius = obstacle.radius !== undefined && Number.isFinite(Number(obstacle.radius)) && Number(obstacle.radius) > 0;
  if (!hasBox && !hasRadius) return null;

  if (hasBox) {
    return {
      id: String(obstacle.id || `dyn_obstacle_box_${fallbackIdx}`),
      tag: String(obstacle.tag || 'dynamic_obstacle'),
      shape: 'box',
      minX: Math.min(Number(obstacle.minX), Number(obstacle.maxX)),
      maxX: Math.max(Number(obstacle.minX), Number(obstacle.maxX)),
      minZ: Math.min(Number(obstacle.minZ), Number(obstacle.maxZ)),
      maxZ: Math.max(Number(obstacle.minZ), Number(obstacle.maxZ)),
      radius: hasRadius ? Number(obstacle.radius) : 0,
    };
  }
  return {
    id: String(obstacle.id || `dyn_obstacle_circle_${fallbackIdx}`),
    tag: String(obstacle.tag || 'dynamic_obstacle'),
    shape: 'circle',
    x: Number(obstacle.x ?? obstacle.cx ?? obstacle.minX ?? 0),
    z: Number(obstacle.z ?? obstacle.cz ?? obstacle.minZ ?? 0),
    radius: Number(obstacle.radius),
  };
}

let _dynObstacleMutationSeq = 1;
const _OBSTACLE_SPATIAL_CELL_M = 8.0;
const _OBSTACLE_SPATIAL_INV_CELL = 1.0 / _OBSTACLE_SPATIAL_CELL_M;
let _cachedSpatialGrid = new Map();
let _cachedSpatialAllList = [];
let _cachedDynCount = -1;
let _cachedDynSeq = -1;
let _cachedProcSignature = '';

function _isConcreteSettlementObstacleBox(box) {
  if (!box) return false;
  const w = Number(box.maxX) - Number(box.minX);
  const d = Number(box.maxZ) - Number(box.minZ);
  if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0.12 || d <= 0.12) return false;
  if (
    w > 40.0 ||
    d > 40.0 ||
    w * d > 920.0 ||
    box.category === 'perimeter_envelope' ||
    box.category === 'settlement_bounds' ||
    box.role === 'plaza_paving'
  ) {
    return false;
  }
  return true;
}

function _insertObstacleIntoGrid(grid, obs) {
  let minX;
  let maxX;
  let minZ;
  let maxZ;
  if (obs.shape === 'circle') {
    const r = Math.max(0.1, Number(obs.radius || 0));
    minX = obs.x - r;
    maxX = obs.x + r;
    minZ = obs.z - r;
    maxZ = obs.z + r;
  } else {
    const pad = Math.max(0, Number(obs.radius || 0));
    minX = obs.minX - pad;
    maxX = obs.maxX + pad;
    minZ = obs.minZ - pad;
    maxZ = obs.maxZ + pad;
  }
  const gx0 = Math.floor(minX * _OBSTACLE_SPATIAL_INV_CELL);
  const gx1 = Math.floor(maxX * _OBSTACLE_SPATIAL_INV_CELL);
  const gz0 = Math.floor(minZ * _OBSTACLE_SPATIAL_INV_CELL);
  const gz1 = Math.floor(maxZ * _OBSTACLE_SPATIAL_INV_CELL);
  for (let gz = gz0; gz <= gz1; gz++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const key = `${gx}:${gz}`;
      let bucket = grid.get(key);
      if (!bucket) {
        bucket = [];
        grid.set(key, bucket);
      }
      bucket.push(obs);
    }
  }
}

function _ensureObstacleSpatialIndex() {
  const dyn = getSharedDynamicObstacleStore();
  const procMap = GLOBAL_CONTENT_REGISTRY.proceduralSettlements;
  let procSig = '0';
  if (procMap && procMap.size > 0) {
    let acc = procMap.size;
    for (const sp of procMap.values()) {
      acc = (acc * 31 + (sp?.worldExclusionBoxes?.length || 0) + (sp?.prosperityRank || 0)) >>> 0;
    }
    procSig = `${procMap.size}:${acc}`;
  }
  if (
    _cachedDynCount === dyn.length &&
    _cachedDynSeq === _dynObstacleMutationSeq &&
    _cachedProcSignature === procSig
  ) {
    return _cachedSpatialGrid;
  }

  const nextGrid = new Map();
  const seenIds = new Set();
  const allIndexed = [];

  for (let i = 0; i < dyn.length; i++) {
    const ob = dyn[i];
    if (!ob) continue;
    if (ob.id) seenIds.add(ob.id);
    _insertObstacleIntoGrid(nextGrid, ob);
    allIndexed.push(ob);
  }

  if (procMap && procMap.size > 0) {
    for (const sp of procMap.values()) {
      const boxes = sp?.worldExclusionBoxes;
      if (!Array.isArray(boxes)) continue;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (!_isConcreteSettlementObstacleBox(b)) continue;
        if (b.id && seenIds.has(b.id)) continue;
        const norm = {
          id: String(b.id || `${sp.id}_box_${i}`),
          tag: String(b.category || b.role || 'kingdom_building'),
          shape: 'box',
          minX: Math.min(Number(b.minX), Number(b.maxX)),
          maxX: Math.max(Number(b.minX), Number(b.maxX)),
          minZ: Math.min(Number(b.minZ), Number(b.maxZ)),
          maxZ: Math.max(Number(b.minZ), Number(b.maxZ)),
          radius: 0.16,
        };
        if (norm.id) seenIds.add(norm.id);
        _insertObstacleIntoGrid(nextGrid, norm);
        allIndexed.push(norm);
      }
    }
  }

  _cachedSpatialGrid = nextGrid;
  _cachedSpatialAllList = allIndexed;
  _cachedDynCount = dyn.length;
  _cachedDynSeq = _dynObstacleMutationSeq;
  _cachedProcSignature = procSig;
  return _cachedSpatialGrid;
}

export function registerCollisionObstacle(obstacleSpec = {}) {
  const store = getSharedDynamicObstacleStore();
  const rec = normalizeObstacleSpec(obstacleSpec, store.length + 1);
  if (!rec) return null;
  _dynObstacleMutationSeq++;
  if (obstacleSpec.id) {
    const existingIdx = store.findIndex((item) => item.id === rec.id);
    if (existingIdx >= 0) {
      store[existingIdx] = rec;
      return rec;
    }
  }
  store.push(rec);
  return rec;
}

export function clearDynamicCollisionObstacles() {
  const store = getSharedDynamicObstacleStore();
  store.length = 0;
  _dynObstacleMutationSeq++;
}

export function getRegisteredCollisionObstacles() {
  _ensureObstacleSpatialIndex();
  return [...HARD_ARCHITECTURAL_EXCLUSION_ZONES, ..._cachedSpatialAllList];
}

export function isInsideSunbendHomesteadZone(wx, wz, padM = 0) {
  const b = SUNBEND_HOMESTEAD_EXCLUSION_ZONE;
  return wx >= b.minX - padM && wx <= b.maxX + padM && wz >= b.minZ - padM && wz <= b.maxZ + padM;
}

function clampScalar(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapAngleRad(a) {
  let ang = a;
  while (ang > Math.PI) ang -= Math.PI * 2;
  while (ang < -Math.PI) ang += Math.PI * 2;
  return ang;
}

export function sampleObstaclePenetration(wx, wz, entityRadius = 0, obs = null) {
  if (!obs) return null;
  const rEnt = Math.max(0, Number(entityRadius) || 0);
  if (obs.shape === 'circle') {
    const totalR = Math.max(0.01, Number(obs.radius || 0) + rEnt);
    const dx = wx - obs.x;
    const dz = wz - obs.z;
    const dSq = dx * dx + dz * dz;
    if (dSq >= totalR * totalR) return null;
    const dist = Math.sqrt(dSq);
    if (dist > 1e-5) {
      return { obstacle: obs, nx: dx / dist, nz: dz / dist, penetration: totalR - dist };
    }
    return { obstacle: obs, nx: 1, nz: 0, penetration: totalR };
  }

  const pad = Math.max(0, Number(obs.radius || 0)) + rEnt;
  if (wx < obs.minX - pad || wx > obs.maxX + pad || wz < obs.minZ - pad || wz > obs.maxZ + pad) {
    return null;
  }
  const qx = clampScalar(wx, obs.minX, obs.maxX);
  const qz = clampScalar(wz, obs.minZ, obs.maxZ);
  const dx = wx - qx;
  const dz = wz - qz;
  const dSq = dx * dx + dz * dz;
  if (dSq > 1e-8) {
    if (dSq >= pad * pad) return null;
    const d = Math.sqrt(dSq);
    return { obstacle: obs, nx: dx / d, nz: dz / d, penetration: pad - d };
  }

  const dLeft = wx - (obs.minX - pad);
  const dRight = (obs.maxX + pad) - wx;
  const dNorth = wz - (obs.minZ - pad);
  const dSouth = (obs.maxZ + pad) - wz;
  let minPen = dLeft;
  let nx = -1;
  let nz = 0;
  if (dRight < minPen) {
    minPen = dRight;
    nx = 1;
    nz = 0;
  }
  if (dNorth < minPen) {
    minPen = dNorth;
    nx = 0;
    nz = -1;
  }
  if (dSouth < minPen) {
    minPen = dSouth;
    nx = 0;
    nz = 1;
  }
  return { obstacle: obs, nx, nz, penetration: Math.max(0.001, minPen) };
}

export function queryAllObstacleHit(wx, wz, entityRadius = HUMANOID_CAPSULE_RADIUS_M, extraObstacles = null) {
  for (let i = 0; i < HARD_ARCHITECTURAL_EXCLUSION_ZONES.length; i++) {
    const hit = sampleObstaclePenetration(wx, wz, entityRadius, HARD_ARCHITECTURAL_EXCLUSION_ZONES[i]);
    if (hit) return hit;
  }

  const grid = _ensureObstacleSpatialIndex();
  const rPad = Math.max(0, Number(entityRadius) || 0) + 0.5;
  const gx0 = Math.floor((wx - rPad) * _OBSTACLE_SPATIAL_INV_CELL);
  const gx1 = Math.floor((wx + rPad) * _OBSTACLE_SPATIAL_INV_CELL);
  const gz0 = Math.floor((wz - rPad) * _OBSTACLE_SPATIAL_INV_CELL);
  const gz1 = Math.floor((wz + rPad) * _OBSTACLE_SPATIAL_INV_CELL);
  for (let gz = gz0; gz <= gz1; gz++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const bucket = grid.get(`${gx}:${gz}`);
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const hit = sampleObstaclePenetration(wx, wz, entityRadius, bucket[i]);
        if (hit) return hit;
      }
    }
  }

  if (Array.isArray(extraObstacles)) {
    for (let i = 0; i < extraObstacles.length; i++) {
      const norm = extraObstacles[i]?.shape ? extraObstacles[i] : normalizeObstacleSpec(extraObstacles[i], i + 1);
      const hit = sampleObstaclePenetration(wx, wz, entityRadius, norm);
      if (hit) return hit;
    }
  }
  return null;
}

const _MACRO_GRAPH_CACHE = new Map();
const _SHARED_MACRO_WORLD_GRAPHS_KEY = '__CINDER_V19_SHARED_MACRO_WORLD_GRAPHS__';
function getOrCreateCachedMacroGraph(seed = 'CINDER-7042-GORGE') {
  const key = String(seed || 'CINDER-7042-GORGE').split('::')[0] || 'CINDER-7042-GORGE';
  let mg = _MACRO_GRAPH_CACHE.get(key);
  if (!mg) {
    if (typeof MacroWorldGraph?.getShared === 'function') {
      mg = MacroWorldGraph.getShared(key);
    } else {
      if (!globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY]) {
        globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY] = new Map();
      }
      const sharedMap = globalThis[_SHARED_MACRO_WORLD_GRAPHS_KEY];
      mg = sharedMap.get(key);
      if (!mg) {
        mg = new MacroWorldGraph(key);
        sharedMap.set(key, mg);
      }
    }
    if (_MACRO_GRAPH_CACHE.size >= 8) {
      const oldestKey = _MACRO_GRAPH_CACHE.keys().next().value;
      _MACRO_GRAPH_CACHE.delete(oldestKey);
    }
    _MACRO_GRAPH_CACHE.set(key, mg);
  }
  return mg;
}

export function resolveActorCapsuleRadius(roleOrVariant = '', statureOrSpec = null) {
  const tag = String(roleOrVariant || '').toLowerCase();
  if (statureOrSpec?.isPackDonkey || tag === 'pack_donkey' || tag === 'peddler_donkey') {
    return PACK_DONKEY_CAPSULE_RADIUS_M;
  }
  if (statureOrSpec?.isPostHorse || tag === 'post_steed' || tag === 'post_horse') {
    return POST_STEED_CAPSULE_RADIUS_M;
  }
  if (
    statureOrSpec?.isPackCamel ||
    tag === 'pack_camel' ||
    tag === 'caravan_camel' ||
    tag === 'bactrian_pack_camel'
  ) {
    return CARAVAN_CAMEL_CAPSULE_RADIUS_M;
  }
  if (tag === 'redfang_goblin_warg_lancer' || statureOrSpec?.mountType === 'dire_warg') {
    return 0.76;
  }
  if (
    tag === 'cinder_hellforged_construct' ||
    tag === 'frostbone_glacial_troll_crusher' ||
    tag === 'redfang_ironjaw_warlord_brute' ||
    Number(statureOrSpec?.heightScale) >= 1.30
  ) {
    return 0.64;
  }
  const isHumanoidCaravanMerchant =
    tag === 'caravan_trader' ||
    tag === 'caravan_merchant' ||
    tag === 'caravan_drover' ||
    tag === 'caravan_escort';
  if (
    !isHumanoidCaravanMerchant &&
    (tag.includes('caravan') ||
      tag.includes('wagon') ||
      tag.includes('freight') ||
      tag.includes('convoy') ||
      Boolean(statureOrSpec?.isCaravanWagon))
  ) {
    return CARAVAN_WAGON_CAPSULE_RADIUS_M;
  }
  if (
    tag.includes('bugbear') ||
    tag.includes('warchief') ||
    tag.includes('goliath') ||
    tag.includes('templar') ||
    tag.includes('hammerer') ||
    tag.includes('wight') ||
    tag.includes('dreadguard') ||
    tag.includes('redfang_orc') ||
    tag.includes('frostbone_ice') ||
    tag.includes('sunken_death') ||
    (Number(statureOrSpec?.widthScale) >= 1.22)
  ) {
    return LARGE_HUMANOID_CAPSULE_RADIUS_M;
  }
  return HUMANOID_CAPSULE_RADIUS_M;
}

const _ACTIVE_GROUND_CACHES = new Set();
const _DEFAULT_GROUND_CACHE_BY_SOURCE = new WeakMap();
let _FALLBACK_STATIC_GROUND_CACHE = null;

function _computeRawPointGroundSample(macroGraph, wx, wz, getWalkableY = null, stats = null) {
  let s;
  if (macroGraph && typeof macroGraph.sampleMacro === 'function') {
    if (stats) stats.underlyingMacroSampleCalls += 1;
    s = macroGraph.sampleMacro(wx, wz);
  } else {
    s = {
      height: 6.0,
      walkableY: 6.0,
      waterY: WATER_LEVEL_Y,
      isWater: false,
      isOcean: false,
      isLake: false,
      isLava: false,
      bridgeY: null,
    };
  }
  let walkableY;
  if (typeof getWalkableY === 'function') {
    if (stats) stats.underlyingWalkableYCalls += 1;
    walkableY = Number(getWalkableY(wx, wz, s.walkableY));
  } else {
    walkableY = Number(s.walkableY ?? s.height ?? 6.0);
  }
  if (!Number.isFinite(walkableY)) {
    walkableY = Number(s.walkableY ?? s.height ?? 6.0);
  }
  return { sample: s, walkableY };
}

function _evaluateFivePointGroundFromSamples(pC, pE, pW, pS, pN) {
  const s = pC.sample;
  const centerY = pC.walkableY;
  const sE = pE.sample;
  const sW = pW.sample;
  const sS = pS.sample;
  const sN = pN.sample;
  const neighborHazard = Boolean(
    sE.isLava || sW.isLava || sS.isLava || sN.isLava ||
    (sE.isOcean && !sE.bridgeY) || (sW.isOcean && !sW.bridgeY) ||
    (sS.isOcean && !sS.bridgeY) || (sN.isOcean && !sN.bridgeY) ||
    (sE.isLake && !sE.bridgeY) || (sW.isLake && !sW.bridgeY) ||
    (sS.isLake && !sS.bridgeY) || (sN.isLake && !sN.bridgeY)
  );
  const maxH = Math.max(centerY, pE.walkableY, pW.walkableY, pS.walkableY, pN.walkableY);
  const minH = Math.min(centerY, pE.walkableY, pW.walkableY, pS.walkableY, pN.walkableY);
  const slopeDelta = maxH - minH;

  const hasBridge = s.bridgeY !== null && s.bridgeY !== undefined;
  const isLavaBlocked = Boolean(s.isLava || (Number.isFinite(s.lavaElevation) && s.lavaElevation > 0.5));
  const isCoastalSurf = !hasBridge && s.macroZone === 'ocean_coast' && Number(s.height) < SEA_LEVEL_Y + 0.25;
  const isWaterBlocked = Boolean(
    ((s.isWater || s.isOcean || s.isLake || s.isRiver || s.isWaterfall) && !hasBridge) ||
    isCoastalSurf
  );

  return {
    sample: s,
    walkableY: centerY,
    isLavaBlocked,
    isWaterBlocked,
    neighborHazard,
    slopeDelta,
  };
}

function _computeRawGroundAndSlopeUncached(macroGraph, wx, wz, getWalkableY = null, stats = null) {
  const step = 0.5;
  const pC = _computeRawPointGroundSample(macroGraph, wx, wz, getWalkableY, stats);
  const hasMacro = Boolean(macroGraph && typeof macroGraph.sampleMacro === 'function');
  const hasWalkFn = typeof getWalkableY === 'function';
  if (!hasMacro && !hasWalkFn) {
    return _evaluateFivePointGroundFromSamples(pC, pC, pC, pC, pC);
  }
  const evalNeighbor = (nx, nz) => {
    const ns = hasMacro
      ? ((stats && (stats.underlyingMacroSampleCalls += 1)), macroGraph.sampleMacro(nx, nz))
      : pC.sample;
    const ny = hasWalkFn
      ? ((stats && (stats.underlyingWalkableYCalls += 1)), Number(getWalkableY(nx, nz, pC.walkableY)))
      : Number(ns.walkableY ?? ns.height ?? pC.walkableY);
    return { sample: ns, walkableY: Number.isFinite(ny) ? ny : pC.walkableY };
  };
  const pE = evalNeighbor(wx + step, wz);
  const pW = evalNeighbor(wx - step, wz);
  const pS = evalNeighbor(wx, wz + step);
  const pN = evalNeighbor(wx, wz - step);
  return _evaluateFivePointGroundFromSamples(pC, pE, pW, pS, pN);
}

/**
 * Chunked + LRU Spatial Grid Cache (0.5m horizontal cells + floorId + revision)
 * for NPC ground walkable height, 5-point slope delta, and water/lava hazard checks.
 */
export class GroundHeightAndSlopeSpatialCache {
  constructor(options = {}) {
    this.cellSizeM = Math.max(0.1, Number(options.cellSizeM ?? 0.5));
    this.invCellSize = 1.0 / this.cellSizeM;
    this.maxCellEntries = Math.max(256, Number(options.maxCellEntries ?? 16384));
    this.maxPointEntries = Math.max(512, Number(options.maxPointEntries ?? 32768));
    this.revision = Number.isInteger(options.revision) ? options.revision : 0;
    this.enabled = options.enabled !== false;

    this._cellCache = new Map();
    this._pointCache = new Map();
    this._occupyCache = new Map();
    this._chunkCells = new Map();
    this._chunkPoints = new Map();

    this.stats = {
      cellLookups: 0,
      cellHits: 0,
      cellMisses: 0,
      pointLookups: 0,
      pointHits: 0,
      pointMisses: 0,
      occupyLookups: 0,
      occupyHits: 0,
      occupyMisses: 0,
      underlyingWalkableYCalls: 0,
      underlyingMacroSampleCalls: 0,
      invalidations: 0,
      regionalInvalidations: 0,
    };
    _ACTIVE_GROUND_CACHES.add(this);
  }

  _makeKey(floorId, qx, qz) {
    if (qx >= -32760 && qx <= 32760 && qz >= -32760 && qz <= 32760 && floorId >= -32 && floorId <= 95) {
      return ((floorId + 32) * 4294967296) + ((qx + 32768) * 65536) + (qz + 32768);
    }
    return `${floorId}:${qx}:${qz}`;
  }

  _makeChunkKey(cx, cz) {
    if (cx >= -16380 && cx <= 16380 && cz >= -16380 && cz <= 16380) {
      return ((cx + 16384) * 65536) + (cz + 16384);
    }
    return `${cx}:${cz}`;
  }

  _registerInChunk(chunkMap, qx, qz, key) {
    const ck = this._makeChunkKey(qx >> 5, qz >> 5);
    let bucket = chunkMap.get(ck);
    if (!bucket) {
      bucket = new Set();
      chunkMap.set(ck, bucket);
    }
    bucket.add(key);
  }

  _clearAllMaps() {
    const evictedCells = this._cellCache.size;
    const evictedPoints = this._pointCache.size;
    this._cellCache.clear();
    this._pointCache.clear();
    this._occupyCache.clear();
    this._chunkCells.clear();
    this._chunkPoints.clear();
    return { evictedCells, evictedPoints };
  }

  resetStats() {
    this.stats.cellLookups = 0;
    this.stats.cellHits = 0;
    this.stats.cellMisses = 0;
    this.stats.pointLookups = 0;
    this.stats.pointHits = 0;
    this.stats.pointMisses = 0;
    this.stats.occupyLookups = 0;
    this.stats.occupyHits = 0;
    this.stats.occupyMisses = 0;
    this.stats.underlyingWalkableYCalls = 0;
    this.stats.underlyingMacroSampleCalls = 0;
    this.stats.invalidations = 0;
    this.stats.regionalInvalidations = 0;
  }

  getStatsSnapshot() {
    const totalCell = this.stats.cellLookups || 0;
    const totalPoint = this.stats.pointLookups || 0;
    return {
      enabled: this.enabled,
      cellSizeM: this.cellSizeM,
      revision: this.revision,
      cachedCellCount: this._cellCache.size,
      cachedPointCount: this._pointCache.size,
      cachedOccupyCount: this._occupyCache.size,
      cellLookups: totalCell,
      cellCacheHits: this.stats.cellHits,
      cellCacheMisses: this.stats.cellMisses,
      pointLookups: totalPoint,
      pointCacheHits: this.stats.pointHits,
      pointCacheMisses: this.stats.pointMisses,
      occupyLookups: this.stats.occupyLookups,
      occupyCacheHits: this.stats.occupyHits,
      occupyCacheMisses: this.stats.occupyMisses,
      underlyingWalkableYCalls: this.stats.underlyingWalkableYCalls,
      underlyingMacroSampleCalls: this.stats.underlyingMacroSampleCalls,
      estimatedUncachedWalkableYCalls: totalCell * 5,
      cacheHitRatio: totalCell > 0 ? Number((this.stats.cellHits / totalCell).toFixed(4)) : 0,
      invalidations: this.stats.invalidations,
      regionalInvalidations: this.stats.regionalInvalidations,
    };
  }

  invalidate(regionOrRevision = null) {
    this.stats.invalidations += 1;

    if (typeof regionOrRevision === 'number' && Number.isFinite(regionOrRevision)) {
      const targetRev = Math.trunc(regionOrRevision);
      this.revision = targetRev === this.revision ? this.revision + 1 : targetRev;
      const cleared = this._clearAllMaps();
      return { mode: 'revision', revision: this.revision, ...cleared };
    }

    if (regionOrRevision && typeof regionOrRevision === 'object') {
      let minX = Number(regionOrRevision.minX);
      let maxX = Number(regionOrRevision.maxX);
      let minZ = Number(regionOrRevision.minZ);
      let maxZ = Number(regionOrRevision.maxZ);
      const hasBox = Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minZ) && Number.isFinite(maxZ);
      const cxRaw = Number(regionOrRevision.x ?? regionOrRevision.centerX);
      const czRaw = Number(regionOrRevision.z ?? regionOrRevision.centerZ);
      const hasCircle = !hasBox && Number.isFinite(cxRaw) && Number.isFinite(czRaw);

      if (hasCircle) {
        const rad = Math.max(0.5, Number(regionOrRevision.radius ?? regionOrRevision.radiusM ?? 8.0));
        minX = cxRaw - rad;
        maxX = cxRaw + rad;
        minZ = czRaw - rad;
        maxZ = czRaw + rad;
      }

      if (hasBox || hasCircle) {
        this.stats.regionalInvalidations += 1;
        if (Number.isFinite(Number(regionOrRevision.revision))) {
          this.lastRegionRevision = Math.trunc(Number(regionOrRevision.revision));
        }
        const targetFloor =
          regionOrRevision.floorId !== undefined && regionOrRevision.floorId !== null
            ? Math.round(Number(regionOrRevision.floorId))
            : null;
        const padCells = Math.ceil(1.0 * this.invCellSize) + 1;
        const qMinX = Math.floor(Math.min(minX, maxX) * this.invCellSize) - padCells;
        const qMaxX = Math.ceil(Math.max(minX, maxX) * this.invCellSize) + padCells;
        const qMinZ = Math.floor(Math.min(minZ, maxZ) * this.invCellSize) - padCells;
        const qMaxZ = Math.ceil(Math.max(minZ, maxZ) * this.invCellSize) + padCells;

        let evictedCells = 0;
        let evictedPoints = 0;
        const cMinX = qMinX >> 5;
        const cMaxX = qMaxX >> 5;
        const cMinZ = qMinZ >> 5;
        const cMaxZ = qMaxZ >> 5;

        for (let cx = cMinX; cx <= cMaxX; cx++) {
          for (let cz = cMinZ; cz <= cMaxZ; cz++) {
            const ck = this._makeChunkKey(cx, cz);
            const cellSet = this._chunkCells.get(ck);
            if (cellSet) {
              for (const key of Array.from(cellSet)) {
                const entry = this._cellCache.get(key);
                if (!entry) {
                  cellSet.delete(key);
                  continue;
                }
                if (
                  (targetFloor === null || entry.floorId === targetFloor) &&
                  entry.qx >= qMinX && entry.qx <= qMaxX &&
                  entry.qz >= qMinZ && entry.qz <= qMaxZ
                ) {
                  this._cellCache.delete(key);
                  this._occupyCache.delete(key);
                  cellSet.delete(key);
                  evictedCells += 1;
                }
              }
              if (cellSet.size === 0) this._chunkCells.delete(ck);
            }

            const ptSet = this._chunkPoints.get(ck);
            if (ptSet) {
              for (const key of Array.from(ptSet)) {
                const pt = this._pointCache.get(key);
                if (!pt) {
                  ptSet.delete(key);
                  continue;
                }
                if (
                  (targetFloor === null || pt.floorId === targetFloor) &&
                  pt.qx >= qMinX && pt.qx <= qMaxX &&
                  pt.qz >= qMinZ && pt.qz <= qMaxZ
                ) {
                  this._pointCache.delete(key);
                  ptSet.delete(key);
                  evictedPoints += 1;
                }
              }
              if (ptSet.size === 0) this._chunkPoints.delete(ck);
            }
          }
        }

        return {
          mode: 'region',
          revision: this.revision,
          evictedCells,
          evictedPoints,
          bounds: { minX, maxX, minZ, maxZ, floorId: targetFloor },
        };
      }

      if (Number.isFinite(Number(regionOrRevision.revision))) {
        const targetRev = Math.trunc(Number(regionOrRevision.revision));
        this.revision = targetRev === this.revision ? this.revision + 1 : targetRev;
        const cleared = this._clearAllMaps();
        return { mode: 'revision', revision: this.revision, ...cleared };
      }
    }

    this.revision += 1;
    const cleared = this._clearAllMaps();
    return { mode: 'full', revision: this.revision, ...cleared };
  }

  _sampleQuantizedPoint(macroGraph, qx, qz, floorId, getWalkableY) {
    this.stats.pointLookups += 1;
    const key = this._makeKey(floorId, qx, qz);
    const cached = this._pointCache.get(key);
    if (cached && cached.revision === this.revision) {
      this.stats.pointHits += 1;
      this._pointCache.delete(key);
      this._pointCache.set(key, cached);
      return cached;
    }

    this.stats.pointMisses += 1;
    const wx = qx * this.cellSizeM;
    const wz = qz * this.cellSizeM;
    const raw = _computeRawPointGroundSample(macroGraph, wx, wz, getWalkableY, this.stats);
    const record = {
      sample: raw.sample,
      walkableY: raw.walkableY,
      qx,
      qz,
      floorId,
      revision: this.revision,
    };
    if (this._pointCache.size >= this.maxPointEntries) {
      const oldestKey = this._pointCache.keys().next().value;
      this._pointCache.delete(oldestKey);
    }
    this._pointCache.set(key, record);
    this._registerInChunk(this._chunkPoints, qx, qz, key);
    return record;
  }

  sampleCell(macroGraph, wx, wz, floorId = 0, getWalkableY = null) {
    this.stats.cellLookups += 1;
    if (!this.enabled) {
      this.stats.cellMisses += 1;
      return _computeRawGroundAndSlopeUncached(macroGraph, wx, wz, getWalkableY, this.stats);
    }

    const fId = Math.round(Number(floorId) || 0);
    const qx = Math.round(Number(wx) * this.invCellSize);
    const qz = Math.round(Number(wz) * this.invCellSize);
    const key = this._makeKey(fId, qx, qz);
    const hit = this._cellCache.get(key);
    if (hit && hit.revision === this.revision) {
      this.stats.cellHits += 1;
      this._cellCache.delete(key);
      this._cellCache.set(key, hit);
      return hit;
    }

    this.stats.cellMisses += 1;
    const stepCells = Math.max(1, Math.round(0.5 * this.invCellSize));
    const pC = this._sampleQuantizedPoint(macroGraph, qx, qz, fId, getWalkableY);
    const hasMacro = Boolean(macroGraph && typeof macroGraph.sampleMacro === 'function');
    const hasWalkFn = typeof getWalkableY === 'function';

    let evaluated;
    if (!hasMacro && !hasWalkFn) {
      evaluated = _evaluateFivePointGroundFromSamples(pC, pC, pC, pC, pC);
    } else {
      const pE = this._sampleQuantizedPoint(macroGraph, qx + stepCells, qz, fId, getWalkableY);
      const pW = this._sampleQuantizedPoint(macroGraph, qx - stepCells, qz, fId, getWalkableY);
      const pS = this._sampleQuantizedPoint(macroGraph, qx, qz + stepCells, fId, getWalkableY);
      const pN = this._sampleQuantizedPoint(macroGraph, qx, qz - stepCells, fId, getWalkableY);
      evaluated = _evaluateFivePointGroundFromSamples(pC, pE, pW, pS, pN);
    }

    const record = {
      ...evaluated,
      qx,
      qz,
      floorId: fId,
      revision: this.revision,
    };
    if (this._cellCache.size >= this.maxCellEntries) {
      const oldestKey = this._cellCache.keys().next().value;
      this._cellCache.delete(oldestKey);
      this._occupyCache.delete(oldestKey);
    }
    this._cellCache.set(key, record);
    this._registerInChunk(this._chunkCells, qx, qz, key);
    return record;
  }

  queryOccupyTerrain(macroGraph, wx, wz, floorId = 0, getWalkableY = null, maxSlopeDelta = 0.78) {
    this.stats.occupyLookups += 1;
    if (!this.enabled) {
      this.stats.occupyMisses += 1;
      const ts = this.sampleCell(macroGraph, wx, wz, floorId, getWalkableY);
      return {
        occupiable: !ts.isLavaBlocked && !ts.isWaterBlocked && !ts.neighborHazard && ts.slopeDelta <= maxSlopeDelta,
        walkableY: ts.walkableY,
        terrain: ts,
      };
    }

    const fId = Math.round(Number(floorId) || 0);
    const qx = Math.round(Number(wx) * this.invCellSize);
    const qz = Math.round(Number(wz) * this.invCellSize);
    const key = this._makeKey(fId, qx, qz);
    const occHit = this._occupyCache.get(key);
    if (occHit && occHit.revision === this.revision && occHit.maxSlopeDelta === maxSlopeDelta) {
      this.stats.occupyHits += 1;
      this.stats.cellLookups += 1;
      this.stats.cellHits += 1;
      return occHit;
    }

    this.stats.occupyMisses += 1;
    const ts = this.sampleCell(macroGraph, wx, wz, fId, getWalkableY);
    const rec = {
      occupiable: !ts.isLavaBlocked && !ts.isWaterBlocked && !ts.neighborHazard && ts.slopeDelta <= maxSlopeDelta,
      walkableY: ts.walkableY,
      terrain: ts,
      maxSlopeDelta,
      revision: this.revision,
    };
    this._occupyCache.set(key, rec);
    return rec;
  }
}

function _resolveDefaultGroundCache(macroGraph, getWalkableY) {
  const keyObj = typeof getWalkableY === 'function'
    ? getWalkableY
    : (macroGraph && typeof macroGraph === 'object' ? macroGraph : null);
  if (!keyObj) {
    if (!_FALLBACK_STATIC_GROUND_CACHE) {
      _FALLBACK_STATIC_GROUND_CACHE = new GroundHeightAndSlopeSpatialCache();
    }
    return _FALLBACK_STATIC_GROUND_CACHE;
  }
  let cache = _DEFAULT_GROUND_CACHE_BY_SOURCE.get(keyObj);
  if (!cache) {
    cache = new GroundHeightAndSlopeSpatialCache();
    _DEFAULT_GROUND_CACHE_BY_SOURCE.set(keyObj, cache);
  }
  return cache;
}

export function invalidateGroundCache(regionOrRevision = null, solverOrPopulation = null) {
  if (solverOrPopulation) {
    const solver =
      typeof solverOrPopulation.invalidateGroundCache === 'function'
        ? solverOrPopulation
        : solverOrPopulation?.patrolSolver;
    if (solver && typeof solver.invalidateGroundCache === 'function') {
      return solver.invalidateGroundCache(regionOrRevision);
    }
  }
  let totalEvictedCells = 0;
  let latestRevision = 0;
  for (const cache of _ACTIVE_GROUND_CACHES) {
    const res = cache.invalidate(regionOrRevision);
    totalEvictedCells += Number(res.evictedCells || 0);
    latestRevision = Math.max(latestRevision, Number(res.revision || 0));
  }
  return {
    invalidatedCaches: _ACTIVE_GROUND_CACHES.size,
    evictedCells: totalEvictedCells,
    revision: latestRevision,
  };
}

function sampleGroundAndSlopeAt(macroGraph, wx, wz, getWalkableY = null, groundCache = null, floorId = 0) {
  const activeCache = groundCache || _resolveDefaultGroundCache(macroGraph, getWalkableY);
  return activeCache.sampleCell(macroGraph, wx, wz, floorId, getWalkableY);
}

function isMacroWallBlockedWithRadius(macroGraph, wx, wz, radius = HUMANOID_CAPSULE_RADIUS_M) {
  if (!macroGraph || typeof macroGraph.isBlockedByWall !== 'function') return false;
  if (macroGraph.isBlockedByWall(wx, wz)) return true;
  const r = Math.max(0.25, radius * 0.85);
  return (
    macroGraph.isBlockedByWall(wx + r, wz) ||
    macroGraph.isBlockedByWall(wx - r, wz) ||
    macroGraph.isBlockedByWall(wx, wz + r) ||
    macroGraph.isBlockedByWall(wx, wz - r)
  );
}

export function isActorPositionBlocked(wx, wz, options = {}) {
  const worldLim = Number(options.worldBoundM ?? EXPANDED_CONTINENT_ACTOR_BOUND_M);
  if (wx < -worldLim || wx > worldLim || wz < -worldLim || wz > worldLim) return true;
  const radius = Number(options.radius ?? HUMANOID_CAPSULE_RADIUS_M);
  if (isInsideSunbendHomesteadZone(wx, wz, radius + 0.05)) return true;
  const macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(options.seed);
  if (queryAllObstacleHit(wx, wz, radius, options.extraObstacles)) return true;
  if (isMacroWallBlockedWithRadius(macroGraph, wx, wz, radius)) return true;

  const floorId = Number(options.activeFloor ?? options.floorId ?? 0);
  const terrain = sampleGroundAndSlopeAt(
    macroGraph,
    wx,
    wz,
    options.getWalkableY,
    options.groundCache || null,
    floorId
  );
  if (terrain.isLavaBlocked) return true;
  if (options.avoidWater !== false && (terrain.isWaterBlocked || terrain.neighborHazard)) return true;
  if (options.enforceAboveSeaLevel && terrain.walkableY < SEA_LEVEL_Y) return true;
  const maxSlope = Number(options.maxSlopeDelta ?? MAX_SPAWN_SLOPE_DELTA_M);
  if (terrain.slopeDelta > maxSlope) return true;

  if (Array.isArray(options.existingActors)) {
    const candY = Number.isFinite(Number(options.candidateY)) ? Number(options.candidateY) : terrain.walkableY;
    const candProbe = {
      y: candY,
      floorId,
      domainId: Number.isInteger(options.domainId) ? options.domainId : 0,
    };
    for (let i = 0; i < options.existingActors.length; i++) {
      const other = options.existingActors[i];
      if (!other || other === options.ignoreActor) continue;
      if (!areAgentsVerticallyCompatible(candProbe, other)) continue;
      const ox = Number(other.x ?? other.worldPos?.x ?? other.position?.x);
      const oz = Number(other.z ?? other.worldPos?.z ?? other.position?.z);
      if (!Number.isFinite(ox) || !Number.isFinite(oz)) continue;
      const orad = Number(other.radius ?? other.capsuleRadius ?? HUMANOID_CAPSULE_RADIUS_M);
      const minSep = radius + orad + 0.05;
      const dx = wx - ox;
      const dz = wz - oz;
      if (dx * dx + dz * dz < minSep * minSep) return true;
    }
  }
  return false;
}

/**
 * Deterministic Golden-Angle Spiral & Street-Corridor Safe Spawn Resolver:
 * Strictly rejects Sunbend Homestead, all architectural building/wall/prop AABBs,
 * `macroGraph.isBlockedByWall`, water, steep slopes, and actor capsule overlaps.
 */
export function resolveSafeActorSpawnPosition(rawX, rawZ, options = {}) {
  const macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(options.seed);
  const radius = Number(options.radius ?? HUMANOID_CAPSULE_RADIUS_M);
  const clampLim = Number(options.worldBoundM ?? (EXPANDED_CONTINENT_ACTOR_BOUND_M - 4));
  const baseAngle = Number(options.initialAngle ?? ((hashStringFNV1a(`${rawX.toFixed(2)}:${rawZ.toFixed(2)}`) % 6283) * 0.001));
  const floorId = Number(options.activeFloor ?? options.floorId ?? 0);
  const groundCache = options.groundCache || null;
  const checkOpts = { ...options, macroGraph, radius, groundCache, activeFloor: floorId };

  if (!isActorPositionBlocked(rawX, rawZ, checkOpts)) {
    const t0 = sampleGroundAndSlopeAt(macroGraph, rawX, rawZ, options.getWalkableY, groundCache, floorId);
    return {
      x: Number(rawX.toFixed(2)),
      y: Number(t0.walkableY.toFixed(2)),
      z: Number(rawZ.toFixed(2)),
      relocated: false,
    };
  }

  const cb = options.corridorBox;
  if (cb && Number.isFinite(cb.minX) && Number.isFinite(cb.maxX) && Number.isFinite(cb.minZ) && Number.isFinite(cb.maxZ)) {
    const spanX = Math.max(0.2, cb.maxX - cb.minX);
    const spanZ = Math.max(0.2, cb.maxZ - cb.minZ);
    for (let s = 1; s <= 48; s++) {
      const u = ((s * 0.61803398875) + (baseAngle * 0.15915)) % 1.0;
      const v = ((s * 0.38196601125) + (baseAngle * 0.3183)) % 1.0;
      const cx = clampScalar(cb.minX + u * spanX, -clampLim, clampLim);
      const cz = clampScalar(cb.minZ + v * spanZ, -clampLim, clampLim);
      if (!isActorPositionBlocked(cx, cz, checkOpts)) {
        const ts = sampleGroundAndSlopeAt(macroGraph, cx, cz, options.getWalkableY, groundCache, floorId);
        return {
          x: Number(cx.toFixed(2)),
          y: Number(ts.walkableY.toFixed(2)),
          z: Number(cz.toFixed(2)),
          relocated: true,
        };
      }
    }
  }

  const GOLDEN_ANGLE = 2.399963229728653;
  for (let stepIdx = 1; stepIdx <= 260; stepIdx++) {
    const r = 0.75 + Math.sqrt(stepIdx) * 1.25 + stepIdx * 0.08;
    const theta = baseAngle + stepIdx * GOLDEN_ANGLE;
    const cx = clampScalar(rawX + Math.cos(theta) * r, -clampLim, clampLim);
    const cz = clampScalar(rawZ + Math.sin(theta) * r, -clampLim, clampLim);
    if (!isActorPositionBlocked(cx, cz, checkOpts)) {
      const ts = sampleGroundAndSlopeAt(macroGraph, cx, cz, options.getWalkableY, groundCache, floorId);
      return {
        x: Number(cx.toFixed(2)),
        y: Number(ts.walkableY.toFixed(2)),
        z: Number(cz.toFixed(2)),
        relocated: true,
      };
    }
  }

  const relaxedOpts = { ...checkOpts, maxSlopeDelta: 1.35 };
  for (let stepIdx = 1; stepIdx <= 180; stepIdx++) {
    const r = 1.6 + stepIdx * 0.65;
    const theta = baseAngle + stepIdx * GOLDEN_ANGLE;
    const cx = clampScalar(rawX + Math.cos(theta) * r, -clampLim, clampLim);
    const cz = clampScalar(rawZ + Math.sin(theta) * r, -clampLim, clampLim);
    if (!isActorPositionBlocked(cx, cz, relaxedOpts)) {
      const ts = sampleGroundAndSlopeAt(macroGraph, cx, cz, options.getWalkableY, groundCache, floorId);
      return {
        x: Number(cx.toFixed(2)),
        y: Number(ts.walkableY.toFixed(2)),
        z: Number(cz.toFixed(2)),
        relocated: true,
      };
    }
  }

  const fallbackT = sampleGroundAndSlopeAt(macroGraph, 10.5, 11.5, options.getWalkableY, groundCache, floorId);
  return { x: 10.5, y: Number(fallbackT.walkableY.toFixed(2)), z: 11.5, relocated: true };
}

function estimateActorBlockingNormal(wx, wz, radius, macroGraph, getWalkableY, extraObstacles, groundCache = null, floorId = 0) {
  const hit = queryAllObstacleHit(wx, wz, radius, extraObstacles);
  if (hit) return { nx: hit.nx, nz: hit.nz };

  const probe = Math.max(0.45, radius * 0.8);
  let gx = 0;
  let gz = 0;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let i = 0; i < dirs.length; i++) {
    const [dx, dz] = dirs[i];
    const blocked = isActorPositionBlocked(wx + dx * probe, wz + dz * probe, {
      macroGraph,
      radius,
      getWalkableY,
      extraObstacles,
      groundCache,
      activeFloor: floorId,
      maxSlopeDelta: 0.72,
    });
    if (!blocked) {
      gx += dx;
      gz += dz;
    } else {
      gx -= dx;
      gz -= dz;
    }
  }
  const len = Math.hypot(gx, gz);
  if (len > 1e-4) return { nx: gx / len, nz: gz / len };
  return { nx: 0, nz: 1 };
}

/**
 * 24-Hour Living World NPC Daily Schedule Engine, Rain/Snow Shelter AI &
 * Dynamic Road Faction Patrol Standoff/Skirmish Solver.
 */
export const NPC_DAILY_SCHEDULE_PERIODS = Object.freeze({
  dawn: Object.freeze({
    id: 'dawn',
    startHour: 5.5,
    endHour: 8.5,
    labelZh: '晨曦 (05:30-08:30)',
  }),
  day: Object.freeze({
    id: 'day',
    startHour: 8.5,
    endHour: 17.5,
    labelZh: '白昼 (08:30-17:30)',
  }),
  dusk: Object.freeze({
    id: 'dusk',
    startHour: 17.5,
    endHour: 21.0,
    labelZh: '黄昏 (17:30-21:00)',
  }),
  deep_night: Object.freeze({
    id: 'deep_night',
    startHour: 21.0,
    endHour: 5.5,
    labelZh: '深夜 (21:00-05:30)',
  }),
});

export function normalizeNpcScheduleHour(hourOfDay = 12.0) {
  if (typeof hourOfDay === 'string') {
    const s = hourOfDay.trim().toLowerCase();
    if (s === 'dawn' || s === 'sunrise' || s === 'morning' || s === '晨曦') return 6.75;
    if (s === 'day' || s === 'daytime' || s === 'noon' || s === 'midday' || s === '白昼') return 12.5;
    if (s === 'dusk' || s === 'sunset' || s === 'evening' || s === 'twilight' || s === '黄昏') return 19.0;
    if (s === 'night' || s === 'deep_night' || s === 'midnight' || s === '深夜') return 1.5;
    const parsed = Number(s);
    if (Number.isFinite(parsed)) {
      return ((parsed % 24) + 24) % 24;
    }
    return 12.0;
  }
  const n = Number(hourOfDay);
  if (!Number.isFinite(n)) return 12.0;
  return ((n % 24) + 24) % 24;
}

export function normalizeNpcWeatherState(weatherState = 'clear') {
  let raw = 'clear';
  if (typeof weatherState === 'string') {
    raw = weatherState.trim().toLowerCase();
  } else if (weatherState && typeof weatherState === 'object') {
    raw = String(
      weatherState.weatherId ||
        weatherState.type ||
        weatherState.id ||
        weatherState.condition ||
        weatherState.state ||
        'clear'
    )
      .trim()
      .toLowerCase();
  }
  const isSnow =
    raw.includes('snow') ||
    raw.includes('blizzard') ||
    raw.includes('frost_storm') ||
    raw.includes('hail') ||
    raw.includes('雪');
  const isStorm =
    raw.includes('storm') ||
    raw.includes('thunder') ||
    raw.includes('blizzard') ||
    raw.includes('tempest') ||
    raw.includes('暴');
  const isRain =
    raw.includes('rain') ||
    raw.includes('shower') ||
    raw.includes('downpour') ||
    raw.includes('drizzle') ||
    (isStorm && !isSnow) ||
    raw.includes('雨');
  const isPrecipitation = Boolean(isRain || isSnow || isStorm);
  let weatherId = 'clear';
  if (raw.includes('blizzard')) weatherId = 'blizzard';
  else if (isSnow) weatherId = 'snow';
  else if (isStorm) weatherId = 'storm';
  else if (isRain) weatherId = 'rain';
  else if (raw.includes('fog') || raw.includes('mist') || raw.includes('miasma')) weatherId = 'fog';
  else if (raw.includes('cloud') || raw.includes('overcast')) weatherId = 'overcast';
  return {
    weatherId,
    isRain,
    isSnow,
    isStorm,
    isPrecipitation,
  };
}

const NPC_SCHEDULE_POSE_PRESETS = Object.freeze({
  push_cart: Object.freeze({ torsoPitch: 0.14, headPitch: -0.05, leftArmPitch: -0.78, rightArmPitch: -0.78, animFreq: 2.6, animAmp: 0.10 }),
  pitch_awning: Object.freeze({ torsoPitch: -0.06, headPitch: -0.22, leftArmPitch: -1.28, rightArmPitch: -1.34, animFreq: 1.9, animAmp: 0.18 }),
  ring_morning_bell: Object.freeze({ torsoPitch: 0.08, headPitch: -0.08, leftArmPitch: -0.88, rightArmPitch: -0.96, animFreq: 1.5, animAmp: 0.28 }),
  herd_livestock: Object.freeze({ torsoPitch: 0.04, headPitch: 0.02, leftArmPitch: -0.36, rightArmPitch: -0.74, animFreq: 2.1, animAmp: 0.16 }),
  stoke_forge: Object.freeze({ torsoPitch: 0.12, headPitch: 0.10, leftArmPitch: -0.58, rightArmPitch: -0.66, animFreq: 2.4, animAmp: 0.20 }),
  hammer_anvil: Object.freeze({ torsoPitch: 0.16, headPitch: 0.14, leftArmPitch: -0.52, rightArmPitch: -1.18, animFreq: 3.6, animAmp: 0.46 }),
  merchant_hawk: Object.freeze({ torsoPitch: -0.02, headPitch: -0.04, leftArmPitch: -0.56, rightArmPitch: -0.92, animFreq: 2.3, animAmp: 0.24 }),
  scholar_read_scroll: Object.freeze({ torsoPitch: 0.09, headPitch: 0.20, leftArmPitch: -0.74, rightArmPitch: -0.68, animFreq: 1.1, animAmp: 0.07 }),
  guard_column_march: Object.freeze({ torsoPitch: -0.02, headPitch: 0.0, leftArmPitch: -0.28, rightArmPitch: -0.44, animFreq: 2.5, animAmp: 0.14 }),
  tavern_bonfire_gather: Object.freeze({ torsoPitch: 0.02, headPitch: -0.03, leftArmPitch: -0.42, rightArmPitch: -0.58, animFreq: 1.6, animAmp: 0.14 }),
  bard_strum_lute: Object.freeze({ torsoPitch: 0.05, headPitch: -0.06, leftArmPitch: -0.82, rightArmPitch: -0.74, animFreq: 3.2, animAmp: 0.26 }),
  light_streetlamp: Object.freeze({ torsoPitch: -0.08, headPitch: -0.26, leftArmPitch: -0.30, rightArmPitch: -1.42, animFreq: 1.8, animAmp: 0.18 }),
  lantern_night_watch: Object.freeze({ torsoPitch: 0.02, headPitch: 0.0, leftArmPitch: -0.34, rightArmPitch: -0.88, animFreq: 2.0, animAmp: 0.10 }),
  stealth_border_prowl: Object.freeze({ torsoPitch: 0.20, headPitch: -0.10, leftArmPitch: -0.46, rightArmPitch: -0.54, animFreq: 2.9, animAmp: 0.16 }),
  shelter_under_eaves: Object.freeze({ torsoPitch: 0.11, headPitch: 0.12, leftArmPitch: -0.64, rightArmPitch: -0.64, animFreq: 1.3, animAmp: 0.05 }),
  indoors_rest_sleep: Object.freeze({ torsoPitch: 0.08, headPitch: 0.18, leftArmPitch: -0.16, rightArmPitch: -0.16, animFreq: 0.7, animAmp: 0.03 }),
  combat_standoff_brace: Object.freeze({ torsoPitch: 0.12, headPitch: -0.06, leftArmPitch: -0.84, rightArmPitch: -0.96, animFreq: 2.4, animAmp: 0.14 }),
  skirmish_melee_strike: Object.freeze({ torsoPitch: 0.18, headPitch: -0.08, leftArmPitch: -0.78, rightArmPitch: -1.32, animFreq: 4.4, animAmp: 0.52 }),
  skirmish_ranged_volley: Object.freeze({ torsoPitch: 0.04, headPitch: -0.04, leftArmPitch: -1.12, rightArmPitch: -1.04, animFreq: 2.8, animAmp: 0.26 }),
  day_stroll: Object.freeze({ torsoPitch: 0.0, headPitch: 0.0, leftArmPitch: -0.18, rightArmPitch: -0.18, animFreq: 2.0, animAmp: 0.12 }),
});

function _resolveSchedulePeriodId(hour) {
  if (hour >= 5.5 && hour < 8.5) return 'dawn';
  if (hour >= 8.5 && hour < 17.5) return 'day';
  if (hour >= 17.5 && hour < 21.0) return 'dusk';
  return 'deep_night';
}

function _hashActorScheduleSlot(idStr = '') {
  let h = 2166136261 >>> 0;
  const s = String(idStr || 'npc');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * Evaluates the 24-hour living schedule, rain/snow shelter override, lantern state,
 * articulated 3D pose, and local target offset for any town citizen, neutral enclave resident,
 * royal/neutral road patrol warrior, or dark-domain hostile scout.
 */
export function evaluateNpcDailySchedule(npc, hourOfDay = 12.0, weatherState = 'clear') {
  const actor = npc && typeof npc === 'object' ? (npc.ref && typeof npc.ref === 'object' ? npc.ref : npc) : {};
  const hour = normalizeNpcScheduleHour(hourOfDay);
  const weather = normalizeNpcWeatherState(weatherState);
  const periodId = _resolveSchedulePeriodId(hour);
  const periodMeta = NPC_DAILY_SCHEDULE_PERIODS[periodId];

  const roleKey = String(
    actor.occupationId ||
      actor.roleId ||
      actor.wayfarerRoleId ||
      actor.patrolRoleId ||
      actor.variantId ||
      actor.guildRole ||
      actor.archetype ||
      'royal_citizen'
  )
    .trim()
    .toLowerCase();
  const enclaveFac = String(actor.enclaveFactionId || actor.factionId || '').toLowerCase();
  const bMode = String(actor.behaviorMode || '').toLowerCase();
  const hashVal = _hashActorScheduleSlot(actor.id || roleKey);
  const parity = hashVal & 1;
  const angleSeed = ((hashVal % 360) * Math.PI) / 180;

  if (
    (actor.isIsekaiRecurringCast || (actor.id && ISEKAI_RECURRING_CAST_NPC_BY_ID && ISEKAI_RECURRING_CAST_NPC_BY_ID[actor.id])) &&
    typeof resolveRecurringNpcLocationAndActivity === 'function'
  ) {
    return resolveRecurringNpcLocationAndActivity(
      actor.id,
      hour,
      weather.weatherId,
      actor.currentDungeonFloor ?? 0,
      { completedSagas: actor.completedSagas, unlockedFlags: actor.unlockedFlags }
    );
  }

  if (actor.isCaravanWagon || actor.isPackCamel || actor.isPackDonkey || actor.isPostHorse) {
    const nightRest = periodId === 'deep_night';
    const rainSlow = weather.isPrecipitation ? 0.78 : 1.0;
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: Boolean(weather.isStorm && !actor.patrolSquadId),
      isIndoorsRest: nightRest && !actor.patrolSquadId,
      lanternLit: periodId === 'dusk' || periodId === 'deep_night' || weather.isPrecipitation,
      lanternColorHex: 0xffb347,
      activityId: nightRest ? 'night_caravan_relay_tether_rest' : 'day_caravan_road_haul',
      activityLabelZh: nightRest ? '驿站栓马卸鞍夜歇' : '商道驮运巡行',
      poseId: 'day_stroll',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.day_stroll,
      speedMultiplier: (nightRest && !actor.patrolSquadId ? 0.22 : 1.0) * rainSlow,
      roamRadiusMultiplier: nightRest ? 0.35 : 1.0,
      isStationaryWork: Boolean(nightRest && !actor.patrolSquadId),
      targetAnchorType: nightRest ? 'relay_stable_yard' : 'road_corridor',
      targetOffset: { dx: 0, dz: 0 },
    };
  }

  const isHostile = Boolean(
    actor.isHostile ||
      bMode.includes('hostile') ||
      HOSTILE_UNIT_ARCHETYPE_CATALOG[roleKey] ||
      HOSTILE_HUMANOID_CATALOG?.[roleKey]
  );

  if (isHostile) {
    const isNightSurge = periodId === 'deep_night' || periodId === 'dusk';
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: periodId === 'dusk' || periodId === 'deep_night',
      lanternColorHex: 0xff6b2b,
      activityId: periodId === 'deep_night' ? 'night_hostile_border_prowl_surge' : 'hostile_frontier_patrol',
      activityLabelZh:
        periodId === 'deep_night'
          ? '深夜暗域边境潜袭活跃巡猎'
          : '暗域边疆武装巡弋',
      poseId: periodId === 'deep_night' ? 'stealth_border_prowl' : 'guard_column_march',
      poseAngles:
        periodId === 'deep_night'
          ? NPC_SCHEDULE_POSE_PRESETS.stealth_border_prowl
          : NPC_SCHEDULE_POSE_PRESETS.guard_column_march,
      speedMultiplier: periodId === 'deep_night' ? 1.28 : isNightSurge ? 1.12 : 1.0,
      roamRadiusMultiplier: periodId === 'deep_night' ? 1.42 : 1.0,
      isStationaryWork: false,
      targetAnchorType: 'dark_border_perimeter',
      targetOffset: {
        dx: Number((Math.cos(angleSeed) * (periodId === 'deep_night' ? 6.5 : 2.0)).toFixed(2)),
        dz: Number((Math.sin(angleSeed) * (periodId === 'deep_night' ? 6.5 : 2.0)).toFixed(2)),
      },
    };
  }

  const isStealthBorderScout =
    roleKey === 'crag_ranger' ||
    roleKey === 'road_warden_ranger' ||
    roleKey === 'village_hunter' ||
    roleKey === 'chile_nomad_falconer' ||
    roleKey === 'spore_keeper' ||
    roleKey === 'marsh_beakmask_apothecary' ||
    roleKey.includes('scout') ||
    roleKey.includes('ranger');

  const isGuardOrPatrol =
    Boolean(actor.isRoyalRoadPatrol || actor.isNeutralCaravanEscort || actor.patrolSquadId) ||
    roleKey === 'garrison_guard' ||
    roleKey === 'silver_royal_guard' ||
    roleKey === 'elite_garrison_patrol' ||
    roleKey === 'inquisitor_justiciar' ||
    roleKey === 'greysail_mercenary_halberdier' ||
    roleKey === 'imperial_post_courier' ||
    roleKey.includes('guard') ||
    roleKey.includes('patrol') ||
    roleKey.includes('escort');

  const isGuildStationed =
    bMode === 'guild_porch_station' ||
    bMode === 'guild_forecourt_mentor' ||
    bMode === 'guild_quest_board_duo' ||
    roleKey === 'guild_receptionist' ||
    roleKey === 'guild_mentor';

  const isFarmerOrForager =
    roleKey === 'farmer' ||
    roleKey === 'market_pole_farmer' ||
    roleKey === 'village_woodcutter' ||
    roleKey === 'firewood_woodcutter' ||
    roleKey === 'marsh_punt_herb_gatherer' ||
    roleKey === 'druid_herb_apprentice' ||
    roleKey === 'fisher';

  const isNomadOrShepherd =
    roleKey === 'village_shepherd' ||
    roleKey === 'chile_nomad_robe_elder' ||
    enclaveFac === 'chile_steppe_nomads';

  const isMonasticOrDruid =
    roleKey === 'cloudpeak_ascetic_friar' ||
    roleKey === 'cloudpeak_bell_martial_monk' ||
    roleKey === 'druid_keeper' ||
    roleKey === 'druid_antler_archsage' ||
    roleKey === 'wayside_pilgrim' ||
    enclaveFac === 'cloudpeak_ascetic_monastery' ||
    enclaveFac === 'emerald_druid_circle';

  const isBlacksmithOrArtisan =
    roleKey === 'blacksmith' ||
    roleKey === 'mithril_clockwork_artificer' ||
    roleKey === 'miner';

  const isMerchantOrStallOwner =
    roleKey === 'merchant' ||
    roleKey === 'caravan_trader' ||
    roleKey === 'pack_donkey_peddler' ||
    roleKey === 'highland_camel_caravaneer' ||
    roleKey === 'greysail_freeport_magnate' ||
    roleKey === 'apothecary' ||
    roleKey === 'noble_magnate';

  const isScholarOrArcanist =
    roleKey === 'monastic_scholar' ||
    roleKey === 'royal_academy_scholar' ||
    roleKey === 'academy_arcanist' ||
    roleKey === 'starfall_astrologer' ||
    roleKey === 'mithril_goggle_archivist' ||
    roleKey === 'wandering_arcanist';

  const isBardMinstrel = roleKey === 'royal_minstrel' || roleKey.includes('bard') || roleKey.includes('minstrel');
  const isTavernStaff = roleKey === 'innkeeper' || roleKey === 'tavern_chef';

  // Rain / Snow / Blizzard Automatic Shelter Override for Non-Guard Civilians
  if (
    weather.isPrecipitation &&
    !isGuardOrPatrol &&
    !isStealthBorderScout &&
    !isGuildStationed &&
    periodId !== 'deep_night'
  ) {
    const shelterDist = 2.2 + (hashVal % 3) * 0.65;
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: true,
      isTakingShelter: true,
      isIndoorsRest: false,
      lanternLit: periodId === 'dusk' || weather.isStorm,
      lanternColorHex: 0xffc266,
      activityId: 'weather_colonnade_eaves_shelter',
      activityLabelZh: weather.isSnow
        ? '风雪天气躲入廊檐与酒馆暖炉避寒'
        : '降雨天气奔入柱廊货棚屋檐避雨',
      poseId: 'shelter_under_eaves',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.shelter_under_eaves,
      speedMultiplier: 1.18,
      roamRadiusMultiplier: 0.25,
      isStationaryWork: true,
      targetAnchorType: 'colonnade_eaves_shelter',
      targetOffset: {
        dx: Number((Math.cos(angleSeed + 0.8) * shelterDist).toFixed(2)),
        dz: Number((Math.sin(angleSeed + 0.8) * shelterDist).toFixed(2)),
      },
    };
  }

  // V19 R7-06: Specialized 12 Civic & Commercial Building Multi-Phase Trajectory Override (Dawn / Day / Dusk)
  const specBind = actor.specializedBuildingBinding;
  if (specBind && periodId !== 'deep_night') {
    const specStop =
      periodId === 'dawn'
        ? specBind.dawnStop
        : periodId === 'day'
          ? specBind.daytimeStop
          : periodId === 'dusk'
            ? specBind.duskStop
            : null;
    if (specStop && specStop.targetPos) {
      const presetKey = specStop.schedulePosePresetId || 'day_stroll';
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: Boolean(periodId === 'dusk' || (periodId === 'dawn' && hour < 6.2)),
        lanternColorHex: 0xffb84d,
        activityId: specStop.arrivedRoutineStateId || 'visiting_specialized_building',
        activityLabelZh: specStop.activityLabelZh,
        poseId: presetKey,
        routinePoseId: specStop.arrivedPoseId || presetKey,
        poseAngles: NPC_SCHEDULE_POSE_PRESETS[presetKey] || NPC_SCHEDULE_POSE_PRESETS.day_stroll,
        speedMultiplier: Number(specStop.speedMultiplier ?? 0.84),
        roamRadiusMultiplier: Number(specStop.roamRadiusMultiplier ?? 0.42),
        isStationaryWork: Boolean(specStop.isStationaryWork ?? true),
        targetAnchorType: specStop.targetPos.anchorType || 'specialized_building_counter',
        specializedBuildingId: specStop.buildingId || null,
        specializedBuildingClass: specStop.buildingClassName || null,
        specializedBuildingNameZh: specStop.buildingNameZh || null,
        specializedTargetPos: specStop.targetPos,
        targetOffset: { dx: 0, dz: 0 },
      };
    }
  }

  // Period 1: DAWN (05:30 - 08:30)
  if (periodId === 'dawn') {
    if (isMonasticOrDruid || roleKey === 'monastic_scholar') {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: hour < 6.4,
        lanternColorHex: 0xffd27d,
        activityId: 'dawn_monastery_morning_bell_matins',
        activityLabelZh: '隐修院撞响晨钟与林间早课诵经',
        poseId: 'ring_morning_bell',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.ring_morning_bell,
        speedMultiplier: 0.45,
        roamRadiusMultiplier: 0.55,
        isStationaryWork: true,
        targetAnchorType: 'monastery_bell_courtyard',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 1.8).toFixed(2)), dz: Number((Math.sin(angleSeed) * 1.8).toFixed(2)) },
      };
    }
    if (isNomadOrShepherd || roleKey === 'chile_nomad_falconer') {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: false,
        lanternColorHex: 0xffc266,
        activityId: 'dawn_nomad_herd_out_of_yurts',
        activityLabelZh: '游牧牧民开启毡帐驱畜出牧草甸',
        poseId: 'herd_livestock',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.herd_livestock,
        speedMultiplier: 1.06,
        roamRadiusMultiplier: 1.25,
        isStationaryWork: false,
        targetAnchorType: 'nomad_morning_pasture',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 5.2).toFixed(2)), dz: Number((Math.sin(angleSeed) * 5.2).toFixed(2)) },
      };
    }
    if (isFarmerOrForager) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: hour < 6.2,
        lanternColorHex: 0xffb85c,
        activityId: 'dawn_farmer_push_cart_to_market',
        activityLabelZh: '农夫推独轮粮菜车入市赶集',
        poseId: 'push_cart',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.push_cart,
        speedMultiplier: 0.94,
        roamRadiusMultiplier: 1.15,
        isStationaryWork: false,
        targetAnchorType: 'market_plaza',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 4.4).toFixed(2)), dz: Number((Math.sin(angleSeed) * 4.4).toFixed(2)) },
      };
    }
    if (isMerchantOrStallOwner) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: hour < 6.3,
        lanternColorHex: 0xffc266,
        activityId: 'dawn_stall_owner_pitch_awning',
        activityLabelZh: '集市摊主支起帆布货棚陈列百货',
        poseId: 'pitch_awning',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.pitch_awning,
        speedMultiplier: 0.52,
        roamRadiusMultiplier: 0.5,
        isStationaryWork: true,
        targetAnchorType: 'market_stall_awning',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 2.4).toFixed(2)), dz: Number((Math.sin(angleSeed) * 2.4).toFixed(2)) },
      };
    }
    if (isBlacksmithOrArtisan) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: true,
        lanternColorHex: 0xff7b29,
        activityId: 'dawn_blacksmith_ignite_bellows',
        activityLabelZh: '铁匠拉动风箱生火温炉备锻',
        poseId: 'stoke_forge',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.stoke_forge,
        speedMultiplier: 0.42,
        roamRadiusMultiplier: 0.45,
        isStationaryWork: true,
        targetAnchorType: 'forge_anvil',
        targetOffset: { dx: 1.1, dz: -0.9 },
      };
    }
    if (isGuardOrPatrol || isStealthBorderScout) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: weather.isPrecipitation || hour < 6.2,
        lanternColorHex: 0xffc266,
        activityId: 'dawn_guard_gate_opening_march',
        activityLabelZh: '晨间城门启锁与早班列队换防',
        poseId: 'guard_column_march',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.guard_column_march,
        speedMultiplier: 1.02,
        roamRadiusMultiplier: 1.0,
        isStationaryWork: false,
        targetAnchorType: 'city_gate_highway',
        targetOffset: { dx: 0, dz: 0 },
      };
    }
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: false,
      lanternColorHex: 0xffc266,
      activityId: 'dawn_citizen_morning_errands',
      activityLabelZh: '晨雾苏醒汲水采买早行',
      poseId: 'day_stroll',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.day_stroll,
      speedMultiplier: 0.92,
      roamRadiusMultiplier: 0.9,
      isStationaryWork: false,
      targetAnchorType: 'fountain_well_plaza',
      targetOffset: { dx: Number((Math.cos(angleSeed) * 2.8).toFixed(2)), dz: Number((Math.sin(angleSeed) * 2.8).toFixed(2)) },
    };
  }

  // Period 2: DAYTIME (08:30 - 17:30)
  if (periodId === 'day') {
    if (isBlacksmithOrArtisan) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: false,
        lanternColorHex: 0xff6d00,
        activityId: 'day_blacksmith_hammer_anvil',
        activityLabelZh: '铁匠立于铁砧前挥锤锻打红铁',
        poseId: 'hammer_anvil',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.hammer_anvil,
        speedMultiplier: 0.32,
        roamRadiusMultiplier: 0.35,
        isStationaryWork: true,
        targetAnchorType: 'forge_anvil',
        targetOffset: { dx: 0.85, dz: -0.65 },
      };
    }
    if (isMerchantOrStallOwner) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: false,
        lanternColorHex: 0xffb74d,
        activityId: 'day_merchant_hawking_bargain',
        activityLabelZh: '行商摊主高声吆喝验银议价',
        poseId: 'merchant_hawk',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.merchant_hawk,
        speedMultiplier: 0.45,
        roamRadiusMultiplier: 0.55,
        isStationaryWork: true,
        targetAnchorType: 'market_plaza',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 2.2).toFixed(2)), dz: Number((Math.sin(angleSeed) * 2.2).toFixed(2)) },
      };
    }
    if (isScholarOrArcanist) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: false,
        lanternColorHex: 0x38bdf8,
        activityId: 'day_scholar_inspect_scrolls',
        activityLabelZh: '学者展阅羊皮古卷与校对星盘',
        poseId: 'scholar_read_scroll',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.scholar_read_scroll,
        speedMultiplier: 0.38,
        roamRadiusMultiplier: 0.45,
        isStationaryWork: true,
        targetAnchorType: 'archive_lectern',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 1.9).toFixed(2)), dz: Number((Math.sin(angleSeed) * 1.9).toFixed(2)) },
      };
    }
    if (isGuardOrPatrol) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: weather.isPrecipitation,
        lanternColorHex: 0xffc266,
        activityId: 'day_guard_gate_highway_column_patrol',
        activityLabelZh: '卫兵沿城门与王室国道整队巡逻',
        poseId: 'guard_column_march',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.guard_column_march,
        speedMultiplier: 1.06,
        roamRadiusMultiplier: 1.08,
        isStationaryWork: false,
        targetAnchorType: 'city_gate_highway',
        targetOffset: { dx: 0, dz: 0 },
      };
    }
    if (isNomadOrShepherd) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: false,
        lanternColorHex: 0xffc266,
        activityId: 'day_nomad_pasture_watch',
        activityLabelZh: '白昼草场巡牧与驯鹰瞭望',
        poseId: 'herd_livestock',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.herd_livestock,
        speedMultiplier: 1.0,
        roamRadiusMultiplier: 1.15,
        isStationaryWork: false,
        targetAnchorType: 'nomad_morning_pasture',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 4.5).toFixed(2)), dz: Number((Math.sin(angleSeed) * 4.5).toFixed(2)) },
      };
    }
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: false,
      lanternColorHex: 0xffc266,
      activityId: 'day_town_plaza_bustle',
      activityLabelZh: '白昼街坊忙碌劳作与广场交谈',
      poseId: 'day_stroll',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.day_stroll,
      speedMultiplier: 1.0,
      roamRadiusMultiplier: 1.0,
      isStationaryWork: false,
      targetAnchorType: 'market_plaza',
      targetOffset: { dx: 0, dz: 0 },
    };
  }

  // Period 3: DUSK (17:30 - 21:00)
  if (periodId === 'dusk') {
    if (isBardMinstrel) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: true,
        lanternColorHex: 0xffb84d,
        activityId: 'dusk_bard_lute_chant',
        activityLabelZh: '吟游诗人于篝火酒馆庭院弹奏鲁特琴吟唱史诗',
        poseId: 'bard_strum_lute',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.bard_strum_lute,
        speedMultiplier: 0.35,
        roamRadiusMultiplier: 0.4,
        isStationaryWork: true,
        targetAnchorType: 'tavern_bonfire_plaza',
        targetOffset: { dx: 1.6, dz: 1.4 },
      };
    }
    const isLampLighterWarden =
      roleKey === 'garrison_guard' ||
      roleKey === 'ferryman' ||
      (isGuardOrPatrol && !actor.patrolSquadId && parity === 1);
    if (isLampLighterWarden) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: true,
        lanternColorHex: 0xffa726,
        activityId: 'dusk_warden_light_streetlamps',
        activityLabelZh: '守夜人持火绒长杆沿街逐一点亮街灯与火盆',
        poseId: 'light_streetlamp',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.light_streetlamp,
        speedMultiplier: 0.94,
        roamRadiusMultiplier: 1.15,
        isStationaryWork: false,
        targetAnchorType: 'streetlamp_circuit',
        targetOffset: { dx: Number((Math.cos(angleSeed) * 4.2).toFixed(2)), dz: Number((Math.sin(angleSeed) * 4.2).toFixed(2)) },
      };
    }
    if (isGuardOrPatrol || isStealthBorderScout) {
      return {
        periodId,
        periodLabelZh: periodMeta.labelZh,
        hourOfDay: hour,
        weatherId: weather.weatherId,
        isPrecipitation: weather.isPrecipitation,
        isTakingShelter: false,
        isIndoorsRest: false,
        lanternLit: !isStealthBorderScout,
        lanternColorHex: 0xffb74d,
        activityId: 'dusk_torch_perimeter_watch',
        activityLabelZh: '黄昏提灯巡防城垣与暮色关隘',
        poseId: 'lantern_night_watch',
        poseAngles: NPC_SCHEDULE_POSE_PRESETS.lantern_night_watch,
        speedMultiplier: 1.05,
        roamRadiusMultiplier: 1.12,
        isStationaryWork: false,
        targetAnchorType: 'city_gate_highway',
        targetOffset: { dx: 0, dz: 0 },
      };
    }
    const bonfireRing = 2.4 + (hashVal % 4) * 0.75;
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: true,
      lanternColorHex: 0xffb347,
      activityId: isTavernStaff ? 'dusk_tavern_feast_serving' : 'dusk_tavern_bonfire_gathering',
      activityLabelZh: isTavernStaff
        ? '酒馆掌柜与主厨端上热汤麦酒招待暮归宾客'
        : '居民收工向酒馆庭院与篝火广场聚拢饮酒畅谈',
      poseId: 'tavern_bonfire_gather',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.tavern_bonfire_gather,
      speedMultiplier: 0.78,
      roamRadiusMultiplier: 0.65,
      isStationaryWork: false,
      targetAnchorType: 'tavern_bonfire_plaza',
      targetOffset: {
        dx: Number((Math.cos(angleSeed + 1.4) * bonfireRing).toFixed(2)),
        dz: Number((Math.sin(angleSeed + 1.4) * bonfireRing).toFixed(2)),
      },
    };
  }

  // Period 4: DEEP NIGHT (21:00 - 05:30)
  if (isStealthBorderScout) {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: false,
      lanternColorHex: 0x38bdf8,
      activityId: 'night_dark_border_stealth_scout',
      activityLabelZh: '暗域边境潜行斥候夜间隐蔽高频巡猎',
      poseId: 'stealth_border_prowl',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.stealth_border_prowl,
      speedMultiplier: 1.30,
      roamRadiusMultiplier: 1.45,
      isStationaryWork: false,
      targetAnchorType: 'dark_border_perimeter',
      targetOffset: {
        dx: Number((Math.cos(angleSeed) * 6.8).toFixed(2)),
        dz: Number((Math.sin(angleSeed) * 6.8).toFixed(2)),
      },
    };
  }

  if (isGuardOrPatrol || roleKey === 'ferryman') {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: true,
      lanternColorHex: 0xffb347,
      activityId: 'night_lantern_guard_shift_patrol',
      activityLabelZh: '提灯巡夜卫兵换岗执勤巡视街巷',
      poseId: 'lantern_night_watch',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.lantern_night_watch,
      speedMultiplier: 0.95,
      roamRadiusMultiplier: 1.15,
      isStationaryWork: false,
      targetAnchorType: 'night_watch_circuit',
      targetOffset: { dx: 0, dz: 0 },
    };
  }

  if (isTavernStaff && hour >= 21.0 && hour < 23.0) {
    return {
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: weather.isPrecipitation,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: true,
      lanternColorHex: 0xffb347,
      activityId: 'night_tavern_late_hearth_closing',
      activityLabelZh: '酒馆深夜收拾杯盘看守炉火',
      poseId: 'tavern_bonfire_gather',
      poseAngles: NPC_SCHEDULE_POSE_PRESETS.tavern_bonfire_gather,
      speedMultiplier: 0.4,
      roamRadiusMultiplier: 0.35,
      isStationaryWork: true,
      targetAnchorType: 'tavern_bonfire_plaza',
      targetOffset: { dx: 0.6, dz: 0.6 },
    };
  }

  // Majority of civilians retire home to sleep in deep night
  return {
    periodId,
    periodLabelZh: periodMeta.labelZh,
    hourOfDay: hour,
    weatherId: weather.weatherId,
    isPrecipitation: weather.isPrecipitation,
    isTakingShelter: false,
    isIndoorsRest: true,
    lanternLit: false,
    lanternColorHex: 0xffb347,
    activityId: 'night_civilian_home_rest',
    activityLabelZh: '深夜平民归家闭户安寝歇息',
    poseId: 'indoors_rest_sleep',
    poseAngles: NPC_SCHEDULE_POSE_PRESETS.indoors_rest_sleep,
    speedMultiplier: 0.75,
    roamRadiusMultiplier: 0.12,
    isStationaryWork: true,
    targetAnchorType: 'home_quarters',
    targetOffset: { dx: 0, dz: 0 },
  };
}

/**
 * Drives real-time 3D limb posture & warm night-watch lantern illumination on any instantiated NPC rig.
 */
export const NPC_SIMULATION_LOD_TIERS = Object.freeze({
  combat_active: Object.freeze({
    id: 'combat_active',
    minDistM: 0,
    maxDistM: 20.0,
    thinkHz: 30,
    moveHz: 60,
    animHz: 60,
    thinkIntervalSec: 1 / 30,
    moveIntervalSec: 1 / 60,
    animIntervalSec: 1 / 60,
    fullSkeletalAnim: true,
    simplifiedRigidPose: false,
    enablePairwiseSeparation: true,
  }),
  near: Object.freeze({
    id: 'near',
    minDistM: 0,
    maxDistM: 20.0,
    thinkHz: 10,
    moveHz: 20,
    animHz: 30,
    thinkIntervalSec: 1 / 10,
    moveIntervalSec: 1 / 20,
    animIntervalSec: 1 / 30,
    fullSkeletalAnim: true,
    simplifiedRigidPose: false,
    enablePairwiseSeparation: true,
  }),
  transition: Object.freeze({
    id: 'transition',
    minDistM: 20.0,
    maxDistM: 50.0,
    thinkHz: 4,
    moveHz: 8,
    animHz: 15,
    thinkIntervalSec: 1 / 4,
    moveIntervalSec: 1 / 8,
    animIntervalSec: 1 / 15,
    fullSkeletalAnim: true,
    simplifiedRigidPose: false,
    enablePairwiseSeparation: true,
  }),
  far: Object.freeze({
    id: 'far',
    minDistM: 50.0,
    maxDistM: 105.0,
    thinkHz: 1,
    moveHz: 2,
    animHz: 6,
    thinkIntervalSec: 1.0,
    moveIntervalSec: 0.5,
    animIntervalSec: 1 / 6,
    fullSkeletalAnim: false,
    simplifiedRigidPose: true,
    enablePairwiseSeparation: false,
  }),
  dormant: Object.freeze({
    id: 'dormant',
    minDistM: 105.0,
    maxDistM: Infinity,
    thinkHz: 0,
    moveHz: 0,
    animHz: 0,
    thinkIntervalSec: Infinity,
    moveIntervalSec: Infinity,
    animIntervalSec: Infinity,
    fullSkeletalAnim: false,
    simplifiedRigidPose: false,
    enablePairwiseSeparation: false,
    eventDrivenScheduleAndAnalyticRoute: true,
  }),
});

let _LAST_ACTIVE_PATROL_SOLVER = null;

function _detectProtectedQuestMerchantOrStoryNpc(actorLike) {
  if (!actorLike || typeof actorLike !== 'object') return false;
  return Boolean(
    actorLike.questId ||
      actorLike.questIds ||
      actorLike.questHooks ||
      actorLike.isQuestNpc ||
      actorLike.isQuestGiver ||
      actorLike.questRole ||
      actorLike.bountyBoardRole ||
      actorLike.merchantId ||
      actorLike.physicalMerchantArchetypeId ||
      actorLike.onSiteInteractionRole ||
      actorLike.isMerchant ||
      actorLike.isHireableForLeasedPremises ||
      (Array.isArray(actorLike.tradeGoods) && actorLike.tradeGoods.length > 0) ||
      (Array.isArray(actorLike.shopInventory) && actorLike.shopInventory.length > 0) ||
      actorLike.isStoryNpc ||
      actorLike.isRecurringCast ||
      actorLike.sagaThreadId ||
      actorLike.behaviorMode === 'guild_porch_station' ||
      actorLike.behaviorMode === 'guild_forecourt_mentor' ||
      actorLike.behaviorMode === 'guild_quest_board_duo'
  );
}

export function applyNpcSchedulePoseAndLighting3D(
  meshOrGroup,
  scheduleState,
  elapsedSec = 0,
  solverEntry = null,
  animOptions = null
) {
  if (!meshOrGroup || !scheduleState) return;
  const ud = meshOrGroup.userData || (meshOrGroup.userData = {});
  const simplifiedRigid = Boolean(animOptions && animOptions.simplifiedRigidPose === true);

  if (!ud._scheduleRigScanned) {
    ud._scheduleRigScanned = true;
    const joints = { leftArm: null, rightArm: null, head: null, torso: null };
    if (typeof meshOrGroup.traverse === 'function') {
      meshOrGroup.traverse((child) => {
        if (!child || child === meshOrGroup) return;
        const nm = String(child.name || '').toLowerCase();
        if (!joints.leftArm && (nm.includes('leftarm') || nm.includes('left_arm') || nm === 'l_arm' || nm === 'arm_l')) {
          joints.leftArm = child;
        } else if (!joints.rightArm && (nm.includes('rightarm') || nm.includes('right_arm') || nm === 'r_arm' || nm === 'arm_r')) {
          joints.rightArm = child;
        } else if (!joints.head && (nm === 'head' || nm.includes('head_pivot'))) {
          joints.head = child;
        } else if (!joints.torso && (nm === 'torso' || nm.includes('upper_body') || nm === 'chest')) {
          joints.torso = child;
        }
      });
    }
    ud._scheduleRigJoints = joints;
  }

  const pose = scheduleState.poseAngles || NPC_SCHEDULE_POSE_PRESETS.day_stroll;
  const joints = ud._scheduleRigJoints || {};

  if (simplifiedRigid) {
    if (joints.torso?.rotation) joints.torso.rotation.x = pose.torsoPitch || 0;
    if (joints.head?.rotation) joints.head.rotation.x = pose.headPitch || 0;
    if (joints.rightArm?.rotation) joints.rightArm.rotation.x = pose.rightArmPitch || -0.2;
    if (joints.leftArm?.rotation) joints.leftArm.rotation.x = pose.leftArmPitch || -0.2;
    ud.activeLodAnimMode = 'simplified_rigid';
  } else {
    const phaseOffset = solverEntry ? (solverEntry.seedParity * 1.7 + (solverEntry.homeX % 3.14)) : 0;
    const wave = Math.sin(elapsedSec * (pose.animFreq || 2.0) + phaseOffset);
    const pulse = Math.max(0, wave);

    if (joints.torso?.rotation) {
      joints.torso.rotation.x = (pose.torsoPitch || 0) + wave * (pose.animAmp || 0.08) * 0.22;
    }
    if (joints.head?.rotation) {
      joints.head.rotation.x = (pose.headPitch || 0) + wave * 0.04;
    }
    if (joints.rightArm?.rotation) {
      const strikeDelta =
        scheduleState.poseId === 'hammer_anvil' || scheduleState.poseId === 'skirmish_melee_strike'
          ? pulse * (pose.animAmp || 0.45)
          : wave * (pose.animAmp || 0.12);
      joints.rightArm.rotation.x = (pose.rightArmPitch || -0.2) + strikeDelta;
    }
    if (joints.leftArm?.rotation) {
      joints.leftArm.rotation.x = (pose.leftArmPitch || -0.2) - wave * (pose.animAmp || 0.12) * 0.65;
    }

    const resolvedV19ActionId = resolveV19ActionStateForSchedule(scheduleState, solverEntry?.ref || ud);
    if (resolvedV19ActionId && meshOrGroup.userData?.rig) {
      const blender = getOrCreateCharacterPoseBlender(meshOrGroup, {
        initialActionId: resolvedV19ActionId,
        enableLifeProps: true,
      });
      const stepDt = clampScalar(Number(animOptions?.animDt ?? 0.032) || 0.032, 0.001, 0.25);
      if (blender) {
        blender.transitionTo(resolvedV19ActionId);
        blender.update(stepDt, elapsedSec);
      } else {
        applyCharacterActionPose3D(meshOrGroup, resolvedV19ActionId, elapsedSec, 1.0, { enableLifeProps: true });
      }
      ud.activeV19ActionPoseId = resolvedV19ActionId;
    }
    ud.activeLodAnimMode = 'full_skeletal';
  }

  if (scheduleState.lanternLit) {
    if (!ud._nightWatchLanternOrb) {
      const mats = _getV16SharedVoxelMaterials(meshOrGroup.userData?.rig || null);
      const lanternGroup = _buildCachedKitPartMesh(
        'v19_night_watch_storm_lantern',
        0.028,
        { x: -3 * 0.028, y: 0, z: -3 * 0.028 },
        mats,
        () => {
          const { vol, box } = _createVoxelPen(7, 10, 7);
          box(1, 0, 1, 5, 1, 5, _DARK_IRON, MAT_METAL);
          box(2, 2, 2, 4, 6, 4, 0xffb347, MAT_EMISSIVE);
          box(1, 7, 1, 5, 8, 5, _ANTIQUE_BRASS, MAT_METAL);
          box(2, 8, 3, 4, 9, 3, _DARK_IRON, MAT_METAL);
          return vol;
        }
      );
      lanternGroup.name = 'npc_schedule_lantern_glow';
      lanternGroup.position.set(0.36, 1.04, 0.24);
      meshOrGroup.add(lanternGroup);
      ud._nightWatchLanternOrb = lanternGroup;
    }
    ud._nightWatchLanternOrb.visible = true;
  } else if (ud._nightWatchLanternOrb) {
    ud._nightWatchLanternOrb.visible = false;
  }

  ud.activeScheduleId = scheduleState.activityId;
  ud.activePoseId = scheduleState.poseId;
  ud.isIndoorsRest = Boolean(scheduleState.isIndoorsRest);
  ud.isTakingShelter = Boolean(scheduleState.isTakingShelter);
}

/**
 * 4-Tier Distance-Scheduled, Phase-Staggered & Spatial-Height-Cached Patrol & Life Solver
 * for Continent Townsfolk NPCs, Quest/Merchant Cast, Royal/Neutral Road Patrols & Caravans.
 */
export class NpcAndCaravanPatrolSolver3D {
  constructor(options = {}) {
    this.seed = String(options.seed || 'CINDER-7042-GORGE');
    this.macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(this.seed);
    this.getWalkableY = typeof options.getWalkableY === 'function' ? options.getWalkableY : null;
    this.extraObstacles = Array.isArray(options.extraObstacles) ? options.extraObstacles : null;
    this.cellSize = Math.max(3.8, Number(options.cellSize ?? 4.2));
    this.rng = createCausalRng(`${this.seed}::npc_patrol_solver_v13`);

    this.disableDistanceLod = Boolean(options.disableDistanceLod);
    this.disableGroundCache = Boolean(options.disableGroundCache);
    this.strictDuplicateTick = Boolean(options.strictDuplicateTick);
    this.lastFrameId = null;

    const initFocusX = options.focusX ?? options.focusPos?.x ?? options.playerPos?.x ?? 0;
    const initFocusZ = options.focusZ ?? options.focusPos?.z ?? options.playerPos?.z ?? 5;
    this.focusX = Number.isFinite(Number(initFocusX)) ? Number(initFocusX) : 0;
    this.focusZ = Number.isFinite(Number(initFocusZ)) ? Number(initFocusZ) : 5;

    this._groundCache =
      options.groundCache instanceof GroundHeightAndSlopeSpatialCache
        ? options.groundCache
        : new GroundHeightAndSlopeSpatialCache({
            cellSizeM: Number(options.groundCacheCellM ?? 0.5),
            enabled: !this.disableGroundCache,
          });

    this.doorways = Array.isArray(options.doorways) ? [...options.doorways] : [];
    this.localAvoidance =
      options.localAvoidance instanceof LocalAvoidanceSolver
        ? options.localAvoidance
        : new LocalAvoidanceSolver({
            cellSizeM: 2.0,
            maxVerticalSeparationM: Number(options.maxVerticalSeparationM ?? 1.20),
            constraintIterations: 3,
            canOccupy: (agent, wx, wz) => {
              if (agent && agent._isPlayerAvoidanceAnchor) return true;
              return this._canOccupy(agent, wx, wz);
            },
          });
    this._playerAvoidanceAnchor = {
      id: '__player_avoidance_anchor__',
      _isPlayerAvoidanceAnchor: true,
      fixed: true,
      priority: AVOIDANCE_PRIORITY.PLAYER,
      invMass: 0,
      x: this.focusX,
      y: 6.0,
      z: this.focusZ,
      vx: 0,
      vz: 0,
      radius: HUMANOID_CAPSULE_RADIUS_M,
      softMargin: 0.28,
      floorId: Number(options.activeFloor ?? 0),
      activeFloor: Number(options.activeFloor ?? 0),
      domainId: 0,
    };

    this.actors = [];
    this.actorById = new Map();
    this._grid = new Map();
    this._elapsed = 0;
    this.hourOfDay = normalizeNpcScheduleHour(options.hourOfDay ?? 12.0);
    this.weatherInfo = normalizeNpcWeatherState(options.weatherState ?? 'clear');
    this.weatherState = this.weatherInfo.weatherId;
    this._lastEvaluatedPeriodKey = '';
    this._scheduleRefreshTimer = 0;

    this._lifeRoutineAccumDt = 0;
    this._lifeRoutineInitialized = false;
    this._cachedRoutineById = new Map();
    this._skirmishAccumDt = 0;
    this._skirmishesInitialized = false;

    this.friendlyPatrolSquads = [];
    this.hostilePatrolSquads = [];
    this.patrolSquadById = new Map();
    this.activeRoadSkirmishes = new Map();
    this.resolvedSkirmishes = [];
    this._skirmishSeq = 1;
    this.activeFloor = Number(options.activeFloor ?? 0);
    this.meshStreamGroup = options.meshStreamGroup || options.sceneGroup || options.parentGroup || null;
    this.streamLoadRadiusM = Math.max(12.0, Number(options.streamLoadRadiusM ?? options.activeRadiusM ?? 96.0));
    this.streamUnloadRadiusM = Math.max(
      this.streamLoadRadiusM + 18.0,
      Number(options.streamUnloadRadiusM ?? this.streamLoadRadiusM + 32.0)
    );
    this._sculptorOption = options.sculptor || null;
    this.lifeRoutineDirector = new NpcDailyLifeRoutineDirector({
      seed: `${this.seed}::v19_life_routine`,
    });

    this._telemetry = this._createEmptyTelemetry();
    this._bootstrapGroundQueries = null;

    if (Array.isArray(options.actors)) {
      for (let i = 0; i < options.actors.length; i++) {
        this.registerActor(options.actors[i]);
      }
    }
    this._refreshAllActorSchedules(true);

    this._bootstrapGroundQueries = this._groundCache.getStatsSnapshot();
    this._groundCache.resetStats();
    _LAST_ACTIVE_PATROL_SOLVER = this;
  }

  _createEmptyTelemetry() {
    return {
      framesUpdated: 0,
      duplicateTicksSkipped: 0,
      tierCounts: {
        combat_active: 0,
        near: 0,
        transition: 0,
        far: 0,
        dormant: 0,
      },
      stepCounts: {
        think: 0,
        move: 0,
        anim: 0,
        fullSkeletalAnimUpdates: 0,
        simplifiedRigidPoseUpdates: 0,
        dormantAnalyticUpdates: 0,
        dormantSkeletalUpdates: 0,
        reentryGroundSnaps: 0,
      },
      thinkByTier: { combat_active: 0, near: 0, transition: 0, far: 0, dormant: 0 },
      moveByTier: { combat_active: 0, near: 0, transition: 0, far: 0, dormant: 0 },
      animByTier: { combat_active: 0, near: 0, transition: 0, far: 0, dormant: 0 },
      maxThinkWakeupsInSingleFrame: 0,
      maxMoveWakeupsInSingleFrame: 0,
      maxAnimWakeupsInSingleFrame: 0,
      frameThinkWakeupsHistory: [],
      frameMoveWakeupsHistory: [],
    };
  }

  resetSimulationTelemetry() {
    this._telemetry = this._createEmptyTelemetry();
    this._groundCache.resetStats();
    this.localAvoidance.resetTelemetry();
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      a.thinkCount = 0;
      a.moveCount = 0;
      a.animCount = 0;
      a.skeletalUpdateCount = 0;
      a.reentrySnapCount = 0;
    }
  }

  getSimulationTelemetry() {
    let protectedCount = 0;
    for (let i = 0; i < this.actors.length; i++) {
      if (this.actors[i].isProtectedNarrativeOrMerchantNpc) protectedCount += 1;
    }
    return {
      contractVersion: 1,
      totalActors: this.actors.length,
      protectedNarrativeOrMerchantActors: protectedCount,
      focusPos: { x: this.focusX, z: this.focusZ, activeFloor: this.activeFloor },
      disableDistanceLod: this.disableDistanceLod,
      disableGroundCache: this.disableGroundCache,
      framesUpdated: this._telemetry.framesUpdated,
      duplicateTicksSkipped: this._telemetry.duplicateTicksSkipped,
      lastFrameId: this.lastFrameId,
      tierCounts: { ...this._telemetry.tierCounts },
      stepCounts: { ...this._telemetry.stepCounts },
      thinkByTier: { ...this._telemetry.thinkByTier },
      moveByTier: { ...this._telemetry.moveByTier },
      animByTier: { ...this._telemetry.animByTier },
      maxThinkWakeupsInSingleFrame: this._telemetry.maxThinkWakeupsInSingleFrame,
      maxMoveWakeupsInSingleFrame: this._telemetry.maxMoveWakeupsInSingleFrame,
      maxAnimWakeupsInSingleFrame: this._telemetry.maxAnimWakeupsInSingleFrame,
      frameThinkWakeupsHistory: [...this._telemetry.frameThinkWakeupsHistory],
      frameMoveWakeupsHistory: [...this._telemetry.frameMoveWakeupsHistory],
      groundQueries: this._groundCache.getStatsSnapshot(),
      localAvoidance: this.localAvoidance.getTelemetry(),
      bootstrapGroundQueries: this._bootstrapGroundQueries,
    };
  }

  invalidateGroundCache(regionOrRevision = null) {
    const res = this._groundCache.invalidate(regionOrRevision);
    const bounds = res.bounds || null;
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (!bounds) {
        a._groundDirty = true;
      } else if (
        (bounds.floorId === null || a.activeFloor === bounds.floorId) &&
        a.x >= bounds.minX - 1.5 &&
        a.x <= bounds.maxX + 1.5 &&
        a.z >= bounds.minZ - 1.5 &&
        a.z <= bounds.maxZ + 1.5
      ) {
        a._groundDirty = true;
      }
    }
    return res;
  }

  _sampleGroundCached(wx, wz, floorId = 0) {
    return this._groundCache.sampleCell(this.macroGraph, wx, wz, floorId, this.getWalkableY);
  }

  registerCollisionObstacle(obstacleSpec) {
    return registerCollisionObstacle(obstacleSpec);
  }

  registerActor(actorLike) {
    if (!actorLike || typeof actorLike !== 'object') return null;
    const pos = actorLike.worldPos || actorLike.position || actorLike;
    const rawX = Number(pos.x ?? 0);
    const rawZ = Number(pos.z ?? 0);
    const radius = Number(
      actorLike.radius ??
        actorLike.capsuleRadius ??
        resolveActorCapsuleRadius(actorLike.occupationId || actorLike.variantId || actorLike.archetype, actorLike.stature || actorLike)
    );
    const actorFloor = Number(actorLike.activeFloor ?? actorLike.floorNumber ?? this.activeFloor ?? 0);
    const isSubterraneanActor = actorFloor > 0 || actorLike.spatialLayer?.startsWith?.('underdark');
    const safe = isSubterraneanActor
      ? {
          x: Number(rawX.toFixed(2)),
          y: Number((Number.isFinite(Number(pos.y)) ? Number(pos.y) : -28.0 * actorFloor).toFixed(2)),
          z: Number(rawZ.toFixed(2)),
          relocated: false,
        }
      : resolveSafeActorSpawnPosition(rawX, rawZ, {
          macroGraph: this.macroGraph,
          getWalkableY: this.getWalkableY,
          groundCache: this._groundCache,
          activeFloor: actorFloor,
          candidateY: Number.isFinite(Number(actorLike.elevatedDeckY))
            ? Number(actorLike.elevatedDeckY)
            : (Number.isFinite(Number(pos.y)) ? Number(pos.y) : undefined),
          domainId: Number.isInteger(actorLike.domainId) ? actorLike.domainId : 0,
          extraObstacles: this.extraObstacles,
          corridorBox: actorLike.corridorBox || null,
          radius,
          existingActors: this.actors,
          seed: this.seed,
        });
    if (!isSubterraneanActor && Number.isFinite(Number(actorLike.elevatedDeckY))) {
      safe.y = Number(Number(actorLike.elevatedDeckY).toFixed(2));
    }

    const isCaravan = radius >= 1.2 || Boolean(actorLike.isCaravanWagon);
    const isPackCamel = Boolean(actorLike.isPackCamel);
    const waypoints = Array.isArray(actorLike.patrolWaypoints) && actorLike.patrolWaypoints.length >= 2
      ? actorLike.patrolWaypoints.map((wp) => ({ x: Number(wp.x), z: Number(wp.z) }))
      : null;
    const firstWp = waypoints ? waypoints[1 % waypoints.length] : null;

    const entityId = String(actorLike.id || `actor_${this.actors.length + 1}`);
    const mixPhase = (tag) => {
      let h = hashStringFNV1a(tag);
      h ^= h >>> 16;
      h = Math.imul(h, 0x85ebca6b) >>> 0;
      h ^= h >>> 13;
      h = Math.imul(h, 0xc2b2ae35) >>> 0;
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
    const phaseOffset = mixPhase(entityId);
    const movePhaseOffset = mixPhase(`${entityId}::move`);
    const animPhaseOffset = mixPhase(`${entityId}::anim`);

    const initDistM = Math.hypot(safe.x - this.focusX, safe.z - this.focusZ);
    const initTier = this.disableDistanceLod
      ? NPC_SIMULATION_LOD_TIERS.combat_active
      : initDistM <= 20.0
        ? NPC_SIMULATION_LOD_TIERS.near
        : initDistM <= 50.0
          ? NPC_SIMULATION_LOD_TIERS.transition
          : initDistM <= 105.0
            ? NPC_SIMULATION_LOD_TIERS.far
            : NPC_SIMULATION_LOD_TIERS.dormant;

    const entry = {
      id: entityId,
      ref: actorLike,
      isCaravanWagon: isCaravan,
      isPackCamel,
      isProtectedNarrativeOrMerchantNpc: _detectProtectedQuestMerchantOrStoryNpc(actorLike),
      behaviorMode: String(actorLike.behaviorMode || (waypoints ? 'boulevard_stroll' : 'free_roam')),
      guildIdlePose: actorLike.guildIdlePose || null,
      lookAtTarget: actorLike.lookAtTarget || null,
      stationYaw: Number.isFinite(Number(actorLike.yaw)) ? Number(actorLike.yaw) : null,
      conversePartnerId: actorLike.conversePartnerId || null,
      formationLeaderId: actorLike.formationLeaderId || null,
      formationLateralM: Number(actorLike.formationLateralM ?? 0),
      formationBackM: Number(actorLike.formationBackM ?? 0),
      corridorBox: actorLike.corridorBox || null,
      patrolWaypoints: waypoints,
      waypointIdx: waypoints ? 1 % waypoints.length : 0,
      waypointDir: 1,
      pauseTimer: Number(actorLike.initialPauseSec ?? 0),
      activityState: 'strolling',
      radius,
      capsuleRadius: radius,
      elevatedDeckY: Number.isFinite(Number(actorLike.elevatedDeckY)) ? Number(actorLike.elevatedDeckY) : null,
      homeX: safe.x,
      homeY: safe.y,
      homeZ: safe.z,
      prevSafeX: safe.x,
      prevSafeZ: safe.z,
      x: safe.x,
      y: safe.y,
      z: safe.z,
      vx: 0,
      vz: 0,
      yaw: Number(actorLike.yaw ?? (firstWp ? Math.atan2(firstWp.x - safe.x, firstWp.z - safe.z) : this.rng.nextFloat() * Math.PI * 2)),
      pitch: 0,
      speed: Number(actorLike.patrolSpeed ?? (isCaravan ? 1.85 : isPackCamel ? 1.75 : 1.38)),
      roamRadius: Number(actorLike.roamRadius ?? (isCaravan ? 9.0 : 4.8)),
      roamTargetX: firstWp ? firstWp.x : safe.x,
      roamTargetZ: firstWp ? firstWp.z : safe.z,
      stateTimer: 1.2 + this.rng.nextFloat() * 2.8,
      seedParity: this.actors.length & 1,
      baseSpeed: Number(actorLike.patrolSpeed ?? (isCaravan ? 1.85 : isPackCamel ? 1.75 : 1.38)),
      baseRoamRadius: Number(actorLike.roamRadius ?? (isCaravan ? 9.0 : 4.8)),
      scheduleState: null,
      scheduleAnchorX: safe.x,
      scheduleAnchorZ: safe.z,
      _activeScheduleGoal: null,
      patrolSquadId: actorLike.patrolSquadId || null,
      patrolAlignment: actorLike.patrolAlignment || (actorLike.isHostile ? 'hostile' : null),
      skirmishId: null,
      skirmishLockState: null,
      skirmishGoalX: null,
      skirmishGoalZ: null,
      skirmishFaceYaw: null,
      _lastSkirmishProbeX: null,
      _lastSkirmishProbeZ: null,
      _lastRoutineTargetX: null,
      _lastRoutineTargetZ: null,

      phaseOffset,
      movePhaseOffset,
      animPhaseOffset,
      distanceToFocusM: initDistM,
      lodTier: initTier.id,
      lastThinkAt: this._elapsed,
      lastMoveAt: this._elapsed,
      lastAnimAt: this._elapsed,
      nextThinkAt: Number.isFinite(initTier.thinkIntervalSec)
        ? this._elapsed + phaseOffset * initTier.thinkIntervalSec
        : Infinity,
      nextMoveAt: Number.isFinite(initTier.moveIntervalSec)
        ? this._elapsed + movePhaseOffset * initTier.moveIntervalSec
        : Infinity,
      nextAnimAt: Number.isFinite(initTier.animIntervalSec)
        ? this._elapsed + animPhaseOffset * initTier.animIntervalSec
        : Infinity,
      _lastAnalyticUpdateAt: this._elapsed,
      _nextAnalyticUpdateAt: this._elapsed + phaseOffset * 1.5,
      _wasDormant: initTier.id === 'dormant',
      _needsReentryGrounding: false,
      _groundDirty: false,
      lastUpdatedFrameId: null,
      thinkCount: 0,
      moveCount: 0,
      animCount: 0,
      skeletalUpdateCount: 0,
      reentrySnapCount: 0,
    };

    entry.activeFloor = actorFloor;
    entry.floorId = actorFloor;
    entry.domainId = Number.isInteger(actorLike.domainId) ? actorLike.domainId : (isSubterraneanActor ? 1 : 0);
    entry.priority = entry.isProtectedNarrativeOrMerchantNpc
      ? AVOIDANCE_PRIORITY.STORY_STATIONED
      : AVOIDANCE_PRIORITY.NORMAL_NPC;
    entry.isSubterraneanActor = isSubterraneanActor;
    if (!actorLike.isHostile && !isCaravan && !isPackCamel && !actorLike.isPackDonkey && !actorLike.isPostHorse) {
      ensureNpcCausalLifeBindings(actorLike, {
        centerPos: { x: safe.x, y: safe.y, z: safe.z },
        activeFloor: actorFloor,
      });
      if (actorLike.lifePersona) {
        this.lifeRoutineDirector.registerNpcPersona(actorLike.lifePersona);
        const rtState = this.lifeRoutineDirector._runtimeStates?.get?.(actorLike.lifePersona.npcId);
        if (rtState && rtState.position) {
          rtState.position.x = entry.x;
          rtState.position.y = entry.y;
          rtState.position.z = entry.z;
        }
      }
      registerLiveInteractiveNpc(actorLike);
      if (_detectProtectedQuestMerchantOrStoryNpc(actorLike)) {
        entry.isProtectedNarrativeOrMerchantNpc = true;
      }
    }
    entry.scheduleState = evaluateNpcDailySchedule(actorLike, this.hourOfDay, this.weatherState);
    if (initTier.id === 'dormant') {
      this._resolveScheduleAnchorAnalyticOnly(entry);
    } else {
      this._resolveValidatedScheduleAnchor(entry);
    }
    this._syncActorBackref(entry);
    this.actors.push(entry);
    this.actorById.set(entry.id, entry);
    return entry;
  }

  _syncActorBackref(entry) {
    const ref = entry.ref;
    if (!ref) return;
    ref.radius = entry.radius;
    ref.capsuleRadius = entry.radius;
    ref.activityState = entry.activityState;
    ref.yaw = entry.yaw;
    ref.lodTier = entry.lodTier;
    if (entry.scheduleState) {
      ref.scheduleState = entry.scheduleState;
      ref.dailyPeriodId = entry.scheduleState.periodId;
      ref.dailyActivityId = entry.scheduleState.activityId;
      ref.dailyActivityLabelZh = entry.scheduleState.activityLabelZh;
      ref.lanternLit = Boolean(entry.scheduleState.lanternLit);
      ref.isTakingShelter = Boolean(entry.scheduleState.isTakingShelter);
      ref.isIndoorsRest = Boolean(entry.scheduleState.isIndoorsRest);
    }
    if (entry.skirmishLockState) {
      ref.skirmishState = entry.skirmishLockState;
      ref.activeSkirmishId = entry.skirmishId;
    } else if (ref.skirmishState) {
      ref.skirmishState = null;
      ref.activeSkirmishId = null;
    }
    if (ref.worldPos && typeof ref.worldPos === 'object') {
      ref.worldPos.x = Number(entry.x.toFixed(3));
      ref.worldPos.y = Number(entry.y.toFixed(3));
      ref.worldPos.z = Number(entry.z.toFixed(3));
    }
    if (ref.position && typeof ref.position === 'object') {
      ref.position.x = Number(entry.x.toFixed(3));
      ref.position.y = Number(entry.y.toFixed(3));
      ref.position.z = Number(entry.z.toFixed(3));
    }
    if (typeof ref.x === 'number' && typeof ref.z === 'number') {
      ref.x = entry.x;
      ref.y = entry.y;
      ref.z = entry.z;
    }
    if (ref.mesh?.position && entry.lodTier !== 'dormant') {
      ref.mesh.position.set(entry.x, entry.y, entry.z);
      if (ref.mesh.rotation) {
        ref.mesh.rotation.y = entry.yaw;
      }
    }
  }

  _canOccupy(entry, wx, wz) {
    if (entry.isSubterraneanActor) {
      return !queryAllObstacleHit(wx, wz, entry.radius, this.extraObstacles);
    }
    const worldLim = EXPANDED_CONTINENT_ACTOR_BOUND_M;
    if (wx < -worldLim || wx > worldLim || wz < -worldLim || wz > worldLim) return false;
    const radius = entry.radius;
    if (isInsideSunbendHomesteadZone(wx, wz, radius + 0.05)) return false;
    if (queryAllObstacleHit(wx, wz, radius, this.extraObstacles)) return false;
    if (isMacroWallBlockedWithRadius(this.macroGraph, wx, wz, radius)) return false;

    const occ = this._groundCache.queryOccupyTerrain(
      this.macroGraph,
      wx,
      wz,
      entry.activeFloor || 0,
      this.getWalkableY,
      0.78
    );
    return occ.occupiable;
  }

  _pickNextTarget(entry) {
    const clampLim = entry.isSubterraneanActor ? 4096 : (EXPANDED_CONTINENT_ACTOR_BOUND_M - 4);
    if (Array.isArray(entry.patrolWaypoints) && entry.patrolWaypoints.length >= 2) {
      let nextIdx = entry.waypointIdx + entry.waypointDir;
      if (nextIdx >= entry.patrolWaypoints.length || nextIdx < 0) {
        entry.waypointDir *= -1;
        nextIdx = clampScalar(entry.waypointIdx + entry.waypointDir, 0, entry.patrolWaypoints.length - 1);
      }
      entry.waypointIdx = nextIdx;
      const wp = entry.patrolWaypoints[entry.waypointIdx];
      entry.roamTargetX = clampScalar(wp.x, -clampLim, clampLim);
      entry.roamTargetZ = clampScalar(wp.z, -clampLim, clampLim);
      entry.stateTimer = 3.5 + this.rng.nextFloat() * 3.5;

      if (
        (entry.behaviorMode === 'plaza_converse_stroll' || entry.behaviorMode === 'boulevard_stroll') &&
        !entry.isCaravanWagon &&
        !entry.isPackCamel &&
        this.rng.nextFloat() < (entry.conversePartnerId ? 0.55 : 0.25)
      ) {
        entry.pauseTimer = 1.4 + this.rng.nextFloat() * 1.6;
      }
      return;
    }

    if (entry.corridorBox) {
      const cb = entry.corridorBox;
      entry.roamTargetX = clampScalar(cb.minX + this.rng.nextFloat() * Math.max(0.2, cb.maxX - cb.minX), -clampLim, clampLim);
      entry.roamTargetZ = clampScalar(cb.minZ + this.rng.nextFloat() * Math.max(0.2, cb.maxZ - cb.minZ), -clampLim, clampLim);
      entry.stateTimer = 2.4 + this.rng.nextFloat() * 3.2;
      return;
    }

    const ang = this.rng.nextFloat() * Math.PI * 2;
    const dist = 1.4 + this.rng.nextFloat() * entry.roamRadius;
    entry.roamTargetX = clampScalar(entry.homeX + Math.cos(ang) * dist, -clampLim, clampLim);
    entry.roamTargetZ = clampScalar(entry.homeZ + Math.sin(ang) * dist, -clampLim, clampLim);
    entry.stateTimer = 2.2 + this.rng.nextFloat() * 3.4;
  }

  _resolveScheduleAnchorAnalyticOnly(entry) {
    const clampLim = entry.isSubterraneanActor ? 4096 : (EXPANDED_CONTINENT_ACTOR_BOUND_M - 6);
    const sched = entry.scheduleState;
    const ref = entry.ref || {};
    if (ref.homeAnchor && ref.workAnchor && ref.leisureAnchor && ref.shelterAnchor && sched) {
      let chosenAnchor = ref.workAnchor;
      if (sched.isTakingShelter) chosenAnchor = ref.shelterAnchor;
      else if (sched.isIndoorsRest) chosenAnchor = ref.homeAnchor;
      else if (sched.specializedTargetPos) chosenAnchor = sched.specializedTargetPos;
      else if (sched.periodId === 'dusk') chosenAnchor = ref.leisureAnchor;
      else if (sched.periodId === 'dawn') chosenAnchor = this.hourOfDay < 6.4 ? ref.homeAnchor : ref.workAnchor;
      entry.scheduleAnchorX = clampScalar(Number(chosenAnchor.x ?? entry.homeX), -clampLim, clampLim);
      entry.scheduleAnchorZ = clampScalar(Number(chosenAnchor.z ?? entry.homeZ), -clampLim, clampLim);
      entry._needsReentryGrounding = true;
      return;
    }
    if (!sched || !sched.targetOffset || (sched.targetOffset.dx === 0 && sched.targetOffset.dz === 0)) {
      entry.scheduleAnchorX = entry.homeX;
      entry.scheduleAnchorZ = entry.homeZ;
      return;
    }
    entry.scheduleAnchorX = clampScalar(entry.homeX + sched.targetOffset.dx, -clampLim, clampLim);
    entry.scheduleAnchorZ = clampScalar(entry.homeZ + sched.targetOffset.dz, -clampLim, clampLim);
    entry._needsReentryGrounding = true;
  }

  _resolveValidatedScheduleAnchor(entry) {
    const clampLim = entry.isSubterraneanActor ? 4096 : (EXPANDED_CONTINENT_ACTOR_BOUND_M - 6);
    const sched = entry.scheduleState;
    const ref = entry.ref || {};
    if (ref.homeAnchor && ref.workAnchor && ref.leisureAnchor && ref.shelterAnchor && sched) {
      let chosenAnchor = ref.workAnchor;
      if (sched.isTakingShelter) {
        chosenAnchor = ref.shelterAnchor;
      } else if (sched.isIndoorsRest) {
        chosenAnchor = ref.homeAnchor;
      } else if (sched.specializedTargetPos) {
        chosenAnchor = sched.specializedTargetPos;
      } else if (sched.periodId === 'dusk') {
        chosenAnchor = ref.leisureAnchor;
      } else if (sched.periodId === 'dawn') {
        chosenAnchor = this.hourOfDay < 6.4 ? ref.homeAnchor : ref.workAnchor;
      }
      const ax = clampScalar(Number(chosenAnchor.x ?? entry.homeX), -clampLim, clampLim);
      const az = clampScalar(Number(chosenAnchor.z ?? entry.homeZ), -clampLim, clampLim);
      if (entry.isSubterraneanActor || this._canOccupy(entry, ax, az)) {
        entry.scheduleAnchorX = ax;
        entry.scheduleAnchorZ = az;
        return;
      }
    }
    if (!sched || !sched.targetOffset || (sched.targetOffset.dx === 0 && sched.targetOffset.dz === 0)) {
      entry.scheduleAnchorX = entry.homeX;
      entry.scheduleAnchorZ = entry.homeZ;
      return;
    }
    const candX = clampScalar(entry.homeX + sched.targetOffset.dx, -clampLim, clampLim);
    const candZ = clampScalar(entry.homeZ + sched.targetOffset.dz, -clampLim, clampLim);
    if (this._canOccupy(entry, candX, candZ)) {
      entry.scheduleAnchorX = candX;
      entry.scheduleAnchorZ = candZ;
      return;
    }
    const scales = [0.65, 0.35, -0.5];
    for (let i = 0; i < scales.length; i++) {
      const sx = clampScalar(entry.homeX + sched.targetOffset.dx * scales[i], -clampLim, clampLim);
      const sz = clampScalar(entry.homeZ + sched.targetOffset.dz * scales[i], -clampLim, clampLim);
      if (this._canOccupy(entry, sx, sz)) {
        entry.scheduleAnchorX = sx;
        entry.scheduleAnchorZ = sz;
        return;
      }
    }
    entry.scheduleAnchorX = entry.homeX;
    entry.scheduleAnchorZ = entry.homeZ;
  }

  _refreshAllActorSchedules(forceAnchorRecompute = false) {
    const periodId = _resolveSchedulePeriodId(this.hourOfDay);
    const periodKey = `${periodId}::${this.weatherState}`;
    const keyChanged = periodKey !== this._lastEvaluatedPeriodKey;
    this._lastEvaluatedPeriodKey = periodKey;

    for (let i = 0; i < this.actors.length; i++) {
      const entry = this.actors[i];
      const sched = evaluateNpcDailySchedule(entry.ref || entry, this.hourOfDay, this.weatherState);
      entry.scheduleState = sched;
      entry.speed = entry.baseSpeed <= 0 ? 0 : Math.max(0.28, entry.baseSpeed * (sched.speedMultiplier ?? 1.0));
      entry.roamRadius = Math.max(0.6, entry.baseRoamRadius * (sched.roamRadiusMultiplier ?? 1.0));
      if (forceAnchorRecompute || keyChanged) {
        const distM = Math.hypot(entry.x - this.focusX, entry.z - this.focusZ);
        if (!this.disableDistanceLod && distM > NPC_SIMULATION_LOD_TIERS.far.maxDistM) {
          this._resolveScheduleAnchorAnalyticOnly(entry);
        } else {
          this._resolveValidatedScheduleAnchor(entry);
        }
        if (sched.isTakingShelter || sched.isIndoorsRest || sched.isStationaryWork) {
          entry.roamTargetX = entry.scheduleAnchorX;
          entry.roamTargetZ = entry.scheduleAnchorZ;
          entry.pauseTimer = 0;
        }
      }
      this._syncActorBackref(entry);
    }
  }

  setWorldClockAndWeather(hourOfDay = 12.0, weatherState = this.weatherState) {
    this.hourOfDay = normalizeNpcScheduleHour(hourOfDay);
    this.weatherInfo = normalizeNpcWeatherState(weatherState);
    this.weatherState = this.weatherInfo.weatherId;
    this._refreshAllActorSchedules(true);
    this._lifeRoutineInitialized = false;
    return this.getScheduleSummary();
  }

  getScheduleSummary() {
    const byActivity = Object.create(null);
    const byPose = Object.create(null);
    let shelteredCount = 0;
    let indoorsRestCount = 0;
    let lanternLitCount = 0;
    let nocturnalActiveCount = 0;

    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      const s = a.scheduleState;
      if (!s) continue;
      byActivity[s.activityId] = (byActivity[s.activityId] || 0) + 1;
      byPose[s.poseId] = (byPose[s.poseId] || 0) + 1;
      if (s.isTakingShelter) shelteredCount++;
      if (s.isIndoorsRest) indoorsRestCount++;
      if (s.lanternLit) lanternLitCount++;
      if (
        s.activityId === 'night_dark_border_stealth_scout' ||
        s.activityId === 'night_hostile_border_prowl_surge' ||
        s.activityId === 'night_lantern_guard_shift_patrol'
      ) {
        nocturnalActiveCount++;
      }
    }
    return {
      hourOfDay: this.hourOfDay,
      periodId: _resolveSchedulePeriodId(this.hourOfDay),
      weatherState: this.weatherState,
      isPrecipitation: this.weatherInfo.isPrecipitation,
      totalActors: this.actors.length,
      shelteredCount,
      indoorsRestCount,
      lanternLitCount,
      nocturnalActiveCount,
      activeSkirmishCount: this.activeRoadSkirmishes.size,
      byActivity,
      byPose,
    };
  }

  registerFactionPatrolSquad(squadObj, alignment = 'friendly') {
    if (!squadObj || typeof squadObj !== 'object') return null;
    const squadId = String(
      squadObj.squadId ||
        squadObj.id ||
        `patrol_sq_${alignment}_${this.friendlyPatrolSquads.length + this.hostilePatrolSquads.length + 1}`
    );
    if (this.patrolSquadById.has(squadId)) return this.patrolSquadById.get(squadId);

    const rawMembers = Array.isArray(squadObj.members)
      ? squadObj.members
      : Array.isArray(squadObj.enemies)
        ? squadObj.enemies
        : Array.isArray(squadObj.units)
          ? squadObj.units
          : [];
    const memberIds = [];
    for (let i = 0; i < rawMembers.length; i++) {
      const m = rawMembers[i];
      if (!m || !m.id) continue;
      memberIds.push(String(m.id));
      const actorEntry = this.actorById.get(String(m.id));
      if (actorEntry) {
        actorEntry.patrolSquadId = squadId;
        actorEntry.patrolAlignment = alignment;
      }
    }
    if (memberIds.length === 0) return null;

    const firstEntry = this.actorById.get(memberIds[0]);
    const homeCenter = squadObj.patrolCenter || {
      x: firstEntry ? firstEntry.homeX : 0,
      y: firstEntry ? firstEntry.homeY : SEA_LEVEL_Y + 1,
      z: firstEntry ? firstEntry.homeZ : 0,
    };

    const rec = {
      squadId,
      alignment,
      squadType: squadObj.squadType || (alignment === 'hostile' ? 'hostile_domain_patrol' : 'royal_road_patrol'),
      factionId: String(
        squadObj.reputationFactionId ||
          squadObj.polityId ||
          squadObj.enclaveFactionId ||
          squadObj.macroFactionId ||
          squadObj.hostileFactionId ||
          squadObj.factionId ||
          'morningstar'
      ),
      factionNameZh: String(
        squadObj.factionNameZh ||
          squadObj.polityNameZh ||
          squadObj.domainNameZh ||
          squadObj.squadTitleZh ||
          squadId
      ),
      squadTitleZh: String(squadObj.squadTitleZh || squadObj.encounterTitleZh || squadObj.domainNameZh || squadId),
      memberIds,
      homeCenter: { x: Number(homeCenter.x || 0), y: Number(homeCenter.y || 4.5), z: Number(homeCenter.z || 0) },
      centroid: { x: Number(homeCenter.x || 0), y: Number(homeCenter.y || 4.5), z: Number(homeCenter.z || 0) },
      truceCooldownSec: 0,
      routedTimerSec: 0,
      activeSkirmishId: null,
      dangerTier: Number(squadObj.dangerTier || 3),
    };

    this.patrolSquadById.set(squadId, rec);
    if (alignment === 'hostile') {
      this.hostilePatrolSquads.push(rec);
    } else {
      this.friendlyPatrolSquads.push(rec);
    }
    return rec;
  }

  _recomputePatrolSquadCentroids(dt) {
    const all = [...this.friendlyPatrolSquads, ...this.hostilePatrolSquads];
    for (let i = 0; i < all.length; i++) {
      const sq = all[i];
      if (sq.truceCooldownSec > 0) sq.truceCooldownSec = Math.max(0, sq.truceCooldownSec - dt);
      if (sq.routedTimerSec > 0) sq.routedTimerSec = Math.max(0, sq.routedTimerSec - dt);
      let sx = 0;
      let sy = 0;
      let sz = 0;
      let count = 0;
      for (let m = 0; m < sq.memberIds.length; m++) {
        const ent = this.actorById.get(sq.memberIds[m]);
        if (!ent) continue;
        sx += ent.x;
        sy += ent.y;
        sz += ent.z;
        count++;
      }
      if (count > 0) {
        sq.centroid.x = sx / count;
        sq.centroid.y = sy / count;
        sq.centroid.z = sz / count;
      }
    }
  }

  _clearSquadSkirmishLocks(sq) {
    if (!sq) return;
    sq.activeSkirmishId = null;
    for (let i = 0; i < sq.memberIds.length; i++) {
      const ent = this.actorById.get(sq.memberIds[i]);
      if (!ent) continue;
      ent.skirmishId = null;
      ent.skirmishLockState = null;
      ent.skirmishGoalX = null;
      ent.skirmishGoalZ = null;
      ent.skirmishFaceYaw = null;
      ent._lastSkirmishProbeX = null;
      ent._lastSkirmishProbeZ = null;
    }
  }

  _updateDynamicPatrolSkirmishes(dt) {
    if (this.friendlyPatrolSquads.length === 0 || this.hostilePatrolSquads.length === 0) return;
    this._recomputePatrolSquadCentroids(dt);

    const STANDOFF_TRIGGER_M = 38.0;
    const CLASH_TRIGGER_M = 25.5;
    const DISENGAGE_MAX_M = 54.0;

    for (let i = 0; i < this.hostilePatrolSquads.length; i++) {
      const hSq = this.hostilePatrolSquads[i];
      if (hSq.routedTimerSec > 0 && !hSq.activeSkirmishId) {
        for (let m = 0; m < hSq.memberIds.length; m++) {
          const ent = this.actorById.get(hSq.memberIds[m]);
          if (!ent) continue;
          ent.skirmishLockState = 'routed_retreat';
          ent.skirmishGoalX = hSq.homeCenter.x + (m % 2 === 0 ? 1.4 : -1.4);
          ent.skirmishGoalZ = hSq.homeCenter.z - m * 1.2;
          ent.skirmishFaceYaw = Math.atan2(ent.skirmishGoalX - ent.x, ent.skirmishGoalZ - ent.z);
        }
      } else if (hSq.routedTimerSec <= 0 && !hSq.activeSkirmishId) {
        for (let m = 0; m < hSq.memberIds.length; m++) {
          const ent = this.actorById.get(hSq.memberIds[m]);
          if (ent && ent.skirmishLockState === 'routed_retreat') {
            ent.skirmishLockState = null;
            ent.skirmishGoalX = null;
            ent.skirmishGoalZ = null;
          }
        }
      }
    }

    for (let f = 0; f < this.friendlyPatrolSquads.length; f++) {
      const fSq = this.friendlyPatrolSquads[f];
      if (fSq.activeSkirmishId || fSq.truceCooldownSec > 0) continue;

      let bestHostile = null;
      let bestDist = STANDOFF_TRIGGER_M;
      for (let h = 0; h < this.hostilePatrolSquads.length; h++) {
        const hSq = this.hostilePatrolSquads[h];
        if (hSq.activeSkirmishId || hSq.truceCooldownSec > 0 || hSq.routedTimerSec > 0) continue;
        const d = Math.hypot(fSq.centroid.x - hSq.centroid.x, fSq.centroid.z - hSq.centroid.z);
        if (d <= bestDist) {
          bestDist = d;
          bestHostile = hSq;
        }
      }

      if (bestHostile) {
        const skirmishId = `road_skirmish_${this._skirmishSeq++}_${fSq.factionId}_vs_${bestHostile.factionId}`;
        const midX = (fSq.centroid.x + bestHostile.centroid.x) * 0.5;
        const midZ = (fSq.centroid.z + bestHostile.centroid.z) * 0.5;
        const distFromFocus = Math.hypot(midX - this.focusX, midZ - this.focusZ);
        const midY = (!this.disableDistanceLod && distFromFocus > NPC_SIMULATION_LOD_TIERS.far.maxDistM)
          ? (fSq.centroid.y + bestHostile.centroid.y) * 0.5
          : this._sampleGroundCached(midX, midZ, 0).walkableY;
        const initialState = bestDist <= CLASH_TRIGGER_M ? 'active_skirmish' : 'tactical_standoff';
        const rec = {
          skirmishId,
          state: initialState,
          friendlySquadId: fSq.squadId,
          friendlySquadType: fSq.squadType,
          friendlyFactionId: fSq.factionId,
          friendlyFactionNameZh: fSq.factionNameZh,
          friendlySquadTitleZh: fSq.squadTitleZh,
          hostileSquadId: bestHostile.squadId,
          hostileFactionId: bestHostile.factionId,
          hostileFactionNameZh: bestHostile.factionNameZh,
          hostileSquadTitleZh: bestHostile.squadTitleZh,
          dangerTier: bestHostile.dangerTier,
          battleCenter: {
            x: Number(midX.toFixed(2)),
            y: Number(Math.max(SEA_LEVEL_Y, midY).toFixed(2)),
            z: Number(midZ.toFixed(2)),
          },
          distanceM: Number(bestDist.toFixed(2)),
          standoffTimerSec: initialState === 'tactical_standoff' ? 1.35 : 0,
          durationSec: 0,
          exchangeRounds: 0,
          friendlyMoralePct: 100,
          hostileMoralePct: 100,
          canPlayerIntervene: true,
          playerReinforcementPromptZh: `支援【${fSq.squadTitleZh}】迎击【${bestHostile.squadTitleZh}】（可获 ${fSq.factionNameZh} 声望与赏金）`,
        };
        fSq.activeSkirmishId = skirmishId;
        bestHostile.activeSkirmishId = skirmishId;
        this.activeRoadSkirmishes.set(skirmishId, rec);
      }
    }

    for (const [skirmishId, sk] of Array.from(this.activeRoadSkirmishes.entries())) {
      const fSq = this.patrolSquadById.get(sk.friendlySquadId);
      const hSq = this.patrolSquadById.get(sk.hostileSquadId);
      if (!fSq || !hSq) {
        this._clearSquadSkirmishLocks(fSq);
        this._clearSquadSkirmishLocks(hSq);
        this.activeRoadSkirmishes.delete(skirmishId);
        continue;
      }

      const dx = hSq.centroid.x - fSq.centroid.x;
      const dz = hSq.centroid.z - fSq.centroid.z;
      const dist = Math.hypot(dx, dz) || 1.0;
      sk.distanceM = Number(dist.toFixed(2));
      sk.durationSec = Number((sk.durationSec + dt).toFixed(3));
      const midX = (fSq.centroid.x + hSq.centroid.x) * 0.5;
      const midZ = (fSq.centroid.z + hSq.centroid.z) * 0.5;
      const distFromFocus = Math.hypot(midX - this.focusX, midZ - this.focusZ);
      const isDormantBattle = !this.disableDistanceLod && distFromFocus > NPC_SIMULATION_LOD_TIERS.far.maxDistM;

      if (!isDormantBattle) {
        const midTs = this._sampleGroundCached(midX, midZ, 0);
        if (!midTs.isWaterBlocked && !midTs.isLavaBlocked) {
          sk.battleCenter.x = Number(midX.toFixed(2));
          sk.battleCenter.y = Number(Math.max(SEA_LEVEL_Y, midTs.walkableY).toFixed(2));
          sk.battleCenter.z = Number(midZ.toFixed(2));
        }
      } else {
        sk.battleCenter.x = Number(midX.toFixed(2));
        sk.battleCenter.z = Number(midZ.toFixed(2));
      }

      if (dist > DISENGAGE_MAX_M || sk.durationSec >= 28.0) {
        fSq.truceCooldownSec = 16.0;
        hSq.truceCooldownSec = 16.0;
        this._clearSquadSkirmishLocks(fSq);
        this._clearSquadSkirmishLocks(hSq);
        this.activeRoadSkirmishes.delete(skirmishId);
        continue;
      }

      if (sk.state === 'tactical_standoff') {
        sk.standoffTimerSec -= dt;
        if (dist <= CLASH_TRIGGER_M || sk.standoffTimerSec <= 0) {
          sk.state = 'active_skirmish';
        }
      }

      if (sk.state === 'active_skirmish') {
        const prevRounds = sk.exchangeRounds;
        sk.exchangeRounds = Math.floor(sk.durationSec / 1.5);
        if (sk.exchangeRounds > prevRounds) {
          sk.friendlyMoralePct = Math.max(28, sk.friendlyMoralePct - 3);
          sk.hostileMoralePct = Math.max(24, sk.hostileMoralePct - 4);
        }
      }

      const ux = dx / dist;
      const uz = dz / dist;
      const latX = -uz;
      const latZ = ux;
      const yawFriendlyToHostile = Math.atan2(ux, uz);
      const yawHostileToFriendly = Math.atan2(-ux, -uz);

      const assignBattleLine = (sq, sideSign, faceYaw) => {
        for (let m = 0; m < sq.memberIds.length; m++) {
          const ent = this.actorById.get(sq.memberIds[m]);
          if (!ent) continue;
          const ref = ent.ref || {};
          const isRangedOrSupport =
            ent.isCaravanWagon ||
            ent.isPackCamel ||
            String(ref.tacticalRole || ref.occupationId || ref.roleId || '').match(/(archer|crossbow|gunner|caster|arcanist|falconer|camel|wagon)/i);
          const standBack =
            sk.state === 'tactical_standoff'
              ? (isRangedOrSupport ? 9.5 : 6.2)
              : (isRangedOrSupport ? 7.4 : 2.25 + (m % 2) * 0.85);
          const lateralSlot = ((m % 3) - 1) * 1.85;
          const gx = sk.battleCenter.x + ux * sideSign * standBack + latX * lateralSlot;
          const gz = sk.battleCenter.z + uz * sideSign * standBack + latZ * lateralSlot;

          ent.skirmishId = skirmishId;
          ent.skirmishLockState =
            sk.state === 'tactical_standoff'
              ? 'tactical_standoff'
              : isRangedOrSupport
                ? 'active_skirmish_ranged'
                : 'active_skirmish_melee';

          if (isDormantBattle) {
            ent.skirmishGoalX = gx;
            ent.skirmishGoalZ = gz;
          } else {
            const needProbe =
              ent._lastSkirmishProbeX === null ||
              Math.hypot(gx - ent._lastSkirmishProbeX, gz - ent._lastSkirmishProbeZ) > 0.2;
            if (needProbe) {
              ent._lastSkirmishProbeX = gx;
              ent._lastSkirmishProbeZ = gz;
              if (this._canOccupy(ent, gx, gz)) {
                ent.skirmishGoalX = gx;
                ent.skirmishGoalZ = gz;
              } else {
                ent.skirmishGoalX = ent.x;
                ent.skirmishGoalZ = ent.z;
              }
            }
          }
          ent.skirmishFaceYaw = faceYaw;
        }
      };

      assignBattleLine(fSq, -1, yawFriendlyToHostile);
      assignBattleLine(hSq, 1, yawHostileToFriendly);
    }
  }

  getActiveRoadSkirmishes() {
    return Array.from(this.activeRoadSkirmishes.values()).map((sk) => ({
      ...sk,
      battleCenter: { ...sk.battleCenter },
    }));
  }

  assistPatrolSkirmish(skirmishIdOrPos = null, partyContext = {}) {
    if (this.activeRoadSkirmishes.size === 0) {
      this._updateDynamicPatrolSkirmishes(0.016);
    }
    let targetSk = null;
    if (typeof skirmishIdOrPos === 'string' && this.activeRoadSkirmishes.has(skirmishIdOrPos)) {
      targetSk = this.activeRoadSkirmishes.get(skirmishIdOrPos);
    } else {
      const pos =
        skirmishIdOrPos && typeof skirmishIdOrPos === 'object' && Number.isFinite(Number(skirmishIdOrPos.x))
          ? skirmishIdOrPos
          : partyContext?.playerPos || null;
      let bestDist = Infinity;
      for (const sk of this.activeRoadSkirmishes.values()) {
        const d = pos
          ? Math.hypot(sk.battleCenter.x - Number(pos.x), sk.battleCenter.z - Number(pos.z))
          : 0;
        if (d < bestDist) {
          bestDist = d;
          targetSk = sk;
        }
      }
    }

    if (!targetSk) {
      return {
        success: false,
        reason: 'no_active_road_skirmish',
        messageZh: '当前道路视野内暂无正在交锋的巡逻遭遇战。',
      };
    }

    const fSq = this.patrolSquadById.get(targetSk.friendlySquadId);
    const hSq = this.patrolSquadById.get(targetSk.hostileSquadId);
    const tier = Math.max(1, Number(targetSk.dangerTier || 3));
    const reputationDelta = 25 + tier * 5;
    const goldReward = 45 + tier * 18;
    const lootReward = {
      itemId: `commendation_seal_${targetSk.friendlyFactionId}`,
      nameZh: `${targetSk.friendlyFactionNameZh}靖边嘉奖军功章`,
      qty: 1,
    };

    if (partyContext && typeof partyContext === 'object') {
      if (typeof partyContext.gold === 'number') {
        partyContext.gold += goldReward;
      }
      if (!partyContext.factionReputation || typeof partyContext.factionReputation !== 'object') {
        partyContext.factionReputation = {};
      }
      partyContext.factionReputation[targetSk.friendlyFactionId] =
        (Number(partyContext.factionReputation[targetSk.friendlyFactionId]) || 0) + reputationDelta;
      if (Array.isArray(partyContext.inventory)) {
        partyContext.inventory.push({ ...lootReward });
      }
    }

    if (fSq) {
      fSq.truceCooldownSec = 22.0;
      this._clearSquadSkirmishLocks(fSq);
    }
    if (hSq) {
      hSq.truceCooldownSec = 30.0;
      hSq.routedTimerSec = 20.0;
      this._clearSquadSkirmishLocks(hSq);
    }
    this.activeRoadSkirmishes.delete(targetSk.skirmishId);

    const resolution = {
      success: true,
      skirmishId: targetSk.skirmishId,
      outcome: 'player_assisted_victory',
      assistedSquadId: targetSk.friendlySquadId,
      assistedSquadType: targetSk.friendlySquadType,
      assistedFactionId: targetSk.friendlyFactionId,
      assistedFactionNameZh: targetSk.friendlyFactionNameZh,
      assistedSquadTitleZh: targetSk.friendlySquadTitleZh,
      routedHostileSquadId: targetSk.hostileSquadId,
      routedHostileFactionId: targetSk.hostileFactionId,
      routedHostileSquadTitleZh: targetSk.hostileSquadTitleZh,
      battleCenter: { ...targetSk.battleCenter },
      reputationDelta,
      goldReward,
      lootReward,
      messageZh: `你率队驰援【${targetSk.friendlySquadTitleZh}】，合力击溃了【${targetSk.routedHostileSquadTitleZh || targetSk.hostileSquadTitleZh}】！获得 ${targetSk.friendlyFactionNameZh} 阵营声望 +${reputationDelta}，赏金 +${goldReward} 金币与【${lootReward.nameZh}】。`,
    };
    this.resolvedSkirmishes.push(resolution);
    return resolution;
  }

  classifyActorLodTier(entryOrId, focusX = this.focusX, focusZ = this.focusZ, envContext = null) {
    const entry = typeof entryOrId === 'string' ? this.actorById.get(entryOrId) : entryOrId;
    if (!entry) return NPC_SIMULATION_LOD_TIERS.dormant;
    if (this.disableDistanceLod) return NPC_SIMULATION_LOD_TIERS.combat_active;

    const distM = Math.hypot(entry.x - focusX, entry.z - focusZ);
    entry.distanceToFocusM = distM;
    const combatSet = envContext?._activeCombatSet || null;
    const isCombatOrDialogue = Boolean(
      entry.ref?.inCombat ||
        entry.ref?.isInCombat ||
        entry.ref?.isInActiveDialogue ||
        (envContext?.interactingNpcId && envContext.interactingNpcId === entry.id) ||
        (combatSet && combatSet.has(entry.id)) ||
        (entry.skirmishLockState && distM <= NPC_SIMULATION_LOD_TIERS.transition.maxDistM)
    );
    if (isCombatOrDialogue) return NPC_SIMULATION_LOD_TIERS.combat_active;
    if (distM <= NPC_SIMULATION_LOD_TIERS.near.maxDistM) return NPC_SIMULATION_LOD_TIERS.near;
    if (distM <= NPC_SIMULATION_LOD_TIERS.transition.maxDistM) return NPC_SIMULATION_LOD_TIERS.transition;
    if (distM <= NPC_SIMULATION_LOD_TIERS.far.maxDistM) return NPC_SIMULATION_LOD_TIERS.far;
    return NPC_SIMULATION_LOD_TIERS.dormant;
  }

  _advanceDormantActorAnalytically(entry, dtSec) {
    const dt = Math.max(0, Number(dtSec) || 0);
    if (dt <= 0) return;
    const clampLim = entry.isSubterraneanActor ? 4096 : (EXPANDED_CONTINENT_ACTOR_BOUND_M - 4);
    const sched = entry.scheduleState;

    if (entry.baseSpeed <= 0 || entry.behaviorMode === 'stationary_guard') {
      entry.vx = 0;
      entry.vz = 0;
      entry.activityState = 'guard_watch';
      return;
    }

    if (
      entry.behaviorMode === 'guild_porch_station' ||
      entry.behaviorMode === 'guild_forecourt_mentor' ||
      entry.behaviorMode === 'guild_quest_board_duo'
    ) {
      entry.x = entry.homeX;
      entry.z = entry.homeZ;
      entry.vx = 0;
      entry.vz = 0;
      entry.activityState =
        entry.behaviorMode === 'guild_quest_board_duo'
          ? 'discussing_bounty_board'
          : entry.behaviorMode === 'guild_porch_station'
            ? 'guild_reception'
            : 'mentor_watch';
      return;
    }

    if (entry.formationLeaderId) {
      const leader = this.actorById.get(entry.formationLeaderId);
      if (leader) {
        const sinY = Math.sin(leader.yaw);
        const cosY = Math.cos(leader.yaw);
        entry.x = clampScalar(leader.x + cosY * entry.formationLateralM + sinY * entry.formationBackM, -clampLim, clampLim);
        entry.z = clampScalar(leader.z - sinY * entry.formationLateralM + cosY * entry.formationBackM, -clampLim, clampLim);
        entry.yaw = leader.yaw;
        entry.activityState = leader.activityState;
        return;
      }
    }

    if (sched && (sched.isTakingShelter || sched.isIndoorsRest || sched.isStationaryWork)) {
      const gx = (sched.isIndoorsRest && !entry.ref?.homeAnchor) ? entry.homeX : entry.scheduleAnchorX;
      const gz = (sched.isIndoorsRest && !entry.ref?.homeAnchor) ? entry.homeZ : entry.scheduleAnchorZ;
      const dx = gx - entry.x;
      const dz = gz - entry.z;
      const d = Math.hypot(dx, dz);
      const step = Math.min(d, entry.speed * dt);
      if (d > 1e-4) {
        entry.x = clampScalar(entry.x + (dx / d) * step, -clampLim, clampLim);
        entry.z = clampScalar(entry.z + (dz / d) * step, -clampLim, clampLim);
        entry.yaw = Math.atan2(dx, dz);
      }
      if (d - step <= 0.25) {
        entry.x = gx;
        entry.z = gz;
        entry.vx = 0;
        entry.vz = 0;
      }
      entry.activityState = sched.routineStateId || sched.activityId;
      return;
    }

    if (Array.isArray(entry.patrolWaypoints) && entry.patrolWaypoints.length >= 2) {
      let remaining = entry.speed * dt;
      let guard = 0;
      while (remaining > 1e-4 && guard < 16) {
        guard += 1;
        const wp = entry.patrolWaypoints[entry.waypointIdx];
        const tx = clampScalar(wp.x, -clampLim, clampLim);
        const tz = clampScalar(wp.z, -clampLim, clampLim);
        const dx = tx - entry.x;
        const dz = tz - entry.z;
        const segRem = Math.hypot(dx, dz);
        if (segRem <= remaining + 1e-4) {
          entry.x = tx;
          entry.z = tz;
          if (segRem > 1e-4) entry.yaw = Math.atan2(dx, dz);
          remaining -= segRem;
          let nextIdx = entry.waypointIdx + entry.waypointDir;
          if (nextIdx >= entry.patrolWaypoints.length || nextIdx < 0) {
            entry.waypointDir *= -1;
            nextIdx = clampScalar(entry.waypointIdx + entry.waypointDir, 0, entry.patrolWaypoints.length - 1);
          }
          entry.waypointIdx = nextIdx;
          const nextWp = entry.patrolWaypoints[entry.waypointIdx];
          entry.roamTargetX = clampScalar(nextWp.x, -clampLim, clampLim);
          entry.roamTargetZ = clampScalar(nextWp.z, -clampLim, clampLim);
        } else {
          entry.x = clampScalar(entry.x + (dx / segRem) * remaining, -clampLim, clampLim);
          entry.z = clampScalar(entry.z + (dz / segRem) * remaining, -clampLim, clampLim);
          entry.yaw = Math.atan2(dx, dz);
          remaining = 0;
        }
      }
      entry.activityState = sched?.activityId || 'strolling';
      return;
    }

    const orbitR = Math.min(entry.roamRadius, 2.4);
    const omega = Math.max(0.15, entry.speed / Math.max(1.2, orbitR * 2.5));
    const theta = this._elapsed * omega + entry.phaseOffset * Math.PI * 2;
    const tx = clampScalar(entry.scheduleAnchorX + Math.cos(theta) * orbitR, -clampLim, clampLim);
    const tz = clampScalar(entry.scheduleAnchorZ + Math.sin(theta) * orbitR, -clampLim, clampLim);
    const dx = tx - entry.x;
    const dz = tz - entry.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 1e-4) {
      const step = Math.min(dist, entry.speed * dt);
      entry.x = clampScalar(entry.x + (dx / dist) * step, -clampLim, clampLim);
      entry.z = clampScalar(entry.z + (dz / dist) * step, -clampLim, clampLim);
      entry.yaw = Math.atan2(dx, dz);
    }
    entry.activityState = sched?.activityId || 'strolling';
  }

  _reenterActiveFieldAndSnapGround(entry) {
    for (let iter = 0; iter < 4; iter++) {
      const hit = queryAllObstacleHit(entry.x, entry.z, entry.radius, this.extraObstacles);
      if (!hit) break;
      entry.x += hit.nx * (hit.penetration + 0.035);
      entry.z += hit.nz * (hit.penetration + 0.035);
    }

    if (entry.isSubterraneanActor) {
      if (queryAllObstacleHit(entry.x, entry.z, entry.radius, this.extraObstacles)) {
        entry.x = entry.prevSafeX;
        entry.z = entry.prevSafeZ;
      }
      entry.prevSafeX = entry.x;
      entry.prevSafeZ = entry.z;
      entry._wasDormant = false;
      entry._needsReentryGrounding = false;
      entry._groundDirty = false;
      entry.reentrySnapCount = (entry.reentrySnapCount || 0) + 1;
      this._telemetry.stepCounts.reentryGroundSnaps += 1;
      this._syncActorBackref(entry);
      return;
    }

    const blockedByZoneOrObs =
      isInsideSunbendHomesteadZone(entry.x, entry.z, entry.radius + 0.05) ||
      Boolean(queryAllObstacleHit(entry.x, entry.z, entry.radius, this.extraObstacles)) ||
      isMacroWallBlockedWithRadius(this.macroGraph, entry.x, entry.z, entry.radius);

    const ts = this._sampleGroundCached(entry.x, entry.z, entry.activeFloor || 0);
    if (blockedByZoneOrObs || ts.isWaterBlocked || ts.isLavaBlocked || ts.slopeDelta > 0.95) {
      if (this._canOccupy(entry, entry.prevSafeX, entry.prevSafeZ)) {
        entry.x = entry.prevSafeX;
        entry.z = entry.prevSafeZ;
        entry.y = this._sampleGroundCached(entry.x, entry.z, entry.activeFloor || 0).walkableY;
      } else {
        const safe = resolveSafeActorSpawnPosition(entry.x, entry.z, {
          macroGraph: this.macroGraph,
          getWalkableY: this.getWalkableY,
          groundCache: this._groundCache,
          activeFloor: entry.activeFloor || 0,
          extraObstacles: this.extraObstacles,
          corridorBox: entry.corridorBox,
          radius: entry.radius,
          seed: this.seed,
        });
        entry.x = safe.x;
        entry.y = safe.y;
        entry.z = safe.z;
      }
    } else {
      entry.y = entry.elevatedDeckY !== null && entry.elevatedDeckY !== undefined ? entry.elevatedDeckY : ts.walkableY;
    }

    entry.prevSafeX = entry.x;
    entry.prevSafeZ = entry.z;
    entry._wasDormant = false;
    entry._needsReentryGrounding = false;
    entry._groundDirty = false;
    entry.reentrySnapCount = (entry.reentrySnapCount || 0) + 1;
    this._telemetry.stepCounts.reentryGroundSnaps += 1;
    this._syncActorBackref(entry);
  }

  _syncRoutineMetadataToEntry(entry, rSnap, rtState, allowTargetProbe = true) {
    if (!rSnap || !entry.ref) return;
    entry.ref.liveRoutineSnapshot = rSnap;
    entry.ref.currentRoutineStateId = rSnap.routineStateId;
    entry.ref.ambientBubbleZh = rSnap.ambientBubbleZh || null;
    if (entry.scheduleState && !entry.skirmishLockState) {
      entry.scheduleState = {
        ...entry.scheduleState,
        routineStateId: rSnap.routineStateId,
        routinePoseId: rSnap.poseAnimationId,
        isTakingShelter: Boolean(rSnap.isShelteringFromWeather),
        isIndoorsRest: Boolean(rSnap.isAsleepInBed || entry.scheduleState.isIndoorsRest),
        lanternLit: Boolean(rSnap.oilLanternLit || entry.scheduleState.lanternLit),
      };
      entry.activityState = rSnap.routineStateId || entry.scheduleState.activityId;
    }
    const tPos = rtState?.targetPos || rSnap.targetPos;
    if (tPos && Number.isFinite(tPos.x) && Number.isFinite(tPos.z)) {
      if (!allowTargetProbe) {
        entry.scheduleAnchorX = tPos.x;
        entry.scheduleAnchorZ = tPos.z;
        entry.roamTargetX = tPos.x;
        entry.roamTargetZ = tPos.z;
      } else {
        const movedTarget =
          entry._lastRoutineTargetX === null ||
          Math.hypot(tPos.x - entry._lastRoutineTargetX, tPos.z - entry._lastRoutineTargetZ) > 0.12;
        if (movedTarget) {
          entry._lastRoutineTargetX = tPos.x;
          entry._lastRoutineTargetZ = tPos.z;
          if (this._canOccupy(entry, tPos.x, tPos.z)) {
            entry.roamTargetX = tPos.x;
            entry.roamTargetZ = tPos.z;
            entry.scheduleAnchorX = tPos.x;
            entry.scheduleAnchorZ = tPos.z;
            entry.stateTimer = Math.max(entry.stateTimer, 1.5);
          }
        }
      }
    }
    const chatSec = rtState?.chatRemainingSec ?? (rSnap.chatPartnerNpcId ? 1.0 : 0);
    if (rSnap.chatPartnerNpcId && chatSec > 0) {
      entry.conversePartnerId = rSnap.chatPartnerNpcId;
      entry.pauseTimer = Math.max(entry.pauseTimer, Math.min(1.2, chatSec));
    }
  }

  _stepActorThink(entry, thinkDt, rSnap, rtState) {
    this._syncRoutineMetadataToEntry(entry, rSnap, rtState, true);
    entry._activeScheduleGoal = null;

    if (entry.skirmishLockState) return;

    const sched = entry.scheduleState;
    if (
      sched &&
      !entry.formationLeaderId &&
      entry.behaviorMode !== 'guild_porch_station' &&
      entry.behaviorMode !== 'guild_forecourt_mentor' &&
      entry.behaviorMode !== 'guild_quest_board_duo'
    ) {
      const rSnapLive = entry.ref?.liveRoutineSnapshot || null;
      if (rSnapLive && rSnapLive.routineStateId === 'holding_head_shelter_jog') {
        entry.speed = Math.max(entry.speed, 3.2);
      } else if (
        rSnapLive &&
        (rSnapLive.routineStateId === 'returning_home_for_curfew' ||
          String(rSnapLive.routineStateId || '').includes('commut'))
      ) {
        entry.speed = Math.max(entry.speed, 2.1);
      }
      const rStateStr = String(rSnapLive?.routineStateId || '');
      if (
        sched.isTakingShelter ||
        sched.isIndoorsRest ||
        sched.isStationaryWork ||
        (rSnapLive &&
          (rStateStr === 'holding_head_shelter_jog' ||
            rStateStr === 'returning_home_for_curfew' ||
            rStateStr.includes('commut') ||
            rStateStr.includes('tavern') ||
            rStateStr.includes('campfire') ||
            rStateStr.includes('working_at_station') ||
            rStateStr.includes('closing_stall')))
      ) {
        const goalX = (sched.isIndoorsRest && !entry.ref?.homeAnchor) ? entry.homeX : entry.scheduleAnchorX;
        const goalZ = (sched.isIndoorsRest && !entry.ref?.homeAnchor) ? entry.homeZ : entry.scheduleAnchorZ;
        entry._activeScheduleGoal = { x: goalX, z: goalZ };
        entry.roamTargetX = goalX;
        entry.roamTargetZ = goalZ;
        entry.stateTimer = Math.max(entry.stateTimer, 1.5);
        return;
      }
      if ((sched.activityId === 'dusk_tavern_bonfire_gathering' || sched.periodId === 'dusk') && entry.stateTimer <= 0.6) {
        entry.roamTargetX = entry.scheduleAnchorX;
        entry.roamTargetZ = entry.scheduleAnchorZ;
        entry.stateTimer = Math.max(entry.stateTimer, 1.5);
      }
    }

    if (
      entry.baseSpeed <= 0 ||
      entry.behaviorMode === 'stationary_guard' ||
      entry.behaviorMode === 'guild_porch_station' ||
      entry.behaviorMode === 'guild_forecourt_mentor' ||
      entry.behaviorMode === 'guild_quest_board_duo' ||
      entry.formationLeaderId
    ) {
      return;
    }

    if (entry.pauseTimer > 0) {
      entry.pauseTimer = Math.max(0, entry.pauseTimer - thinkDt);
      return;
    }

    entry.stateTimer -= thinkDt;
    const distT = Math.hypot(entry.roamTargetX - entry.x, entry.roamTargetZ - entry.z);
    if (entry.stateTimer <= 0 || distT < 0.36) {
      this._pickNextTarget(entry);
    }
  }

  _stepActorMove(entry, dt, tier = NPC_SIMULATION_LOD_TIERS.near) {
    const clampLim = entry.isSubterraneanActor ? 4096 : (EXPANDED_CONTINENT_ACTOR_BOUND_M - 4);

    if (entry.skirmishLockState && entry.skirmishGoalX !== null && entry.skirmishGoalZ !== null) {
      const dxS = entry.skirmishGoalX - entry.x;
      const dzS = entry.skirmishGoalZ - entry.z;
      const distS = Math.hypot(dxS, dzS);
      const combatMoveSpeed =
        entry.skirmishLockState === 'routed_retreat'
          ? entry.baseSpeed * 1.45
          : entry.skirmishLockState === 'tactical_standoff'
            ? entry.baseSpeed * 0.78
            : entry.baseSpeed * 1.18;

      if (distS > 0.32) {
        const stepS = Math.min(distS, combatMoveSpeed * dt);
        const cx = clampScalar(entry.x + (dxS / distS) * stepS, -clampLim, clampLim);
        const cz = clampScalar(entry.z + (dzS / distS) * stepS, -clampLim, clampLim);
        if (this._canOccupy(entry, cx, cz)) {
          entry.x = cx;
          entry.z = cz;
          entry.vx = (dxS / distS) * combatMoveSpeed;
          entry.vz = (dzS / distS) * combatMoveSpeed;
        }
      } else {
        entry.vx = 0;
        entry.vz = 0;
      }

      if (entry.skirmishFaceYaw !== null) {
        entry.yaw += wrapAngleRad(entry.skirmishFaceYaw - entry.yaw) * Math.min(1, dt * 12.0);
      }

      if (entry.skirmishLockState === 'routed_retreat') {
        entry.activityState = 'faction_routed_retreat';
      } else if (entry.skirmishLockState === 'tactical_standoff') {
        entry.activityState = 'faction_standoff';
      } else if (entry.skirmishLockState === 'active_skirmish_ranged') {
        entry.activityState = 'faction_skirmish_ranged_support';
      } else {
        entry.activityState = 'faction_skirmish_combat';
      }
      return;
    }

    if (entry._activeScheduleGoal && entry.scheduleState) {
      const goalX = entry._activeScheduleGoal.x;
      const goalZ = entry._activeScheduleGoal.z;
      const dGoal = Math.hypot(goalX - entry.x, goalZ - entry.z);
      if (dGoal <= 0.42) {
        if (dGoal > 0.01 && this._canOccupy(entry, goalX, goalZ)) {
          entry.x = goalX;
          entry.z = goalZ;
        }
        entry.vx = 0;
        entry.vz = 0;
        entry.activityState = entry.scheduleState.routineStateId || entry.scheduleState.activityId;
        if (entry.stationYaw !== null) {
          entry.yaw += wrapAngleRad(entry.stationYaw - entry.yaw) * Math.min(1, dt * 4.5);
        }
        return;
      }
      entry.roamTargetX = goalX;
      entry.roamTargetZ = goalZ;
    }

    if (
      entry.behaviorMode === 'guild_porch_station' ||
      entry.behaviorMode === 'guild_forecourt_mentor' ||
      entry.behaviorMode === 'guild_quest_board_duo'
    ) {
      entry.vx = 0;
      entry.vz = 0;
      const dHome = Math.hypot(entry.homeX - entry.x, entry.homeZ - entry.z);
      if (dHome > 0.14) {
        const stepBack = Math.min(dHome, 1.15 * dt);
        const rx = entry.x + ((entry.homeX - entry.x) / dHome) * stepBack;
        const rz = entry.z + ((entry.homeZ - entry.z) / dHome) * stepBack;
        if (this._canOccupy(entry, rx, rz)) {
          entry.x = rx;
          entry.z = rz;
        }
      }
      if (entry.behaviorMode === 'guild_quest_board_duo') {
        entry.activityState = 'discussing_bounty_board';
        const baseYaw = entry.stationYaw ?? entry.yaw;
        let targetYaw = baseYaw;
        const cycle = (((this._elapsed + entry.seedParity * 1.9) * 0.24) % 1.0 + 1.0) % 1.0;
        if (cycle > 0.52 && entry.conversePartnerId) {
          const partner = this.actorById.get(entry.conversePartnerId);
          if (partner) {
            const pYaw = Math.atan2(partner.x - entry.x, partner.z - entry.z);
            targetYaw = baseYaw + wrapAngleRad(pYaw - baseYaw) * 0.42;
          }
        }
        entry.yaw += wrapAngleRad(targetYaw - entry.yaw) * Math.min(1, dt * 5.5);
      } else {
        entry.activityState = entry.behaviorMode === 'guild_porch_station' ? 'guild_reception' : 'mentor_watch';
        if (entry.stationYaw !== null) {
          entry.yaw += wrapAngleRad(entry.stationYaw - entry.yaw) * Math.min(1, dt * 5.0);
        }
      }
      return;
    }

    if (entry.formationLeaderId) {
      const leader = this.actorById.get(entry.formationLeaderId);
      if (leader) {
        const sinY = Math.sin(leader.yaw);
        const cosY = Math.cos(leader.yaw);
        const fx = clampScalar(
          leader.x + cosY * entry.formationLateralM + sinY * entry.formationBackM,
          -clampLim,
          clampLim
        );
        const fz = clampScalar(
          leader.z - sinY * entry.formationLateralM + cosY * entry.formationBackM,
          -clampLim,
          clampLim
        );
        entry.roamTargetX = fx;
        entry.roamTargetZ = fz;
        const dForm = Math.hypot(fx - entry.x, fz - entry.z);
        if (dForm < 0.12) {
          entry.vx = 0;
          entry.vz = 0;
          entry.activityState = leader.activityState;
          entry.yaw += wrapAngleRad(leader.yaw - entry.yaw) * Math.min(1, dt * 10.0);
          return;
        }
      }
    }

    if (entry.pauseTimer > 0) {
      entry.vx = 0;
      entry.vz = 0;
      entry.activityState = entry.conversePartnerId ? 'conversing' : 'admiring_plaza';
      if (entry.conversePartnerId) {
        const partner = this.actorById.get(entry.conversePartnerId);
        if (partner) {
          const pdx = partner.x - entry.x;
          const pdz = partner.z - entry.z;
          if (pdx * pdx + pdz * pdz > 0.04) {
            entry.yaw += wrapAngleRad(Math.atan2(pdx, pdz) - entry.yaw) * Math.min(1, dt * 8.0);
          }
        }
      }
      return;
    }

    entry.activityState = entry.scheduleState?.routineStateId || entry.scheduleState?.activityId || 'strolling';
    const dxT = entry.roamTargetX - entry.x;
    const dzT = entry.roamTargetZ - entry.z;
    const distT = Math.hypot(dxT, dzT);

    if (!entry.formationLeaderId && distT < 0.36) {
      this._pickNextTarget(entry);
      return;
    }
    if (distT < 1e-4) return;

    let dirX = dxT / distT;
    let dirZ = dzT / distT;

    // Polite predictive avoidance around player social space (when vertically compatible and not in combat)
    if (
      tier.id !== 'far' &&
      this._hasLivePlayerAnchor &&
      !entry.ref?.inCombat &&
      !entry.skirmishLockState &&
      areAgentsVerticallyCompatible(entry, this._playerAvoidanceAnchor, this.localAvoidance.maxVerticalSeparationM)
    ) {
      const px = this._playerAvoidanceAnchor.x;
      const pz = this._playerAvoidanceAnchor.z;
      const rpx = px - entry.x;
      const rpz = pz - entry.z;
      const socialR = entry.radius + this._playerAvoidanceAnchor.radius + 0.30;
      const lookSec = 0.48;
      const rvx = dirX * entry.speed - this._playerAvoidanceAnchor.vx;
      const rvz = dirZ * entry.speed - this._playerAvoidanceAnchor.vz;
      const rvSq = rvx * rvx + rvz * rvz;
      const tStar = rvSq > 1e-6 ? clampScalar((rpx * rvx + rpz * rvz) / rvSq, 0.0, lookSec) : 0.0;
      const cx = rpx - rvx * tStar;
      const cz = rpz - rvz * tStar;
      const cDist = Math.hypot(cx, cz);
      if (cDist < socialR) {
        const awayX = cDist > 1e-5 ? -cx / cDist : -dirZ;
        const awayZ = cDist > 1e-5 ? -cz / cDist : dirX;
        const tangX = -awayZ;
        const tangZ = awayX;
        const weight = ((socialR - cDist) / socialR) * 1.15;
        const steerX = dirX + (awayX * 0.65 + tangX * 0.75) * weight;
        const steerZ = dirZ + (awayZ * 0.65 + tangZ * 0.75) * weight;
        const sLen = Math.hypot(steerX, steerZ);
        if (sLen > 1e-5) {
          dirX = steerX / sLen;
          dirZ = steerZ / sLen;
        }
      }
    }

    const stepDist = Math.min(distT, entry.speed * dt);
    const candX = clampScalar(entry.x + dirX * stepDist, -clampLim, clampLim);
    const candZ = clampScalar(entry.z + dirZ * stepDist, -clampLim, clampLim);

    if (tier.id === 'far') {
      if (this._canOccupy(entry, candX, candZ)) {
        entry.x = candX;
        entry.z = candZ;
        entry.vx = dirX * entry.speed;
        entry.vz = dirZ * entry.speed;
        entry.yaw = Math.atan2(dirX, dirZ);
      } else if (!entry.formationLeaderId) {
        this._pickNextTarget(entry);
      }
      return;
    }

    const probeDist = Math.max(stepDist, entry.radius * 0.5 + 0.18);
    const probeX = clampScalar(entry.x + dirX * probeDist, -clampLim, clampLim);
    const probeZ = clampScalar(entry.z + dirZ * probeDist, -clampLim, clampLim);

    if (this._canOccupy(entry, candX, candZ) && this._canOccupy(entry, probeX, probeZ)) {
      entry.x = candX;
      entry.z = candZ;
      entry.vx = dirX * entry.speed;
      entry.vz = dirZ * entry.speed;
      entry.yaw += wrapAngleRad(Math.atan2(dirX, dirZ) - entry.yaw) * Math.min(1, dt * 10.0);
      return;
    }

    const norm = estimateActorBlockingNormal(
      probeX,
      probeZ,
      entry.radius,
      this.macroGraph,
      this.getWalkableY,
      this.extraObstacles,
      this._groundCache,
      entry.activeFloor || 0
    );
    const t1x = -norm.nz;
    const t1z = norm.nx;
    const t2x = norm.nz;
    const t2z = -norm.nx;
    const dot1 = dirX * t1x + dirZ * t1z;
    const dot2 = dirX * t2x + dirZ * t2z;
    const pickFirst = Math.abs(dot1 - dot2) < 0.08 ? entry.seedParity === 0 : dot1 >= dot2;
    const tx = pickFirst ? t1x : t2x;
    const tz = pickFirst ? t1z : t2z;

    const candidates = [
      [tx + norm.nx * 0.28, tz + norm.nz * 0.28],
      [-tx + norm.nx * 0.28, -tz + norm.nz * 0.28],
      [norm.nx, norm.nz],
    ];

    for (let c = 0; c < candidates.length; c++) {
      const [cxDir, czDir] = candidates[c];
      const len = Math.hypot(cxDir, czDir) || 1;
      const ux = cxDir / len;
      const uz = czDir / len;
      const sx = clampScalar(entry.x + ux * stepDist * 0.9, -clampLim, clampLim);
      const sz = clampScalar(entry.z + uz * stepDist * 0.9, -clampLim, clampLim);
      if (this._canOccupy(entry, sx, sz)) {
        entry.x = sx;
        entry.z = sz;
        entry.vx = ux * entry.speed;
        entry.vz = uz * entry.speed;
        if (!entry.patrolWaypoints && !entry.formationLeaderId) {
          entry.roamTargetX = clampScalar(entry.x + ux * 3.4, -clampLim, clampLim);
          entry.roamTargetZ = clampScalar(entry.z + uz * 3.4, -clampLim, clampLim);
        }
        entry.yaw += wrapAngleRad(Math.atan2(ux, uz) - entry.yaw) * Math.min(1, dt * 12.0);
        return;
      }
    }

    if (!entry.formationLeaderId) {
      this._pickNextTarget(entry);
    }
  }

  _advanceActorWithWallSliding(entry, dt) {
    const rSnap = this._cachedRoutineById.get(entry.id) || null;
    const rtState = this.lifeRoutineDirector?._runtimeStates?.get?.(entry.id) || null;
    this._stepActorThink(entry, dt, rSnap, rtState);
    this._stepActorMove(entry, dt, NPC_SIMULATION_LOD_TIERS.combat_active);
    this._stepActorAnimation(entry, dt, NPC_SIMULATION_LOD_TIERS.combat_active, rSnap);
  }

  _stepActorAnimation(entry, animDt, tier, rSnap) {
    if (tier.id === 'dormant') return;
    entry.skeletalUpdateCount = (entry.skeletalUpdateCount || 0) + 1;
    const simplified = Boolean(tier.simplifiedRigidPose);
    if (simplified) {
      this._telemetry.stepCounts.simplifiedRigidPoseUpdates += 1;
    } else {
      this._telemetry.stepCounts.fullSkeletalAnimUpdates += 1;
    }

    const mesh = entry.ref?.mesh;
    if (!mesh) return;

    if (entry.skirmishLockState) {
      const combatPoseId =
        entry.skirmishLockState === 'tactical_standoff'
          ? 'combat_standoff_brace'
          : entry.skirmishLockState === 'active_skirmish_ranged'
            ? 'skirmish_ranged_volley'
            : 'skirmish_melee_strike';
      applyNpcSchedulePoseAndLighting3D(
        mesh,
        {
          ...(entry.scheduleState || {}),
          activityId: entry.activityState,
          poseId: combatPoseId,
          poseAngles: NPC_SCHEDULE_POSE_PRESETS[combatPoseId],
        },
        this._elapsed,
        entry,
        { simplifiedRigidPose: simplified, animDt }
      );
      return;
    }

    if (entry.scheduleState) {
      applyNpcSchedulePoseAndLighting3D(
        mesh,
        entry.scheduleState,
        this._elapsed,
        entry,
        { simplifiedRigidPose: simplified, animDt }
      );
      if (!simplified && rSnap) {
        applyNpcLifeRoutineToActor3D(mesh, rSnap, this._elapsed);
      }
    }
  }

  _resolveSpatialGridCapsuleSeparation(subsetActors = null, displacedSet = null, envContext = null) {
    const basePool = Array.isArray(subsetActors) ? subsetActors : this.actors;
    if (basePool.length === 0) return;

    const pool = this._hasLivePlayerAnchor
      ? [...basePool, this._playerAvoidanceAnchor]
      : basePool;
    if (pool.length <= 1) return;

    const passes = Array.isArray(subsetActors) ? 3 : 4;
    this.localAvoidance.resolveSeparationOnly(
      pool,
      {
        constraintIterations: passes,
        walls: envContext?.walls || null,
        doorways: envContext?.doorways || this.doorways,
        canOccupy: (agent, wx, wz) => {
          if (agent && agent._isPlayerAvoidanceAnchor) return true;
          return this._canOccupy(agent, wx, wz);
        },
      },
      displacedSet
    );
    if (displacedSet && this._hasLivePlayerAnchor) {
      displacedSet.delete(this._playerAvoidanceAnchor);
    }
  }

  _clampGroundAndEjectObstacles(dt, subsetActors = null) {
    const pool = Array.isArray(subsetActors) ? subsetActors : this.actors;
    for (let i = 0; i < pool.length; i++) {
      const a = pool[i];
      for (let iter = 0; iter < 4; iter++) {
        const hit = queryAllObstacleHit(a.x, a.z, a.radius, this.extraObstacles);
        if (!hit) break;
        a.x += hit.nx * (hit.penetration + 0.035);
        a.z += hit.nz * (hit.penetration + 0.035);
      }

      if (
        isInsideSunbendHomesteadZone(a.x, a.z, a.radius + 0.05) ||
        queryAllObstacleHit(a.x, a.z, a.radius, this.extraObstacles)
      ) {
        if (this._canOccupy(a, a.prevSafeX, a.prevSafeZ)) {
          a.x = a.prevSafeX;
          a.z = a.prevSafeZ;
        } else if (!a.isSubterraneanActor) {
          const safe = resolveSafeActorSpawnPosition(a.homeX, a.homeZ, {
            macroGraph: this.macroGraph,
            getWalkableY: this.getWalkableY,
            groundCache: this._groundCache,
            activeFloor: a.activeFloor || 0,
            extraObstacles: this.extraObstacles,
            corridorBox: a.corridorBox,
            radius: a.radius,
            seed: this.seed,
          });
          a.x = safe.x;
          a.y = safe.y;
          a.z = safe.z;
        }
      }

      if (a.isSubterraneanActor) {
        a.prevSafeX = a.x;
        a.prevSafeZ = a.z;
        a._groundDirty = false;
        this._syncActorBackref(a);
        continue;
      }

      const ts = this._sampleGroundCached(a.x, a.z, a.activeFloor || 0);
      if (ts.isWaterBlocked || isMacroWallBlockedWithRadius(this.macroGraph, a.x, a.z, a.radius)) {
        if (this._canOccupy(a, a.prevSafeX, a.prevSafeZ)) {
          a.x = a.prevSafeX;
          a.z = a.prevSafeZ;
          a.y = this._sampleGroundCached(a.x, a.z, a.activeFloor || 0).walkableY;
        } else {
          const safe = resolveSafeActorSpawnPosition(a.x, a.z, {
            macroGraph: this.macroGraph,
            getWalkableY: this.getWalkableY,
            groundCache: this._groundCache,
            activeFloor: a.activeFloor || 0,
            extraObstacles: this.extraObstacles,
            corridorBox: a.corridorBox,
            radius: a.radius,
            seed: this.seed,
          });
          a.x = safe.x;
          a.y = safe.y;
          a.z = safe.z;
        }
      } else {
        a.y = ts.walkableY;
      }

      a.prevSafeX = a.x;
      a.prevSafeZ = a.z;
      a._groundDirty = false;

      if ((a.isCaravanWagon || a.isPackCamel) && a.lodTier !== 'far') {
        const fwdStep = a.isCaravanWagon ? 0.75 : 0.55;
        const sinY = Math.sin(a.yaw);
        const cosY = Math.cos(a.yaw);
        const fY = this._sampleGroundCached(a.x + sinY * fwdStep, a.z + cosY * fwdStep, a.activeFloor || 0).walkableY;
        const bY = this._sampleGroundCached(a.x - sinY * fwdStep, a.z - cosY * fwdStep, a.activeFloor || 0).walkableY;
        const targetPitch = clampScalar(-Math.atan2(fY - bY, fwdStep * 2), -0.32, 0.32);
        a.pitch += (targetPitch - a.pitch) * Math.min(1, dt * 8.0);
      }
      this._syncActorBackref(a);
    }
  }

  _advanceNextTimestamp(currentNextAt, now, intervalSec, phaseOffset) {
    if (!Number.isFinite(intervalSec) || intervalSec <= 0) return Infinity;
    if (!Number.isFinite(currentNextAt)) {
      return now + phaseOffset * intervalSec;
    }
    if (now - currentNextAt < intervalSec) {
      return currentNextAt + intervalSec;
    }
    return now + intervalSec * (0.25 + 0.5 * phaseOffset);
  }

  update(dtSeconds = 0.016, envContext = null) {
    _LAST_ACTIVE_PATROL_SOLVER = this;
    const hasContext = envContext !== null && typeof envContext === 'object';
    const frameId = hasContext ? (envContext.frameId ?? envContext.tickId ?? null) : null;
    const strictDup = Boolean(
      hasContext ? (envContext.strictDuplicateTick ?? this.strictDuplicateTick) : this.strictDuplicateTick
    );

    if (frameId !== null && frameId !== undefined) {
      if (this.lastFrameId === frameId) {
        this._telemetry.duplicateTicksSkipped += 1;
        if (strictDup) {
          throw new Error(`DUPLICATE_NPC_SOLVER_TICK: frameId=${String(frameId)}`);
        }
        return this.actors;
      }
      this.lastFrameId = frameId;
    }

    const rawDt = Number(dtSeconds);
    const dt = Number.isFinite(rawDt) ? Math.min(Math.max(0, rawDt), 0.25) : 0.016;
    this._elapsed += dt;
    this._telemetry.framesUpdated += 1;

    let clockOrWeatherChanged = false;
    let activeCombatSet = null;
    if (hasContext) {
      const fx = envContext.focusX ?? envContext.focusPos?.x ?? envContext.playerPos?.x ?? envContext.cameraPos?.x;
      const fz = envContext.focusZ ?? envContext.focusPos?.z ?? envContext.playerPos?.z ?? envContext.cameraPos?.z;
      if (Number.isFinite(Number(fx)) && Number.isFinite(Number(fz))) {
        this.focusX = Number(fx);
        this.focusZ = Number(fz);
      }
      if (Number.isFinite(Number(envContext.activeFloor))) {
        this.activeFloor = Number(envContext.activeFloor);
      }
      if (envContext.playerPos && Number.isFinite(Number(envContext.playerPos.x)) && Number.isFinite(Number(envContext.playerPos.z))) {
        const px = Number(envContext.playerPos.x);
        const pz = Number(envContext.playerPos.z);
        const pyRaw = envContext.playerPos.y;
        const py = Number.isFinite(Number(pyRaw))
          ? Number(pyRaw)
          : this._sampleGroundCached(px, pz, this.activeFloor).walkableY;
        this._playerAvoidanceAnchor.x = px;
        this._playerAvoidanceAnchor.y = py;
        this._playerAvoidanceAnchor.z = pz;
        this._playerAvoidanceAnchor.vx = Number(envContext.playerVel?.x ?? 0) || 0;
        this._playerAvoidanceAnchor.vz = Number(envContext.playerVel?.z ?? 0) || 0;
        this._playerAvoidanceAnchor.radius = Math.max(0.25, Number(envContext.playerRadius ?? HUMANOID_CAPSULE_RADIUS_M));
        this._playerAvoidanceAnchor.floorId = Number(envContext.playerFloorId ?? this.activeFloor);
        this._playerAvoidanceAnchor.activeFloor = this._playerAvoidanceAnchor.floorId;
        this._playerAvoidanceAnchor.domainId = Number.isInteger(envContext.domainId) ? envContext.domainId : 0;
        this._hasLivePlayerAnchor = true;
      } else {
        this._hasLivePlayerAnchor = false;
      }
      if (Array.isArray(envContext.combatEntityIds) && envContext.combatEntityIds.length > 0) {
        activeCombatSet = new Set(envContext.combatEntityIds.map(String));
      }

      const incomingHour = envContext.hourOfDay ?? envContext.timeOfDay ?? envContext.worldHour;
      const incomingWeather = envContext.weatherState ?? envContext.weather ?? envContext.weatherId;
      if (incomingHour !== undefined && incomingHour !== null) {
        const normH = normalizeNpcScheduleHour(incomingHour);
        if (Math.abs(normH - this.hourOfDay) > 0.01 || typeof incomingHour === 'string') {
          this.hourOfDay = normH;
          clockOrWeatherChanged = true;
        }
      }
      if (incomingWeather !== undefined && incomingWeather !== null) {
        const normW = normalizeNpcWeatherState(incomingWeather);
        if (normW.weatherId !== this.weatherState) {
          this.weatherInfo = normW;
          this.weatherState = normW.weatherId;
          clockOrWeatherChanged = true;
        }
      }
      if (clockOrWeatherChanged) {
        this._refreshAllActorSchedules(false);
      }
    }

    this._scheduleRefreshTimer += dt;
    if (this._scheduleRefreshTimer >= 1.5) {
      this._scheduleRefreshTimer = 0;
      this._refreshAllActorSchedules(false);
    }

    this._lifeRoutineAccumDt += dt;
    const shouldTickLifeRoutines =
      this.disableDistanceLod ||
      !this._lifeRoutineInitialized ||
      clockOrWeatherChanged ||
      this._lifeRoutineAccumDt >= 0.25;

    if (this.lifeRoutineDirector && shouldTickLifeRoutines) {
      const runFullContinentRoutines =
        this.disableDistanceLod || !this._lifeRoutineInitialized || clockOrWeatherChanged;
      const routineDt = this._lifeRoutineInitialized ? Math.min(this._lifeRoutineAccumDt, 1.0) : dt;
      this._lifeRoutineAccumDt = 0;
      this._lifeRoutineInitialized = true;

      const fullPersonas = this.lifeRoutineDirector._personas;
      let scopedPersonas = null;
      const maxActiveSq =
        (NPC_SIMULATION_LOD_TIERS.far.maxDistM + 5.0) * (NPC_SIMULATION_LOD_TIERS.far.maxDistM + 5.0);

      if (this.lifeRoutineDirector._runtimeStates) {
        if (!runFullContinentRoutines && fullPersonas instanceof Map) {
          scopedPersonas = new Map();
        }
        for (let sIdx = 0; sIdx < this.actors.length; sIdx++) {
          const aSync = this.actors[sIdx];
          const dxF = aSync.x - this.focusX;
          const dzF = aSync.z - this.focusZ;
          const isNearActive = runFullContinentRoutines || (dxF * dxF + dzF * dzF <= maxActiveSq);
          if (!isNearActive) continue;
          const rtState = this.lifeRoutineDirector._runtimeStates.get(aSync.id);
          if (rtState && rtState.position) {
            rtState.position.x = aSync.x;
            rtState.position.y = aSync.y;
            rtState.position.z = aSync.z;
          }
          if (scopedPersonas) {
            const pObj = fullPersonas.get(aSync.id);
            if (pObj) scopedPersonas.set(aSync.id, pObj);
          }
        }
      }

      let routineFrame = null;
      try {
        if (scopedPersonas) {
          this.lifeRoutineDirector._personas = scopedPersonas;
        }
        routineFrame = this.lifeRoutineDirector.tickNpcLifeRoutines(
          routineDt,
          this.hourOfDay,
          this.weatherInfo?.isSnow
            ? 'winter_snowfall_flurry'
            : this.weatherInfo?.isRain
              ? 'monsoon_downpour_storm'
              : 'clear_radiant_breeze',
          hasContext ? (envContext.playerPos || null) : null
        );
      } finally {
        if (scopedPersonas) {
          this.lifeRoutineDirector._personas = fullPersonas;
        }
      }

      const routineList = Array.isArray(routineFrame)
        ? routineFrame
        : Array.isArray(routineFrame?.npcStates)
          ? routineFrame.npcStates
          : null;
      if (runFullContinentRoutines) {
        this._cachedRoutineById.clear();
      }
      if (routineList) {
        for (let r = 0; r < routineList.length; r++) {
          this._cachedRoutineById.set(routineList[r].npcId, routineList[r]);
        }
      }
    }

    this._skirmishAccumDt += dt;
    if (this.disableDistanceLod || !this._skirmishesInitialized || this._skirmishAccumDt >= 0.10) {
      const skDt = this._skirmishesInitialized ? Math.min(this._skirmishAccumDt, 0.25) : dt;
      this._skirmishAccumDt = 0;
      this._skirmishesInitialized = true;
      this._updateDynamicPatrolSkirmishes(skDt);
    }

    const evalContext = hasContext
      ? { ...envContext, _activeCombatSet: activeCombatSet }
      : { _activeCombatSet: null };

    const tierCounts = {
      combat_active: 0,
      near: 0,
      transition: 0,
      far: 0,
      dormant: 0,
    };

    if (this.disableDistanceLod) {
      for (let i = 0; i < this.actors.length; i++) {
        const entry = this.actors[i];
        entry.lodTier = 'combat_active';
        tierCounts.combat_active += 1;
        this._advanceActorWithWallSliding(entry, dt);
        entry.thinkCount += 1;
        entry.moveCount += 1;
        entry.animCount += 1;
        this._telemetry.stepCounts.think += 1;
        this._telemetry.stepCounts.move += 1;
        this._telemetry.stepCounts.anim += 1;
        this._telemetry.thinkByTier.combat_active += 1;
        this._telemetry.moveByTier.combat_active += 1;
        this._telemetry.animByTier.combat_active += 1;
      }
      this._resolveSpatialGridCapsuleSeparation();
      this._clampGroundAndEjectObstacles(dt);
      this._resolveSpatialGridCapsuleSeparation();
      for (let i = 0; i < this.actors.length; i++) {
        this._syncActorBackref(this.actors[i]);
      }
      this._telemetry.tierCounts = tierCounts;
      return this.actors;
    }

    const now = this._elapsed;
    const separationCandidates = [];
    const groundClampSet = new Set();
    let anySeparationTriggered = false;
    let frameThinkWakeups = 0;
    let frameMoveWakeups = 0;
    let frameAnimWakeups = 0;

    for (let i = 0; i < this.actors.length; i++) {
      const entry = this.actors[i];
      if (frameId !== null && frameId !== undefined) {
        if (entry.lastUpdatedFrameId === frameId) continue;
        entry.lastUpdatedFrameId = frameId;
      }

      const prevTierId = entry.lodTier;
      const tier = this.classifyActorLodTier(entry, this.focusX, this.focusZ, evalContext);
      entry.lodTier = tier.id;
      tierCounts[tier.id] = (tierCounts[tier.id] || 0) + 1;

      const rSnap = this._cachedRoutineById.get(entry.id) || null;
      const rtState = this.lifeRoutineDirector?._runtimeStates?.get?.(entry.id) || null;

      if (tier.id === 'dormant') {
        entry._wasDormant = true;
        entry._needsReentryGrounding = true;
        if (rSnap) {
          this._syncRoutineMetadataToEntry(entry, rSnap, rtState, false);
        }
        if (clockOrWeatherChanged || now >= (entry._nextAnalyticUpdateAt ?? (entry._lastAnalyticUpdateAt + 1.5))) {
          const analyticDt = Math.max(0, now - entry._lastAnalyticUpdateAt);
          this._advanceDormantActorAnalytically(entry, analyticDt);
          entry._lastAnalyticUpdateAt = now;
          entry._nextAnalyticUpdateAt = now + 1.5;
          this._telemetry.stepCounts.dormantAnalyticUpdates += 1;
          this._syncActorBackref(entry);
        }
        continue;
      }

      if (entry._wasDormant || entry._needsReentryGrounding) {
        const pendingAnalyticDt = Math.max(0, now - entry._lastAnalyticUpdateAt);
        if (pendingAnalyticDt > 0) {
          this._advanceDormantActorAnalytically(entry, pendingAnalyticDt);
        }
        entry._lastAnalyticUpdateAt = now;
        this._reenterActiveFieldAndSnapGround(entry);
        entry.lastThinkAt = now;
        entry.lastMoveAt = now;
        entry.lastAnimAt = now;
        entry.nextThinkAt = now + entry.phaseOffset * tier.thinkIntervalSec;
        entry.nextMoveAt = now + entry.movePhaseOffset * tier.moveIntervalSec;
        entry.nextAnimAt = now + entry.animPhaseOffset * tier.animIntervalSec;
      } else if (prevTierId && prevTierId !== tier.id) {
        entry.nextThinkAt = Math.min(entry.nextThinkAt, now + entry.phaseOffset * tier.thinkIntervalSec);
        entry.nextMoveAt = Math.min(entry.nextMoveAt, now + entry.movePhaseOffset * tier.moveIntervalSec);
        entry.nextAnimAt = Math.min(entry.nextAnimAt, now + entry.animPhaseOffset * tier.animIntervalSec);
      }
      entry._lastAnalyticUpdateAt = now;

      if (tier.enablePairwiseSeparation) {
        separationCandidates.push(entry);
      }
      if (entry._groundDirty) {
        groundClampSet.add(entry);
      }

      let actorTouched = false;

      if (now >= entry.nextThinkAt) {
        const thinkDt = Math.min(Math.max(dt, now - entry.lastThinkAt), 0.25);
        this._stepActorThink(entry, thinkDt, rSnap, rtState);
        entry.lastThinkAt = now;
        entry.nextThinkAt = this._advanceNextTimestamp(
          entry.nextThinkAt,
          now,
          tier.thinkIntervalSec,
          entry.phaseOffset
        );
        entry.thinkCount += 1;
        frameThinkWakeups += 1;
        this._telemetry.stepCounts.think += 1;
        this._telemetry.thinkByTier[tier.id] += 1;
        actorTouched = true;
      }

      if (now >= entry.nextMoveAt) {
        const moveDt = Math.min(Math.max(dt, now - entry.lastMoveAt), 0.25);
        const beforeX = entry.x;
        const beforeZ = entry.z;
        this._stepActorMove(entry, moveDt, tier);
        entry.lastMoveAt = now;
        entry.nextMoveAt = this._advanceNextTimestamp(
          entry.nextMoveAt,
          now,
          tier.moveIntervalSec,
          entry.movePhaseOffset
        );
        entry.moveCount += 1;
        frameMoveWakeups += 1;
        this._telemetry.stepCounts.move += 1;
        this._telemetry.moveByTier[tier.id] += 1;
        actorTouched = true;

        if (Math.abs(entry.x - beforeX) > 1e-5 || Math.abs(entry.z - beforeZ) > 1e-5) {
          groundClampSet.add(entry);
          if (tier.enablePairwiseSeparation) {
            anySeparationTriggered = true;
          }
        }
      }

      if (now >= entry.nextAnimAt) {
        const animDt = Math.min(Math.max(dt, now - entry.lastAnimAt), 0.25);
        this._stepActorAnimation(entry, animDt, tier, rSnap);
        entry.lastAnimAt = now;
        entry.nextAnimAt = this._advanceNextTimestamp(
          entry.nextAnimAt,
          now,
          tier.animIntervalSec,
          entry.animPhaseOffset
        );
        entry.animCount += 1;
        frameAnimWakeups += 1;
        this._telemetry.stepCounts.anim += 1;
        this._telemetry.animByTier[tier.id] += 1;
        actorTouched = true;
      }

      if (actorTouched && !groundClampSet.has(entry)) {
        this._syncActorBackref(entry);
      }
    }

    if (!anySeparationTriggered && this._hasLivePlayerAnchor && separationCandidates.length > 0) {
      const px = this._playerAvoidanceAnchor.x;
      const pz = this._playerAvoidanceAnchor.z;
      const pr = this._playerAvoidanceAnchor.radius;
      for (let s = 0; s < separationCandidates.length; s++) {
        const cand = separationCandidates[s];
        const minD = cand.radius + pr + 0.04;
        const dxP = cand.x - px;
        const dzP = cand.z - pz;
        if (
          dxP * dxP + dzP * dzP < minD * minD &&
          areAgentsVerticallyCompatible(cand, this._playerAvoidanceAnchor, this.localAvoidance.maxVerticalSeparationM)
        ) {
          anySeparationTriggered = true;
          break;
        }
      }
    }

    if (anySeparationTriggered && (separationCandidates.length > 1 || (this._hasLivePlayerAnchor && separationCandidates.length >= 1))) {
      this._resolveSpatialGridCapsuleSeparation(separationCandidates, groundClampSet, hasContext ? envContext : null);
    }
    if (groundClampSet.size > 0) {
      const dirtyActors = Array.from(groundClampSet);
      this._clampGroundAndEjectObstacles(dt, dirtyActors);
    }

    if (this.meshStreamGroup) {
      this.streamActorMeshesAroundFocus(this.focusX, this.focusZ, {
        activeFloor: this.activeFloor,
      });
    }

    this._telemetry.tierCounts = tierCounts;
    if (frameThinkWakeups > this._telemetry.maxThinkWakeupsInSingleFrame) {
      this._telemetry.maxThinkWakeupsInSingleFrame = frameThinkWakeups;
    }
    if (frameMoveWakeups > this._telemetry.maxMoveWakeupsInSingleFrame) {
      this._telemetry.maxMoveWakeupsInSingleFrame = frameMoveWakeups;
    }
    if (frameAnimWakeups > this._telemetry.maxAnimWakeupsInSingleFrame) {
      this._telemetry.maxAnimWakeupsInSingleFrame = frameAnimWakeups;
    }
    if (this._telemetry.frameThinkWakeupsHistory.length >= 240) {
      this._telemetry.frameThinkWakeupsHistory.shift();
      this._telemetry.frameMoveWakeupsHistory.shift();
    }
    this._telemetry.frameThinkWakeupsHistory.push(frameThinkWakeups);
    this._telemetry.frameMoveWakeupsHistory.push(frameMoveWakeups);

    return this.actors;
  }

  streamActorMeshesAroundFocus(focusX = 0, focusZ = 0, options = {}) {
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;
    const targetGroup = options.sceneGroup || options.parentGroup || this.meshStreamGroup;
    if (targetGroup && !this.meshStreamGroup) {
      this.meshStreamGroup = targetGroup;
    }
    const loadR = Math.max(8.0, Number(options.activeRadiusM ?? options.streamLoadRadiusM ?? this.streamLoadRadiusM));
    const unloadR = Math.max(loadR + 12.0, Number(options.streamUnloadRadiusM ?? this.streamUnloadRadiusM));
    const loadSq = loadR * loadR;
    const unloadSq = unloadR * unloadR;
    const curFloor = Number(options.activeFloor ?? this.activeFloor ?? 0);
    let activeMeshesCount = 0;

    for (let i = 0; i < this.actors.length; i++) {
      const entry = this.actors[i];
      const ref = entry.ref;
      if (!ref || ref.isCaravanWagon) continue;
      const actorFloor = Number(entry.activeFloor ?? ref.activeFloor ?? ref.floorNumber ?? 0);
      const sameFloor = actorFloor === curFloor;
      const dx = entry.x - fx;
      const dz = entry.z - fz;
      const dSq = dx * dx + dz * dz;

      if (sameFloor && dSq <= loadSq) {
        if (!ref.mesh) {
          const mesh = instantiateCorrelatedActor3D(ref, this._sculptorOption);
          ref.mesh = mesh;
          mesh.position.set(entry.x, entry.y, entry.z);
          mesh.rotation.y = entry.yaw;
          if (entry.scheduleState && entry.lodTier !== 'dormant') {
            applyNpcSchedulePoseAndLighting3D(
              mesh,
              entry.scheduleState,
              this._elapsed,
              entry,
              { simplifiedRigidPose: entry.lodTier === 'far', animDt: 0.016 }
            );
          }
          if (targetGroup && typeof targetGroup.add === 'function') {
            targetGroup.add(mesh);
          }
        }
        activeMeshesCount++;
      } else if (ref.mesh && (!sameFloor || dSq > unloadSq)) {
        if (ref.mesh.parent) {
          ref.mesh.parent.remove(ref.mesh);
        }
        ref.mesh = null;
      }
    }
    return activeMeshesCount;
  }
}

export function getSimulationTelemetry(solverOrPopulation = null) {
  const solver =
    solverOrPopulation instanceof NpcAndCaravanPatrolSolver3D
      ? solverOrPopulation
      : solverOrPopulation?.patrolSolver instanceof NpcAndCaravanPatrolSolver3D
        ? solverOrPopulation.patrolSolver
        : _LAST_ACTIVE_PATROL_SOLVER;
  return solver ? solver.getSimulationTelemetry() : null;
}

export function resetSimulationTelemetry(solverOrPopulation = null) {
  const solver =
    solverOrPopulation instanceof NpcAndCaravanPatrolSolver3D
      ? solverOrPopulation
      : solverOrPopulation?.patrolSolver instanceof NpcAndCaravanPatrolSolver3D
        ? solverOrPopulation.patrolSolver
        : _LAST_ACTIVE_PATROL_SOLVER;
  if (solver) solver.resetSimulationTelemetry();
}

export function updateNpcAndCaravanPatrols(actorsOrSolver, dtSeconds = 0.016, options = {}) {
  if (actorsOrSolver instanceof NpcAndCaravanPatrolSolver3D) {
    return actorsOrSolver.update(dtSeconds, options);
  }
  if (Array.isArray(actorsOrSolver)) {
    const solver = new NpcAndCaravanPatrolSolver3D({ ...options, actors: actorsOrSolver });
    return solver.update(dtSeconds, options);
  }
  return [];
}

export function assistFriendlyPatrolSkirmish(solverOrPopulation, skirmishIdOrPos = null, partyContext = {}) {
  const solver =
    solverOrPopulation instanceof NpcAndCaravanPatrolSolver3D
      ? solverOrPopulation
      : solverOrPopulation?.patrolSolver instanceof NpcAndCaravanPatrolSolver3D
        ? solverOrPopulation.patrolSolver
        : null;
  if (!solver) {
    return { success: false, reason: 'solver_unavailable', messageZh: '巡逻博弈解算器未初始化。' };
  }
  return solver.assistPatrolSkirmish(skirmishIdOrPos, partyContext);
}

/* ============================================================================
 * 2. Culturally Authentic Racial Onomastics & Physical Trait Pools
 * ========================================================================== */

const RACIAL_NAME_LEXICON = Object.freeze({
  human: {
    given: ['霍尔顿', '罗兰', '艾德蒙', '玛格丽特', '克莱尔', '加雷斯', '汉娜', '康拉德', '薇薇安', '奥托'],
    givenEn: ['Holden', 'Roland', 'Edmund', 'Margaret', 'Claire', 'Gareth', 'Hannah', 'Conrad', 'Vivian', 'Otto'],
    surnamesRiver: ['水车', '麦穗', '铁犁', '渡口', '灰石', '橡木桶', '河湾'],
    surnamesNoble: ['冯·鸦冠', '德·科米尔', '金秤', '白银狮', '兰卡斯特', '高塔'],
    hairPalette: [0x3b2c20, 0x5c3a21, 0x1e1b18, 0x92400e, 0x78350f, 0x6b7280],
    skinPalette: [0xe8be9e, 0xd9a982, 0xf0c9ab, 0xd5a07a],
  },
  dwarf: {
    given: ['索尔加', '巴林', '朵尔嘉', '托尔金', '布伦达', '格里姆', '达尔甘', '赫尔嘉', '奥斯特', '莫格林'],
    givenEn: ['Thorgar', 'Balin', 'Dolga', 'Torkin', 'Brenda', 'Grimm', 'Durgan', 'Helga', 'Orik', 'Morgrin'],
    surnames: ['铜砧', '寒铁脉', '深炉', '碎岩锤', '金砧台', '铁须', '黑曜镐'],
    hairPalette: [0x9a3412, 0x7c2d12, 0xb45309, 0x1c1917, 0x57534e, 0xd97706],
    skinPalette: [0xd49b72, 0xc68b59, 0xdfa87f],
    beardStyles: ['dwarf_braided', 'dwarf_forked_rings', 'dwarf_royal_triple', 'dwarf_ironbeard'],
  },
  duergar: {
    given: ['莫格', '赫尔达', '达戈尔', '克拉格', '瓦尔卡', '斯托姆'],
    givenEn: ['Morg', 'Hulda', 'Dagor', 'Krag', 'Valka', 'Storn'],
    surnames: ['灰钢', '熄炉', '暗砧', '煤渣', '裂矿'],
    hairPalette: [0xd4d4d8, 0xa1a1aa, 0xe4e4e7, 0x52525b],
    skinPalette: [0x64748b, 0x475569, 0x52525b],
    beardStyles: ['dwarf_ironbeard', 'dwarf_forked_rings', 'dwarf_braided'],
  },
  elf: {
    given: ['瑟兰迪尔', '艾洛温', '凯勒布', '莉亚德琳', '芬罗德', '伊莎贝尔', '塔尔文', '妮姆瑞尔'],
    givenEn: ['Thrandir', 'Elowen', 'Caleb', 'Liadrin', 'Finrod', 'Ysabel', 'Talwyn', 'Nimriel'],
    surnames: ['星轨', '苔冠', '银叶', '晨露', '古橡', '月弦'],
    hairPalette: [0xd4af37, 0xeab308, 0x3f6212, 0xf8fafc, 0x78350f],
    skinPalette: [0xf1d9c0, 0xebd0b3, 0xd4a373],
  },
  drow: {
    given: ['维尔娜', '扎克纳', '伊尔芙', '玛莉丝', '迪宁', '索拉恩'],
    givenEn: ['Vierna', 'Zakna', 'Ilvara', 'Malice', 'Dinin', 'Solaufein'],
    surnames: ['幽影', '蛛网', '暗月', '夜刃', '渊歌'],
    hairPalette: [0xf1f5f9, 0xe2e8f0, 0xcbd5e1],
    skinPalette: [0x524c68, 0x433d58, 0x615a7a],
  },
  half_elf: {
    given: ['亚历克斯', '瑟琳', '洛伦', '艾琳', '朱利安', '菲奥娜', '维兰'],
    givenEn: ['Alex', 'Celine', 'Loren', 'Eileen', 'Julian', 'Fiona', 'Vaelan'],
    surnames: ['双林', '风语', '渡鸦', '晨星', '银溪'],
    hairPalette: [0x451a03, 0x78350f, 0xd97706, 0x365314, 0x1e293b],
    skinPalette: [0xe6be9a, 0xedd0b6, 0xdca884],
  },
  halfling: {
    given: ['皮聘', '萝西', '梅里', '托比', '波比', '萨姆', '黛西'],
    givenEn: ['Pippin', 'Rosie', 'Merry', 'Toby', 'Poppy', 'Sam', 'Daisy'],
    surnames: ['麦穗', '甜溪', '茶壶', '芦苇岸', '暖炉', '好桶'],
    hairPalette: [0x78350f, 0x92400e, 0xb45309, 0x57534e],
    skinPalette: [0xe2b48f, 0xdca882, 0xebb58f],
  },
  gnome: {
    given: ['菲兹', '妮莎', '博尔顿', '贝尔', '吉姆利克', '缇娜', '奥尔森'],
    givenEn: ['Fizz', 'Nissa', 'Bolton', 'Beldin', 'Gimlik', 'Tina', 'Orson'],
    surnames: ['发条', '晶镜', '铜齿', '荧光孢', '星盘', '坩埚'],
    hairPalette: [0xd97706, 0xb45309, 0x4d7c0f, 0xe4e4e7, 0x0284c7],
    skinPalette: [0xe5b899, 0xdfc1a0, 0x71717a],
  },
  tiefling: {
    given: ['达米安', '莉莉丝', '维克多', '薇拉', '莫德凯', '阿卡迪亚', '泽维尔'],
    givenEn: ['Damian', 'Lilith', 'Victor', 'Vera', 'Mordecai', 'Arcadia', 'Xavier'],
    surnames: ['灰指', '余烬', '逆铭', '暗契', '赤角', '破晓'],
    hairPalette: [0x18181b, 0x27272a, 0x450a0a, 0x3b0764],
    skinPalette: [0xb91c1c, 0x991b1b, 0x6d28d9, 0xbe123c],
    hornStyles: ['tiefling_swept', 'tiefling_ram', 'tiefling_crown_horns', 'tiefling_twisted'],
    tailStyles: ['demon_spade', 'demon_barbed'],
  },
  dragonborn: {
    given: ['巴拉萨', '卡希尔', '罗格尔', '娜拉', '托林', '苏拉'],
    givenEn: ['Balasar', 'Kriv', 'Rhogar', 'Nala', 'Torinn', 'Sora'],
    surnames: ['赤鳞氏族', '霜息氏族', '雷爪氏族', '青铜潮氏族'],
    hairPalette: [0x450a0a, 0x1e3a8a, 0x94a3b8, 0x78350f],
    skinPalette: [0xb91c1c, 0x1d4ed8, 0xcbd5e1, 0xb45309],
  },
  half_orc: {
    given: ['格罗姆', '莎尔卡', '德拉戈', '乌尔格', '玛拉', '雷克'],
    givenEn: ['Grom', 'Sharka', 'Drago', 'Urg', 'Mara', 'Rekk'],
    surnames: ['裂岩', '铁牙', '断杉', '霜狼', '重锚'],
    hairPalette: [0x1c1917, 0x27272a, 0x3f2e21],
    skinPalette: [0x5c7a52, 0x6b8e62, 0x4d6b45],
  },
  githyanki: {
    given: ['沃斯', '莱泽拉', '基斯拉克', '萨尔维', '泽尔'],
    givenEn: ['Voss', 'Laezera', 'Kithrak', 'Sarth', 'Zel'],
    surnames: ['星刃', '银空', '图纳拉斯', '裂界'],
    hairPalette: [0x451a03, 0x7f1d1d, 0x18181b],
    skinPalette: [0xa3a858, 0x92994a],
  },
  aasimar: {
    given: ['塞拉菲娜', '奥瑞恩', '伊莲娜', '卡西乌斯', '卢西安'],
    givenEn: ['Seraphina', 'Orion', 'Elena', 'Cassius', 'Lucian'],
    surnames: ['晨辉', '白羽', '圣钟', '净火'],
    hairPalette: [0xfef08a, 0xf8fafc, 0xfbbf24],
    skinPalette: [0xf5e1c8, 0xfef3c7],
  },
  goliath: {
    given: ['科尔加', '塔尔卡', '奥古斯', '玛维克', '布隆'],
    givenEn: ['Kolgar', 'Tharka', 'Augus', 'Mavik', 'Bronn'],
    surnames: ['踏雪峰', '碎冰崖', '擎云岩', '守北峡'],
    hairPalette: [0x1e293b, 0x0f172a],
    skinPalette: [0x94a3b8, 0x78889c],
  },
});

/* ============================================================================
 * 3. Modular Occupation -> 0.042m 3D Outfit, Prop, Strata & Dialogue Templates
 * ========================================================================== */

export const OCCUPATION_APPEARANCE_TEMPLATES = Object.freeze({
  miner: {
    id: 'miner',
    nameZh: '深脉矿工',
    socialClass: 'artisan',
    portraitClassId: 'fighter',
    archetype: 'miner',
    bodyStyle: 'miner_soot_apron',
    headgear: 'miner_lamp_helm',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'heavy_pickaxe',
    leftHand: 'raw_crystal_chunk',
    primary: 0x3f2e21,
    secondary: 0x52525b,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x1c1917,
    glowColor: 0xfef08a,
    preferredRaces: ['dwarf', 'gnome', 'goliath', 'half_orc', 'duergar', 'human'],
    personalityPool: ['耐劳寡言', '识矿如神', '憎恶偷矿贼', '重诺如铁'],
    toolMentionZh: '黄铜晶石矿盔与重型十字镐',
  },
  blacksmith: {
    id: 'blacksmith',
    nameZh: '冷铁锻匠',
    socialClass: 'artisan',
    portraitClassId: 'fighter',
    archetype: 'blacksmith',
    bodyStyle: 'smith_apron',
    headgear: 'none',
    pauldronStyle: 'bare_muscular',
    hipAccessory: 'pouch',
    rightHand: 'forge_hammer',
    leftHand: 'hot_iron_tongs',
    primary: 0x5c2d0c,
    secondary: 0x3f3f46,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x1c1917,
    glowColor: 0xff6d00,
    preferredRaces: ['dwarf', 'half_orc', 'human', 'dragonborn', 'goliath'],
    personalityPool: ['脾气火爆', '手艺苛刻', '厌恶劣质假银', '豪爽仗义'],
    toolMentionZh: '锻铁重锤与烧红火钳',
  },
  fisher: {
    id: 'fisher',
    nameZh: '河湾渔夫',
    socialClass: 'working_folk',
    portraitClassId: 'ranger',
    archetype: 'fisher',
    bodyStyle: 'fisher_oilskin',
    headgearVariants: ['fisher_straw_hat', 'sailor_bandana'],
    pauldronStyle: 'cloth',
    hipAccessory: 'pouch',
    weaponVariants: [
      { rightHand: 'barbed_harpoon', leftHand: 'coiled_net', toolLabel: '倒刺鱼叉与麻绳渔网' },
      { rightHand: 'fishing_rod', leftHand: 'lantern', toolLabel: '长竹钓竿与防雾提灯' },
    ],
    primary: 0x3b4d61,
    secondary: 0x78350f,
    trim: 0xd97706,
    pants: 0x334155,
    boots: 0x1c1917,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'halfling', 'half_elf', 'half_orc', 'dragonborn'],
    personalityPool: ['熟悉水文暗流', '警惕夜雾水鬼', '消息灵通', '随和健谈'],
    toolMentionZh: '防水皮靴与捕鱼家伙',
  },
  ferryman: {
    id: 'ferryman',
    nameZh: '暗河摆渡人',
    socialClass: 'working_folk',
    portraitClassId: 'ranger',
    archetype: 'ferryman',
    bodyStyle: 'fisher_oilskin',
    headgearVariants: ['sailor_bandana', 'fisher_straw_hat'],
    pauldronStyle: 'cloth',
    rightHand: 'ferry_oar_pole',
    leftHand: 'lantern',
    primary: 0x3b4d54,
    secondary: 0x6b4e35,
    trim: 0xa67c37,
    pants: 0x1e293b,
    boots: 0x1c1917,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'half_orc', 'tiefling', 'half_elf'],
    personalityPool: ['嘴严守秘', '只认现银与信物', '夜航老手'],
    toolMentionZh: '长木船桨与引航防风灯',
  },
  farmer: {
    id: 'farmer',
    nameZh: '谷地农夫',
    socialClass: 'working_folk',
    portraitClassId: 'fighter',
    archetype: 'farmer',
    bodyStyle: 'farmer_overalls',
    headgear: 'farmer_straw_hat',
    pauldronStyle: 'linen_rolled',
    rightHand: 'iron_pitchfork',
    leftHand: 'wheat_sheaf',
    primary: 0x4b5d6e,
    secondary: 0xd8ceb8,
    trim: 0x9c7336,
    pants: 0x3b4652,
    boots: 0x451a03,
    preferredRaces: ['human', 'halfling', 'half_orc', 'dwarf'],
    personalityPool: ['淳朴勤恳', '担忧上游水脉', '熟悉田间小径'],
    toolMentionZh: '宽檐草帽、亚麻背带裤与三齿铁草叉',
  },
  monastic_scholar: {
    id: 'monastic_scholar',
    nameZh: '修道学者',
    socialClass: 'clergy_scholar',
    portraitClassId: 'wizard',
    archetype: 'monastic_scholar',
    bodyStyle: 'layered_robe',
    headgear: 'scholar_cowl_hood',
    pauldronStyle: 'mantle',
    backAccessory: 'scholar_satchel',
    hipAccessory: 'spellbook',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
    primary: 0x334e68,
    secondary: 0xd6cbb2,
    trim: 0xc89b3c,
    pants: 0x1e293b,
    boots: 0x3e2723,
    glowColor: 0xffcc80,
    preferredRaces: ['human', 'elf', 'half_elf', 'aasimar', 'gnome', 'tiefling', 'githyanki'],
    personalityPool: ['博闻强识', '严谨考据', '忧心古封印松动'],
    toolMentionZh: '兜帽长袍、肩挎书匣与守夜提灯',
  },
  noble_magnate: {
    id: 'noble_magnate',
    nameZh: '大商贾贵族',
    socialClass: 'mercantile_nobility',
    portraitClassId: 'bard',
    archetype: 'noble_magnate',
    bodyStyle: 'velvet_highcollar_coat',
    headgear: 'noble_feathered_cap',
    pauldronStyle: 'mantle',
    chestEmblem: 'noble_gem_cravat',
    hipAccessory: 'pouch',
    rightHand: 'jeweled_cane',
    leftHand: 'gold_coin_pouch',
    primary: 0x6e352c,
    secondary: 0xd8ceb8,
    trim: 0xb38b46,
    cape: 0x4a2822,
    pants: 0x2e2a27,
    boots: 0x241d18,
    plumeColor: 0xd6c7a9,
    glowColor: 0x38bdf8,
    preferredRaces: ['human', 'elf', 'half_elf', 'dwarf', 'tiefling', 'dragonborn'],
    personalityPool: ['讲究门第礼仪', '精于复式账目', '痛恨假银乱市'],
    toolMentionZh: '天鹅绒金边立领大衣、羽饰软帽与宝石手杖',
  },
  tavern_chef: {
    id: 'tavern_chef',
    nameZh: '酒馆主厨',
    socialClass: 'artisan',
    portraitClassId: 'bard',
    archetype: 'tavern_chef',
    bodyStyle: 'chef_double_apron',
    headgear: 'chef_tall_toque',
    pauldronStyle: 'linen_rolled',
    rightHand: 'butcher_cleaver',
    leftHand: 'iron_ladle',
    primary: 0xe0d7c3,
    secondary: 0xc8bca4,
    trim: 0x753a2f,
    pants: 0x334155,
    boots: 0x1c1917,
    preferredRaces: ['halfling', 'human', 'dwarf', 'half_orc', 'half_elf'],
    personalityPool: ['热情好客', '对食材极度挑剔', '耳听八方酒客八卦'],
    toolMentionZh: '高白厨帽、双排扣围裙与精钢菜刀铁汤勺',
  },
  guild_receptionist: {
    id: 'guild_receptionist',
    nameZh: '冒险者公会接待员',
    socialClass: 'guild_staff',
    portraitClassId: 'bard',
    archetype: 'guild_receptionist',
    bodyStyle: 'guild_double_breasted',
    headgear: 'receptionist_ribbon_beret',
    pauldronStyle: 'cloth',
    chestEmblem: 'guild_star_brooch',
    rightHand: 'guild_quill_clipboard',
    leftHand: 'wax_sealed_quest_scroll',
    primary: 0x3e5268,
    secondary: 0xdcd3bf,
    trim: 0xb38b46,
    pants: 0x1e293b,
    boots: 0x3e2723,
    glowColor: 0x38bdf8,
    preferredRaces: ['half_elf', 'human', 'elf', 'aasimar', 'halfling', 'tiefling'],
    personalityPool: ['干练周到', '熟记全境悬赏阶级', '温和却不失原则'],
    toolMentionZh: '钴蓝镶金双排扣公会制服、星羽胸针与登记羽笔羊皮册',
  },
  guild_mentor: {
    id: 'guild_mentor',
    nameZh: '冒险者公会驻堂导师',
    socialClass: 'guild_staff',
    portraitClassId: 'paladin',
    archetype: 'paladin',
    bodyStyle: 'plate_tabard',
    headgear: 'none',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: true,
    scarredCloak: true,
    primary: 0x3b4d61,
    secondary: 0x94a3b8,
    trim: 0xd97706,
    cape: 0x334155,
    pants: 0x1e293b,
    boots: 0x64748b,
    preferredRaces: ['human', 'dwarf', 'dragonborn', 'half_orc'],
    personalityPool: ['身经百战', '严厉而护短', '一眼识破新人的破绽'],
    toolMentionZh: '战损重甲、伤痕羊毛斗篷与灰星导师阔剑纹章盾',
  },
  wandering_swordsman: {
    id: 'wandering_swordsman',
    nameZh: '巡游剑士冒险者',
    socialClass: 'guild_adventurer',
    portraitClassId: 'fighter',
    archetype: 'fighter',
    bodyStyle: 'plate_tabard',
    headgear: 'none',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: false,
    primary: 0x425468,
    secondary: 0x9da5ae,
    trim: 0xab823e,
    cape: 0x364554,
    pants: 0x334155,
    boots: 0x451a03,
    preferredRaces: ['human', 'half_elf', 'dwarf', 'dragonborn'],
    personalityPool: ['果敢敏锐', '热衷挑战高阶魔物悬赏', '重信守诺'],
    toolMentionZh: '锻钢胸甲、油鞣皮靴剑鞘与旅人羊毛披风',
  },
  wandering_arcanist: {
    id: 'wandering_arcanist',
    nameZh: '巡游秘术师冒险者',
    socialClass: 'guild_adventurer',
    portraitClassId: 'wizard',
    archetype: 'wizard',
    bodyStyle: 'layered_robe',
    headgear: 'arcane_circlet',
    pauldronStyle: 'mantle',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'spellbook',
    rightHand: 'sorcerer_crystal_staff',
    leftHand: 'wax_sealed_quest_scroll',
    metalTorso: false,
    metalBoots: false,
    primary: 0x3d485c,
    secondary: 0x5c4a3e,
    trim: 0xb08944,
    cape: 0x323b4c,
    pants: 0x262b34,
    boots: 0x3b2314,
    glowColor: 0x38bdf8,
    preferredRaces: ['elf', 'half_elf', 'tiefling', 'human', 'gnome'],
    personalityPool: ['深思熟虑', '擅分析讨伐目标元素弱点', '随身记录魔物图鉴'],
    toolMentionZh: '哑光奥术旅行长袍、皮面魔导书与星晶法杖',
  },
  merchant: {
    id: 'merchant',
    nameZh: '行商掌柜',
    socialClass: 'mercantile_nobility',
    portraitClassId: 'bard',
    archetype: 'merchant',
    bodyStyle: 'noble_doublet',
    headgear: 'merchant_beret',
    pauldronStyle: 'fur_pelt',
    backAccessory: 'backpack',
    hipAccessory: 'pouch',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
    primary: 0x694b33,
    secondary: 0xcfc3ab,
    trim: 0xad8540,
    pants: 0x334155,
    boots: 0x3e2723,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'dwarf', 'halfling', 'half_elf', 'gnome', 'tiefling'],
    personalityPool: ['精明守信', '熟知各关卡税率', '随身携带验银石'],
    toolMentionZh: '行商软帽、货运背囊与复式账本',
  },
  apothecary: {
    id: 'apothecary',
    nameZh: '炼金草药师',
    socialClass: 'artisan',
    portraitClassId: 'druid',
    archetype: 'apothecary',
    bodyStyle: 'layered_robe',
    headgearVariants: ['ranger_hood', 'goblin_alchemy_goggles'],
    pauldronStyle: 'mantle',
    hipAccessory: 'potion_vial',
    rightHand: 'potion_flask',
    leftHand: 'ledger_tome',
    primary: 0x495c46,
    secondary: 0xd4c8b0,
    trim: 0x9e7b3c,
    pants: 0x2d332e,
    boots: 0x3b281c,
    glowColor: 0x76a878,
    preferredRaces: ['gnome', 'elf', 'half_elf', 'tiefling', 'human', 'halfling'],
    personalityPool: ['专注药理', '嗅觉敏锐能辨银汞毒气', '乐于收购稀有菌草'],
    toolMentionZh: '草药兜帽、发光解毒烧瓶与药方手札',
  },
  druid_keeper: {
    id: 'druid_keeper',
    nameZh: '翠环守林德鲁伊',
    socialClass: 'clergy_scholar',
    portraitClassId: 'druid',
    archetype: 'druid',
    bodyStyle: 'layered_robe',
    headgear: 'druid_antler_crown',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'potion_vial',
    rightHand: 'druid_living_staff',
    leftHand: 'nature_wisp',
    primary: 0x4b5c3b,
    secondary: 0x664930,
    trim: 0x8c9658,
    cape: 0x3a4a2e,
    pants: 0x3b2d20,
    boots: 0x33251a,
    glowColor: 0x7ca87c,
    preferredRaces: ['elf', 'half_elf', 'gnome', 'halfling', 'aasimar'],
    personalityPool: ['敬畏自然地脉', '痛恨排污毒渠', '温和坚定'],
    toolMentionZh: '鹿角翠冠与古橡苏生法杖',
  },
  spore_keeper: {
    id: 'spore_keeper',
    nameZh: '天坑共鸣采孢人',
    socialClass: 'clergy_scholar',
    portraitClassId: 'druid',
    archetype: 'spore_keeper',
    bodyStyle: 'layered_robe',
    headgear: 'myconid_spore_cap',
    pauldronStyle: 'mantle',
    hipAccessory: 'potion_vial',
    rightHand: 'druid_living_staff',
    leftHand: 'potion_flask',
    primary: 0x134e4a,
    secondary: 0x312e81,
    trim: 0x2dd4bf,
    pants: 0x1e1b4b,
    boots: 0x27272a,
    glowColor: 0x2dd4bf,
    preferredRaces: ['gnome', 'drow', 'half_elf', 'dwarf'],
    personalityPool: ['语调空灵平缓', '倾听岩层菌丝震颤', '善用荧光治愈孢子'],
    toolMentionZh: '荧光菌盖帽冠与共鸣孢子瓶',
  },
  garrison_guard: {
    id: 'garrison_guard',
    nameZh: '驻防守备卫兵',
    socialClass: 'garrison',
    portraitClassId: 'fighter',
    archetype: 'guard',
    bodyStyle: 'plate_tabard',
    headgearVariants: ['knight_visor_helm', 'dwarf_winged_helm'],
    pauldronStyle: 'layered_plate',
    rightHand: 'steel_halberd',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: true,
    primary: 0x415366,
    secondary: 0x9aa3ad,
    trim: 0xab833f,
    cape: 0x364657,
    pants: 0x334155,
    boots: 0x475569,
    preferredRaces: ['human', 'dwarf', 'dragonborn', 'half_orc', 'goliath', 'aasimar'],
    personalityPool: ['纪律严明', '警惕可疑行迹', '忠于防区职责'],
    toolMentionZh: '制式板甲罩袍、精钢长戟与纹章鸢盾',
  },
  crag_ranger: {
    id: 'crag_ranger',
    nameZh: '断崖巡林斥候',
    socialClass: 'garrison',
    portraitClassId: 'ranger',
    archetype: 'ranger',
    bodyStyle: 'leather_brigandine',
    headgear: 'ranger_hood',
    pauldronStyle: 'fur_pelt',
    quiver: true,
    hipAccessory: 'pouch',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
    primary: 0x365314,
    secondary: 0x57534e,
    trim: 0xb45309,
    cape: 0x2e4728,
    pants: 0x334155,
    boots: 0x3e2723,
    preferredRaces: ['human', 'elf', 'half_elf', 'goliath', 'half_orc', 'dwarf'],
    personalityPool: ['目光如鹰', '熟记雪山飞索暗道', '言简意赅'],
    toolMentionZh: '御寒毛领披风、反曲长弓与破甲箭袋',
  },
  inquisitor_justiciar: {
    id: 'inquisitor_justiciar',
    nameZh: '白银执律骑士',
    socialClass: 'garrison',
    portraitClassId: 'paladin',
    archetype: 'inquisitor_justiciar',
    bodyStyle: 'plate_tabard',
    headgear: 'paladin_winged_helm',
    pauldronStyle: 'layered_plate',
    rightHand: 'radiant_morningstar',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: true,
    primary: 0xf8fafc,
    secondary: 0xe2e8f0,
    trim: 0xd97706,
    cape: 0xf1f5f9,
    pants: 0x475569,
    boots: 0xcbd5e1,
    glowColor: 0xfef08a,
    preferredRaces: ['human', 'aasimar', 'dragonborn', 'dwarf'],
    personalityPool: ['严苛狂热', '彻查一切未登记遗物', '嫉恶如仇'],
    toolMentionZh: '白银翼盔、祝圣晨星锤与封魔盾',
  },
  starfall_astrologer: {
    id: 'starfall_astrologer',
    nameZh: '观星台奥术师',
    socialClass: 'clergy_scholar',
    portraitClassId: 'wizard',
    archetype: 'wizard',
    bodyStyle: 'layered_robe',
    headgearVariants: ['wizard_hat', 'arcane_circlet'],
    pauldronStyle: 'mantle',
    hipAccessory: 'spellbook',
    rightHand: 'dragon_arcane_staff',
    leftHand: 'arcane_flame',
    primary: 0x394559,
    secondary: 0xc9beaa,
    trim: 0xb38b46,
    cape: 0x2d3747,
    pants: 0x242a36,
    boots: 0x2e251d,
    glowColor: 0x38bdf8,
    preferredRaces: ['elf', 'gnome', 'tiefling', 'githyanki', 'half_elf', 'human'],
    personalityPool: ['专注星轨演算', '警惕冬至日食裂隙', '理性冷静'],
    toolMentionZh: '星辰奥术长袍与谐振晶球法杖',
  },
  innkeeper: {
    id: 'innkeeper',
    nameZh: '驿栈酒馆掌柜',
    socialClass: 'working_folk',
    portraitClassId: 'bard',
    archetype: 'innkeeper',
    bodyStyle: 'innkeeper_apron',
    headgear: 'none',
    pauldronStyle: 'linen_rolled',
    rightHand: 'ale_pitcher',
    leftHand: 'ale_serving_tray',
    primary: 0x73392e,
    secondary: 0xdad0bc,
    trim: 0xa67c38,
    pants: 0x374151,
    boots: 0x451a03,
    preferredRaces: ['human', 'halfling', 'dwarf', 'half_elf'],
    personalityPool: ['八面玲珑', '记忆力惊人', '善劝醉汉和解'],
    toolMentionZh: '擦得发亮的麦酒铜壶与托盘',
  },
  village_shepherd: {
    id: 'village_shepherd',
    nameZh: '乡野牧人',
    socialClass: 'working_folk',
    portraitClassId: 'druid',
    archetype: 'townsfolk',
    bodyStyle: 'tunic_belted',
    headgear: 'linen_soft_cap',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'pouch',
    rightHand: 'monk_bo_staff',
    leftHand: 'lantern',
    primary: 0x556347,
    secondary: 0xd8ceb8,
    trim: 0x8f6834,
    pants: 0x44403c,
    boots: 0x451a03,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'halfling', 'half_elf', 'dwarf'],
    personalityPool: ['熟识草场水脉', '温厚淳朴', '善听夜风狼嚎'],
    toolMentionZh: '羊皮护肩、弯曲牧羊长木杖与防风提灯',
  },
  village_woodcutter: {
    id: 'village_woodcutter',
    nameZh: '山林樵夫',
    socialClass: 'working_folk',
    portraitClassId: 'fighter',
    archetype: 'farmer',
    bodyStyle: 'farmer_overalls',
    headgear: 'linen_soft_cap',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'double_greataxe',
    leftHand: 'coiled_net',
    primary: 0x78350f,
    secondary: 0xd6cbb2,
    trim: 0xb45309,
    pants: 0x3f2e21,
    boots: 0x291d12,
    preferredRaces: ['human', 'half_orc', 'dwarf', 'goliath'],
    personalityPool: ['臂力过人', '熟悉深林古径', '豪迈耿直'],
    toolMentionZh: '耐磨皮护肩、开山伐木重斧与捆柴麻索',
  },
  village_hunter: {
    id: 'village_hunter',
    nameZh: '守村猎户',
    socialClass: 'working_folk',
    portraitClassId: 'ranger',
    archetype: 'ranger',
    bodyStyle: 'leather_brigandine',
    headgear: 'ranger_hood',
    pauldronStyle: 'fur_pelt',
    quiver: true,
    hipAccessory: 'pouch',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
    primary: 0x365314,
    secondary: 0x78350f,
    trim: 0xd97706,
    cape: 0x2e4728,
    pants: 0x334155,
    boots: 0x3e2723,
    preferredRaces: ['human', 'half_elf', 'elf', 'half_orc', 'halfling'],
    personalityPool: ['追踪老手', '守护村寨夜哨', '箭无虚发'],
    toolMentionZh: '猎皮兜帽、反曲猎弓与剥皮猎刀',
  },
  caravan_trader: {
    id: 'caravan_trader',
    nameZh: '城际驼商领队',
    socialClass: 'mercantile_nobility',
    portraitClassId: 'bard',
    archetype: 'merchant',
    bodyStyle: 'bandit_leather_duster',
    headgear: 'merchant_beret',
    pauldronStyle: 'fur_pelt',
    backAccessory: 'backpack',
    hipAccessory: 'pouch',
    rightHand: 'monk_bo_staff',
    leftHand: 'gold_coin_pouch',
    primary: 0x6b4d34,
    secondary: 0xcfc3ab,
    trim: 0xab833e,
    cape: 0x543c28,
    pants: 0x334155,
    boots: 0x3e2723,
    preferredRaces: ['human', 'dwarf', 'half_elf', 'tiefling', 'dragonborn'],
    personalityPool: ['走南闯北', '熟记四国关税', '长于驼队调度'],
    toolMentionZh: '远行风衣、行商重背囊与驼铃引路杖',
  },
  royal_citizen: {
    id: 'royal_citizen',
    nameZh: '王都市民',
    socialClass: 'urban_citizen',
    portraitClassId: 'bard',
    archetype: 'townsfolk',
    bodyStyle: 'tunic_belted',
    headgear: 'linen_soft_cap',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'pouch',
    weaponVariants: [
      { rightHand: 'lantern', leftHand: 'wax_sealed_quest_scroll', toolLabel: '雕花手提铜灯与市集书信卷' },
      { rightHand: 'lantern', leftHand: 'none', toolLabel: '黄铜漫步街灯与精织礼服束带' },
    ],
    primary: 0x485b6e,
    secondary: 0xdad1be,
    trim: 0xb08843,
    pants: 0x2e3742,
    boots: 0x3b2314,
    glowColor: 0xffcc80,
    preferredRaces: ['human', 'half_elf', 'elf', 'dwarf', 'halfling', 'tiefling', 'gnome'],
    personalityPool: ['悠闲雅致', '热衷广场议政', '自豪于都城风华'],
    toolMentionZh: '城邦礼俗细麻束腰衫与漫步提灯',
  },
  promenade_noble: {
    id: 'promenade_noble',
    nameZh: '王都巡游贵族',
    socialClass: 'mercantile_nobility',
    portraitClassId: 'bard',
    archetype: 'noble_magnate',
    bodyStyle: 'velvet_highcollar_coat',
    headgear: 'noble_feathered_cap',
    pauldronStyle: 'mantle',
    chestEmblem: 'noble_gem_cravat',
    hipAccessory: 'pouch',
    rightHand: 'jeweled_cane',
    leftHand: 'gold_coin_pouch',
    primary: 0x3f5163,
    secondary: 0xdcd3c0,
    trim: 0xb58d47,
    cape: 0x344352,
    pants: 0x2a313b,
    boots: 0x27272a,
    plumeColor: 0xfef08a,
    glowColor: 0x38bdf8,
    preferredRaces: ['human', 'elf', 'half_elf', 'aasimar', 'dragonborn', 'dwarf'],
    personalityPool: ['举止优雅矜贵', '熟稔王庭礼仪', '热衷资助歌剧与奥术'],
    toolMentionZh: '织金天鹅绒立领礼服、羽饰礼帽与镶宝文明杖',
  },
  silver_royal_guard: {
    id: 'silver_royal_guard',
    nameZh: '王都银甲禁卫',
    socialClass: 'garrison',
    portraitClassId: 'paladin',
    archetype: 'paladin',
    bodyStyle: 'plate_tabard',
    headgear: 'paladin_winged_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    weaponVariants: [
      { rightHand: 'steel_halberd', leftHand: 'curved_kite_shield', toolLabel: '银翼禁卫长戟与王冠纹章鸢盾' },
      { rightHand: 'radiant_longsword', leftHand: 'curved_kite_shield', toolLabel: '礼仪银辉阔剑与王冠纹章鸢盾' },
    ],
    metalTorso: true,
    metalBoots: true,
    primary: 0x425468,
    secondary: 0xb8bfc7,
    trim: 0xb58d47,
    cape: 0xd6cebc,
    pants: 0x333c47,
    boots: 0x9aa2ab,
    plumeColor: 0xc9a55a,
    glowColor: 0xfef08a,
    preferredRaces: ['human', 'aasimar', 'half_elf', 'dragonborn', 'dwarf', 'elf'],
    personalityPool: ['威严整肃', '双人同频巡弋大道', '誓死捍卫都城治安'],
    toolMentionZh: '镜面银甲翼盔、王室纹章罩袍与禁卫长戟鸢盾',
  },
  academy_arcanist: {
    id: 'academy_arcanist',
    nameZh: '王都学院法师',
    socialClass: 'clergy_scholar',
    portraitClassId: 'wizard',
    archetype: 'wizard',
    bodyStyle: 'layered_robe',
    headgearVariants: ['arcane_circlet', 'wizard_hat'],
    pauldronStyle: 'mantle',
    hipAccessory: 'spellbook',
    rightHand: 'sorcerer_crystal_staff',
    leftHand: 'arcane_flame',
    primary: 0x415266,
    secondary: 0xd8cfb9,
    trim: 0xb08842,
    cape: 0x354454,
    pants: 0x29303b,
    boots: 0x3b2a1e,
    glowColor: 0x38bdf8,
    preferredRaces: ['elf', 'half_elf', 'human', 'gnome', 'tiefling', 'aasimar'],
    personalityPool: ['博学善辩', '常在喷泉广场推演法阵', '温文尔雅'],
    toolMentionZh: '皇家学院金边奥术袍、星晶法杖与腰间魔导书',
  },
  royal_minstrel: {
    id: 'royal_minstrel',
    nameZh: '巡礼吟游诗人',
    socialClass: 'urban_citizen',
    portraitClassId: 'bard',
    archetype: 'bard',
    bodyStyle: 'noble_doublet',
    headgear: 'bard_plumed_hat',
    pauldronStyle: 'mantle',
    hipAccessory: 'pouch',
    rightHand: 'swept_rapier',
    leftHand: 'wooden_lute',
    primary: 0x4f6152,
    secondary: 0xdad0bc,
    trim: 0xb08844,
    cape: 0x3f4f42,
    pants: 0x2f3633,
    boots: 0x3d281a,
    plumeColor: 0xc9a65b,
    preferredRaces: ['half_elf', 'elf', 'halfling', 'human', 'tiefling'],
    personalityPool: ['出口成章', '传唱四国英雄史诗', '风趣潇洒'],
    toolMentionZh: '羽饰诗人之帽、雕花木鲁特琴与护身刺剑',
  },
  velvet_noble_gentleman: {
    id: 'velvet_noble_gentleman',
    nameZh: '丝绒披风贵族绅士',
    socialClass: 'mercantile_nobility',
    portraitClassId: 'bard',
    archetype: 'velvet_noble_gentleman',
    bodyStyle: 'velvet_highcollar_coat',
    headgear: 'noble_feathered_cap',
    pauldronStyle: 'mantle',
    chestEmblem: 'noble_gem_cravat',
    hipAccessory: 'pouch',
    rightHand: 'jeweled_cane',
    leftHand: 'gold_coin_pouch',
    restTorsoPitch: -0.03,
    primary: 0x63332b,
    secondary: 0xd4c8b2,
    trim: 0xb38b46,
    cape: 0x4a2620,
    pants: 0x2c2826,
    boots: 0x18181b,
    plumeColor: 0xfef08a,
    glowColor: 0x38bdf8,
    preferredRaces: ['human', 'elf', 'half_elf', 'aasimar', 'dwarf'],
    personalityPool: ['仪态矜贵从容', '讲究王都丝绒礼服形制', '热衷资助商会与剧院'],
    toolMentionZh: '织金丝绒高领披风、羽饰礼帽与镶宝手杖',
  },
  elite_garrison_patrol: {
    id: 'elite_garrison_patrol',
    nameZh: '精甲卫戍巡逻卫士',
    socialClass: 'garrison',
    portraitClassId: 'paladin',
    archetype: 'elite_garrison_patrol',
    bodyStyle: 'plate_tabard',
    headgearVariants: ['knight_visor_helm', 'paladin_winged_helm'],
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    rightHand: 'steel_halberd',
    leftHand: 'curved_kite_shield',
    restTorsoPitch: -0.02,
    metalTorso: true,
    metalBoots: true,
    primary: 0x425468,
    secondary: 0xaeb6bf,
    trim: 0xb38b46,
    cape: 0x364556,
    pants: 0x323b45,
    boots: 0x8f97a1,
    plumeColor: 0xc49f54,
    glowColor: 0xfef08a,
    preferredRaces: ['human', 'dwarf', 'dragonborn', 'half_elf', 'aasimar'],
    personalityPool: ['步伐整齐划一', '铠甲擦拭如镜', '严守主街秩序'],
    toolMentionZh: '精锻板甲罩袍、长戟与王室纹章鸢盾',
  },
  royal_academy_scholar: {
    id: 'royal_academy_scholar',
    nameZh: '皇家博雅学者',
    socialClass: 'clergy_scholar',
    portraitClassId: 'wizard',
    archetype: 'scholar',
    bodyStyle: 'layered_robe',
    headgear: 'arcane_circlet',
    pauldronStyle: 'mantle',
    backAccessory: 'scholar_satchel',
    hipAccessory: 'spellbook',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
    primary: 0x405163,
    secondary: 0xd9d0bc,
    trim: 0xb08843,
    cape: 0x344352,
    pants: 0x1e293b,
    boots: 0x3e2723,
    glowColor: 0x38bdf8,
    preferredRaces: ['elf', 'human', 'half_elf', 'gnome', 'tiefling'],
    personalityPool: ['考据典籍', '言辞儒雅', '执掌城邦文献图志'],
    toolMentionZh: '金边博雅长袍、肩挎书匣与羊皮典籍',
  },
  court_lute_minstrel: {
    id: 'court_lute_minstrel',
    nameZh: '繁华街市吟游诗人',
    socialClass: 'urban_citizen',
    portraitClassId: 'bard',
    archetype: 'bard',
    bodyStyle: 'noble_doublet',
    headgear: 'bard_plumed_hat',
    pauldronStyle: 'mantle',
    hipAccessory: 'pouch',
    rightHand: 'swept_rapier',
    leftHand: 'wooden_lute',
    primary: 0x703b31,
    secondary: 0xdad0bc,
    trim: 0xb38b46,
    cape: 0x572e26,
    pants: 0x2e2b29,
    boots: 0x3d281a,
    plumeColor: 0xcfb98e,
    preferredRaces: ['half_elf', 'elf', 'halfling', 'human', 'tiefling'],
    personalityPool: ['妙语连珠', '在广场喷泉畔弹唱新曲', '深得贵族赏识'],
    toolMentionZh: '锦缎短礼服、羽饰宽檐帽与鲁特琴',
  },
  guild_master_artisan: {
    id: 'guild_master_artisan',
    nameZh: '城邦精工匠师',
    socialClass: 'artisan',
    portraitClassId: 'fighter',
    archetype: 'guild_master_artisan',
    bodyStyle: 'smith_apron',
    headgear: 'artisan_leather_goggles',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'forge_hammer',
    leftHand: 'ledger_tome',
    primary: 0x78350f,
    secondary: 0xf8fafc,
    trim: 0xf59e0b,
    pants: 0x1e293b,
    boots: 0x3e2723,
    preferredRaces: ['dwarf', 'human', 'gnome', 'half_orc'],
    personalityPool: ['衣着整洁讲究', '技艺精湛', '严格遵守行会标准'],
    toolMentionZh: '整洁皮围裙、黄铜护目镜与工造图册',
  },
  burlap_straw_farmer: {
    id: 'burlap_straw_farmer',
    nameZh: '草帽粗麻农夫',
    socialClass: 'underdeveloped_folk',
    portraitClassId: 'fighter',
    archetype: 'burlap_straw_farmer',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'farmer_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'iron_pitchfork',
    leftHand: 'wheat_sheaf',
    restTorsoPitch: 0.06,
    primary: 0x78634a,
    secondary: 0xa8987e,
    trim: 0x854d0e,
    pants: 0x44403c,
    boots: 0x3e2723,
    preferredRaces: ['human', 'halfling', 'half_orc', 'dwarf'],
    personalityPool: ['面朝黄土吃苦耐劳', '忧心荒年与匪患', '淳朴厚道'],
    toolMentionZh: '遮阳旧草帽、补丁粗麻褐衣与铁草叉',
  },
  firewood_woodcutter: {
    id: 'firewood_woodcutter',
    nameZh: '背柴山野樵夫',
    socialClass: 'underdeveloped_folk',
    portraitClassId: 'fighter',
    archetype: 'firewood_woodcutter',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'linen_soft_cap',
    pauldronStyle: 'leather',
    backAccessory: 'firewood_bundle_rack',
    hipAccessory: 'tool_pouch',
    rightHand: 'double_greataxe',
    leftHand: 'coiled_net',
    restTorsoPitch: 0.09,
    primary: 0x6b4f35,
    secondary: 0x9c8c74,
    trim: 0x78350f,
    pants: 0x3f2e21,
    boots: 0x291d12,
    preferredRaces: ['human', 'half_orc', 'dwarf', 'goliath'],
    personalityPool: ['肩挑背扛山柴度日', '熟知林间兽径', '沉默坚韧'],
    toolMentionZh: '木制背柴架、粗麻短衫与开山伐木斧',
  },
  windworn_refugee: {
    id: 'windworn_refugee',
    nameZh: '风尘逃荒流民',
    socialClass: 'underdeveloped_folk',
    portraitClassId: 'ranger',
    archetype: 'windworn_refugee',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'ranger_hood',
    pauldronStyle: 'cloth',
    backAccessory: 'pilgrim_bedroll_pack',
    hipAccessory: 'pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'lantern',
    restTorsoPitch: 0.11,
    restHeadPitch: -0.05,
    scarredCloak: true,
    primary: 0x57534e,
    secondary: 0x78716c,
    trim: 0x713f12,
    cape: 0x44403c,
    pants: 0x292524,
    boots: 0x291d12,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'half_elf', 'halfling', 'tiefling', 'dwarf'],
    personalityPool: ['神色疲惫警觉', '躲避战乱投奔边村', '珍惜每一口干粮'],
    toolMentionZh: '破损风尘斗篷、卷毯行囊与扶路木杖',
  },
  wooden_spear_militia: {
    id: 'wooden_spear_militia',
    nameZh: '木矛守夜乡勇',
    socialClass: 'underdeveloped_militia',
    portraitClassId: 'fighter',
    archetype: 'wooden_spear_militia',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'wooden_watch_spear',
    leftHand: 'lantern',
    primary: 0x5c5346,
    secondary: 0x8c7f6e,
    trim: 0x92400e,
    pants: 0x3f3f46,
    boots: 0x291d12,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'half_orc', 'dwarf', 'halfling'],
    personalityPool: ['紧握削尖木矛守夜', '缺衣少甲却死守家园', '警惕夜雾异响'],
    toolMentionZh: '旧铁盔、粗麻皮坎肩、削尖硬木长矛与守夜灯',
  },
  road_warden_ranger: {
    id: 'road_warden_ranger',
    nameZh: '四方巡道游侠',
    socialClass: 'road_wayfarer',
    portraitClassId: 'ranger',
    archetype: 'road_warden_ranger',
    bodyStyle: 'leather_brigandine',
    headgear: 'ranger_hood',
    pauldronStyle: 'fur_pelt',
    quiver: true,
    hipAccessory: 'scabbard',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
    primary: 0x365314,
    secondary: 0x57534e,
    trim: 0xb45309,
    cape: 0x2e4728,
    pants: 0x334155,
    boots: 0x3e2723,
    preferredRaces: ['human', 'half_elf', 'elf', 'half_orc', 'dwarf'],
    personalityPool: ['常年巡查官道野径', '驱逐劫路地精', '热心指点迷途旅人'],
    toolMentionZh: '巡林披风、反曲长弓与猎刀',
  },
  market_pole_farmer: {
    id: 'market_pole_farmer',
    nameZh: '赶集挑担农人',
    socialClass: 'road_wayfarer',
    portraitClassId: 'fighter',
    archetype: 'market_pole_farmer',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'market_carrying_pole',
    leftHand: 'none',
    restTorsoPitch: 0.06,
    primary: 0x546346,
    secondary: 0xd6cbb2,
    trim: 0x916a35,
    pants: 0x44403c,
    boots: 0x3e2723,
    preferredRaces: ['human', 'halfling', 'dwarf', 'half_orc'],
    personalityPool: ['趁早赶集售卖山货蔬果', '步履轻快', '熟知乡道近路'],
    toolMentionZh: '斗笠草帽、肩挑双竹筐扁担与新鲜果谷',
  },
  pack_donkey_peddler: {
    id: 'pack_donkey_peddler',
    nameZh: '牵驴行商货郎',
    socialClass: 'road_wayfarer',
    portraitClassId: 'bard',
    archetype: 'pack_donkey_peddler',
    bodyStyle: 'bandit_leather_duster',
    headgear: 'merchant_beret',
    pauldronStyle: 'fur_pelt',
    backAccessory: 'backpack',
    hipAccessory: 'tool_pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'peddler_brass_bell',
    primary: 0x694c35,
    secondary: 0xcec2aa,
    trim: 0xab823d,
    pants: 0x334155,
    boots: 0x3e2723,
    preferredRaces: ['human', 'halfling', 'dwarf', 'gnome', 'half_elf'],
    personalityPool: ['摇铃走村串巷贩卖百货', '与灰毛驴形影不离', '包打听四方奇闻'],
    toolMentionZh: '防尘行商大衣、货郎铜摇铃与随行驮货毛驴',
  },
  imperial_post_courier: {
    id: 'imperial_post_courier',
    nameZh: '官道急递驿使',
    socialClass: 'road_wayfarer',
    portraitClassId: 'fighter',
    archetype: 'imperial_post_courier',
    bodyStyle: 'noble_doublet',
    headgear: 'courier_feathered_cap',
    pauldronStyle: 'leather',
    backAccessory: 'courier_dispatch_tube',
    hipAccessory: 'scabbard',
    rightHand: 'wax_sealed_quest_scroll',
    leftHand: 'lantern',
    restTorsoPitch: -0.02,
    primary: 0x435669,
    secondary: 0xd6cbb6,
    trim: 0xb38b46,
    cape: 0x374757,
    pants: 0x2c343d,
    boots: 0x26221e,
    plumeColor: 0xd4c39e,
    glowColor: 0xffcc80,
    preferredRaces: ['human', 'half_elf', 'elf', 'tiefling'],
    personalityPool: ['星夜兼程传递火漆急件', '换马不换人', '熟记全境驿栈里程'],
    toolMentionZh: '双羽驿使帽、斜背火漆铜封邮筒与急递文书',
  },
  baker: {
    id: 'baker',
    nameZh: '麦坊面包师',
    socialClass: 'artisan',
    portraitClassId: 'bard',
    archetype: 'tavern_chef',
    bodyStyle: 'chef_double_apron',
    headgear: 'none',
    pauldronStyle: 'linen_rolled',
    rightHand: 'wooden_stew_spoon',
    leftHand: 'wheat_sheaf',
    primary: 0x9e8c72,
    secondary: 0xd8ceb8,
    trim: 0x855d34,
    pants: 0x3b352e,
    boots: 0x291d12,
    preferredRaces: ['human', 'halfling', 'dwarf', 'half_elf'],
    personalityPool: ['天未亮便揉面烘炉', '围裙常沾麦粉', '爱给邻里小孩留热面包边'],
    toolMentionZh: '沾满面粉的粗亚麻围裙与烤炉长木铲',
  },
  harbor_dockmaster: {
    id: 'harbor_dockmaster',
    nameZh: '海港船坞港务官',
    socialClass: 'working_folk',
    portraitClassId: 'ranger',
    archetype: 'ferryman',
    bodyStyle: 'fisher_oilskin',
    headgear: 'merchant_beret',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'ledger_tome',
    leftHand: 'lantern',
    primary: 0x3c4f5e,
    secondary: 0xc8bca4,
    trim: 0x9c783c,
    pants: 0x27323d,
    boots: 0x211b16,
    glowColor: 0xffb74d,
    preferredRaces: ['human', 'half_elf', 'dwarf', 'dragonborn', 'half_orc'],
    personalityPool: ['熟谙潮汐风向与船只吃水', '掌管泊位租船契据', '嗓门洪亮镇得住水手'],
    toolMentionZh: '防盐雾油布短衣、泊船登记木夹板与引航铜灯',
  },
  premises_property_steward: {
    id: 'premises_property_steward',
    nameZh: '坊市房产管事',
    socialClass: 'working_folk',
    portraitClassId: 'bard',
    archetype: 'merchant',
    bodyStyle: 'merchant_vest',
    headgear: 'merchant_beret',
    pauldronStyle: 'cloth',
    hipAccessory: 'pouch',
    rightHand: 'ledger_tome',
    leftHand: 'gold_coin_pouch',
    primary: 0x574636,
    secondary: 0xd2c6ae,
    trim: 0x9e793c,
    pants: 0x2e2b27,
    boots: 0x241c16,
    preferredRaces: ['human', 'halfling', 'dwarf', 'gnome', 'half_elf'],
    personalityPool: ['精通街坊空铺地段与周租行情', '随身挂着黄铜铺面钥匙串', '办事公道不欺生客'],
    toolMentionZh: '房契账簿、算盘与成串黄铜门锁钥匙',
  },
  underdark_river_scavenger: {
    id: 'underdark_river_scavenger',
    nameZh: '地下暗河拾荒商贩',
    socialClass: 'underdeveloped_folk',
    portraitClassId: 'ranger',
    archetype: 'burlap_straw_farmer',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'cloth',
    backAccessory: 'backpack',
    hipAccessory: 'tool_pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'lantern',
    primary: 0x594d3f,
    secondary: 0x877c6c,
    trim: 0x735632,
    pants: 0x332e29,
    boots: 0x291e14,
    glowColor: 0x7ad4b4,
    preferredRaces: ['gnome', 'dwarf', 'human', 'tiefling', 'halfling'],
    personalityPool: ['常年涉暗河浅滩打捞遗物', '粗麻衣打满补丁却眼力毒辣', '熟知荧光菌滩安全水道'],
    toolMentionZh: '打补丁粗麻褐衣、卷裤腿草鞋与荧光孢子提灯',
  },
  underdark_myconid_barter_envoy: {
    id: 'underdark_myconid_barter_envoy',
    nameZh: '蕈人以物易物使者',
    socialClass: 'working_folk',
    portraitClassId: 'druid',
    archetype: 'monastic_scholar',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'mantle',
    rightHand: 'lantern',
    leftHand: 'raw_crystal_chunk',
    primary: 0x4b5c4c,
    secondary: 0x8d9982,
    trim: 0x628c78,
    pants: 0x343d34,
    boots: 0x262e26,
    glowColor: 0x68d8b4,
    preferredRaces: ['gnome', 'elf', 'dwarf'],
    personalityPool: ['以温和孢雾传意', '视金币如顽石唯爱山泉净水与腐殖土', '守护暗河共生菌环'],
    toolMentionZh: '宽菌盖冠、共生愈伤苔篓与微光孢囊',
  },
  hireable_shop_hand: {
    id: 'hireable_shop_hand',
    nameZh: '待雇市井帮工伙计',
    socialClass: 'working_folk',
    portraitClassId: 'fighter',
    archetype: 'farmer',
    bodyStyle: 'coarse_burlap_tunic',
    headgear: 'none',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'straw_broom',
    leftHand: 'none',
    primary: 0x5e503f,
    secondary: 0xc9bda5,
    trim: 0x8a6738,
    pants: 0x38332e,
    boots: 0x291e14,
    preferredRaces: ['human', 'halfling', 'half_orc', 'dwarf'],
    personalityPool: ['手脚麻利勤快肯干', '盼着找家掌柜宽厚的铺子长干', '擦桌理货跑腿样样在行'],
    toolMentionZh: '利落粗布短褐、肩搭抹布与竹扫帚',
  },
  wayside_pilgrim: {
    id: 'wayside_pilgrim',
    nameZh: '古道苦行朝圣者',
    socialClass: 'road_wayfarer',
    portraitClassId: 'cleric',
    archetype: 'wayside_pilgrim',
    bodyStyle: 'layered_robe',
    headgear: 'pilgrim_wide_brim_hat',
    pauldronStyle: 'mantle',
    backAccessory: 'pilgrim_bedroll_pack',
    hipAccessory: 'pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'lantern',
    primary: 0x57534e,
    secondary: 0xd6cbb2,
    trim: 0xd97706,
    pants: 0x292524,
    boots: 0x3e2723,
    glowColor: 0xfef08a,
    preferredRaces: ['human', 'aasimar', 'dwarf', 'half_elf', 'elf'],
    personalityPool: ['沿路畔石龛虔诚祈福', '温和慈悲', '跋涉千里朝觐古圣所'],
    toolMentionZh: '宽檐行者帽、卷毯行囊与悬葫芦行脚木杖',
  },
});

/* ============================================================================
 * 4. 18-Settlement Demographic, Industry, Specialty & Causal Lore Profiles
 * ========================================================================== */

export const SETTLEMENT_DEMOGRAPHIC_PROFILES = Object.freeze({
  anchor_mill_gorge: {
    settlementId: 'anchor_mill_gorge',
    nameZh: '碎石水车峡谷驿',
    biome: 'riverland_gorge',
    factionId: 'wayfarer_guild',
    climateTag: 'temperate_valley',
    industrySummary: '水力磨坊谷物加工、南北商路骡马换乘与冷铁货运中转',
    localCrisis: '近期混入商队的掺铅假银币令驿栈账目频频亏空，北侧断桥地精亦时常袭扰粮车',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 44 },
      { raceId: 'halfling', subraceId: 'strongheart_halfling', weight: 22 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 18 },
      { raceId: 'half_orc', subraceId: null, weight: 10 },
      { raceId: 'half_elf', subraceId: 'wood_half_elf', weight: 6 },
    ],
    roles: [
      { roleId: 'farmer', weight: 26 },
      { roleId: 'merchant', weight: 22 },
      { roleId: 'innkeeper', weight: 16 },
      { roleId: 'tavern_chef', weight: 14 },
      { roleId: 'blacksmith', weight: 12 },
      { roleId: 'guild_receptionist', weight: 10 },
    ],
    specialties: [
      { id: 'itm_mill_rye_flour', name: '水车现磨黑麦面粉袋', priceGp: 4, type: 'ingredient', desc: '碎石大水车石碾细磨的新鲜黑麦粉，自带清甜麦香。' },
      { id: 'itm_gorge_honey_flatbread', name: '峡谷野蜂蜜烤饼', priceGp: 6, type: 'food', desc: '短休食用可额外恢复 1d4 生命值的暖胃行军干粮。' },
      { id: 'itm_wayfarer_touchstone', name: '灰铁验银试金石', priceGp: 15, type: 'tool', desc: '一划即可分辨真银与深渊掺汞假币的行商必备小石板。' },
    ],
    intelPool: [
      '最近从北边流进驿站的银币手感发沉，铁秤总账房怀疑有人在废矿私铸假银。',
      '断桥哨卡那帮地精不知从哪弄到了炼金火药桶，运粮车队都不敢走夜路了。',
    ],
  },

  anchor_high_town: {
    settlementId: 'anchor_high_town',
    nameZh: '鸦冠设防边城',
    biome: 'highland_walled_city',
    factionId: 'wayfarer_guild',
    climateTag: 'highland_breeze',
    industrySummary: '剑湾内陆最大贸易行会总部、冒险者公会大厅与贵族金融钱庄',
    localCrisis: '白银黎明审判庭要求进城设卡搜查奥术遗物，与灰铁行商同盟及贵族议会剑拔弩张',
    demographics: [
      { raceId: 'human', subraceId: 'cormyr_noble_human', weight: 26 },
      { raceId: 'human', subraceId: 'heartlands_human', weight: 22 },
      { raceId: 'half_elf', subraceId: 'high_half_elf', weight: 16 },
      { raceId: 'dwarf', subraceId: 'gold_dwarf', weight: 12 },
      { raceId: 'elf', subraceId: 'high_elf', weight: 10 },
      { raceId: 'tiefling', subraceId: 'asmodeus_tiefling', weight: 8 },
      { raceId: 'dragonborn', subraceId: 'bronze_dragonborn', weight: 6 },
    ],
    roles: [
      { roleId: 'guild_receptionist', weight: 22 },
      { roleId: 'noble_magnate', weight: 22 },
      { roleId: 'merchant', weight: 18 },
      { roleId: 'garrison_guard', weight: 16 },
      { roleId: 'tavern_chef', weight: 12 },
      { roleId: 'monastic_scholar', weight: 10 },
    ],
    specialties: [
      { id: 'itm_crowncrag_velvet_wine', name: '鸦冠庄园陈年红酒', priceGp: 28, type: 'luxury_food', desc: '城内贵族宴席特供佳酿，馈赠商贾贵族可提升交涉好感。' },
      { id: 'itm_guild_bounty_dossier', name: '冒险者公会高阶悬赏密卷', priceGp: 20, type: 'intel', desc: '记载鸦冠周边魔物巢穴弱点与竞争小队动向的火漆卷宗。' },
      { id: 'itm_spiced_venison_pie', name: '金麦穗酒馆酥皮鹿肉派', priceGp: 9, type: 'food', desc: '鸦冠名厨秘制热派，食用后赋予 4 小时寒冷环境耐受。' },
    ],
    intelPool: [
      '公会大厅刚挂出 S 级与 A 级紧急委托，好几支外地精锐冒险者小队都赶来抢单了。',
      '城东钱庄昨夜封存了三箱蚀手毒银，贵族老爷们正悬赏追查源头。',
    ],
  },

  anchor_sunken_abbey: {
    settlementId: 'anchor_sunken_abbey',
    nameZh: '沉钟修道院遗迹',
    biome: 'misty_fen_abbey',
    factionId: 'sunken_bell_abbey',
    climateTag: 'damp_marsh',
    industrySummary: '古封印编年史抄写、苦艾净汞圣水酿造与河湾守夜驱邪',
    localCrisis: '上游银汞排污暗渠渗出的毒液腐蚀了古钟基座，入夜后沼泽古墓频频爬出冥火骷髅',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 40 },
      { raceId: 'aasimar', subraceId: 'protector_aasimar', weight: 24 },
      { raceId: 'half_elf', subraceId: 'high_half_elf', weight: 20 },
      { raceId: 'dwarf', subraceId: 'gold_dwarf', weight: 16 },
    ],
    roles: [
      { roleId: 'monastic_scholar', weight: 44 },
      { roleId: 'apothecary', weight: 28 },
      { roleId: 'garrison_guard', weight: 16 },
      { roleId: 'ferryman', weight: 12 },
    ],
    specialties: [
      { id: 'itm_wormwood_purify_draught', name: '沉钟苦艾净汞饮', priceGp: 22, type: 'potion', desc: '修女玛格达秘方熬制，立刻解除银汞中毒与死灵虚弱。' },
      { id: 'itm_beeswax_exorcism_candle', name: '镇渊蜂蜡驱邪烛', priceGp: 12, type: 'relic_consumable', desc: '点燃后微光范围内亡灵攻击检定承受劣势。' },
    ],
    intelPool: [
      '六百年前镇压裂冠裂隙的第七口古钟铭文，就拓印在藏经阁地宫第三卷羊皮纸上。',
      '一到子夜，沉钟河湾的雾气里就会出现眼冒蓝火的古墓尸妖，千万备好钝器与圣水。',
    ],
  },

  anchor_goblin_watch: {
    settlementId: 'anchor_goblin_watch',
    nameZh: '断桥地精哨卡',
    biome: 'rugged_canyon_bridge',
    factionId: 'border_wardens',
    climateTag: 'windy_gorge',
    industrySummary: '夺回不久的峡谷断桥前哨、索道抢修与地精劫掠团阻击线',
    localCrisis: '大地精督军正纠集熊地精暴徒与炼金爆破手企图反扑炸毁木索吊桥',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 38 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 28 },
      { raceId: 'half_orc', subraceId: null, weight: 20 },
      { raceId: 'goliath', subraceId: null, weight: 14 },
    ],
    roles: [
      { roleId: 'crag_ranger', weight: 42 },
      { roleId: 'miner', weight: 26 },
      { roleId: 'garrison_guard', weight: 22 },
      { roleId: 'blacksmith', weight: 10 },
    ],
    specialties: [
      { id: 'itm_salvaged_goblin_fuse', name: '缴获的地精防潮引信', priceGp: 11, type: 'crafting', desc: '从地精炼金手背桶上拆下的速燃炼金引线。' },
      { id: 'itm_smoked_boar_jerky', name: '哨卡烟熏野猪肉条', priceGp: 5, type: 'food', desc: '咸香耐嚼的巡林卫战备口粮。' },
    ],
    intelPool: [
      '小心背着绿色冒泡木桶的地精炼金兵，一箭射穿火药桶能把他们自己炸上天！',
      '矮人工兵正在抢修桥墩，急需铜砧山堡运来的冷铁铆钉。',
    ],
  },

  anchor_faction_keep: {
    settlementId: 'anchor_faction_keep',
    nameZh: '白银守望军塞',
    biome: 'fortified_plateau',
    factionId: 'silver_dawn_inquisition',
    climateTag: 'temperate_highland',
    industrySummary: '白银黎明审判庭主军塞、祝圣军械锻造与封魔铁骑驻训营',
    localCrisis: '高阶审讯官下令封锁星陨观星台与天坑菌窟的补给线，内部温和派军需官暗感不安',
    demographics: [
      { raceId: 'human', subraceId: 'cormyr_noble_human', weight: 36 },
      { raceId: 'human', subraceId: 'heartlands_human', weight: 26 },
      { raceId: 'aasimar', subraceId: 'protector_aasimar', weight: 20 },
      { raceId: 'dragonborn', subraceId: 'silver_dragonborn', weight: 10 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 8 },
    ],
    roles: [
      { roleId: 'inquisitor_justiciar', weight: 36 },
      { roleId: 'garrison_guard', weight: 26 },
      { roleId: 'blacksmith', weight: 16 },
      { roleId: 'monastic_scholar', weight: 12 },
      { roleId: 'tavern_chef', weight: 10 },
    ],
    specialties: [
      { id: 'itm_blessed_silver_bolts', name: '白焰祝圣弩矢匣', priceGp: 25, type: 'ammo', desc: '涂抹白银圣油的精钢弩矢，对邪魔与亡灵额外附加 1d4 光耀伤害。' },
      { id: 'itm_keep_barley_stew', name: '军塞大锅咸牛肉麦粥', priceGp: 6, type: 'food', desc: '朴实扎实的行军热食。' },
    ],
    intelPool: [
      '审讯官洛伦佐把收缴来的深渊假银全锁进了秘审黑牢底层，严禁任何人过问。',
      '持白银黎明钦差手令才能免检通过南边的铁棘峡道税卡。',
    ],
  },

  anchor_abyss_cathedral: {
    settlementId: 'anchor_abyss_cathedral',
    nameZh: '裂冠深渊圣堂外环',
    biome: 'volcanic_ash_sanctum',
    factionId: 'cinder_crown_cabal',
    climateTag: 'ash_wasteland',
    industrySummary: '焦岩前沿侦察掩体、离叛工兵破障营点与讨伐军集结哨',
    localCrisis: '圣堂地下主铸币熔炉昼夜喷涌银汞毒烟，裂冠狂信徒与黑曜圣堂卫在焦岩外环严密巡弋',
    demographics: [
      { raceId: 'tiefling', subraceId: 'zariel_tiefling', weight: 34 },
      { raceId: 'githyanki', subraceId: null, weight: 22 },
      { raceId: 'dwarf', subraceId: 'duergar', weight: 20 },
      { raceId: 'aasimar', subraceId: 'protector_aasimar', weight: 14 },
      { raceId: 'human', subraceId: 'heartlands_human', weight: 10 },
    ],
    roles: [
      { roleId: 'crag_ranger', weight: 34 },
      { roleId: 'apothecary', weight: 26 },
      { roleId: 'inquisitor_justiciar', weight: 22 },
      { roleId: 'miner', weight: 18 },
    ],
    specialties: [
      { id: 'itm_ashfilter_respirator_salve', name: '防汞焦炭滤毒膏', priceGp: 26, type: 'potion', desc: '涂抹口鼻后在焦岩圣堂区域获得毒素豁免优势。' },
      { id: 'itm_obsidian_slag_shard', name: '逆铭黑曜炉渣片', priceGp: 18, type: 'crafting', desc: '蕴含狂暴深渊余热的铸炉碎渣。' },
    ],
    intelPool: [
      '黑曜圣堂卫披着重甲但关节处嵌着导流银汞管，雷电与钝击能打断他们的护盾共鸣！',
      '维萨里奥打算在冬至日食那晚敲碎镇渊残印，留给我们的时间不多了。',
    ],
  },

  settlement_emerald_grove: {
    settlementId: 'settlement_emerald_grove',
    nameZh: '翠环古橡圣林',
    biome: 'ancient_emerald_forest',
    factionId: 'emerald_circle_druids',
    climateTag: 'lush_canopy',
    industrySummary: '古橡地脉守护、解毒灵草栽培与自然精魂共鸣圣所',
    localCrisis: '银汞排污暗渠渗出的重金属废水令南缘古树枯死，结社急需净源药剂与外援清剿排污守军',
    demographics: [
      { raceId: 'elf', subraceId: 'wood_elf', weight: 46 },
      { raceId: 'half_elf', subraceId: 'wood_half_elf', weight: 22 },
      { raceId: 'gnome', subraceId: 'forest_gnome', weight: 16 },
      { raceId: 'halfling', subraceId: 'lightfoot_halfling', weight: 10 },
      { raceId: 'aasimar', subraceId: 'protector_aasimar', weight: 6 },
    ],
    roles: [
      { roleId: 'druid_keeper', weight: 42 },
      { roleId: 'apothecary', weight: 26 },
      { roleId: 'crag_ranger', weight: 22 },
      { roleId: 'monastic_scholar', weight: 10 },
    ],
    specialties: [
      { id: 'itm_emerald_goodberry_pouch', name: '翠环晨露神莓囊', priceGp: 16, type: 'food', desc: '古橡结社祝圣浆果，食用一粒即可维持全天饱腹并恢复 1d4+2 生命。' },
      { id: 'itm_quicksilver_purge_balm', name: '古橡祛汞灵草膏', priceGp: 24, type: 'potion', desc: '专克裂冠秘铸司银汞毒雾的翠绿药膏。' },
    ],
    intelPool: [
      '顺着枯黄的水苔往东南走就能找到银汞排污暗渠的铁栅口，那里有裂冠侍僧看守。',
      '西北天坑的蕈人朋友通过树根菌丝向大德鲁伊传讯，地底暗河也在遭受侵蚀。',
    ],
  },

  settlement_copperanvil_hold: {
    settlementId: 'settlement_copperanvil_hold',
    nameZh: '铜砧矮人山堡',
    biome: 'dwarven_mountain_forge',
    factionId: 'copperanvil_dwarves',
    climateTag: 'subterranean_hearth',
    industrySummary: '高纯度冷铁采掘、矮人符文重甲锻造、蒸汽矿车与烈麦黑啤酿造',
    localCrisis: '深层矿脉连通了幽暗地域裂隙，灰矮人魂刃卫与狗头人工兵频频潜入寒铁矿坑盗采冷铁',
    demographics: [
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 54 },
      { raceId: 'dwarf', subraceId: 'gold_dwarf', weight: 24 },
      { raceId: 'gnome', subraceId: 'rock_gnome', weight: 14 },
      { raceId: 'goliath', subraceId: null, weight: 8 },
    ],
    roles: [
      { roleId: 'miner', weight: 36 },
      { roleId: 'blacksmith', weight: 30 },
      { roleId: 'garrison_guard', weight: 18 },
      { roleId: 'tavern_chef', weight: 8 },
      { roleId: 'merchant', weight: 8 },
    ],
    specialties: [
      { id: 'itm_copperanvil_dark_stout', name: '铜砧炉火烈麦黑啤', priceGp: 8, type: 'food', desc: '矮人矿工下井前必喝的浓烈黑麦酒，赋予 5 点临时生命值。' },
      { id: 'itm_pure_coldiron_ingot', name: '高纯度铜砧冷铁锭', priceGp: 35, type: 'crafting', desc: '破除深渊魔像护甲与重铸精良武器的上等冷铁。' },
      { id: 'itm_tunnel_blasting_charge', name: '矮人坑道定向火药包', priceGp: 28, type: 'explosive', desc: '可炸开塌方碎岩或对范围内敌军造成 3d6 钝击与火焰伤害。' },
    ],
    intelPool: [
      '灰矮人魂刃卫手里的灵能战镐能凿穿普通铁盾，下寒铁深坑前最好在咱们炉台上加固护甲！',
      '但凡胡子编得整整齐齐、矿盔顶灯擦得雪亮的，准是咱们铜砧老矿工。',
    ],
  },

  settlement_greyhaven_port: {
    settlementId: 'settlement_greyhaven_port',
    nameZh: '灰港暗河渡口',
    biome: 'river_delta_port',
    factionId: 'blackwake_syndicate',
    climateTag: 'foggy_riverport',
    industrySummary: '内河渔业捕捞、平底驳船货运、黑帆暗河私枭夜市与水手酒馆',
    localCrisis: '黑帆船工此前替神秘买主偷运密封铅箱惨遭银汞毒瞎双眼，港口同时面临审判庭税吏缉私围堵',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 36 },
      { raceId: 'halfling', subraceId: 'lightfoot_halfling', weight: 18 },
      { raceId: 'half_elf', subraceId: 'drow_half_elf', weight: 14 },
      { raceId: 'tiefling', subraceId: 'asmodeus_tiefling', weight: 12 },
      { raceId: 'half_orc', subraceId: null, weight: 12 },
      { raceId: 'dragonborn', subraceId: 'bronze_dragonborn', weight: 8 },
    ],
    roles: [
      { roleId: 'fisher', weight: 34 },
      { roleId: 'ferryman', weight: 22 },
      { roleId: 'tavern_chef', weight: 16 },
      { roleId: 'merchant', weight: 16 },
      { roleId: 'noble_magnate', weight: 12 },
    ],
    specialties: [
      { id: 'itm_greyhaven_smoked_eel', name: '灰港果木烟熏银鳗', priceGp: 7, type: 'food', desc: '灰港码头招牌肥美河鲜，油脂丰润、咸鲜回甘。' },
      { id: 'itm_river_clam_chowder', name: '渡口奶香河蚬浓汤', priceGp: 9, type: 'food', desc: '酒馆大厨现熬热汤，驱散暗河夜雾湿气。' },
      { id: 'itm_smuggler_waterway_chart', name: '黑帆地下暗河水文图', priceGp: 30, type: 'intel', desc: '标注绕开铁棘税卡直抵黑帆溶洞私港的水上秘径。' },
    ],
    intelPool: [
      '别碰码头仓库里那些贴着逆王冠封条的沉重木箱，上个月两个水手撬开看了一眼就烂了眼珠子！',
      '想搭暗河快船去溶洞私港？先跟戴鲨齿骨哨的摆渡人把暗语对上。',
    ],
  },

  settlement_starfall_observatory: {
    settlementId: 'settlement_starfall_observatory',
    nameZh: '星陨断崖观星台',
    biome: 'astral_cliff_peaks',
    factionId: 'starfall_arcanists',
    climateTag: 'high_altitude_clear',
    industrySummary: '黄铜浑天仪星象观测、位面裂隙频率演算与高环奥术卷轴抄写',
    localCrisis: '测算出冬至日食深渊交汇天象后遭白银黎明猎巫队封山通缉，急需冷铁音叉校准定锚星盘',
    demographics: [
      { raceId: 'elf', subraceId: 'high_elf', weight: 36 },
      { raceId: 'gnome', subraceId: 'rock_gnome', weight: 22 },
      { raceId: 'tiefling', subraceId: 'mephistopheles_tiefling', weight: 16 },
      { raceId: 'githyanki', subraceId: null, weight: 12 },
      { raceId: 'half_elf', subraceId: 'high_half_elf', weight: 14 },
    ],
    roles: [
      { roleId: 'starfall_astrologer', weight: 42 },
      { roleId: 'monastic_scholar', weight: 32 },
      { roleId: 'apothecary', weight: 14 },
      { roleId: 'guild_receptionist', weight: 12 },
    ],
    specialties: [
      { id: 'itm_starfall_focus_crystal', name: '星陨折光谐振晶簇', priceGp: 34, type: 'arcane_focus', desc: '观星台打磨的星辉水晶，可提升奥术检定与法术穿透。' },
      { id: 'itm_astral_mint_tea', name: '崖顶冰薄荷醒神茶饼', priceGp: 10, type: 'food', desc: '通宵演算星表学者常备清冽茶饮，短休解除疲劳恍惚。' },
    ],
    intelPool: [
      '浑天仪显示裂冠圣堂地底正以九狱与深渊双重频率共振，普通城墙根本挡不住冬至那晚的裂隙潮汐。',
      '山脚小径最近有戴高顶猎巫帽的狂热弩手游荡，出行务必小心。',
    ],
  },

  settlement_myconid_grotto: {
    settlementId: 'settlement_myconid_grotto',
    nameZh: '幽暗天坑蕈人窟',
    biome: 'underdark_fungal_sinkhole',
    factionId: 'myconid_spore_choir',
    climateTag: 'bioluminescent_cavern',
    industrySummary: '荧光治愈菌培育、地下菌丝网地震波监听与深渊侏儒晶石采掘',
    localCrisis: '圣堂深渊震波灼烧着东侧菌丝网，且幽暗裂隙中游荡着嗜杀的卓尔刺客与蚀银狂暴蕈卫',
    demographics: [
      { raceId: 'gnome', subraceId: 'deep_gnome', weight: 42 },
      { raceId: 'elf', subraceId: 'drow', weight: 22 },
      { raceId: 'half_elf', subraceId: 'drow_half_elf', weight: 18 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 18 },
    ],
    roles: [
      { roleId: 'spore_keeper', weight: 44 },
      { roleId: 'miner', weight: 26 },
      { roleId: 'apothecary', weight: 18 },
      { roleId: 'monastic_scholar', weight: 12 },
    ],
    specialties: [
      { id: 'itm_lumenspore_heal_sac', name: '静脉荧光治愈孢囊', priceGp: 24, type: 'potion', desc: '捏碎后释放温和荧光孢雾，为 3m 内盟友恢复 2d4+2 生命值。' },
      { id: 'itm_truffle_glow_broth', name: '天坑蓝光松露菌汤', priceGp: 12, type: 'food', desc: '鲜美绝伦的地下奇珍菌汤，赋予 2 小时 18m 黑暗视觉微光适应。' },
    ],
    intelPool: [
      '主权孢母在菌丝合鸣中听见了寒铁矿坑深处的凿岩声，灰矮人正在替裂冠圣堂偷挖冷铁。',
      '夜晚走出天坑时留神树影，卓尔蛛母派来的暗影刺客专挑落单旅人下手。',
    ],
  },

  settlement_frostpine_outpost: {
    settlementId: 'settlement_frostpine_outpost',
    nameZh: '霜松北峡烽火台',
    biome: 'alpine_snow_crags',
    factionId: 'border_wardens',
    climateTag: 'freezing_alpine',
    industrySummary: '北境雪山隘口烽火预警、高地飞索巡逻与抗寒猎物熏制',
    localCrisis: '暴风雪掩护下兽人狂战士、豺狼人猎手与北峡偷猎匪帮频频冲击山口防线',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 34 },
      { raceId: 'goliath', subraceId: null, weight: 28 },
      { raceId: 'half_orc', subraceId: null, weight: 18 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 12 },
      { raceId: 'elf', subraceId: 'wood_elf', weight: 8 },
    ],
    roles: [
      { roleId: 'crag_ranger', weight: 46 },
      { roleId: 'garrison_guard', weight: 22 },
      { roleId: 'tavern_chef', weight: 16 },
      { roleId: 'blacksmith', weight: 16 },
    ],
    specialties: [
      { id: 'itm_frostpine_chili_venison', name: '霜松烈椒鹿肉热汤', priceGp: 10, type: 'food', desc: '烽火台伙夫滚烫熬煮，饮用后获得严寒风雪耐受。' },
      { id: 'itm_crag_grappling_piton', name: '北峡冷锻攀岩钩爪', priceGp: 18, type: 'tool', desc: '可在断崖索道点快速滑降包抄敌军高台后排。' },
    ],
    intelPool: [
      '歌利亚向导昨夜在北坡发现了白骨肩甲兽人战酋的脚印，他们正往灰指废矿方向聚集。',
      '在雪山当强盗的偷猎者都披着厚狼皮拿反曲弓，绝不会穿城里贵族那种薄丝绸挨冻！',
    ],
  },

  settlement_cinder_safehouse: {
    settlementId: 'settlement_cinder_safehouse',
    nameZh: '灰指废矿密窖',
    biome: 'ash_abandoned_mine',
    factionId: 'cinder_crown_cabal',
    climateTag: 'ash_subterranean',
    industrySummary: '裂冠秘铸司离叛匠师藏身处、逆铭冷铁模具销毁与圣堂爆破筹备',
    localCrisis: '维萨里奥派出裂冠狂信徒与黑曜圣堂卫四处搜捕离叛铸币官维克多·灰指',
    demographics: [
      { raceId: 'tiefling', subraceId: 'asmodeus_tiefling', weight: 36 },
      { raceId: 'dwarf', subraceId: 'duergar', weight: 24 },
      { raceId: 'gnome', subraceId: 'rock_gnome', weight: 22 },
      { raceId: 'human', subraceId: 'heartlands_human', weight: 18 },
    ],
    roles: [
      { roleId: 'apothecary', weight: 34 },
      { roleId: 'miner', weight: 28 },
      { roleId: 'blacksmith', weight: 22 },
      { roleId: 'monastic_scholar', weight: 16 },
    ],
    specialties: [
      { id: 'itm_slag_neutralizer_solvent', name: '灰指熄炉银汞中和剂', priceGp: 32, type: 'potion', desc: '泼洒后可溶解银汞魔像表层护甲使其承受易伤。' },
      { id: 'itm_defector_mint_blueprint', name: '秘铸司地下输汞管草图', priceGp: 28, type: 'intel', desc: '详尽标注裂冠圣堂底层排污涵洞与主炉薄弱阀门。' },
    ],
    intelPool: [
      '我们亲手铸过那些魂铸假币——每一枚银币里都封着一缕被水银蚀穿的生魂。',
      '想炸瘫圣堂护殿魔像，就得把冷铁楔子打进主熔炉西侧的回流总阀！',
    ],
  },

  dungeon_inquisitor_gaol: {
    settlementId: 'dungeon_inquisitor_gaol',
    nameZh: '白银秘审黑牢',
    biome: 'fortified_bastion_prison',
    factionId: 'silver_dawn_inquisition',
    climateTag: 'cold_stone_bastion',
    industrySummary: '异端审讯关押、违禁奥术圣物封存库与重甲看守兵营',
    localCrisis: '地牢底层封存的深渊假银箱正悄然侵蚀看守心智，部分激进猎巫官已陷入偏执狂热',
    demographics: [
      { raceId: 'human', subraceId: 'cormyr_noble_human', weight: 46 },
      { raceId: 'aasimar', subraceId: 'protector_aasimar', weight: 24 },
      { raceId: 'dragonborn', subraceId: 'silver_dragonborn', weight: 18 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 12 },
    ],
    roles: [
      { roleId: 'inquisitor_justiciar', weight: 44 },
      { roleId: 'garrison_guard', weight: 32 },
      { roleId: 'monastic_scholar', weight: 24 },
    ],
    specialties: [
      { id: 'itm_coldiron_manacle_key', name: '封魔冷铁镣铐副匙', priceGp: 30, type: 'tool', desc: '可开启审判庭囚车与秘审监牢封魔锁芯。' },
    ],
    intelPool: [
      '黑牢三层关着两位星陨观星台的测绘学者，没有高阶审讯官手令谁也别想探视。',
    ],
  },

  dungeon_blackwake_cove: {
    settlementId: 'dungeon_blackwake_cove',
    nameZh: '黑帆溶洞私港',
    biome: 'subterranean_smuggler_cove',
    factionId: 'blackwake_syndicate',
    climateTag: 'humid_sea_cave',
    industrySummary: '地下暗河走私船坞、免税黑市拍卖与私枭水手休整窟',
    localCrisis: '外海叛乱海盗团企图吞并溶洞航道，盲眼船长正招募敢死水鬼截断深渊毒银船',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 32 },
      { raceId: 'tiefling', subraceId: 'zariel_tiefling', weight: 22 },
      { raceId: 'half_orc', subraceId: null, weight: 20 },
      { raceId: 'halfling', subraceId: 'lightfoot_halfling', weight: 14 },
      { raceId: 'half_elf', subraceId: 'drow_half_elf', weight: 12 },
    ],
    roles: [
      { roleId: 'ferryman', weight: 30 },
      { roleId: 'fisher', weight: 26 },
      { roleId: 'merchant', weight: 24 },
      { roleId: 'tavern_chef', weight: 20 },
    ],
    specialties: [
      { id: 'itm_blackwake_spiced_rum', name: '黑帆烈火香料朗姆酒', priceGp: 14, type: 'food', desc: '一口下去浑身冒汗的私港烈酒，赋予恐慌豁免优势。' },
      { id: 'itm_waterproof_powder_horn', name: '油封防潮黑火药角', priceGp: 22, type: 'ammo', desc: '即使在溶洞暗河落水也不会受潮哑火的精制火药。' },
    ],
    intelPool: [
      '溶洞东岔水道有叛变出去的黑帆海盗设伏，他们一手弯刀一手火铳，近身前先找掩体！',
    ],
  },

  dungeon_ironthorn_tollgate: {
    settlementId: 'dungeon_ironthorn_tollgate',
    nameZh: '铁棘峡道税卡',
    biome: 'fortified_canyon_pass',
    factionId: 'silver_dawn_inquisition',
    climateTag: 'temperate_gorge',
    industrySummary: '东西干道咽喉关卡、过境商队查验征税与冒险者路引核验',
    localCrisis: '重税与封魔盘查导致大批灰铁商车滞留关前，荒野重弩劫匪趁机在关外林道劫掠绕行商旅',
    demographics: [
      { raceId: 'human', subraceId: 'heartlands_human', weight: 38 },
      { raceId: 'human', subraceId: 'cormyr_noble_human', weight: 22 },
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 18 },
      { raceId: 'half_elf', subraceId: 'high_half_elf', weight: 12 },
      { raceId: 'dragonborn', subraceId: 'red_dragonborn', weight: 10 },
    ],
    roles: [
      { roleId: 'garrison_guard', weight: 32 },
      { roleId: 'guild_receptionist', weight: 24 },
      { roleId: 'merchant', weight: 24 },
      { roleId: 'noble_magnate', weight: 20 },
    ],
    specialties: [
      { id: 'itm_ironthorn_stamped_waybill', name: '铁棘官印通关路引', priceGp: 20, type: 'pass', desc: '盖有税卡火漆钢印的货运通行单。' },
      { id: 'itm_caravan_spiced_sausage', name: '行商风干椒香腊肠', priceGp: 7, type: 'food', desc: '滞留商队分售的耐储肉食。' },
    ],
    intelPool: [
      '千万别为了省几个过路银币钻南边野林子，戴三角帽蒙面巾的重弩劫匪就猫在树冠后头瞄着呢。',
    ],
  },

  dungeon_coldiron_delve: {
    settlementId: 'dungeon_coldiron_delve',
    nameZh: '寒铁深渊矿坑',
    biome: 'deep_subterranean_mine',
    factionId: 'copperanvil_dwarves',
    climateTag: 'deep_cavern',
    industrySummary: '特级冷铁深井开采、矿轨绞车吊运与幽暗裂隙封堵前线',
    localCrisis: '底层三号矿井被灰矮人魂刃卫、卓尔刺客与背火药筐的狗头人工兵联手占据',
    demographics: [
      { raceId: 'dwarf', subraceId: 'shield_dwarf', weight: 52 },
      { raceId: 'gnome', subraceId: 'deep_gnome', weight: 22 },
      { raceId: 'dwarf', subraceId: 'gold_dwarf', weight: 16 },
      { raceId: 'goliath', subraceId: null, weight: 10 },
    ],
    roles: [
      { roleId: 'miner', weight: 50 },
      { roleId: 'blacksmith', weight: 24 },
      { roleId: 'garrison_guard', weight: 26 },
    ],
    specialties: [
      { id: 'itm_raw_coldiron_cluster', name: '寒铁深井原矿簇', priceGp: 26, type: 'crafting', desc: '泛着幽蓝寒芒的未锻冷铁富矿。' },
      { id: 'itm_glowstone_lamp_cell', name: '矿盔替换荧光晶芯', priceGp: 12, type: 'tool', desc: '可在幽暗地域持续照明 12 小时的明亮晶石。' },
    ],
    intelPool: [
      '三号竖井底下全是背着火药竹筐的赤鳞狗头人工兵，拿火球砸他们会引发连环塌方爆破！',
    ],
  },

  dungeon_quicksilver_sluice: {
    settlementId: 'dungeon_quicksilver_sluice',
    nameZh: '银汞排污暗渠',
    biome: 'toxic_ruined_aqueduct',
    factionId: 'emerald_circle_druids',
    climateTag: 'toxic_fen',
    industrySummary: '翠环结社与沉钟修道院联合设立的河源净水营地与暗渠封堵哨',
    localCrisis: '暗渠深处盘踞着裂冠银汞侍僧、死灵法师与被毒液侵蚀异变的狂暴蕈卫',
    demographics: [
      { raceId: 'elf', subraceId: 'wood_elf', weight: 34 },
      { raceId: 'human', subraceId: 'heartlands_human', weight: 26 },
      { raceId: 'gnome', subraceId: 'rock_gnome', weight: 22 },
      { raceId: 'tiefling', subraceId: 'asmodeus_tiefling', weight: 18 },
    ],
    roles: [
      { roleId: 'apothecary', weight: 38 },
      { roleId: 'druid_keeper', weight: 32 },
      { roleId: 'monastic_scholar', weight: 30 },
    ],
    specialties: [
      { id: 'itm_charcoal_chelating_tonic', name: '净渠螯合解毒剂', priceGp: 22, type: 'potion', desc: '中和重金属与死灵腐毒的应急炼金药水。' },
    ],
    intelPool: [
      '暗渠闸门后的死灵法师用银汞浸泡白骨唤醒骷髅弓手，优先集火打断那个拿惨绿骷髅杖的家伙！',
    ],
  },
});

const SETTLEMENT_ALIASES = Object.freeze({
  copperanvil: 'settlement_copperanvil_hold',
  copperanvil_hold: 'settlement_copperanvil_hold',
  greyhaven: 'settlement_greyhaven_port',
  greyhaven_port: 'settlement_greyhaven_port',
  crowncrag: 'anchor_high_town',
  high_town: 'anchor_high_town',
  adventurer_guild_hall: 'anchor_high_town',
  guild_hall: 'anchor_high_town',
  emerald_grove: 'settlement_emerald_grove',
  druid_sanctuary: 'settlement_emerald_grove',
  mill_gorge: 'anchor_mill_gorge',
  stone_mill_gorge: 'anchor_mill_gorge',
  sunken_abbey: 'anchor_sunken_abbey',
  goblin_watch: 'anchor_goblin_watch',
  silverwatch_keep: 'anchor_faction_keep',
  faction_keep: 'anchor_faction_keep',
  abyss_cathedral: 'anchor_abyss_cathedral',
  starfall_observatory: 'settlement_starfall_observatory',
  myconid_grotto: 'settlement_myconid_grotto',
  frostpine_outpost: 'settlement_frostpine_outpost',
  cinder_safehouse: 'settlement_cinder_safehouse',
  inquisitor_gaol: 'dungeon_inquisitor_gaol',
  blackwake_cove: 'dungeon_blackwake_cove',
  ironthorn_tollgate: 'dungeon_ironthorn_tollgate',
  coldiron_delve: 'dungeon_coldiron_delve',
  quicksilver_sluice: 'dungeon_quicksilver_sluice',
});

function resolveSettlementProfile(context = {}) {
  const rawId = String(context.settlementId || context.regionId || '').trim().toLowerCase();
  const mappedId = SETTLEMENT_ALIASES[rawId] || rawId;
  if (SETTLEMENT_DEMOGRAPHIC_PROFILES[mappedId]) {
    return {
      profile: SETTLEMENT_DEMOGRAPHIC_PROFILES[mappedId],
      isGuildHallOverride: rawId === 'adventurer_guild_hall' || rawId === 'guild_hall',
    };
  }

  // Fallback by factionId or biome keyword so arbitrary caller inputs still get 100% lore-correlated demographics!
  const fac = String(context.factionId || '').trim().toLowerCase();
  const bio = String(context.biome || '').trim().toLowerCase();
  if (fac === 'copperanvil_dwarves' || bio.includes('dwarf') || bio.includes('mine') || bio.includes('forge')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_copperanvil_hold, isGuildHallOverride: false };
  }
  if (fac === 'blackwake_syndicate' || bio.includes('port') || bio.includes('coast') || bio.includes('river_delta')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_greyhaven_port, isGuildHallOverride: false };
  }
  if (fac === 'emerald_circle_druids' || bio.includes('forest') || bio.includes('grove')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_emerald_grove, isGuildHallOverride: false };
  }
  if (fac === 'sunken_bell_abbey' || bio.includes('abbey') || bio.includes('fen') || bio.includes('marsh')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.anchor_sunken_abbey, isGuildHallOverride: false };
  }
  if (fac === 'starfall_arcanists' || bio.includes('astral') || bio.includes('observatory')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_starfall_observatory, isGuildHallOverride: false };
  }
  if (fac === 'myconid_spore_choir' || bio.includes('underdark') || bio.includes('fungal') || bio.includes('grotto')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_myconid_grotto, isGuildHallOverride: false };
  }
  if (fac === 'border_wardens' || bio.includes('snow') || bio.includes('alpine') || bio.includes('crag')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_frostpine_outpost, isGuildHallOverride: false };
  }
  if (fac === 'silver_dawn_inquisition' || bio.includes('keep') || bio.includes('fort')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.anchor_faction_keep, isGuildHallOverride: false };
  }
  if (fac === 'cinder_crown_cabal' || bio.includes('ash') || bio.includes('volcanic')) {
    return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.settlement_cinder_safehouse, isGuildHallOverride: false };
  }
  return { profile: SETTLEMENT_DEMOGRAPHIC_PROFILES.anchor_mill_gorge, isGuildHallOverride: false };
}

const ROLE_HINT_ALIASES = Object.freeze({
  miner: 'miner',
  blacksmith: 'blacksmith',
  smith: 'blacksmith',
  fisher: 'fisher',
  fisherman: 'fisher',
  angler: 'fisher',
  sailor: 'ferryman',
  ferryman: 'ferryman',
  farmer: 'farmer',
  peasant: 'farmer',
  scholar: 'monastic_scholar',
  monk: 'monastic_scholar',
  monastic_scholar: 'monastic_scholar',
  noble: 'noble_magnate',
  aristocrat: 'noble_magnate',
  magnate: 'noble_magnate',
  wealthy_merchant: 'noble_magnate',
  noble_magnate: 'noble_magnate',
  chef: 'tavern_chef',
  cook: 'tavern_chef',
  tavern_chef: 'tavern_chef',
  receptionist: 'guild_receptionist',
  guild_receptionist: 'guild_receptionist',
  guild_clerk: 'guild_receptionist',
  guild_mentor: 'guild_mentor',
  mentor: 'guild_mentor',
  wandering_swordsman: 'wandering_swordsman',
  wandering_arcanist: 'wandering_arcanist',
  merchant: 'merchant',
  trader: 'merchant',
  apothecary: 'apothecary',
  alchemist: 'apothecary',
  herbalist: 'apothecary',
  druid: 'druid_keeper',
  druid_keeper: 'druid_keeper',
  spore_keeper: 'spore_keeper',
  guard: 'garrison_guard',
  garrison_guard: 'garrison_guard',
  ranger: 'crag_ranger',
  scout: 'crag_ranger',
  crag_ranger: 'crag_ranger',
  inquisitor: 'inquisitor_justiciar',
  inquisitor_justiciar: 'inquisitor_justiciar',
  wizard: 'starfall_astrologer',
  astrologer: 'starfall_astrologer',
  starfall_astrologer: 'starfall_astrologer',
  arcane_scholar: 'academy_arcanist',
  academy_mage: 'academy_arcanist',
  academy_arcanist: 'academy_arcanist',
  shepherd: 'village_shepherd',
  herder: 'village_shepherd',
  village_shepherd: 'village_shepherd',
  woodcutter: 'village_woodcutter',
  lumberjack: 'village_woodcutter',
  village_woodcutter: 'village_woodcutter',
  hunter: 'village_hunter',
  village_hunter: 'village_hunter',
  caravan_trader: 'caravan_trader',
  camel_merchant: 'caravan_trader',
  citizen: 'royal_citizen',
  townsfolk: 'royal_citizen',
  royal_citizen: 'royal_citizen',
  promenade_noble: 'promenade_noble',
  royal_guard: 'silver_royal_guard',
  silver_guard: 'silver_royal_guard',
  silver_royal_guard: 'silver_royal_guard',
  bard: 'royal_minstrel',
  minstrel: 'royal_minstrel',
  royal_minstrel: 'royal_minstrel',
  innkeeper: 'innkeeper',
  velvet_noble_gentleman: 'velvet_noble_gentleman',
  noble_gentleman: 'velvet_noble_gentleman',
  elite_garrison_patrol: 'elite_garrison_patrol',
  royal_academy_scholar: 'royal_academy_scholar',
  court_lute_minstrel: 'court_lute_minstrel',
  guild_master_artisan: 'guild_master_artisan',
  burlap_straw_farmer: 'burlap_straw_farmer',
  firewood_woodcutter: 'firewood_woodcutter',
  windworn_refugee: 'windworn_refugee',
  refugee: 'windworn_refugee',
  wooden_spear_militia: 'wooden_spear_militia',
  militia: 'wooden_spear_militia',
  road_warden_ranger: 'road_warden_ranger',
  road_ranger: 'road_warden_ranger',
  market_pole_farmer: 'market_pole_farmer',
  pack_donkey_peddler: 'pack_donkey_peddler',
  donkey_peddler: 'pack_donkey_peddler',
  imperial_post_courier: 'imperial_post_courier',
  post_courier: 'imperial_post_courier',
  wayside_pilgrim: 'wayside_pilgrim',
  pilgrim: 'wayside_pilgrim',
  baker: 'baker',
  bread_baker: 'baker',
  harbor_dockmaster: 'harbor_dockmaster',
  dockmaster: 'harbor_dockmaster',
  port_master: 'harbor_dockmaster',
  premises_property_steward: 'premises_property_steward',
  property_steward: 'premises_property_steward',
  lease_steward: 'premises_property_steward',
  underdark_river_scavenger: 'underdark_river_scavenger',
  underdark_scavenger: 'underdark_river_scavenger',
  underdark_myconid_barter_envoy: 'underdark_myconid_barter_envoy',
  myconid_envoy: 'underdark_myconid_barter_envoy',
  hireable_shop_hand: 'hireable_shop_hand',
  shop_hand: 'hireable_shop_hand',
});

export const SETTLEMENT_DEVELOPMENT_CROWD_PROFILES = Object.freeze({
  high_planned: Object.freeze({
    developmentTier: 'high_planned',
    labelZh: '高规划发达王都与繁华集镇',
    guardRole: 'elite_garrison_patrol',
    allowCaravans: true,
    conversingPairs: Object.freeze([
      Object.freeze(['velvet_noble_gentleman', 'royal_academy_scholar']),
      Object.freeze(['promenade_noble', 'court_lute_minstrel']),
      Object.freeze(['royal_citizen', 'guild_master_artisan']),
    ]),
    rolePool: Object.freeze([
      Object.freeze({ roleId: 'velvet_noble_gentleman', weight: 22 }),
      Object.freeze({ roleId: 'elite_garrison_patrol', weight: 18 }),
      Object.freeze({ roleId: 'royal_academy_scholar', weight: 16 }),
      Object.freeze({ roleId: 'court_lute_minstrel', weight: 14 }),
      Object.freeze({ roleId: 'guild_master_artisan', weight: 16 }),
      Object.freeze({ roleId: 'royal_citizen', weight: 14 }),
    ]),
  }),
  semi_organic: Object.freeze({
    developmentTier: 'semi_organic',
    labelZh: '半有机成长城镇',
    guardRole: 'garrison_guard',
    allowCaravans: true,
    conversingPairs: Object.freeze([
      Object.freeze(['merchant', 'blacksmith']),
      Object.freeze(['apothecary', 'innkeeper']),
    ]),
    rolePool: Object.freeze([
      Object.freeze({ roleId: 'merchant', weight: 24 }),
      Object.freeze({ roleId: 'blacksmith', weight: 20 }),
      Object.freeze({ roleId: 'garrison_guard', weight: 16 }),
      Object.freeze({ roleId: 'apothecary', weight: 14 }),
      Object.freeze({ roleId: 'farmer', weight: 14 }),
      Object.freeze({ roleId: 'innkeeper', weight: 12 }),
    ]),
  }),
  underdeveloped: Object.freeze({
    developmentTier: 'underdeveloped',
    labelZh: '欠发达边陲村落与战乱萧条聚落',
    guardRole: 'wooden_spear_militia',
    allowCaravans: false,
    conversingPairs: Object.freeze([
      Object.freeze(['burlap_straw_farmer', 'firewood_woodcutter']),
      Object.freeze(['windworn_refugee', 'wooden_spear_militia']),
    ]),
    rolePool: Object.freeze([
      Object.freeze({ roleId: 'burlap_straw_farmer', weight: 30 }),
      Object.freeze({ roleId: 'firewood_woodcutter', weight: 24 }),
      Object.freeze({ roleId: 'windworn_refugee', weight: 22 }),
      Object.freeze({ roleId: 'wooden_spear_militia', weight: 24 }),
    ]),
  }),
});

export function resolveSettlementDevelopmentTier(context = {}, spec = null, scale = 'village') {
  const rawDev = String(
    context.developmentTier ||
    context.planningTier ||
    spec?.planningTier ||
    spec?.developmentTier ||
    ''
  ).trim().toLowerCase();
  const rawProsperity = String(
    context.prosperityState ||
    context.prosperity ||
    spec?.prosperityState ||
    spec?.prosperity ||
    ''
  ).trim().toLowerCase();
  const rawSubtype = String(context.subtype || spec?.subtype || spec?.tier || '').trim().toLowerCase();
  if (rawSubtype === 'small_village' || rawSubtype.includes('farmstead') || rawSubtype.includes('village')) {
    if (!rawDev) return 'underdeveloped';
  }
  if (rawSubtype === 'medium_town' || rawSubtype.includes('mine') || rawSubtype.includes('market')) {
    if (!rawDev) return 'semi_organic';
  }
  if (rawSubtype === 'royal_capital' || rawSubtype.includes('capital') || rawSubtype.includes('harbor')) {
    if (!rawDev) return 'high_planned';
  }

  if (
    rawDev === 'underdeveloped' ||
    rawDev === 'unplanned' ||
    rawDev === 'rustic' ||
    rawProsperity === 'weathered' ||
    rawProsperity === 'declining' ||
    rawProsperity === 'ruined'
  ) {
    return 'underdeveloped';
  }
  if (
    rawDev === 'high_planned' ||
    rawDev === 'planned' ||
    rawDev === 'imperial' ||
    rawProsperity === 'prosperous' ||
    rawProsperity === 'flourishing'
  ) {
    if (scale === 'grand_city' || scale === 'market_town' || rawDev === 'high_planned' || rawProsperity === 'prosperous' || rawProsperity === 'flourishing') {
      return 'high_planned';
    }
  }
  if (rawDev === 'semi_organic') return 'semi_organic';
  if (scale === 'grand_city' || scale === 'market_town') return 'high_planned';
  return 'underdeveloped';
}

export const MEDIEVAL_HARMONIOUS_ATTIRE_PALETTE = Object.freeze({
  linenCreamSwatches: Object.freeze([0xd8ceb8, 0xcfc3ab, 0xe0d7c3, 0xc7bba2]),
  walnutUmberSwatches: Object.freeze([0x5c432d, 0x6b4e35, 0x4f3926, 0x75573d]),
  mutedOliveSwatches: Object.freeze([0x4f5d43, 0x5b684c, 0x445239, 0x647053]),
  slateBlueGraySwatches: Object.freeze([0x435466, 0x4e6073, 0x3b4a59, 0x586b7d]),
  darkMadderOchreSwatches: Object.freeze([0x73382e, 0x7d4035, 0x633027, 0x85493b]),
  antiqueBrassSwatches: Object.freeze([0xb38b46, 0xa37c3b, 0xbd9652, 0x967034]),
  brushedIronSwatches: Object.freeze([0x9aa3ad, 0x828b94, 0x687078, 0xb0b8c0]),
});

export function harmonizeMedievalAttireHex(hexInt, maxSaturation = 0.36, minLight = 0.13, maxLight = 0.84) {
  if (hexInt === undefined || hexInt === null) return hexInt;
  const hNum = Number(hexInt) & 0xffffff;
  let r = ((hNum >>> 16) & 0xff) / 255;
  let g = ((hNum >>> 8) & 0xff) / 255;
  let b = (hNum & 0xff) / 255;

  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  let l = (maxC + minC) * 0.5;
  let s = 0;
  let h = 0;

  if (maxC !== minC) {
    const d = maxC - minC;
    s = l > 0.5 ? d / (2 - maxC - minC) : d / (maxC + minC);
    if (maxC === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (maxC === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }

  // Clamp excessive plastic saturation and stark pure-white / pitch-neon extremes into oil-painting harmony
  const targetS = Math.min(s, maxSaturation);
  const targetL = Math.max(minLight, Math.min(maxLight, l));

  let nr;
  let ng;
  let nb;
  if (targetS === 0) {
    nr = targetL;
    ng = targetL;
    nb = targetL;
  } else {
    const hue2rgb = (p, q, t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = targetL < 0.5 ? targetL * (1 + targetS) : targetL + targetS - targetL * targetS;
    const p = 2 * targetL - q;
    nr = hue2rgb(p, q, h + 1 / 3);
    ng = hue2rgb(p, q, h);
    nb = hue2rgb(p, q, h - 1 / 3);
  }

  // Subtle warm medieval parchment/umber oil-glaze tint so cool blues/whites never look clinical
  const warmR = Math.min(255, Math.round((nr * 0.96 + 0.032) * 255));
  const warmG = Math.min(255, Math.round((ng * 0.96 + 0.026) * 255));
  const warmB = Math.min(255, Math.round((nb * 0.94 + 0.016) * 255));
  return (warmR << 16) | (warmG << 8) | warmB;
}

const _CURATED_POLITY_MEDIEVAL_SWATCHES = Object.freeze({
  kingdom_morningstar: {
    civPrimary: [0x435466, 0x4e6073, 0x5c4835, 0x526149],
    civSecondary: [0xd8ceb8, 0xcfc3ab, 0xe0d7c3],
    noblePrimary: [0x3d4e61, 0x6b362d, 0x4f5c46],
    magePrimary: [0x3c4a5e, 0x48586b, 0x54463b],
    guardTabard: 0x415366,
    guardPlate: 0xaab2ba,
    guardTrim: 0xb38b46,
    cape: 0x364554,
    pants: 0x2d343d,
    boots: 0x36261a,
  },
  commonwealth_copperanvil: {
    civPrimary: [0x6b4b32, 0x5c412c, 0x4b5057, 0x755338],
    civSecondary: [0xc9bda6, 0x4a4e54, 0xd4c8b2],
    noblePrimary: [0x73422e, 0x5c432d, 0x474c54],
    magePrimary: [0x544236, 0x454b54, 0x694932],
    guardTabard: 0x6e472f,
    guardPlate: 0x7c838c,
    guardTrim: 0xb58942,
    cape: 0x543826,
    pants: 0x2b2d30,
    boots: 0x241d17,
  },
  sylvan_emerald_bough: {
    civPrimary: [0x4c5c41, 0x58684b, 0x634b34, 0x44543d],
    civSecondary: [0xd6ccb6, 0xc8bda4, 0x8d967c],
    noblePrimary: [0x45573c, 0x5b694c, 0x664e36],
    magePrimary: [0x41543d, 0x4d5e48, 0x3d4f4c],
    guardTabard: 0x48593e,
    guardPlate: 0xa6b0a8,
    guardTrim: 0xad8b48,
    cape: 0x394731,
    pants: 0x332c23,
    boots: 0x36271b,
  },
  marches_ironthorn: {
    civPrimary: [0x6e372d, 0x594433, 0x464d54, 0x784136],
    civSecondary: [0xcfc3ac, 0x8f8578, 0xd8ceb8],
    noblePrimary: [0x73362c, 0x4a382d, 0x3e464f],
    magePrimary: [0x5e332b, 0x3f454f, 0x523d32],
    guardTabard: 0x6e362c,
    guardPlate: 0x858c94,
    guardTrim: 0xa8823e,
    cape: 0x4f2821,
    pants: 0x2a292b,
    boots: 0x241c17,
  },
});

function computePolityAttireColors(occ, polityPalette, factionBannerHex, rng, index = 0, developmentTier = null) {
  const pal = polityPalette || POLITY_CULTURAL_ATTIRE_PALETTES.kingdom_morningstar;
  const curated = _CURATED_POLITY_MEDIEVAL_SWATCHES[pal.polityId] || _CURATED_POLITY_MEDIEVAL_SWATCHES.kingdom_morningstar;
  const idx = Math.abs(Number(index) | 0);

  // Underdeveloped / weathered / ruined frontier folk wear coarse unbleached hemp, walnut-earth, soot & ash-olive cloth
  if (
    occ.socialClass === 'underdeveloped_folk' ||
    occ.socialClass === 'underdeveloped_militia' ||
    developmentTier === 'underdeveloped'
  ) {
    const rusticEarthSwatches = [0x6b5842, 0x57534e, 0x735e46, 0x5c4d3c, 0x4e5746];
    const rusticLinenSwatches = [0xc2b49a, 0xada089, 0xb8aa90, 0x9c917e];
    return {
      primary: harmonizeMedievalAttireHex(blendHexInt(rusticEarthSwatches[idx % rusticEarthSwatches.length], occ.primary, 0.38), 0.30),
      secondary: rusticLinenSwatches[idx % rusticLinenSwatches.length],
      trim: 0x8a6432,
      cape: occ.cape ? 0x46413b : undefined,
      pants: 0x36322e,
      boots: 0x291d12,
      glowColor: occ.glowColor,
    };
  }

  if (occ.socialClass === 'road_wayfarer') {
    return {
      primary: harmonizeMedievalAttireHex(blendHexInt(occ.primary, curated.civPrimary[idx % curated.civPrimary.length], 0.24), 0.34),
      secondary: harmonizeMedievalAttireHex(occ.secondary, 0.28),
      trim: harmonizeMedievalAttireHex(occ.trim, 0.42),
      cape: occ.cape ? harmonizeMedievalAttireHex(occ.cape, 0.32) : undefined,
      pants: harmonizeMedievalAttireHex(occ.pants, 0.24),
      boots: harmonizeMedievalAttireHex(occ.boots, 0.28),
      plumeColor: occ.plumeColor ? harmonizeMedievalAttireHex(occ.plumeColor, 0.35) : undefined,
      glowColor: occ.glowColor,
    };
  }

  if (occ.id === 'silver_royal_guard' || occ.socialClass === 'garrison') {
    const isSilverGuard = occ.id === 'silver_royal_guard';
    return {
      primary: harmonizeMedievalAttireHex(curated.guardTabard, 0.34),
      secondary: isSilverGuard ? blendHexInt(curated.guardPlate, 0xd8d2c5, 0.36) : curated.guardPlate,
      trim: curated.guardTrim,
      cape: isSilverGuard ? 0xd4cbb8 : curated.cape,
      pants: curated.pants,
      boots: occ.metalBoots ? curated.guardPlate : curated.boots,
      plumeColor: 0xc8a660,
      glowColor: occ.glowColor || 0xd6c48a,
    };
  }

  if (occ.socialClass === 'mercantile_nobility') {
    const noblePrim = curated.noblePrimary[idx % curated.noblePrimary.length];
    return {
      primary: harmonizeMedievalAttireHex(blendHexInt(noblePrim, occ.primary, 0.22), 0.36),
      secondary: curated.civSecondary[idx % curated.civSecondary.length],
      trim: curated.guardTrim,
      cape: harmonizeMedievalAttireHex(blendHexInt(curated.cape, noblePrim, 0.35), 0.34),
      pants: curated.pants,
      boots: curated.boots,
      plumeColor: 0xd4c39e,
      glowColor: occ.glowColor,
    };
  }

  if (occ.socialClass === 'clergy_scholar') {
    const magePrim = curated.magePrimary[idx % curated.magePrimary.length];
    return {
      primary: harmonizeMedievalAttireHex(blendHexInt(magePrim, occ.primary, 0.24), 0.34),
      secondary: curated.civSecondary[idx % curated.civSecondary.length],
      trim: curated.guardTrim,
      cape: harmonizeMedievalAttireHex(curated.cape, 0.32),
      pants: curated.pants,
      boots: curated.boots,
      plumeColor: 0xcab892,
      glowColor: occ.glowColor,
    };
  }

  // Harmonious medieval linen cream, walnut umber, muted olive, slate gray-blue, dark ochre & antique brass
  const civPrim = curated.civPrimary[idx % curated.civPrimary.length];
  const civSec = curated.civSecondary[idx % curated.civSecondary.length];
  const occBlend = occ.socialClass === 'working_folk' || occ.socialClass === 'artisan' ? 0.30 : 0.16;
  return {
    primary: harmonizeMedievalAttireHex(blendHexInt(civPrim, occ.primary, occBlend), 0.35),
    secondary: harmonizeMedievalAttireHex(blendHexInt(civSec, occ.secondary, 0.20), 0.26),
    trim: harmonizeMedievalAttireHex(blendHexInt(curated.guardTrim, factionBannerHex, 0.12), 0.42),
    cape: occ.cape ? harmonizeMedievalAttireHex(blendHexInt(curated.cape, occ.cape, 0.25), 0.32) : undefined,
    pants: harmonizeMedievalAttireHex(blendHexInt(curated.pants, occ.pants, 0.25), 0.24),
    boots: harmonizeMedievalAttireHex(occ.boots || curated.boots, 0.28),
    plumeColor: occ.plumeColor ? 0xcab68a : undefined,
    glowColor: occ.glowColor,
  };
}

/* ============================================================================
 * 5. Task 2A: generateCorrelatedNpc(context) — Full Causal NPC Pipeline
 * ========================================================================== */

export function generateCorrelatedNpc(context = {}) {
  const index = Number(context.index ?? 0);
  const seedKey = `${context.seed ?? 'npc_seed'}::${context.settlementId || context.regionId || 'default'}::${context.roleHint || 'auto'}::${index}`;
  const rng = createCausalRng(seedKey);

  // Stage 1: Resolve Settlement Ecology, Polity Culture & Scale Tier Context
  const polityScaleMeta = resolveSettlementPolityAndScale(
    context.settlementSpec || context.settlementId || context.regionId,
    {
      polityId: context.polityId,
      factionId: context.factionId,
      settlementType: context.settlementType,
      settlementScale: context.settlementScale,
      x: context.worldPos?.x ?? context.x,
      z: context.worldPos?.z ?? context.z,
    }
  );
  const polityPalette = polityScaleMeta.palette;
  const settlementScale = polityScaleMeta.settlementScale;
  const procSpec = polityScaleMeta.proceduralSpec;
  const developmentTier = resolveSettlementDevelopmentTier(context, context.settlementSpec || procSpec, settlementScale);

  const { profile, isGuildHallOverride } = resolveSettlementProfile({
    ...context,
    factionId: context.factionId || procSpec?.factionId || polityPalette.linkedFactionIds[0],
  });
  const effectiveFactionId = context.factionId || procSpec?.factionId || profile.factionId;
  const factionObj = SWORD_COAST_FACTION_MAP.get(effectiveFactionId) || SWORD_COAST_FACTION_MAP.get(profile.factionId);
  const factionBannerHex = factionObj?.bannerColorHex ?? polityPalette.primaryHex;
  const livePos = context.settlementSpec?.worldPos
    ? {
        x: Number(context.settlementSpec.worldPos.x ?? 0),
        y: Number(context.settlementSpec.worldPos.y ?? 6.0),
        z: Number(context.settlementSpec.worldPos.z ?? 0),
        nameZh: context.settlementSpec.name || profile.nameZh,
      }
    : resolveSettlementWorldPos(context.settlementId || profile.settlementId);
  const settlementPos = (context.settlementId && !SETTLEMENT_DEMOGRAPHIC_PROFILES[context.settlementId] && livePos)
    ? livePos
    : (Number.isFinite(Number(context.centerX)) && Number.isFinite(Number(context.centerZ))
        ? { x: Number(context.centerX), y: Number(context.centerY ?? 6.0), z: Number(context.centerZ), nameZh: context.settlementNameZh || profile.nameZh }
        : resolveSettlementWorldPos(profile.settlementId));
  const effectiveSettlementId = String(context.settlementId || procSpec?.id || profile.settlementId);
  const effectiveSettlementNameZh = String(context.settlementNameZh || procSpec?.name || livePos?.nameZh || profile.nameZh);

  // Stage 2: Resolve Occupation causally anchored to Settlement Industry (or explicit roleHint)
  let occupationId = null;
  if (context.roleHint) {
    const cleanHint = String(context.roleHint).trim().toLowerCase();
    occupationId = ROLE_HINT_ALIASES[cleanHint] || (OCCUPATION_APPEARANCE_TEMPLATES[cleanHint] ? cleanHint : null);
  }
  if (!occupationId) {
    if (isGuildHallOverride) {
      occupationId = rng.pickWeighted([
        { roleId: 'guild_receptionist', weight: 52 },
        { roleId: 'merchant', weight: 20 },
        { roleId: 'tavern_chef', weight: 16 },
        { roleId: 'noble_magnate', weight: 12 },
      ]).roleId;
    } else if (context.developmentTier || context.planningTier || context.prosperityState) {
      const devProf = SETTLEMENT_DEVELOPMENT_CROWD_PROFILES[developmentTier] || SETTLEMENT_DEVELOPMENT_CROWD_PROFILES.semi_organic;
      occupationId = rng.pickWeighted(devProf.rolePool).roleId;
    } else if (context.settlementScale || procSpec) {
      const scaleRoles =
        settlementScale === 'grand_city'
          ? [
              { roleId: 'royal_citizen', weight: 28 },
              { roleId: 'promenade_noble', weight: 16 },
              { roleId: 'silver_royal_guard', weight: 18 },
              { roleId: 'academy_arcanist', weight: 14 },
              { roleId: 'royal_minstrel', weight: 10 },
              { roleId: 'monastic_scholar', weight: 8 },
              { roleId: 'caravan_trader', weight: 6 },
            ]
          : settlementScale === 'market_town'
            ? [
                { roleId: 'merchant', weight: 28 },
                { roleId: 'blacksmith', weight: 20 },
                { roleId: 'caravan_trader', weight: 14 },
                { roleId: 'apothecary', weight: 12 },
                { roleId: 'innkeeper', weight: 10 },
                { roleId: 'garrison_guard', weight: 16 },
              ]
            : [
                { roleId: 'farmer', weight: 34 },
                { roleId: 'village_shepherd', weight: 22 },
                { roleId: 'village_woodcutter', weight: 22 },
                { roleId: 'village_hunter', weight: 22 },
              ];
      occupationId = rng.pickWeighted(scaleRoles).roleId;
    } else {
      occupationId = rng.pickWeighted(profile.roles).roleId;
    }
  }
  const occ = OCCUPATION_APPEARANCE_TEMPLATES[occupationId] || OCCUPATION_APPEARANCE_TEMPLATES.merchant;

  // Stage 3: Select Culturally & Occupationally Coherent Race & Subrace
  // Cross-weight settlement demographics with occupation affinity so a Dwarf hold miner is stout & authentic,
  // and even an explicit roleHint='miner' in a mixed city favors stout mining races over frail nobles!
  const weightedDemographics = profile.demographics.map((d) => {
    const baseKey = d.subraceId === 'duergar' ? 'duergar' : d.subraceId === 'drow' ? 'drow' : d.raceId;
    const affinityIdx = occ.preferredRaces ? occ.preferredRaces.indexOf(baseKey) : -1;
    let mult = 1.0;
    if (affinityIdx === 0) mult = 2.4;
    else if (affinityIdx > 0) mult = 1.6;
    else if (occ.id === 'noble_magnate' && d.subraceId === 'cormyr_noble_human') mult = 2.8;
    else if (occ.id === 'miner' && (d.raceId === 'elf' || d.subraceId === 'cormyr_noble_human')) mult = 0.08;
    return { ...d, weight: d.weight * mult };
  });

  const chosenDemo = rng.pickWeighted(weightedDemographics);
  const raceId = chosenDemo.raceId;
  const subraceId = chosenDemo.subraceId || null;
  const { race: canonicalRace, subrace: canonicalSubrace } = resolveRaceAndSubrace(raceId, subraceId);
  const raceDisplayNameZh = canonicalSubrace ? canonicalSubrace.name : canonicalRace.name;

  // Stage 4: Derive True 3D Anatomical Stature Scaling + Individual Organic Variance (+/- 2.5%)
  const morphLookupKey = subraceId && CANONICAL_RACE_MORPHS[subraceId] ? subraceId : raceId;
  const baseMorph = CANONICAL_RACE_MORPHS[morphLookupKey] || CANONICAL_RACE_MORPHS.human;
  const baseStature =
    ANATOMICAL_STATURE_PROFILES[morphLookupKey] ||
    ANATOMICAL_STATURE_PROFILES[raceId] ||
    ANATOMICAL_STATURE_PROFILES.human;

  const microVar = 1.0 + (rng.nextFloat() - 0.5) * 0.04; // +/- 2% natural individual stature jitter
  const stature = {
    heightScale: Number((baseStature.heightScale * microVar).toFixed(3)),
    widthScale: Number((baseStature.widthScale * (1.0 + (rng.nextFloat() - 0.5) * 0.03)).toFixed(3)),
    chestDepthScale: Number((baseStature.chestDepthScale * (1.0 + (rng.nextFloat() - 0.5) * 0.03)).toFixed(3)),
    headRatio: baseStature.headRatio,
  };

  // Culturally Authentic Naming & Hair/Skin/Beard/Horn Trait Derivation
  const lexKey =
    subraceId === 'duergar'
      ? 'duergar'
      : subraceId === 'drow'
        ? 'drow'
        : RACIAL_NAME_LEXICON[raceId]
          ? raceId
          : 'human';
  const lex = RACIAL_NAME_LEXICON[lexKey];
  const nameIdx = rng.nextInt(0, lex.given.length - 1);
  const givenZh = lex.given[nameIdx];
  const givenEn = lex.givenEn[nameIdx] || 'Wayfarer';
  const surnamePool =
    lexKey === 'human'
      ? (occ.socialClass === 'mercantile_nobility' || subraceId === 'cormyr_noble_human'
          ? lex.surnamesNoble
          : lex.surnamesRiver)
      : lex.surnames;
  const surnameZh = rng.pick(surnamePool);
  const fullNameZh = `${givenZh}·${surnameZh}`;
  const fullNameEn = `${givenEn} of ${profile.settlementId.replace(/^(settlement_|anchor_|dungeon_)/, '')}`;

  const skinHex = baseMorph.skinHex ?? rng.pick(lex.skinPalette);
  const hairHex = rng.pick(lex.hairPalette) ?? baseMorph.hairHex ?? 0x451a03;
  const beardStyle =
    lex.beardStyles
      ? rng.pick(lex.beardStyles)
      : occ.id === 'blacksmith' && (raceId === 'human' || raceId === 'half_orc')
        ? 'full_beard'
        : occ.id === 'tavern_chef' || occ.id === 'innkeeper'
          ? (rng.nextFloat() < 0.55 ? 'short_mustache' : 'none')
          : 'none';
  const hornType =
    raceId === 'tiefling'
      ? rng.pick(RACIAL_NAME_LEXICON.tiefling.hornStyles)
      : (baseMorph.hornType || 'none');
  const tailType =
    raceId === 'tiefling'
      ? rng.pick(RACIAL_NAME_LEXICON.tiefling.tailStyles)
      : (baseMorph.tailType || 'none');

  // Stage 5: Outfit Palette, Climate Adaptation, Faction Heraldry & Occupational Props
  const headgear = Array.isArray(occ.headgearVariants) ? rng.pick(occ.headgearVariants) : occ.headgear;
  let rightHand = occ.rightHand;
  let leftHand = occ.leftHand;
  let specificToolLabel = occ.toolMentionZh;
  if (Array.isArray(occ.weaponVariants)) {
    const wv = rng.pick(occ.weaponVariants);
    rightHand = wv.rightHand;
    leftHand = wv.leftHand;
    specificToolLabel = wv.toolLabel;
  }

  // Apply Four-Polity Distinctive Cultural Attire Palette (Morningstar Royal Blue-White-Gold,
  // Copperanvil Burnished Copper-Deep Iron, Emerald-Bough Sylvan Emerald-Silver-White, Ironthorn Crimson-Obsidian-Black)
  const polityAttire = computePolityAttireColors(occ, polityPalette, factionBannerHex, rng, index, developmentTier);
  const primaryHex = polityAttire.primary;
  const secondaryHex = polityAttire.secondary;
  const trimHex = polityAttire.trim;

  // Climate adaptation: snowy Frostpine adds warm fur pelt pauldrons for non-plate civilians!
  const pauldronStyle =
    profile.climateTag === 'freezing_alpine' && !occ.metalTorso && occ.pauldronStyle === 'cloth'
      ? 'fur_pelt'
      : occ.pauldronStyle;

  const voxelMorph = {
    ...baseMorph,
    raceId,
    subraceId,
    heightScale: stature.heightScale,
    widthScale: stature.widthScale,
    chestDepthScale: stature.chestDepthScale,
    headRatio: stature.headRatio,
    skinHex,
    hairHex,
    beardType: beardStyle !== 'none' ? beardStyle : (baseMorph.beardType || 'none'),
    hornType,
    tailType,
  };

  const appearanceSpec = {
    archetype: occ.archetype,
    raceId,
    subraceId,
    polityId: polityPalette.polityId,
    culturalPaletteThemeZh: polityPalette.themeZh,
    stature,
    voxelMorph,
    bodyStyle: occ.bodyStyle,
    headgear,
    pauldronStyle,
    beardStyle,
    beardColor: hairHex,
    backAccessory: occ.backAccessory || 'none',
    quiver: Boolean(occ.quiver),
    hipAccessory: occ.hipAccessory || 'none',
    chestEmblem: occ.chestEmblem || 'none',
    rightHand,
    leftHand,
    primary: primaryHex,
    secondary: secondaryHex,
    trim: trimHex,
    ...(polityAttire.cape || occ.cape ? { cape: polityAttire.cape ?? blendHexInt(occ.cape, factionBannerHex, 0.25) } : null),
    pants: polityAttire.pants,
    boots: polityAttire.boots,
    skin: skinHex,
    hair: hairHex,
    eyes: baseMorph.eyeHex || 0x334155,
    ...(polityAttire.plumeColor ? { plumeColor: polityAttire.plumeColor } : null),
    ...(polityAttire.glowColor ? { glowColor: polityAttire.glowColor } : null),
    metalTorso: Boolean(occ.metalTorso),
    metalBoots: Boolean(occ.metalBoots),
    ...(occ.scarredCloak ? { scarredCloak: true } : null),
    ...(occ.restTorsoPitch !== undefined ? { restTorsoPitch: occ.restTorsoPitch } : null),
    ...(occ.restHeadPitch !== undefined ? { restHeadPitch: occ.restHeadPitch } : null),
    seed: seedKey,
  };

  // Stage 6: Correlated Title, Backstory, Personality, Greetings, Trade Goods & Portrait Descriptor
  const settlementShort = effectiveSettlementNameZh.replace(/(设防边城|矮人山堡|暗河渡口|峡谷驿|古橡圣林|修道院遗迹|断崖观星台|天坑蕈人窟|北峡烽火台|废矿密窖|王都|重镇|集镇|村落)$/, '');
  const titleZh = `${settlementShort}${occ.nameZh}`;
  const pTag1 = rng.pick(occ.personalityPool);
  const pTag2 = canonicalRace.tags?.includes('stout')
    ? '磐石意志'
    : canonicalRace.tags?.includes('fey_ancestry')
      ? '敏锐直觉'
      : '务实干练';
  const personalityTags = [pTag1, pTag2, `${polityPalette.polityNameZh}风尚`];

  const specialtyItem = rng.pick(profile.specialties);
  const localIntel = rng.pick(profile.intelPool);

  const backstory = `常年生活于${effectiveSettlementNameZh}（${polityPalette.polityNameZh}辖境，身着${polityPalette.themeZh}服饰）的${raceDisplayNameZh}${occ.nameZh}。平日凭手头的${specificToolLabel}维持${profile.industrySummary}，因“${profile.localCrisis}”而对过往旅人保持审慎关注。`;

  const greetingLines = [
    `“旅人留步，这里是${effectiveSettlementNameZh}。瞧见我这一身${polityPalette.themeZh}服色和手里的${specificToolLabel}了吧？干咱们${occ.nameZh}这行的，最清楚${profile.localCrisis}有多棘手。”`,
    `“若你需要补给，我这儿刚备好地道的《${specialtyItem.name}》；另外提醒一句——${localIntel}”`,
  ];

  const customActorId = context.actorId || `npc_${effectiveSettlementId}_${index}`;
  // 100% Compatible with CartographicAtlasAndPortraits.js `getUnitPortraitDataUrl(unitLike)`
  const portraitDescriptor = {
    id: customActorId,
    name: fullNameZh,
    raceId,
    subraceId,
    classId: occ.portraitClassId,
    archetype: occ.archetype,
    hairColor: hexIntToCss(hairHex),
    armorTint: hexIntToCss(primaryHex),
    isHostile: false,
  };

  // Deterministic radial or street-corridor world offset + V13 spiral exclusion/wall/slope safe spawn
  const angle = ((index * 2.39996) + rng.nextFloat() * 0.45) % (Math.PI * 2);
  const dist = 6.5 + (index % 5) * 3.4 + rng.nextFloat() * 2.0;
  const capsuleRadius = resolveActorCapsuleRadius(context.roleHint || occ.id, stature);
  const rawX = Number(context.worldPos?.x ?? context.x ?? (settlementPos.x + Math.cos(angle) * dist));
  const rawZ = Number(context.worldPos?.z ?? context.z ?? (settlementPos.z + Math.sin(angle) * dist));
  const safeSpawn = resolveSafeActorSpawnPosition(rawX, rawZ, {
    macroGraph: context.macroGraph,
    getWalkableY: context.getWalkableY,
    extraObstacles: context.extraObstacles,
    corridorBox: context.corridorBox || null,
    seed: context.seed ?? seedKey,
    radius: capsuleRadius,
    existingActors: context.existingActors,
    initialAngle: angle,
  });
  const activeFloor = Number(
    context.activeFloor ??
      context.floorNumber ??
      (effectiveSettlementId.includes('myconid') || effectiveSettlementId.includes('underdark') ? 2 : 0)
  );
  const worldPos =
    activeFloor > 0 && Number.isFinite(Number(context.worldPos?.x ?? context.x))
      ? {
          x: Number((context.worldPos?.x ?? context.x).toFixed(2)),
          y: Number((context.worldPos?.y ?? context.y ?? -28.0 * activeFloor).toFixed(2)),
          z: Number((context.worldPos?.z ?? context.z).toFixed(2)),
        }
      : {
          x: safeSpawn.x,
          y: activeFloor > 0 ? Number((context.worldPos?.y ?? -28.0 * activeFloor).toFixed(2)) : safeSpawn.y,
          z: safeSpawn.z,
        };

  const attireProfile = resolveNpcSocioeconomicAttireProfile(occ.id, developmentTier, settlementScale, effectiveSettlementId);
  appearanceSpec.attireConditionTier = attireProfile.attireTier;
  appearanceSpec.attireVoxelOverlayId = attireProfile.voxelOverlayId;

  const npcRecordOut = {
    id: portraitDescriptor.id,
    seed: seedKey,
    name: fullNameZh,
    nameEn: fullNameEn,
    title: titleZh,
    fullDisplayTitle: `${titleZh}·${fullNameZh}`,
    settlementId: effectiveSettlementId,
    settlementNameZh: effectiveSettlementNameZh,
    settlementScale,
    developmentTier,
    polityId: polityPalette.polityId,
    polityNameZh: polityPalette.polityNameZh,
    culturalPaletteThemeZh: polityPalette.themeZh,
    culturalPalette: {
      primaryHex,
      secondaryHex,
      trimHex,
      primaryCss: hexIntToCss(primaryHex),
      secondaryCss: hexIntToCss(secondaryHex),
      trimCss: hexIntToCss(trimHex),
    },
    biome: context.biome || profile.biome,
    factionId: effectiveFactionId,
    factionNameZh: factionObj?.name || effectiveFactionId,
    // Portrait & Rule Engine Top-Level Compatibility Fields
    raceId,
    subraceId,
    raceNameZh: raceDisplayNameZh,
    classId: occ.portraitClassId,
    archetype: occ.archetype,
    hairColor: portraitDescriptor.hairColor,
    armorTint: portraitDescriptor.armorTint,
    isHostile: false,
    portraitDescriptor,
    // Causal Social & 3D Appearance Fields
    socialClass: occ.socialClass,
    occupationId: occ.id,
    occupationNameZh: occ.nameZh,
    stature,
    appearanceSpec,
    // Urban Patrol / Stroll / Formation Fields
    behaviorMode: context.behaviorMode || 'boulevard_stroll',
    socialGroupRole: context.socialGroupRole || null,
    conversePartnerId: context.conversePartnerId || null,
    formationType: context.formationType || null,
    formationLeaderId: context.formationLeaderId || null,
    formationLateralM: Number(context.formationLateralM ?? 0),
    formationBackM: Number(context.formationBackM ?? 0),
    corridorBox: context.corridorBox || null,
    patrolWaypoints: Array.isArray(context.patrolWaypoints) ? context.patrolWaypoints : null,
    patrolSpeed: Number(context.patrolSpeed ?? 1.36),
    yaw: Number(context.yaw ?? angle),
    // Narrative, Dialogue & Economy Fields
    backstory,
    personalityTags,
    greeting: greetingLines[0],
    greetingZh: greetingLines[0],
    greetingLines,
    tradeGoods: profile.specialties.map((sp) => ({ ...sp })),
    featuredSpecialty: { ...specialtyItem },
    localIntel,
    attireTier: attireProfile.attireTier,
    attireConditionLabelZh: attireProfile.labelZh,
    attireVisualFeatures: attireProfile.features,
    activeFloor,
    floorNumber: activeFloor,
    spatialLayer: activeFloor > 0 ? `underdark_f${activeFloor}` : (effectiveSettlementId.includes('port') || effectiveSettlementId.includes('harbor') ? 'harbor' : 'surface'),
    radius: capsuleRadius,
    capsuleRadius,
    position: { ...worldPos },
    worldPos,
  };

  ensureNpcCausalLifeBindings(npcRecordOut, {
    centerPos: settlementPos || worldPos,
    activeFloor,
    homeAnchor: context.homeAnchor,
    workAnchor: context.workAnchor,
    leisureAnchor: context.leisureAnchor,
    shelterAnchor: context.shelterAnchor,
    merchantId: context.merchantId,
    onSiteInteractionRole: context.onSiteInteractionRole,
  });
  registerLiveInteractiveNpc(npcRecordOut);
  return npcRecordOut;
}

/* ============================================================================
 * 6. Task 2B: generateRivalAdventurerSquad(context) — Guild Ranks F ~ S Squads
 * ========================================================================== */

export const GUILD_RANK_HERALDRY = Object.freeze({
  F: {
    rankTier: 'F',
    badgeNameZh: '黑铁新星纹章',
    materialNameZh: '黑铁阶',
    levelRange: [1, 2],
    primaryHex: 0x3f3f46,
    trimHex: 0xa16207,
    capeHex: 0x27272a,
    glowHex: 0xfbbf24,
    poiseBonus: 0,
    goldReward: 35,
  },
  E: {
    rankTier: 'E',
    badgeNameZh: '赤铜巡路纹章',
    materialNameZh: '黑铁赤铜阶',
    levelRange: [2, 3],
    primaryHex: 0x5c3a21,
    trimHex: 0xb45309,
    capeHex: 0x3f2e21,
    glowHex: 0xf59e0b,
    poiseBonus: 6,
    goldReward: 55,
  },
  D: {
    rankTier: 'D',
    badgeNameZh: '寒钢砺锋纹章',
    materialNameZh: '白银副阶',
    levelRange: [3, 4],
    primaryHex: 0x334155,
    trimHex: 0x94a3b8,
    capeHex: 0x1e293b,
    glowHex: 0x38bdf8,
    poiseBonus: 12,
    goldReward: 85,
  },
  C: {
    rankTier: 'C',
    badgeNameZh: '白银苍鹰纹章',
    materialNameZh: '白银阶',
    levelRange: [4, 5],
    primaryHex: 0x425468,
    trimHex: 0xc8cfd6,
    capeHex: 0x354454,
    glowHex: 0x8fb0c9,
    poiseBonus: 18,
    goldReward: 130,
  },
  B: {
    rankTier: 'B',
    badgeNameZh: '秘银辉盾纹章',
    materialNameZh: '秘银阶',
    levelRange: [5, 6],
    primaryHex: 0x475e56,
    trimHex: 0xb8c8c0,
    capeHex: 0x394c45,
    glowHex: 0x8cb8aa,
    poiseBonus: 26,
    goldReward: 195,
  },
  A: {
    rankTier: 'A',
    badgeNameZh: '秘银龙翼纹章',
    materialNameZh: '高阶秘银阶',
    levelRange: [7, 8],
    primaryHex: 0x6e362c,
    trimHex: 0xb38b46,
    capeHex: 0x542922,
    glowHex: 0xd4b67b,
    poiseBonus: 35,
    goldReward: 290,
  },
  S: {
    rankTier: 'S',
    badgeNameZh: '星耀天穹纹章',
    materialNameZh: '星耀阶',
    levelRange: [9, 10],
    primaryHex: 0x3d4659,
    trimHex: 0xb89047,
    capeHex: 0x2f3747,
    glowHex: 0xd9c68f,
    poiseBonus: 48,
    goldReward: 480,
  },
});

const RIVAL_SQUAD_IDENTITY_POOL = Object.freeze([
  { squadNameZh: '【白狼之牙小队】', squadNameEn: 'Fangs of the White Wolf', themeRegion: 'settlement_frostpine_outpost', motto: '北风不折狼牙，悬赏归于迅捷者！' },
  { squadNameZh: '【绯红星尘小队】', squadNameEn: 'Crimson Stardust Brigade', themeRegion: 'settlement_starfall_observatory', motto: '以塑能烈焰丈量坠星断崖！' },
  { squadNameZh: '【铜砧铁壁小队】', squadNameEn: 'Copperanvil Ironwall Company', themeRegion: 'settlement_copperanvil_hold', motto: '盾如山岳重砧，寸步不让深渊！' },
  { squadNameZh: '【苍风羽箭小队】', squadNameEn: 'Azure Gale Feather-Squad', themeRegion: 'settlement_emerald_grove', motto: '林间风声未落，羽箭已穿敌喉。' },
  { squadNameZh: '【银月秘典小队】', squadNameEn: 'Silvermoon Grimoire Coteries', themeRegion: 'anchor_high_town', motto: '先算清委托报酬，再吟唱破敌咒文。' },
  { squadNameZh: '【黑潮破浪小队】', squadNameEn: 'Blacktide Wavebreakers', themeRegion: 'settlement_greyhaven_port', motto: '暗河与金币，从来只属于胆大之人！' },
  { squadNameZh: '【晨钟圣咏小队】', squadNameEn: 'Dawn-Bell Chantry Party', themeRegion: 'anchor_sunken_abbey', motto: '钟鸣涤荡死雾，圣光护佑同行。' },
  { squadNameZh: '【黑曜破晓小队】', squadNameEn: 'Obsidian Daybreak Vanguard', themeRegion: 'anchor_abyss_cathedral', motto: '直捣裂冠炉心，斩获头等功勋！' },
]);

const RIVAL_ROLE_TEMPLATES = Object.freeze({
  vanguard: [
    {
      classId: 'paladin',
      classNameZh: '圣武士',
      roleLabelZh: '前排重装盾卫',
      archetype: 'paladin',
      races: [
        { raceId: 'human', subraceId: 'cormyr_noble_human' },
        { raceId: 'dragonborn', subraceId: 'silver_dragonborn' },
        { raceId: 'dwarf', subraceId: 'shield_dwarf' },
        { raceId: 'aasimar', subraceId: 'protector_aasimar' },
      ],
      baseHp: 22,
      hpPerLv: 8,
      baseAC: 18,
      basePoise: 72,
      abilities: { STR: 17, DEX: 10, CON: 15, INT: 10, WIS: 13, CHA: 15 },
      knownActions: ['divine_smite_slash', 'lay_on_hands', 'shield_bash_taunt'],
    },
    {
      classId: 'fighter',
      classNameZh: '重甲战士',
      roleLabelZh: '前排重装盾卫',
      archetype: 'fighter',
      races: [
        { raceId: 'dwarf', subraceId: 'shield_dwarf' },
        { raceId: 'goliath', subraceId: null },
        { raceId: 'half_orc', subraceId: null },
        { raceId: 'human', subraceId: 'heartlands_human' },
      ],
      baseHp: 24,
      hpPerLv: 8,
      baseAC: 18,
      basePoise: 78,
      abilities: { STR: 18, DEX: 12, CON: 16, INT: 10, WIS: 12, CHA: 10 },
      knownActions: ['shield_wall_intercept', 'action_surge_cleave', 'second_wind'],
    },
  ],
  striker_backline: [
    {
      classId: 'wizard',
      classNameZh: '塑能法师',
      roleLabelZh: '后排元素法师',
      archetype: 'wizard',
      races: [
        { raceId: 'elf', subraceId: 'high_elf' },
        { raceId: 'gnome', subraceId: 'rock_gnome' },
        { raceId: 'tiefling', subraceId: 'mephistopheles_tiefling' },
      ],
      baseHp: 14,
      hpPerLv: 5,
      baseAC: 13,
      basePoise: 34,
      abilities: { STR: 8, DEX: 14, CON: 13, INT: 18, WIS: 12, CHA: 11 },
      knownActions: ['fire_bolt', 'chromatic_orb', 'fireball_salvo', 'shield_reaction'],
    },
    {
      classId: 'sorcerer',
      classNameZh: '风暴术士',
      roleLabelZh: '后排元素术士',
      archetype: 'sorcerer',
      races: [
        { raceId: 'tiefling', subraceId: 'asmodeus_tiefling' },
        { raceId: 'dragonborn', subraceId: 'blue_dragonborn' },
        { raceId: 'half_elf', subraceId: 'high_half_elf' },
      ],
      baseHp: 15,
      hpPerLv: 5,
      baseAC: 14,
      basePoise: 36,
      abilities: { STR: 9, DEX: 14, CON: 14, INT: 12, WIS: 11, CHA: 18 },
      knownActions: ['scorching_ray', 'lightning_arc', 'misty_step'],
    },
    {
      classId: 'ranger',
      classNameZh: '神射游侠',
      roleLabelZh: '后排精准游侠',
      archetype: 'ranger',
      races: [
        { raceId: 'elf', subraceId: 'wood_elf' },
        { raceId: 'half_elf', subraceId: 'wood_half_elf' },
        { raceId: 'human', subraceId: 'heartlands_human' },
      ],
      baseHp: 18,
      hpPerLv: 7,
      baseAC: 15,
      basePoise: 46,
      abilities: { STR: 12, DEX: 18, CON: 14, INT: 11, WIS: 15, CHA: 10 },
      knownActions: ['hunters_mark_shot', 'piercing_volley', 'ensnaring_strike'],
    },
  ],
  divine_support: [
    {
      classId: 'cleric',
      classNameZh: '圣职牧师',
      roleLabelZh: '圣职支援牧师',
      archetype: 'cleric',
      races: [
        { raceId: 'aasimar', subraceId: 'protector_aasimar' },
        { raceId: 'dwarf', subraceId: 'gold_dwarf' },
        { raceId: 'human', subraceId: 'heartlands_human' },
      ],
      baseHp: 18,
      hpPerLv: 6,
      baseAC: 17,
      basePoise: 54,
      abilities: { STR: 13, DEX: 10, CON: 15, INT: 11, WIS: 18, CHA: 13 },
      knownActions: ['healing_word', 'bless_party', 'guiding_bolt', 'sacred_flame'],
    },
    {
      classId: 'bard',
      classNameZh: '吟游诗人',
      roleLabelZh: '战术激励诗人',
      archetype: 'bard',
      races: [
        { raceId: 'half_elf', subraceId: 'high_half_elf' },
        { raceId: 'halfling', subraceId: 'lightfoot_halfling' },
        { raceId: 'tiefling', subraceId: 'asmodeus_tiefling' },
      ],
      baseHp: 17,
      hpPerLv: 6,
      baseAC: 15,
      basePoise: 42,
      abilities: { STR: 10, DEX: 16, CON: 13, INT: 12, WIS: 11, CHA: 18 },
      knownActions: ['bardic_inspiration', 'healing_word', 'dissonant_whispers'],
    },
  ],
  flanker_fourth: [
    {
      classId: 'rogue',
      classNameZh: '诡术刺客',
      roleLabelZh: '侧翼机动斥候',
      archetype: 'rogue',
      races: [
        { raceId: 'halfling', subraceId: 'lightfoot_halfling' },
        { raceId: 'elf', subraceId: 'drow' },
        { raceId: 'half_elf', subraceId: 'drow_half_elf' },
      ],
      baseHp: 16,
      hpPerLv: 6,
      baseAC: 15,
      basePoise: 40,
      abilities: { STR: 10, DEX: 18, CON: 13, INT: 13, WIS: 12, CHA: 12 },
      knownActions: ['sneak_attack_twin_dagger', 'cunning_dash', 'poison_coat'],
    },
    {
      classId: 'barbarian',
      classNameZh: '狂野破阵手',
      roleLabelZh: '侧翼重斧猛士',
      archetype: 'barbarian',
      races: [
        { raceId: 'half_orc', subraceId: null },
        { raceId: 'goliath', subraceId: null },
        { raceId: 'tiefling', subraceId: 'zariel_tiefling' },
      ],
      baseHp: 25,
      hpPerLv: 9,
      baseAC: 15,
      basePoise: 82,
      abilities: { STR: 18, DEX: 13, CON: 17, INT: 8, WIS: 11, CHA: 10 },
      knownActions: ['reckless_greataxe_cleave', 'rage_roar'],
    },
    {
      classId: 'monk',
      classNameZh: '气宗武僧',
      roleLabelZh: '侧翼迅捷武僧',
      archetype: 'monk',
      races: [
        { raceId: 'githyanki', subraceId: null },
        { raceId: 'elf', subraceId: 'wood_elf' },
        { raceId: 'human', subraceId: 'heartlands_human' },
      ],
      baseHp: 17,
      hpPerLv: 6,
      baseAC: 16,
      basePoise: 48,
      abilities: { STR: 12, DEX: 18, CON: 14, INT: 11, WIS: 16, CHA: 10 },
      knownActions: ['flurry_of_blows', 'stunning_strike'],
    },
  ],
});

export function generateRivalAdventurerSquad(context = {}) {
  const rawRank = String(context.rankTier || 'C').trim().toUpperCase();
  const heraldry = GUILD_RANK_HERALDRY[rawRank] || GUILD_RANK_HERALDRY.C;
  const seedKey = `${context.seed ?? 'rival_seed'}::${heraldry.rankTier}::${context.regionId || 'anchor_high_town'}`;
  const rng = createCausalRng(seedKey);

  const { profile: regionProfile } = resolveSettlementProfile({
    settlementId: context.regionId || 'anchor_high_town',
  });
  const regionPos = resolveSettlementWorldPos(regionProfile.settlementId);

  // Pick a squad identity matching region theme or deterministic seed
  const regionMatched = RIVAL_SQUAD_IDENTITY_POOL.filter((s) => s.themeRegion === regionProfile.settlementId);
  const identity =
    regionMatched.length > 0 && rng.nextFloat() < 0.65
      ? rng.pick(regionMatched)
      : rng.pick(RIVAL_SQUAD_IDENTITY_POOL);

  const requestedSize = Number(context.squadSize);
  const memberCount = requestedSize === 3 || requestedSize === 4 ? requestedSize : (rng.nextFloat() < 0.55 ? 4 : 3);
  const squadLevel = rng.nextInt(heraldry.levelRange[0], heraldry.levelRange[1]);

  // Mandatory Balanced Tactical Slots: 1 Frontline Shield Vanguard + 1 Backline Caster/Ranger + 1 Divine Cleric/Bard (+ optional 4th Flanker)
  const slotPools = [
    RIVAL_ROLE_TEMPLATES.vanguard,
    RIVAL_ROLE_TEMPLATES.striker_backline,
    RIVAL_ROLE_TEMPLATES.divine_support,
  ];
  if (memberCount === 4) {
    slotPools.push(RIVAL_ROLE_TEMPLATES.flanker_fourth);
  }

  const formationOffsets = [
    { x: 0, z: 2.2, row: 'frontline' },
    { x: -2.1, z: -1.8, row: 'backline' },
    { x: 2.1, z: -1.6, row: 'backline' },
    { x: 2.4, z: 1.4, row: 'flank' },
  ];

  const baseAnchorX = regionProfile.settlementId === 'anchor_mill_gorge' ? 10.2 : regionPos.x + 8.5;
  const baseAnchorZ = regionProfile.settlementId === 'anchor_mill_gorge' ? 11.4 : regionPos.z + 7.5;
  const safeSquadCenter = resolveSafeActorSpawnPosition(baseAnchorX, baseAnchorZ, {
    macroGraph: context.macroGraph,
    getWalkableY: context.getWalkableY,
    seed: seedKey,
    radius: 1.0,
    existingActors: context.existingActors,
  });
  const placedMembers = Array.isArray(context.existingActors) ? [...context.existingActors] : [];

  const members = slotPools.map((pool, slotIdx) => {
    const tpl = rng.pick(pool);
    const chosenRace = rng.pick(tpl.races);
    const raceId = chosenRace.raceId;
    const subraceId = chosenRace.subraceId;
    const { race: raceDef, subrace: subDef } = resolveRaceAndSubrace(raceId, subraceId);
    const raceNameZh = subDef ? subDef.name : raceDef.name;

    const morphKey = subraceId && CANONICAL_RACE_MORPHS[subraceId] ? subraceId : raceId;
    const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;
    const stature = ANATOMICAL_STATURE_PROFILES[morphKey] || ANATOMICAL_STATURE_PROFILES[raceId] || ANATOMICAL_STATURE_PROFILES.human;

    const lexKey = subraceId === 'drow' ? 'drow' : RACIAL_NAME_LEXICON[raceId] ? raceId : 'human';
    const lex = RACIAL_NAME_LEXICON[lexKey];
    const gIdx = rng.nextInt(0, lex.given.length - 1);
    const surnamePool = lexKey === 'human' ? lex.surnamesRiver : lex.surnames;
    const memberNameZh = `${lex.given[gIdx]}·${rng.pick(surnamePool)}`;

    const hairHex = rng.pick(lex.hairPalette);
    const skinHex = baseMorph.skinHex ?? rng.pick(lex.skinPalette);
    const baseArchetypePreset = HEROIC_ARCHETYPE_PRESETS[tpl.archetype] || HEROIC_ARCHETYPE_PRESETS.fighter;

    // Unified Guild Rank Heraldry applied across the entire squad!
    const appearanceSpec = {
      archetype: tpl.archetype,
      raceId,
      subraceId,
      stature: { ...stature },
      voxelMorph: {
        ...baseMorph,
        raceId,
        subraceId,
        ...stature,
        skinHex,
        hairHex,
      },
      primary: heraldry.primaryHex,
      secondary: baseArchetypePreset.secondary,
      trim: heraldry.trimHex,
      cape: heraldry.capeHex,
      chestEmblem: 'guild_star_brooch',
      glowColor: heraldry.glowHex,
      skin: skinHex,
      hair: hairHex,
      seed: `${seedKey}_m${slotIdx}`,
    };

    const maxHp = tpl.baseHp + (squadLevel - 1) * tpl.hpPerLv;
    const maxPoise = tpl.basePoise + heraldry.poiseBonus;
    const form = formationOffsets[slotIdx];

    const portraitDescriptor = {
      id: `rival_${heraldry.rankTier}_${slotIdx}_${hashStringFNV1a(seedKey).toString(16).slice(0, 6)}`,
      name: memberNameZh,
      raceId,
      subraceId,
      classId: tpl.classId,
      archetype: tpl.archetype,
      hairColor: hexIntToCss(hairHex),
      armorTint: hexIntToCss(heraldry.primaryHex),
      isHostile: false,
    };

    return {
      id: portraitDescriptor.id,
      name: memberNameZh,
      title: `${identity.squadNameZh}${ slotIdx === 0 ? '队长' : '队员' }`,
      isLeader: slotIdx === 0,
      tacticalSlot: slotIdx === 0 ? 'vanguard_tank' : slotIdx === 1 ? 'backline_dps' : slotIdx === 2 ? 'divine_support' : 'flanker',
      tacticalRoleZh: tpl.roleLabelZh,
      formationRow: form.row,
      rankTier: heraldry.rankTier,
      rankBadgeZh: heraldry.badgeNameZh,
      raceId,
      subraceId,
      raceNameZh,
      classId: tpl.classId,
      classNameZh: tpl.classNameZh,
      archetype: tpl.archetype,
      hairColor: portraitDescriptor.hairColor,
      armorTint: portraitDescriptor.armorTint,
      portraitDescriptor,
      stature: { ...stature },
      appearanceSpec,
      level: squadLevel,
      hp: maxHp,
      maxHp,
      baseAC: tpl.baseAC + Math.floor((squadLevel - 1) / 3),
      ac: tpl.baseAC + Math.floor((squadLevel - 1) / 3),
      maxPoise,
      poise: maxPoise,
      abilities: { ...tpl.abilities },
      resistances: [...(raceDef.resistances || [])],
      weaknesses: [],
      knownActions: [...tpl.knownActions],
      ...(() => {
        const capRad = resolveActorCapsuleRadius(tpl.classId, stature);
        const safeMemberPos = resolveSafeActorSpawnPosition(
          safeSquadCenter.x + form.x,
          safeSquadCenter.z + form.z,
          {
            macroGraph: context.macroGraph,
            getWalkableY: context.getWalkableY || context.getHeightAt || null,
            seed: seedKey,
            radius: capRad,
            existingActors: placedMembers,
            initialAngle: slotIdx * 1.57,
          }
        );
        const posObj = { x: safeMemberPos.x, y: safeMemberPos.y, z: safeMemberPos.z };
        placedMembers.push({ x: posObj.x, y: posObj.y, z: posObj.z, radius: capRad });
        return {
          radius: capRad,
          capsuleRadius: capRad,
          position: posObj,
          worldPos: { ...posObj },
        };
      })(),
    };
  });

  return {
    squadId: `squad_${heraldry.rankTier}_${hashStringFNV1a(seedKey).toString(16).slice(0, 8)}`,
    squadNameZh: identity.squadNameZh,
    squadNameEn: identity.squadNameEn,
    rankTier: heraldry.rankTier,
    rankMaterialZh: heraldry.materialNameZh,
    badgeNameZh: heraldry.badgeNameZh,
    heraldryColors: {
      primaryHex: heraldry.primaryHex,
      trimHex: heraldry.trimHex,
      capeHex: heraldry.capeHex,
      glowHex: heraldry.glowHex,
      primaryCss: hexIntToCss(heraldry.primaryHex),
      trimCss: hexIntToCss(heraldry.trimHex),
    },
    regionId: regionProfile.settlementId,
    regionNameZh: regionProfile.nameZh,
    squadLevel,
    memberCount: members.length,
    motto: identity.motto,
    competitiveDialogue: `“我们是佩带${heraldry.badgeNameZh}的${identity.squadNameZh}！${regionProfile.nameZh}这桩悬赏委托，就看看是你快还是我们的剑与法术更快吧！”`,
    wagerGoldGp: heraldry.goldReward,
    tacticalSummary: members.map((m) => `${m.tacticalRoleZh}(${m.raceNameZh}${m.classNameZh})`).join(' + '),
    members,
  };
}

/* ============================================================================
 * 7. Task 2C: 34 Hostile Humanoid Archetypes & Synergistic Encounter Generator
 * ========================================================================== */


/* ============================================================================
 * 7A-V16. 5 Major Hostile Factions x 5 Tactical Unit Archetypes = 25 Bespoke 3D Units
 *         Dark-Realistic Forged Iron, Aged Leather, Bleached Bone & Muted Ember Palettes
 * ========================================================================== */

export const HOSTILE_UNIT_ARCHETYPE_CATALOG = Object.freeze({
  // ==================== 1. 烬冠深渊教团 (Cinder-Crown Abyssal Cult — 5 Units) ====================
  cinder_obsidian_inquisitor: {
    variantId: 'cinder_obsidian_inquisitor',
    nameZh: '黑曜铁冠审判祭司',
    nameEn: 'Obsidian Iron-Crown Inquisitor',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'commander_caster',
    squadSlotRole: 'elite_commander',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'cleric',
    baseLevel: 5,
    baseHp: 46,
    baseAC: 17,
    maxPoise: 72,
    moveSpeed: 8.8,
    statureOverride: { heightScale: 1.08, widthScale: 1.04, chestDepthScale: 1.05, headRatio: 0.98 },
    custom3DKitId: 'cinder_obsidian_inquisitor',
    idlePosture: 'inquisitor_censer_chant',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      primary: 0x221d1e,
      secondary: 0x4a2420,
      trim: 0x8f6838,
      cape: 0x1a1516,
      pants: 0x181516,
      boots: 0x241e1d,
      skin: 0xbfa693,
      hair: 0x1c1917,
      glowColor: 0xb84318,
      restTorsoPitch: -0.02,
      restRArmX: -0.52,
      restLArmX: -0.46,
    },
    abilities: { STR: 14, DEX: 12, CON: 15, INT: 15, WIS: 18, CHA: 17 },
    weaknesses: ['Radiant', 'Cold'],
    resistances: ['Fire', 'Necrotic'],
    skills: [
      { id: 'ember_censer_flail_crush', name: '赤铁余烬香炉连枷重击', actionCost: 'action', range: 2.4, damageFormula: '2d6+1d6+4', damageType: 'Fire' },
      { id: 'obsidian_codex_edict', name: '黑曜法典烙印审判', actionCost: 'bonus', range: 16.0, effect: '令目标承受余烬灼烧并提升教团友军命中' },
    ],
    lootPool: [
      { id: 'itm_obsidian_inquisitor_codex', name: '黑曜铁扣审判法典', dropChance: 0.72 },
      { id: 'itm_cinder_censer_chain', name: '赤铁余烬香炉链芯', dropChance: 0.65 },
    ],
  },
  cinder_magma_halberdier: {
    variantId: 'cinder_magma_halberdier',
    nameZh: '裂冠重甲熔炉戟卫',
    nameEn: 'Shattered-Crown Furnace Halberdier',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'vanguard_tank',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 52,
    baseAC: 18,
    maxPoise: 96,
    moveSpeed: 8.5,
    statureOverride: { heightScale: 1.12, widthScale: 1.16, chestDepthScale: 1.14, headRatio: 0.96 },
    custom3DKitId: 'cinder_magma_halberdier',
    idlePosture: 'halberd_guard_stance',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      metalBoots: true,
      primary: 0x242124,
      secondary: 0x3b3538,
      trim: 0x997236,
      cape: 0x3d1e1b,
      pants: 0x1c1a1c,
      boots: 0x2e2a2c,
      skin: 0xc29e84,
      hair: 0x1c1917,
      glowColor: 0xa83b14,
      restRArmX: -0.44,
      restLArmX: -0.34,
    },
    abilities: { STR: 18, DEX: 11, CON: 17, INT: 10, WIS: 12, CHA: 11 },
    weaknesses: ['Cold', 'Thunder'],
    resistances: ['Fire', 'Slashing'],
    skills: [
      { id: 'furnace_halberd_armor_rend', name: '长柄熔炉战戟破甲钩斩', actionCost: 'action', range: 2.6, damageFormula: '1d10+1d6+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_furnace_gilded_plate_shard', name: '暗金镶边黑铁甲片', dropChance: 0.75 },
    ],
  },
  cinder_ash_arbalist: {
    variantId: 'cinder_ash_arbalist',
    nameZh: '火山灰风衣重弩手',
    nameEn: 'Volcanic Ash-Coat Siege Arbalist',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'ranged_striker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'ranger',
    baseLevel: 4,
    baseHp: 34,
    baseAC: 15,
    maxPoise: 54,
    moveSpeed: 9.0,
    statureOverride: { heightScale: 1.02, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 1.0 },
    custom3DKitId: 'cinder_ash_arbalist',
    idlePosture: 'siege_arbalest_ready',
    appearance3D: {
      bodyStyle: 'bandit_leather_duster',
      pauldronStyle: 'leather',
      primary: 0x2e2a28,
      secondary: 0x473a32,
      trim: 0x856338,
      cape: 0x24201f,
      pants: 0x1f1d1c,
      boots: 0x29211c,
      skin: 0xc7a389,
      hair: 0x272320,
      restTorsoPitch: 0.05,
      restRArmX: -0.64,
      restLArmX: -0.58,
    },
    abilities: { STR: 14, DEX: 17, CON: 14, INT: 11, WIS: 13, CHA: 10 },
    weaknesses: ['Radiant'],
    resistances: ['Fire'],
    skills: [
      { id: 'windlass_siege_bolt', name: '钢臂绞盘重弩贯甲矢', actionCost: 'action', range: 28.0, damageFormula: '1d12+1d4+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_cinder_iron_quarrels', name: '黑曜破甲重弩矢匣', dropChance: 0.78 },
    ],
  },
  cinder_hellforged_construct: {
    variantId: 'cinder_hellforged_construct',
    nameZh: '炼狱铸铁魔像重卫',
    nameEn: 'Hellforged Cast-Iron Automaton Bulwark',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'vanguard_juggernaut',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'goliath',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 68,
    baseAC: 20,
    maxPoise: 128,
    moveSpeed: 7.2,
    statureOverride: { heightScale: 1.38, widthScale: 1.42, chestDepthScale: 1.40, headRatio: 0.86 },
    custom3DKitId: 'cinder_hellforged_construct',
    idlePosture: 'colossus_bulwark_march',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      metalBoots: true,
      primary: 0x242629,
      secondary: 0x383a3f,
      trim: 0x875d32,
      pants: 0x1d1f22,
      boots: 0x282a2e,
      skin: 0x2f3136,
      hair: 0x1f2024,
      glowColor: 0xb83f14,
      restRArmX: -0.34,
      restLArmX: -0.40,
    },
    abilities: { STR: 20, DEX: 8, CON: 20, INT: 6, WIS: 10, CHA: 5 },
    weaknesses: ['Lightning', 'Cold'],
    resistances: ['Fire', 'Poison', 'Piercing'],
    skills: [
      { id: 'hellforged_maul_quake', name: '炼狱铸铁重锤震地砸击', actionCost: 'action', range: 2.2, damageFormula: '2d8+5', damageType: 'Bludgeoning' },
      { id: 'furnace_shield_wall', name: '黑铁炉心塔盾壁垒', actionCost: 'reaction', range: 1.5, effect: '正面格挡减免 5 点物理伤害' },
    ],
    lootPool: [
      { id: 'itm_hellforged_furnace_core', name: '炼狱魔像铸铁炉心', dropChance: 0.70 },
    ],
  },
  cinder_abyssal_cult_zealot: {
    variantId: 'cinder_abyssal_cult_zealot',
    nameZh: '赤纹双刃狂信刺客',
    nameEn: 'Crimson-Sigil Twin-Blade Cult Zealot',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'sapper_flanker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'tiefling',
    subraceId: 'zariel_tiefling',
    portraitClassId: 'rogue',
    baseLevel: 4,
    baseHp: 35,
    baseAC: 16,
    maxPoise: 48,
    moveSpeed: 10.5,
    statureOverride: { heightScale: 0.99, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.0 },
    custom3DKitId: 'cinder_abyssal_cult_zealot',
    idlePosture: 'twin_dagger_prowl',
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'leather',
      scarredCloak: true,
      primary: 0x231d1e,
      secondary: 0x592622,
      trim: 0x825e36,
      cape: 0x3b1b19,
      pants: 0x1b1819,
      boots: 0x241c1a,
      skin: 0x8a4b43,
      hair: 0x181617,
      restTorsoPitch: 0.16,
      restRArmX: -0.42,
      restLArmX: -0.46,
    },
    abilities: { STR: 12, DEX: 18, CON: 13, INT: 12, WIS: 11, CHA: 13 },
    weaknesses: ['Radiant'],
    resistances: ['Fire'],
    skills: [
      { id: 'obsidian_twin_kris_flurry', name: '弯曲黑曜双短刀割喉连斩', actionCost: 'action', range: 1.6, damageFormula: '2d6+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_curved_obsidian_kris', name: '弯曲黑曜祭祀短刀', dropChance: 0.68 },
    ],
  },

  // ==================== 2. 赤牙兽人军团 (Redfang Orc Legion — 5 Units) ====================
  redfang_ironjaw_warlord_brute: {
    variantId: 'redfang_ironjaw_warlord_brute',
    nameZh: '铁颚重甲督军巨汉',
    nameEn: 'Redfang Ironjaw Dual-Cleaver Warlord',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'commander',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'orc',
    portraitClassId: 'barbarian',
    baseLevel: 5,
    baseHp: 62,
    baseAC: 17,
    maxPoise: 112,
    moveSpeed: 9.5,
    statureOverride: { heightScale: 1.32, widthScale: 1.36, chestDepthScale: 1.34, headRatio: 0.90 },
    custom3DKitId: 'redfang_ironjaw_warlord_brute',
    idlePosture: 'warlord_dual_cleaver_roar',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      primary: 0x2e2927,
      secondary: 0x6b2f26,
      trim: 0xb5a88e,
      cape: 0x3b2722,
      pants: 0x24201e,
      boots: 0x29211b,
      skin: 0x526346,
      hair: 0x1c1917,
      restTorsoPitch: 0.06,
      restRArmX: -0.38,
      restLArmX: -0.38,
    },
    abilities: { STR: 20, DEX: 12, CON: 19, INT: 9, WIS: 12, CHA: 14 },
    weaknesses: ['Psychic'],
    resistances: ['Bludgeoning'],
    skills: [
      { id: 'ironjaw_twin_cleaver_rend', name: '双持重斩肉斧裂甲狂劈', actionCost: 'action', range: 2.0, damageFormula: '2d8+5', damageType: 'Slashing' },
      { id: 'redfang_warlord_command', name: '铁颚督军嗜血咆哮', actionCost: 'bonus', range: 10.0, effect: '令全小队赤牙兽人获得冲锋加速与额外劈砍伤害' },
    ],
    lootPool: [
      { id: 'itm_ironjaw_jawplate_trophy', name: '赤牙铁颚督军护颌', dropChance: 0.80 },
    ],
  },
  redfang_goblin_warg_lancer: {
    variantId: 'redfang_goblin_warg_lancer',
    nameZh: '赤牙座狼突骑枪兵',
    nameEn: 'Redfang Dire-Warg Outrider Lancer',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'cavalry_flanker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'goblin',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 42,
    baseAC: 16,
    maxPoise: 76,
    moveSpeed: 12.0,
    mountType: 'dire_warg',
    statureOverride: { heightScale: 0.86, widthScale: 0.90, chestDepthScale: 0.90, headRatio: 1.08 },
    custom3DKitId: 'redfang_goblin_warg_lancer',
    idlePosture: 'mounted_warg_lance_charge',
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'fur_pelt',
      primary: 0x45352a,
      secondary: 0x692f26,
      trim: 0xa6987e,
      pants: 0x2b2520,
      boots: 0x241c17,
      skin: 0x5c6e49,
      hair: 0x1c1917,
      restTorsoPitch: 0.08,
      restRArmX: -0.56,
      restLArmX: -0.36,
    },
    abilities: { STR: 15, DEX: 16, CON: 15, INT: 9, WIS: 11, CHA: 9 },
    weaknesses: ['Fire'],
    resistances: [],
    skills: [
      { id: 'warg_hooked_lance_impale', name: '座狼突骑长钩枪冲锋刺', actionCost: 'action', range: 2.5, damageFormula: '1d10+1d6+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_dire_warg_fang_harness', name: '凶猛座狼铁钉鞍具', dropChance: 0.68 },
    ],
  },
  redfang_siege_powder_sapper: {
    variantId: 'redfang_siege_powder_sapper',
    nameZh: '攻城火药工兵',
    nameEn: 'Redfang Powder-Keg Pavise Sapper',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'vanguard_tank',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'orc',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 46,
    baseAC: 17,
    maxPoise: 88,
    moveSpeed: 8.2,
    statureOverride: { heightScale: 1.06, widthScale: 1.18, chestDepthScale: 1.16, headRatio: 0.98 },
    custom3DKitId: 'redfang_siege_powder_sapper',
    idlePosture: 'pavise_sapper_brace',
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'leather',
      metalTorso: false,
      primary: 0x3b2f26,
      secondary: 0x2b2c30,
      trim: 0x8f6b3a,
      pants: 0x242220,
      boots: 0x1f1a16,
      skin: 0x546648,
      hair: 0x1c1917,
      restTorsoPitch: 0.12,
      restRArmX: -0.32,
      restLArmX: -0.44,
    },
    abilities: { STR: 17, DEX: 11, CON: 17, INT: 11, WIS: 10, CHA: 8 },
    weaknesses: ['Fire'],
    resistances: ['Piercing'],
    skills: [
      { id: 'siege_powder_charge_blast', name: '箍铁火药桶爆破冲击', actionCost: 'action', range: 8.0, damageFormula: '2d8+3', damageType: 'Fire' },
      { id: 'iron_pavise_cover', name: '巨型铁皮大盾掩护', actionCost: 'bonus', range: 0, effect: '架起攻城铁皮大盾免疫正面箭矢暴击' },
    ],
    lootPool: [
      { id: 'itm_hooped_siege_powder_keg', name: '箍铁攻城黑火药桶', dropChance: 0.72 },
    ],
  },
  redfang_blood_totem_shaman: {
    variantId: 'redfang_blood_totem_shaman',
    nameZh: '荒原骨冠战鼓萨满',
    nameEn: 'Badlands Antler-Skull War-Drum Shaman',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'caster_support',
    squadSlotRole: 'elite_commander',
    formationRow: 'backline',
    raceId: 'orc',
    portraitClassId: 'warlock',
    baseLevel: 4,
    baseHp: 38,
    baseAC: 14,
    maxPoise: 58,
    moveSpeed: 9.0,
    statureOverride: { heightScale: 1.08, widthScale: 1.06, chestDepthScale: 1.06, headRatio: 1.0 },
    custom3DKitId: 'redfang_blood_totem_shaman',
    idlePosture: 'shaman_totem_drum_chant',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'fur_pelt',
      primary: 0x473629,
      secondary: 0x6b2f26,
      trim: 0xc2b59b,
      cape: 0x382a20,
      pants: 0x29211b,
      boots: 0x241b15,
      skin: 0x556649,
      hair: 0x292524,
      restRArmX: -0.46,
      restLArmX: -0.38,
    },
    abilities: { STR: 13, DEX: 12, CON: 15, INT: 11, WIS: 17, CHA: 14 },
    weaknesses: ['Radiant'],
    resistances: ['Poison'],
    skills: [
      { id: 'blood_totem_wardrum_pulse', name: '腰挂战鼓狂血震击', actionCost: 'action', range: 15.0, damageFormula: '2d6+3', damageType: 'Thunder' },
    ],
    lootPool: [
      { id: 'itm_wolf_skull_antler_totem', name: '鹿角狼首骨冠图腾', dropChance: 0.74 },
    ],
  },
  redfang_javelin_skirmisher: {
    variantId: 'redfang_javelin_skirmisher',
    nameZh: '赤牙猎头标枪手',
    nameEn: 'Redfang Wolf-Pelt Javelin Skirmisher',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'ranged_striker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'half_orc',
    portraitClassId: 'ranger',
    baseLevel: 3,
    baseHp: 36,
    baseAC: 15,
    maxPoise: 64,
    moveSpeed: 10.0,
    statureOverride: { heightScale: 1.05, widthScale: 1.06, chestDepthScale: 1.04, headRatio: 0.98 },
    custom3DKitId: 'redfang_javelin_skirmisher',
    idlePosture: 'javelin_poised_throw',
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'fur_pelt',
      primary: 0x4d4339,
      secondary: 0x633229,
      trim: 0xb0a38a,
      cape: 0x3d352e,
      pants: 0x292420,
      boots: 0x241d17,
      skin: 0x5a6e4c,
      hair: 0x1c1917,
      restRArmX: -0.62,
      restLArmX: -0.30,
    },
    abilities: { STR: 16, DEX: 16, CON: 14, INT: 9, WIS: 12, CHA: 9 },
    weaknesses: ['Psychic'],
    resistances: [],
    skills: [
      { id: 'barbed_triple_javelin_hurl', name: '重型倒刺猎头标枪贯掷', actionCost: 'action', range: 18.0, damageFormula: '1d8+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_wolfpelt_javelin_quiver', name: '狼皮三联标枪背袋', dropChance: 0.70 },
    ],
  },

  // ==================== 3. 沉钟亡灵天灾 (Sunken-Bell Undead Scourge — 5 Units) ====================
  sunken_bell_executioner_knight: {
    variantId: 'sunken_bell_executioner_knight',
    nameZh: '沉钟断头台重装死骑',
    nameEn: 'Sunken-Bell Guillotine Executioner Dreadknight',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'commander',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 58,
    baseAC: 18,
    maxPoise: 108,
    moveSpeed: 8.4,
    statureOverride: { heightScale: 1.18, widthScale: 1.20, chestDepthScale: 1.18, headRatio: 0.95 },
    custom3DKitId: 'sunken_bell_executioner_knight',
    idlePosture: 'executioner_greataxe_vigil',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      metalBoots: true,
      scarredCloak: true,
      primary: 0x1e2526,
      secondary: 0x354240,
      trim: 0x736c56,
      cape: 0x172021,
      pants: 0x161b1c,
      boots: 0x252c2d,
      skin: 0xa8a396,
      hair: 0x1e2224,
      glowColor: 0x4b8f7a,
      restRArmX: -0.46,
      restLArmX: -0.38,
    },
    abilities: { STR: 19, DEX: 11, CON: 18, INT: 11, WIS: 13, CHA: 15 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison', 'Cold'],
    skills: [
      { id: 'guillotine_longaxe_behead', name: '双手处决长钺断头斩', actionCost: 'action', range: 2.5, damageFormula: '2d10+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_gothic_executioner_greataxe_head', name: '哥特黑钢处决钺刃', dropChance: 0.78 },
    ],
  },
  sunken_spectral_lantern_wraith: {
    variantId: 'sunken_spectral_lantern_wraith',
    nameZh: '提灯引魂幽冥缚灵',
    nameEn: 'Spectral Soul-Lantern Hovering Wraith',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'sapper_flanker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'human',
    portraitClassId: 'warlock',
    baseLevel: 4,
    baseHp: 34,
    baseAC: 15,
    maxPoise: 46,
    moveSpeed: 10.2,
    isHoveringWraith: true,
    statureOverride: { heightScale: 1.10, widthScale: 0.92, chestDepthScale: 0.90, headRatio: 0.98 },
    custom3DKitId: 'sunken_spectral_lantern_wraith',
    idlePosture: 'wraith_hover_lantern_guide',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      scarredCloak: true,
      primary: 0x1e2d2f,
      secondary: 0x2f4445,
      trim: 0x627873,
      cape: 0x162224,
      pants: 0x152021,
      boots: 0x152021,
      skin: 0x2b3b3d,
      hair: 0x162224,
      glowColor: 0x57ad90,
      restTorsoPitch: 0.08,
      restRArmX: -0.64,
      restLArmX: -0.32,
    },
    abilities: { STR: 8, DEX: 17, CON: 14, INT: 13, WIS: 15, CHA: 15 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison', 'Slashing'],
    skills: [
      { id: 'soul_lantern_drain_beam', name: '幽绿冥火引魂灯摄魂光', actionCost: 'action', range: 16.0, damageFormula: '2d8+3', damageType: 'Necrotic' },
    ],
    lootPool: [
      { id: 'itm_spectral_lantern_wick', name: '引魂提灯幽冥灯芯', dropChance: 0.72 },
    ],
  },
  sunken_bone_tower_phalanx: {
    variantId: 'sunken_bone_tower_phalanx',
    nameZh: '万骨塔盾骸骨重步兵',
    nameEn: 'Ossuary Rib-Tower Phalanx Heavy',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'vanguard_tank',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 38,
    baseAC: 18,
    maxPoise: 86,
    moveSpeed: 8.0,
    statureOverride: { heightScale: 1.04, widthScale: 1.08, chestDepthScale: 1.06, headRatio: 1.0 },
    custom3DKitId: 'sunken_bone_tower_phalanx',
    idlePosture: 'bone_phalanx_lock',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      primary: 0x2b3030,
      secondary: 0xc2b8a3,
      trim: 0x5c4c3d,
      pants: 0x242728,
      boots: 0x292420,
      skin: 0xc7beaa,
      hair: 0x2b3030,
      restRArmX: -0.44,
      restLArmX: -0.42,
    },
    abilities: { STR: 16, DEX: 11, CON: 16, INT: 6, WIS: 9, CHA: 5 },
    weaknesses: ['Bludgeoning', 'Radiant'],
    resistances: ['Piercing', 'Poison', 'Necrotic'],
    skills: [
      { id: 'ossuary_spear_shield_thrust', name: '万骨塔盾掩护锈矛刺', actionCost: 'action', range: 2.4, damageFormula: '1d8+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_ossuary_rib_shield_plate', name: '镶铁惨白肋骨盾片', dropChance: 0.70 },
    ],
  },
  sunken_lich_bell_chanter: {
    variantId: 'sunken_lich_bell_chanter',
    nameZh: '丧钟死灵巫师',
    nameEn: 'Mourning-Bell Mitred Necro-Chanter',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'caster_support',
    squadSlotRole: 'elite_commander',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'wizard',
    baseLevel: 5,
    baseHp: 38,
    baseAC: 15,
    maxPoise: 50,
    moveSpeed: 8.6,
    statureOverride: { heightScale: 1.12, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.98 },
    custom3DKitId: 'sunken_lich_bell_chanter',
    idlePosture: 'lich_bell_chant',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      primary: 0x21292b,
      secondary: 0x3b3540,
      trim: 0x85754e,
      cape: 0x191f21,
      pants: 0x171b1c,
      boots: 0x211d1a,
      skin: 0xb8b09c,
      hair: 0xd6d1c4,
      glowColor: 0x52a88c,
      restRArmX: -0.48,
      restLArmX: -0.44,
    },
    abilities: { STR: 9, DEX: 13, CON: 15, INT: 18, WIS: 16, CHA: 15 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison'],
    skills: [
      { id: 'knell_of_the_sunken_bell', name: '青铜丧钟法杖亡魂齐鸣', actionCost: 'action', range: 18.0, damageFormula: '3d6+3', damageType: 'Necrotic' },
    ],
    lootPool: [
      { id: 'itm_bronze_mourning_handbell', name: '腐朽青铜丧钟杖头', dropChance: 0.76 },
    ],
  },
  sunken_plague_censer_ghoul: {
    variantId: 'sunken_plague_censer_ghoul',
    nameZh: '黑沼瘟疫铁笼尸鬼',
    nameEn: 'Black-Mire Crow-Cage Plague Ghoul',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'vanguard_skirmisher',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'rogue',
    baseLevel: 3,
    baseHp: 34,
    baseAC: 14,
    maxPoise: 56,
    moveSpeed: 9.8,
    statureOverride: { heightScale: 0.98, widthScale: 1.02, chestDepthScale: 1.06, headRatio: 1.04 },
    custom3DKitId: 'sunken_plague_censer_ghoul',
    idlePosture: 'hunched_ghoul_claws',
    appearance3D: {
      bodyStyle: 'coarse_burlap_tunic',
      pauldronStyle: 'leather',
      primary: 0x2f362e,
      secondary: 0x453d33,
      trim: 0x5c5346,
      pants: 0x232622,
      boots: 0x211c18,
      skin: 0x6c756b,
      hair: 0x262925,
      restTorsoPitch: 0.22,
      restHeadPitch: -0.08,
      restRArmX: -0.48,
      restLArmX: -0.48,
    },
    abilities: { STR: 15, DEX: 16, CON: 15, INT: 7, WIS: 10, CHA: 6 },
    weaknesses: ['Fire', 'Radiant'],
    resistances: ['Poison', 'Necrotic'],
    skills: [
      { id: 'plague_hook_claw_frenzy', name: '黑沼弯钩铁爪疫毒撕裂', actionCost: 'action', range: 1.6, damageFormula: '2d6+3', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_mire_plague_iron_hook', name: '锈蚀疫毒弯钩爪', dropChance: 0.68 },
    ],
  },

  // ==================== 4. 霜骸巨魔氏族 (Frostbone Troll Clan — 5 Units) ====================
  frostbone_glacial_troll_crusher: {
    variantId: 'frostbone_glacial_troll_crusher',
    nameZh: '霜骸冰岩巨魔碎骨者',
    nameEn: 'Frostbone Glacial Troll Bone-Crusher',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'vanguard_juggernaut',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'goliath',
    portraitClassId: 'barbarian',
    baseLevel: 5,
    baseHp: 66,
    baseAC: 16,
    maxPoise: 122,
    moveSpeed: 8.8,
    statureOverride: { heightScale: 1.42, widthScale: 1.44, chestDepthScale: 1.40, headRatio: 0.88 },
    custom3DKitId: 'frostbone_glacial_troll_crusher',
    idlePosture: 'troll_iceclub_shoulder',
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'fur_pelt',
      primary: 0x3b4650,
      secondary: 0x635343,
      trim: 0x9ab0bd,
      pants: 0x2c343b,
      boots: 0x2b231c,
      skin: 0x566d7a,
      hair: 0xc2ccd4,
      restTorsoPitch: 0.08,
      restRArmX: -0.52,
      restLArmX: -0.24,
    },
    abilities: { STR: 21, DEX: 10, CON: 20, INT: 7, WIS: 10, CHA: 7 },
    weaknesses: ['Fire'],
    resistances: ['Cold', 'Bludgeoning'],
    skills: [
      { id: 'icebound_kanabo_avalanche', name: '裹冰巨木狼牙棒碎骨砸击', actionCost: 'action', range: 2.5, damageFormula: '2d10+5', damageType: 'Bludgeoning' },
    ],
    lootPool: [
      { id: 'itm_glacial_troll_ice_core', name: '霜骸巨魔寒冰髓核', dropChance: 0.78 },
    ],
  },
  frostbone_mammoth_harpooner: {
    variantId: 'frostbone_mammoth_harpooner',
    nameZh: '猛犸骨矛猎鲸勇士',
    nameEn: 'Frostbone Mammoth-Harpoon Whaler',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'ranged_striker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'goliath',
    portraitClassId: 'ranger',
    baseLevel: 4,
    baseHp: 46,
    baseAC: 15,
    maxPoise: 82,
    moveSpeed: 9.2,
    statureOverride: { heightScale: 1.16, widthScale: 1.18, chestDepthScale: 1.16, headRatio: 0.96 },
    custom3DKitId: 'frostbone_mammoth_harpooner',
    idlePosture: 'harpoon_ready_brace',
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'fur_pelt',
      primary: 0xbdb5a4,
      secondary: 0x574536,
      trim: 0x8b99a3,
      cape: 0xa8a08f,
      pants: 0x363e45,
      boots: 0x33271e,
      skin: 0x8795a1,
      hair: 0x2b3036,
      restRArmX: -0.58,
      restLArmX: -0.32,
    },
    abilities: { STR: 18, DEX: 14, CON: 17, INT: 10, WIS: 13, CHA: 10 },
    weaknesses: ['Fire'],
    resistances: ['Cold'],
    skills: [
      { id: 'mammoth_ivory_harpoon_impale', name: '倒刺猛犸骨鱼叉贯胸投掷', actionCost: 'action', range: 16.0, damageFormula: '2d8+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_carved_mammoth_harpoon_tip', name: '猛犸象牙倒刺叉尖', dropChance: 0.74 },
    ],
  },
  frostbone_blizzard_runewitch: {
    variantId: 'frostbone_blizzard_runewitch',
    nameZh: '极北寒霜符文女巫',
    nameEn: 'Far-North Blizzard Antler Runewitch',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'commander_caster',
    squadSlotRole: 'elite_commander',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'wizard',
    baseLevel: 5,
    baseHp: 40,
    baseAC: 15,
    maxPoise: 54,
    moveSpeed: 9.0,
    statureOverride: { heightScale: 1.06, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 1.0 },
    custom3DKitId: 'frostbone_blizzard_runewitch',
    idlePosture: 'runewitch_frost_invocation',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'fur_pelt',
      primary: 0x334454,
      secondary: 0xb8b2a6,
      trim: 0x87a6b8,
      cape: 0x283642,
      pants: 0x222c36,
      boots: 0x2e251e,
      skin: 0xd9c8b8,
      hair: 0xd8dfe6,
      glowColor: 0x7daec4,
      restRArmX: -0.48,
      restLArmX: -0.40,
    },
    abilities: { STR: 10, DEX: 14, CON: 15, INT: 16, WIS: 18, CHA: 15 },
    weaknesses: ['Fire'],
    resistances: ['Cold'],
    skills: [
      { id: 'rime_antler_blizzard_squall', name: '寒晶法杖白毛风冰暴', actionCost: 'action', range: 20.0, damageFormula: '3d6+3', damageType: 'Cold' },
    ],
    lootPool: [
      { id: 'itm_glacial_rune_crystal', name: '极北寒霜符文冰晶', dropChance: 0.76 },
    ],
  },
  frostbone_ice_shield_marauder: {
    variantId: 'frostbone_ice_shield_marauder',
    nameZh: '冻土圆盾维京劫掠者',
    nameEn: 'Tundra Round-Shield Norse Marauder',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'vanguard_tank',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 48,
    baseAC: 17,
    maxPoise: 90,
    moveSpeed: 9.0,
    statureOverride: { heightScale: 1.10, widthScale: 1.14, chestDepthScale: 1.12, headRatio: 0.98 },
    custom3DKitId: 'frostbone_ice_shield_marauder',
    idlePosture: 'viking_shieldwall_ready',
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'fur_pelt',
      metalTorso: true,
      primary: 0x3d4852,
      secondary: 0x614b38,
      trim: 0x9aa4ad,
      cape: 0x333c45,
      pants: 0x293038,
      boots: 0x30241b,
      skin: 0xd4ad8c,
      hair: 0x8c5832,
      beardStyle: 'dwarf_braided',
      restRArmX: -0.36,
      restLArmX: -0.40,
    },
    abilities: { STR: 18, DEX: 12, CON: 17, INT: 10, WIS: 12, CHA: 11 },
    weaknesses: ['Fire'],
    resistances: ['Cold'],
    skills: [
      { id: 'tundra_bearded_axe_shieldbash', name: '冻土包铁圆盾撞击接战斧劈', actionCost: 'action', range: 1.8, damageFormula: '1d10+1d4+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_iron_rimmed_tundra_targe', name: '冻土包铁木圆盾', dropChance: 0.70 },
    ],
  },
  frostbone_wendigo_stalker: {
    variantId: 'frostbone_wendigo_stalker',
    nameZh: '雪原长爪霜魇猎手',
    nameEn: 'Snowfield Stag-Skull Wendigo Stalker',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'sapper_flanker',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'midline',
    raceId: 'goliath',
    portraitClassId: 'rogue',
    baseLevel: 4,
    baseHp: 42,
    baseAC: 16,
    maxPoise: 68,
    moveSpeed: 11.2,
    statureOverride: { heightScale: 1.22, widthScale: 0.92, chestDepthScale: 0.94, headRatio: 1.02 },
    custom3DKitId: 'frostbone_wendigo_stalker',
    idlePosture: 'wendigo_hunched_stalk',
    appearance3D: {
      bodyStyle: 'coarse_burlap_tunic',
      pauldronStyle: 'fur_pelt',
      primary: 0x353f47,
      secondary: 0x4c5863,
      trim: 0xc2b9a5,
      pants: 0x262d33,
      boots: 0x242a30,
      skin: 0x53616b,
      hair: 0x2b3338,
      restTorsoPitch: 0.22,
      restHeadPitch: -0.06,
      restRArmX: -0.52,
      restLArmX: -0.52,
    },
    abilities: { STR: 16, DEX: 18, CON: 15, INT: 8, WIS: 14, CHA: 7 },
    weaknesses: ['Fire'],
    resistances: ['Cold', 'Necrotic'],
    skills: [
      { id: 'wendigo_rime_talon_pounce', name: '霜魇寒冰长爪扑杀', actionCost: 'action', range: 2.0, damageFormula: '2d8+4', damageType: 'Cold' },
    ],
    lootPool: [
      { id: 'itm_wendigo_frost_stag_skull', name: '霜魇鹿首骨面具', dropChance: 0.72 },
    ],
  },

  // ==================== 5. 黑帆海盗团 (Blacksail Pirate Fleet — 5 Units) ====================
  blacksail_flintlock_captain: {
    variantId: 'blacksail_flintlock_captain',
    nameZh: '黑帆三角帽燧发枪船长',
    nameEn: 'Blacksail Tricorn Flintlock & Rapier Captain',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'commander',
    squadSlotRole: 'elite_commander',
    formationRow: 'midline',
    raceId: 'human',
    portraitClassId: 'rogue',
    baseLevel: 5,
    baseHp: 48,
    baseAC: 17,
    maxPoise: 78,
    moveSpeed: 9.5,
    statureOverride: { heightScale: 1.08, widthScale: 1.06, chestDepthScale: 1.05, headRatio: 0.98 },
    custom3DKitId: 'blacksail_flintlock_captain',
    idlePosture: 'captain_rapier_pistol_pose',
    appearance3D: {
      bodyStyle: 'velvet_highcollar_coat',
      pauldronStyle: 'mantle',
      primary: 0x283742,
      secondary: 0x63362d,
      trim: 0xa88442,
      cape: 0x1f2b33,
      pants: 0x1e252b,
      boots: 0x211b17,
      skin: 0xc9a07e,
      hair: 0x29231e,
      beardStyle: 'full_beard',
      restRArmX: -0.38,
      restLArmX: -0.58,
    },
    abilities: { STR: 14, DEX: 18, CON: 15, INT: 13, WIS: 12, CHA: 16 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'brass_flintlock_rapier_salvo', name: '黄铜燧发手铳轰击接刺剑突刺', actionCost: 'action', range: 14.0, damageFormula: '2d8+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_captain_brass_flintlock', name: '船长雕花黄铜燧发铳', dropChance: 0.78 },
    ],
  },
  blacksail_cutlass_boarder: {
    variantId: 'blacksail_cutlass_boarder',
    nameZh: '跳帮弯刀水手暴徒',
    nameEn: 'Blacksail Striped-Shirt Cutlass Boarder',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'vanguard_skirmisher',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 38,
    baseAC: 15,
    maxPoise: 68,
    moveSpeed: 9.6,
    statureOverride: { heightScale: 1.03, widthScale: 1.08, chestDepthScale: 1.06, headRatio: 1.0 },
    custom3DKitId: 'blacksail_cutlass_boarder',
    idlePosture: 'boarder_cutlass_brawl',
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      primary: 0xc4baa6,
      secondary: 0x3b4d5c,
      trim: 0x6e372e,
      pants: 0x2b333b,
      boots: 0x241c17,
      skin: 0xc79c79,
      hair: 0x2b211a,
      restRArmX: -0.40,
      restLArmX: -0.32,
    },
    abilities: { STR: 16, DEX: 15, CON: 15, INT: 9, WIS: 10, CHA: 10 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'heavy_cutlass_deck_slash', name: '宽刃海盗弯刀跳帮猛劈', actionCost: 'action', range: 1.7, damageFormula: '1d8+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_broad_naval_cutlass', name: '宽刃跳帮海盗弯刀', dropChance: 0.72 },
    ],
  },
  blacksail_swivel_cannoneer: {
    variantId: 'blacksail_swivel_cannoneer',
    nameZh: '扛炮散弹重炮手',
    nameEn: 'Blacksail Brass Swivel-Cannon Gunner',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'ranged_artillery',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'backline',
    raceId: 'half_orc',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 46,
    baseAC: 15,
    maxPoise: 84,
    moveSpeed: 8.2,
    statureOverride: { heightScale: 1.16, widthScale: 1.22, chestDepthScale: 1.20, headRatio: 0.96 },
    custom3DKitId: 'blacksail_swivel_cannoneer',
    idlePosture: 'shoulder_cannon_brace',
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'leather',
      primary: 0x423227,
      secondary: 0x2b333b,
      trim: 0xa38040,
      pants: 0x24282e,
      boots: 0x1f1915,
      skin: 0x6b785e,
      hair: 0x1c1917,
      restTorsoPitch: 0.05,
      restRArmX: -0.66,
      restLArmX: -0.44,
    },
    abilities: { STR: 18, DEX: 13, CON: 17, INT: 10, WIS: 11, CHA: 9 },
    weaknesses: ['Fire'],
    resistances: [],
    skills: [
      { id: 'brass_swivel_grapeshot_blast', name: '肩扛黄铜虎蹲手炮散弹轰击', actionCost: 'action', range: 18.0, damageFormula: '2d8+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_grapeshot_iron_canister', name: '黄铜手炮散弹铁罐', dropChance: 0.74 },
    ],
  },
  blacksail_abyssal_tide_siren: {
    variantId: 'blacksail_abyssal_tide_siren',
    nameZh: '暗礁海妖唤潮祭司',
    nameEn: 'Blackreef Coral-Crowned Tide-Caller Siren',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'caster_support',
    squadSlotRole: 'ranged_mobile',
    formationRow: 'backline',
    raceId: 'half_elf',
    portraitClassId: 'warlock',
    baseLevel: 4,
    baseHp: 36,
    baseAC: 15,
    maxPoise: 52,
    moveSpeed: 9.2,
    statureOverride: { heightScale: 1.06, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 1.0 },
    custom3DKitId: 'blacksail_abyssal_tide_siren',
    idlePosture: 'siren_trident_tidecall',
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      primary: 0x243b3e,
      secondary: 0x3d5754,
      trim: 0x997559,
      cape: 0x1b2d30,
      pants: 0x19282b,
      boots: 0x212929,
      skin: 0xb8c4c2,
      hair: 0x2b4547,
      glowColor: 0x5ea39e,
      restRArmX: -0.46,
      restLArmX: -0.38,
    },
    abilities: { STR: 11, DEX: 15, CON: 14, INT: 14, WIS: 16, CHA: 17 },
    weaknesses: ['Lightning'],
    resistances: ['Cold'],
    skills: [
      { id: 'abyssal_riptide_trident_surge', name: '三叉骨戟暗礁怒潮涡流', actionCost: 'action', range: 18.0, damageFormula: '2d8+3', damageType: 'Cold' },
    ],
    lootPool: [
      { id: 'itm_barnacle_coral_diadem', name: '暗礁藤壶珊瑚冠饰', dropChance: 0.72 },
    ],
  },
  blacksail_harpoon_netter: {
    variantId: 'blacksail_harpoon_netter',
    nameZh: '黑礁飞爪捕网手',
    nameEn: 'Blackreef Grappling-Anchor & Oil-Netter',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'vanguard_tank',
    squadSlotRole: 'frontline_heavy',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 40,
    baseAC: 16,
    maxPoise: 74,
    moveSpeed: 9.0,
    statureOverride: { heightScale: 1.08, widthScale: 1.12, chestDepthScale: 1.10, headRatio: 0.98 },
    custom3DKitId: 'blacksail_harpoon_netter',
    idlePosture: 'grapnel_net_ready',
    appearance3D: {
      bodyStyle: 'fisher_oilskin',
      pauldronStyle: 'leather',
      primary: 0x2c383b,
      secondary: 0x4f3d2e,
      trim: 0x7c858c,
      pants: 0x222a2e,
      boots: 0x1c1917,
      skin: 0xc29876,
      hair: 0x26201b,
      restRArmX: -0.44,
      restLArmX: -0.40,
    },
    abilities: { STR: 17, DEX: 14, CON: 15, INT: 10, WIS: 12, CHA: 10 },
    weaknesses: ['Lightning'],
    resistances: ['Cold'],
    skills: [
      { id: 'anchor_grapnel_oilnet_snare', name: '铁锚飞钩拖拽接浸油绳网束缚', actionCost: 'action', range: 8.0, damageFormula: '1d10+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_blackreef_iron_grapnel', name: '黑礁四爪铁锚飞钩', dropChance: 0.70 },
    ],
  },
});

export const HOSTILE_HUMANOID_CATALOG = Object.freeze({
  ...HOSTILE_UNIT_ARCHETYPE_CATALOG,
  // --- 1. Goblinoid Warband Family (8) ---
  goblin_raider: {
    variantId: 'goblin_raider',
    nameZh: '地精劫掠兵',
    nameEn: 'Goblin Scimitar Raider',
    family: 'goblinoid',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'frontline',
    raceId: 'goblin',
    portraitClassId: 'rogue',
    baseLevel: 1,
    baseHp: 11,
    baseAC: 14,
    maxPoise: 32,
    moveSpeed: 9.0,
    abilities: { STR: 9, DEX: 15, CON: 11, INT: 10, WIS: 8, CHA: 8 },
    weaknesses: ['Psychic'],
    resistances: [],
    skills: [
      { id: 'scimitar_slash', name: '锯齿弯刀劈砍', actionCost: 'action', range: 1.5, damageFormula: '1d6+2', damageType: 'Slashing' },
      { id: 'nimble_escape', name: '地精狡捷撤步', actionCost: 'bonus', range: 0, effect: '附赠动作脱离近战不触发借机攻击' },
    ],
    lootPool: [
      { id: 'itm_notched_goblin_scimitar', name: '缺口地精弯刀', dropChance: 0.45 },
      { id: 'itm_stolen_copper_pouch', name: '劫掠零钱袋', dropChance: 0.75 },
    ],
  },
  goblin_archer: {
    variantId: 'goblin_archer',
    nameZh: '地精短弓手',
    nameEn: 'Goblin Shortbow Sniper',
    family: 'goblinoid',
    tacticalRole: 'ranged_striker',
    formationRow: 'backline',
    raceId: 'goblin',
    portraitClassId: 'ranger',
    baseLevel: 1,
    baseHp: 10,
    baseAC: 13,
    maxPoise: 26,
    moveSpeed: 9.0,
    abilities: { STR: 8, DEX: 16, CON: 10, INT: 10, WIS: 10, CHA: 8 },
    weaknesses: ['Bludgeoning'],
    resistances: [],
    skills: [
      { id: 'barbed_shortbow_shot', name: '倒刺短弓冷箭', actionCost: 'action', range: 24.0, damageFormula: '1d6+3', damageType: 'Piercing' },
      { id: 'nimble_hide', name: '灌木潜藏', actionCost: 'bonus', range: 0, effect: '借轻度遮蔽进入隐匿' },
    ],
    lootPool: [
      { id: 'itm_bundle_crude_arrows', name: '粗制羽箭束', dropChance: 0.7 },
      { id: 'itm_goblin_shortbow', name: '地精韧木短弓', dropChance: 0.35 },
    ],
  },
  goblin_shaman: {
    variantId: 'goblin_shaman',
    nameZh: '地精巫毒萨满',
    nameEn: 'Goblin Greenfire Totem Shaman',
    family: 'goblinoid',
    tacticalRole: 'caster_support',
    formationRow: 'backline',
    raceId: 'goblin',
    portraitClassId: 'warlock',
    baseLevel: 2,
    baseHp: 16,
    baseAC: 13,
    maxPoise: 34,
    moveSpeed: 9.0,
    abilities: { STR: 8, DEX: 14, CON: 12, INT: 11, WIS: 15, CHA: 13 },
    weaknesses: ['Radiant'],
    resistances: ['Poison'],
    skills: [
      { id: 'greenfire_totem_hex', name: '绿火图腾咒弹', actionCost: 'action', range: 18.0, damageFormula: '2d6', damageType: 'Poison' },
      { id: 'bloodlust_war_chant', name: '兽骨战狂祝祷', actionCost: 'bonus', range: 9.0, effect: '赋予周围地精盟友近战命中优势与 +3 临时生命' },
    ],
    lootPool: [
      { id: 'itm_antler_fetish_totem', name: '鹿角骷髅巫毒图腾', dropChance: 0.6 },
      { id: 'itm_vial_swamp_venom', name: '绿火巫毒药剂', dropChance: 0.5 },
    ],
  },
  goblin_alchemist: {
    variantId: 'goblin_alchemist',
    nameZh: '地精炼金爆破手',
    nameEn: 'Goblin Keg-Alchemist',
    family: 'goblinoid',
    tacticalRole: 'sapper_flanker',
    formationRow: 'midline',
    raceId: 'goblin',
    portraitClassId: 'wizard',
    baseLevel: 2,
    baseHp: 15,
    baseAC: 13,
    maxPoise: 28,
    moveSpeed: 9.0,
    abilities: { STR: 9, DEX: 15, CON: 12, INT: 14, WIS: 9, CHA: 8 },
    weaknesses: ['Fire'],
    resistances: ['Acid'],
    skills: [
      { id: 'hurl_alchemist_bomb', name: '投掷炼金爆裂瓶', actionCost: 'action', range: 12.0, damageFormula: '2d6', damageType: 'Fire', effect: '半径 2.5m 溅射引燃地表' },
      { id: 'volatile_keg_warning', name: '背桶易爆剧烈反应', actionCost: 'passive', range: 2.5, effect: '受火焰弱点暴击时背后炸药桶引爆波及周遭' },
    ],
    lootPool: [
      { id: 'itm_alchemist_fire_flask', name: '咕嘟冒泡的炼金火油瓶', dropChance: 0.75 },
      { id: 'itm_brass_alchemy_goggles', name: '地精黄铜护目镜', dropChance: 0.4 },
    ],
  },
  hobgoblin_warlord: {
    variantId: 'hobgoblin_warlord',
    nameZh: '大地精督军',
    nameEn: 'Hobgoblin Crimson Warlord',
    family: 'goblinoid',
    tacticalRole: 'commander',
    formationRow: 'frontline',
    raceId: 'hobgoblin',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 42,
    baseAC: 18,
    maxPoise: 86,
    moveSpeed: 9.0,
    abilities: { STR: 17, DEX: 14, CON: 16, INT: 13, WIS: 12, CHA: 15 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'naginata_sweeping_cleave', name: '长柄薙刀横扫斩', actionCost: 'action', range: 2.5, damageFormula: '1d10+4', damageType: 'Slashing' },
      { id: 'martial_advantage_strike', name: '军团合击军令', actionCost: 'bonus', range: 9.0, damageFormula: '2d6', damageType: 'Slashing', effect: '盟友邻接目标时额外造成 2d6 协同重创' },
    ],
    lootPool: [
      { id: 'itm_crimson_lamellar_plate', name: '绯红札甲护胸片', dropChance: 0.55 },
      { id: 'itm_hobgoblin_war_seal', name: '大地精鬼面督军令', dropChance: 0.8 },
    ],
  },
  hobgoblin_legionnaire: {
    variantId: 'hobgoblin_legionnaire',
    nameZh: '大地精重盾百夫长',
    nameEn: 'Hobgoblin Iron Legionnaire',
    family: 'goblinoid',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'hobgoblin',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 28,
    baseAC: 18,
    maxPoise: 74,
    moveSpeed: 9.0,
    abilities: { STR: 15, DEX: 12, CON: 15, INT: 11, WIS: 11, CHA: 11 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'legion_longsword_thrust', name: '制式长剑突刺', actionCost: 'action', range: 1.5, damageFormula: '1d8+3', damageType: 'Piercing' },
      { id: 'phalanx_shield_wall', name: '铁盾联防', actionCost: 'reaction', range: 1.5, effect: '与友军并肩时护甲等级 +2' },
    ],
    lootPool: [
      { id: 'itm_hobgoblin_iron_shield', name: '绯红军团铁鸢盾', dropChance: 0.45 },
    ],
  },
  bugbear_brute: {
    variantId: 'bugbear_brute',
    nameZh: '熊地精暴徒',
    nameEn: 'Bugbear Morningstar Brute',
    family: 'goblinoid',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'bugbear',
    portraitClassId: 'barbarian',
    baseLevel: 3,
    baseHp: 36,
    baseAC: 15,
    maxPoise: 95,
    moveSpeed: 9.0,
    abilities: { STR: 18, DEX: 13, CON: 16, INT: 8, WIS: 11, CHA: 9 },
    weaknesses: ['Fire', 'Psychic'],
    resistances: ['Cold'],
    skills: [
      { id: 'brute_morningstar_crush', name: '狼牙重锤碎颅击', actionCost: 'action', range: 2.2, damageFormula: '2d8+4', damageType: 'Bludgeoning', effect: '高削韧重击并迫使目标力量豁免否则倒地' },
    ],
    lootPool: [
      { id: 'itm_spiked_bugbear_maul', name: '重型狼牙钉头锤', dropChance: 0.5 },
      { id: 'itm_thick_bugbear_pelt', name: '浓密棕兽皮护肩', dropChance: 0.65 },
    ],
  },
  bugbear_stalker: {
    variantId: 'bugbear_stalker',
    nameZh: '熊地精暗伏猎手',
    nameEn: 'Bugbear Ambush Javelineer',
    family: 'goblinoid',
    tacticalRole: 'sapper_flanker',
    formationRow: 'midline',
    raceId: 'bugbear',
    portraitClassId: 'ranger',
    baseLevel: 3,
    baseHp: 31,
    baseAC: 15,
    maxPoise: 78,
    moveSpeed: 9.0,
    abilities: { STR: 16, DEX: 15, CON: 14, INT: 9, WIS: 12, CHA: 9 },
    weaknesses: ['Fire'],
    resistances: [],
    skills: [
      { id: 'surprise_harpoon_impale', name: '暗影重标枪贯刺', actionCost: 'action', range: 12.0, damageFormula: '2d6+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_heavy_iron_javelins', name: '倒刺重标枪束', dropChance: 0.6 },
    ],
  },

  // --- 2. Underdark, Cinder Crown Cult & Necromancy Family (10) ---
  drow_assassin: {
    variantId: 'drow_assassin',
    nameZh: '卓尔暗影刺客',
    nameEn: 'Drow Venom-Blade Assassin',
    family: 'underdark_cult',
    tacticalRole: 'sapper_flanker',
    formationRow: 'midline',
    raceId: 'elf',
    subraceId: 'drow',
    portraitClassId: 'rogue',
    baseLevel: 4,
    baseHp: 32,
    baseAC: 16,
    maxPoise: 46,
    moveSpeed: 10.5,
    abilities: { STR: 11, DEX: 18, CON: 13, INT: 13, WIS: 12, CHA: 14 },
    weaknesses: ['Radiant'],
    resistances: ['Poison'],
    skills: [
      { id: 'twin_drow_venom_fangs', name: '双持淬毒弯匕连刺', actionCost: 'action', range: 1.5, damageFormula: '2d6+4', damageType: 'Piercing', effect: '附带 1d6 卓尔昏睡毒素伤害' },
      { id: 'drow_darkness_veil', name: '卓尔黑暗术帷幕', actionCost: 'bonus', range: 18.0, effect: '唤出幽暗浓雾遮蔽远程视线' },
    ],
    lootPool: [
      { id: 'itm_drow_sleep_poison_vial', name: '卓尔蛛毒昏睡剂', dropChance: 0.7 },
      { id: 'itm_spiderweave_curved_dagger', name: '黑紫蛛纹淬毒弯匕', dropChance: 0.45 },
    ],
  },
  drow_shadowblade: {
    variantId: 'drow_shadowblade',
    nameZh: '卓尔幽影剑客',
    nameEn: 'Drow Faerie-Fire Duelist',
    family: 'underdark_cult',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'frontline',
    raceId: 'elf',
    subraceId: 'drow',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 28,
    baseAC: 16,
    maxPoise: 50,
    moveSpeed: 9.0,
    abilities: { STR: 12, DEX: 17, CON: 13, INT: 12, WIS: 12, CHA: 13 },
    weaknesses: ['Radiant'],
    resistances: [],
    skills: [
      { id: 'drow_faerie_fire_mark', name: '卓尔妖火勾勒', actionCost: 'bonus', range: 18.0, effect: '令目标暴露并使攻击享有优势' },
      { id: 'shadow_scimitar_flurry', name: '幽影弯刀疾斩', actionCost: 'action', range: 1.5, damageFormula: '1d8+4', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_drow_mithril_brooch', name: '卓尔银蛛披风扣', dropChance: 0.55 },
    ],
  },
  drow_arachnomancer: {
    variantId: 'drow_arachnomancer',
    nameZh: '卓尔蛛母祭司',
    nameEn: 'Drow Arachnomancer Priestess',
    family: 'underdark_cult',
    tacticalRole: 'caster_support',
    formationRow: 'backline',
    raceId: 'elf',
    subraceId: 'drow',
    portraitClassId: 'warlock',
    baseLevel: 4,
    baseHp: 30,
    baseAC: 15,
    maxPoise: 42,
    moveSpeed: 9.0,
    abilities: { STR: 10, DEX: 15, CON: 13, INT: 14, WIS: 17, CHA: 16 },
    weaknesses: ['Radiant', 'Fire'],
    resistances: ['Poison', 'Psychic'],
    skills: [
      { id: 'web_snare_conjuration', name: '幽暗蛛网束缚术', actionCost: 'action', range: 18.0, damageFormula: '1d8', damageType: 'Poison', effect: '敏捷豁免失败陷入束缚' },
      { id: 'venom_ray_volley', name: '蛛牙毒芒射线', actionCost: 'action', range: 18.0, damageFormula: '2d8', damageType: 'Poison' },
    ],
    lootPool: [
      { id: 'itm_spider_tiara_focus', name: '银蛛冠冕法器', dropChance: 0.5 },
      { id: 'itm_scroll_web', name: '《蛛网术》羊皮卷轴', dropChance: 0.65 },
    ],
  },
  duergar_soulblade: {
    variantId: 'duergar_soulblade',
    nameZh: '灰矮人魂刃卫',
    nameEn: 'Duergar Psionic Soulblade',
    family: 'underdark_cult',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'frontline',
    raceId: 'dwarf',
    subraceId: 'duergar',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 38,
    baseAC: 17,
    maxPoise: 82,
    moveSpeed: 7.5,
    abilities: { STR: 16, DEX: 13, CON: 16, INT: 11, WIS: 12, CHA: 10 },
    weaknesses: ['Radiant'],
    resistances: ['Poison', 'Psychic'],
    skills: [
      { id: 'psionic_warpick_rend', name: '灵能战镐破甲凿', actionCost: 'action', range: 1.5, damageFormula: '1d8+3', damageType: 'Piercing', effect: '额外附带 1d6 心灵灵能震荡' },
      { id: 'duergar_invisibility_ambush', name: '灰矮人灵能隐形', actionCost: 'bonus', range: 0, effect: '折曲心智进入隐形，下一次破隐重击享有优势' },
    ],
    lootPool: [
      { id: 'itm_psionic_war_pick', name: '灰矮人灵能发光战镐', dropChance: 0.5 },
      { id: 'itm_stolen_coldiron_ore', name: '盗采的冷铁矿块', dropChance: 0.8 },
    ],
  },
  duergar_hammerer: {
    variantId: 'duergar_hammerer',
    nameZh: '灰矮人重锤破阵兵',
    nameEn: 'Duergar Enlarged Hammerer',
    family: 'underdark_cult',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'dwarf',
    subraceId: 'duergar',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 36,
    baseAC: 18,
    maxPoise: 90,
    moveSpeed: 7.5,
    abilities: { STR: 17, DEX: 10, CON: 16, INT: 10, WIS: 11, CHA: 9 },
    weaknesses: ['Lightning'],
    resistances: ['Poison', 'Psychic'],
    skills: [
      { id: 'duergar_enlarge_slam', name: '变巨熔炉重锤砸击', actionCost: 'action', range: 1.8, damageFormula: '1d10+1d4+3', damageType: 'Bludgeoning' },
    ],
    lootPool: [
      { id: 'itm_duergar_blackiron_ingot', name: '幽暗黑铁铸锭', dropChance: 0.7 },
    ],
  },
  cult_fanatic: {
    variantId: 'cult_fanatic',
    nameZh: '裂冠狂信徒',
    nameEn: 'Cinder-Crown Cult Fanatic',
    family: 'underdark_cult',
    tacticalRole: 'caster_support',
    formationRow: 'midline',
    raceId: 'human',
    portraitClassId: 'warlock',
    baseLevel: 3,
    baseHp: 27,
    baseAC: 14,
    maxPoise: 44,
    moveSpeed: 9.0,
    abilities: { STR: 11, DEX: 14, CON: 13, INT: 12, WIS: 14, CHA: 16 },
    weaknesses: ['Radiant', 'Cold'],
    resistances: ['Fire'],
    skills: [
      { id: 'ritual_kris_bloodlet', name: '祭祀曲刃献血刺', actionCost: 'action', range: 1.5, damageFormula: '1d6+2', damageType: 'Piercing', effect: '附加 1d6 炼狱火焰灼烧' },
      { id: 'hold_person_cinder_chain', name: '荆棘铁冠定身咒', actionCost: 'action', range: 18.0, effect: '感知豁免失败陷入麻痹' },
    ],
    lootPool: [
      { id: 'itm_thorn_crown_medallion', name: '荆棘铁冠邪教徽记', dropChance: 0.8 },
      { id: 'itm_counterfeit_quicksilver_coins', name: '深渊私铸毒银币袋', dropChance: 0.75 },
    ],
  },
  cult_cinder_acolyte: {
    variantId: 'cult_cinder_acolyte',
    nameZh: '裂冠银汞侍僧',
    nameEn: 'Cinder-Crown Quicksilver Acolyte',
    family: 'underdark_cult',
    tacticalRole: 'caster_support',
    formationRow: 'backline',
    raceId: 'tiefling',
    subraceId: 'asmodeus_tiefling',
    portraitClassId: 'cleric',
    baseLevel: 3,
    baseHp: 24,
    baseAC: 14,
    maxPoise: 40,
    moveSpeed: 9.0,
    abilities: { STR: 10, DEX: 13, CON: 13, INT: 14, WIS: 15, CHA: 14 },
    weaknesses: ['Radiant', 'Thunder'],
    resistances: ['Fire', 'Poison'],
    skills: [
      { id: 'quicksilver_fume_censer', name: '银汞毒雾提炉挥洒', actionCost: 'action', range: 6.0, damageFormula: '2d6', damageType: 'Poison', effect: '体质豁免失败陷入中毒目盲' },
    ],
    lootPool: [
      { id: 'itm_vial_refined_quicksilver', name: '密封精炼银汞瓶', dropChance: 0.7 },
    ],
  },
  cult_obsidian_templar: {
    variantId: 'cult_obsidian_templar',
    nameZh: '裂冠黑曜圣堂卫',
    nameEn: 'Cinder-Crown Obsidian Templar',
    family: 'underdark_cult',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'tiefling',
    subraceId: 'zariel_tiefling',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 48,
    baseAC: 19,
    maxPoise: 96,
    moveSpeed: 9.0,
    abilities: { STR: 18, DEX: 11, CON: 16, INT: 11, WIS: 13, CHA: 15 },
    weaknesses: ['Radiant', 'Bludgeoning'],
    resistances: ['Fire', 'Necrotic'],
    skills: [
      { id: 'obsidian_hellfire_cleave', name: '黑曜斩首剑炼狱重劈', actionCost: 'action', range: 1.8, damageFormula: '2d6+4', damageType: 'Slashing', effect: '附加 1d8 炼狱火焰伤害' },
    ],
    lootPool: [
      { id: 'itm_obsidian_executioner_blade_shard', name: '黑曜重剑铭文碎片', dropChance: 0.65 },
      { id: 'itm_sanctum_inner_key_token', name: '圣堂外环黑铁印牌', dropChance: 0.5 },
    ],
  },
  necromancer: {
    variantId: 'necromancer',
    nameZh: '死灵法师',
    nameEn: 'Bone-Crowned Necromancer',
    family: 'underdark_cult',
    tacticalRole: 'commander',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'wizard',
    baseLevel: 4,
    baseHp: 30,
    baseAC: 14,
    maxPoise: 38,
    moveSpeed: 9.0,
    abilities: { STR: 9, DEX: 14, CON: 13, INT: 18, WIS: 13, CHA: 14 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison'],
    skills: [
      { id: 'blight_skull_ray', name: '惨绿枯萎死光', actionCost: 'action', range: 18.0, damageFormula: '3d6', damageType: 'Necrotic' },
      { id: 'bolster_undead_legion', name: '骸骨苏生号令', actionCost: 'bonus', range: 12.0, effect: '为场上骷髅与尸妖恢复 1d8+4 生命并提升命中' },
    ],
    lootPool: [
      { id: 'itm_necrotic_soul_gem', name: '惨绿魂火黑曜石', dropChance: 0.75 },
      { id: 'itm_grimoire_bone_ward', name: '骨饰死灵手抄残卷', dropChance: 0.55 },
    ],
  },
  corrupted_myconid_husk: {
    variantId: 'corrupted_myconid_husk',
    nameZh: '蚀银狂暴蕈卫',
    nameEn: 'Quicksilver-Corrupted Spore Husk',
    family: 'underdark_cult',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'gnome',
    portraitClassId: 'druid',
    baseLevel: 3,
    baseHp: 35,
    baseAC: 14,
    maxPoise: 76,
    moveSpeed: 6.5,
    abilities: { STR: 16, DEX: 9, CON: 17, INT: 7, WIS: 12, CHA: 6 },
    weaknesses: ['Fire', 'Slashing'],
    resistances: ['Poison', 'Bludgeoning'],
    skills: [
      { id: 'toxic_hallucination_spores', name: '蚀银致幻孢雾喷发', actionCost: 'action', range: 4.5, damageFormula: '2d6', damageType: 'Poison' },
    ],
    lootPool: [
      { id: 'itm_quicksilver_tainted_cap', name: '沾染银汞的变异菌盖', dropChance: 0.8 },
    ],
  },

  // --- 3. Wilderness Bandits, Black-Sail Pirates & Rogue Mercenaries Family (7) ---
  bandit_cutthroat: {
    variantId: 'bandit_cutthroat',
    nameZh: '荒野拦路悍匪',
    nameEn: 'Highway Cutthroat Marauder',
    family: 'bandit_pirate',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'rogue',
    baseLevel: 2,
    baseHp: 18,
    baseAC: 14,
    maxPoise: 42,
    moveSpeed: 9.0,
    abilities: { STR: 13, DEX: 15, CON: 12, INT: 10, WIS: 10, CHA: 10 },
    weaknesses: ['Psychic'],
    resistances: [],
    skills: [
      { id: 'ambush_hamstring_slash', name: '蒙面割筋斩', actionCost: 'action', range: 1.5, damageFormula: '1d6+3', damageType: 'Slashing', effect: '降低目标移速 3.0m' },
    ],
    lootPool: [
      { id: 'itm_stolen_wayfarer_silver', name: '劫来的行商银币袋', dropChance: 0.8 },
    ],
  },
  bandit_crossbowman: {
    variantId: 'bandit_crossbowman',
    nameZh: '重弩劫匪',
    nameEn: 'Tricorn Heavy-Crossbow Highwayman',
    family: 'bandit_pirate',
    tacticalRole: 'ranged_striker',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'ranger',
    baseLevel: 2,
    baseHp: 20,
    baseAC: 14,
    maxPoise: 40,
    moveSpeed: 9.0,
    abilities: { STR: 12, DEX: 16, CON: 13, INT: 11, WIS: 12, CHA: 10 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'armor_piercing_quarrel', name: '精钢重弩破甲射击', actionCost: 'action', range: 27.0, damageFormula: '1d10+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_steel_crossbow_quarrels', name: '精钢十字弩矢束', dropChance: 0.75 },
      { id: 'itm_highwayman_tricorn', name: '劫匪防雨三角皮帽', dropChance: 0.35 },
    ],
  },
  bandit_captain: {
    variantId: 'bandit_captain',
    nameZh: '荒野匪帮首领',
    nameEn: 'Outlaw Brigand Captain',
    family: 'bandit_pirate',
    tacticalRole: 'commander',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 4,
    baseHp: 40,
    baseAC: 16,
    maxPoise: 74,
    moveSpeed: 9.0,
    abilities: { STR: 16, DEX: 16, CON: 15, INT: 13, WIS: 12, CHA: 15 },
    weaknesses: ['Psychic'],
    resistances: [],
    skills: [
      { id: 'captain_saber_pistol_combo', name: '长剑劈斩接火铳轰击', actionCost: 'action', range: 9.0, damageFormula: '2d8+3', damageType: 'Piercing' },
      { id: 'parry_riposte', name: '格挡反击', actionCost: 'reaction', range: 1.5, effect: '面对近战攻击护甲等级 +2' },
    ],
    lootPool: [
      { id: 'itm_brigand_bounty_ring', name: '匪首悬赏金戒', dropChance: 0.85 },
      { id: 'itm_brass_flintlock_pistol', name: '黄铜短管燧发火铳', dropChance: 0.45 },
    ],
  },
  black_sail_pirate: {
    variantId: 'black_sail_pirate',
    nameZh: '黑帆海盗',
    nameEn: 'Black-Sail Flintlock Corsair',
    family: 'bandit_pirate',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'midline',
    raceId: 'human',
    portraitClassId: 'rogue',
    baseLevel: 3,
    baseHp: 28,
    baseAC: 15,
    maxPoise: 52,
    moveSpeed: 9.0,
    abilities: { STR: 14, DEX: 16, CON: 14, INT: 11, WIS: 11, CHA: 13 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'boarding_cutlass_pistol', name: '跳帮弯刀与火铳齐发', actionCost: 'action', range: 10.0, damageFormula: '1d8+1d6+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_pirate_powder_flask', name: '海盗油封火药壶', dropChance: 0.7 },
      { id: 'itm_contraband_shark_coin', name: '黑帆私枭鲨齿银章', dropChance: 0.6 },
    ],
  },
  black_sail_harpooner: {
    variantId: 'black_sail_harpooner',
    nameZh: '黑帆暗河鱼叉手',
    nameEn: 'Black-Sail Net & Harpooner',
    family: 'bandit_pirate',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'half_orc',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 33,
    baseAC: 15,
    maxPoise: 70,
    moveSpeed: 9.0,
    abilities: { STR: 17, DEX: 13, CON: 15, INT: 9, WIS: 11, CHA: 10 },
    weaknesses: ['Lightning'],
    resistances: ['Cold'],
    skills: [
      { id: 'weighted_net_tangle', name: '铅坠渔网罩缚', actionCost: 'bonus', range: 6.0, effect: '命中令目标陷入束缚无法移动' },
      { id: 'barbed_harpoon_drag', name: '倒刺重鱼叉拖拽贯刺', actionCost: 'action', range: 4.5, damageFormula: '1d10+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_river_barbed_harpoon', name: '暗河倒刺铁鱼叉', dropChance: 0.5 },
    ],
  },
  rogue_sellsword_heavy: {
    variantId: 'rogue_sellsword_heavy',
    nameZh: '叛军重甲雇佣兵',
    nameEn: 'Renegade Greatsword Sellsword',
    family: 'bandit_pirate',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 3,
    baseHp: 35,
    baseAC: 17,
    maxPoise: 84,
    moveSpeed: 9.0,
    abilities: { STR: 17, DEX: 11, CON: 15, INT: 10, WIS: 10, CHA: 10 },
    weaknesses: ['Lightning', 'Psychic'],
    resistances: [],
    skills: [
      { id: 'mercenary_execution_chop', name: '重装双手巨剑斩首劈', actionCost: 'action', range: 1.8, damageFormula: '2d6+3', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_mercenary_contract_bloodgold', name: '染血雇佣兵定金袋', dropChance: 0.75 },
    ],
  },
  frostpine_poacher: {
    variantId: 'frostpine_poacher',
    nameZh: '北峡雪原偷猎匪',
    nameEn: 'Frostpine Wolf-Pelt Poacher',
    family: 'bandit_pirate',
    tacticalRole: 'ranged_striker',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'ranger',
    baseLevel: 2,
    baseHp: 22,
    baseAC: 14,
    maxPoise: 44,
    moveSpeed: 9.5,
    abilities: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 14, CHA: 9 },
    weaknesses: ['Fire'],
    resistances: ['Cold'],
    skills: [
      { id: 'snare_trap_longbow_shot', name: '捕兽夹阻截长弓箭', actionCost: 'action', range: 27.0, damageFormula: '1d8+3', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_winter_wolf_fur_cloak', name: '御寒灰狼皮披肩', dropChance: 0.6 },
    ],
  },

  // --- 4. Savage Badlands & Cavern Kin Family (6) ---
  orc_berserker: {
    variantId: 'orc_berserker',
    nameZh: '兽人狂战士',
    nameEn: 'Bone-Pauldron Orc Berserker',
    family: 'wild_kin',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'orc',
    portraitClassId: 'barbarian',
    baseLevel: 3,
    baseHp: 38,
    baseAC: 14,
    maxPoise: 88,
    moveSpeed: 10.5,
    abilities: { STR: 18, DEX: 13, CON: 17, INT: 8, WIS: 11, CHA: 10 },
    weaknesses: ['Psychic'],
    resistances: [],
    skills: [
      { id: 'reckless_double_greataxe', name: '嗜血双刃战斧狂劈', actionCost: 'action', range: 1.8, damageFormula: '1d12+4', damageType: 'Slashing', effect: '攻击掷骰具有优势，暴击额外附加一粒伤害骰' },
      { id: 'aggressive_charge', name: '兽人狂奔突进', actionCost: 'bonus', range: 9.0, effect: '附赠动作向敌军全速冲锋' },
    ],
    lootPool: [
      { id: 'itm_orcish_double_greataxe', name: '白骨镶饰双刃战斧', dropChance: 0.45 },
      { id: 'itm_beast_skull_pauldron_trophy', name: '荒原兽骨肩甲', dropChance: 0.6 },
    ],
  },
  orc_warchief: {
    variantId: 'orc_warchief',
    nameZh: '兽人战酋',
    nameEn: 'Orc Iron-Tusk Warchief',
    family: 'wild_kin',
    tacticalRole: 'commander',
    formationRow: 'frontline',
    raceId: 'orc',
    portraitClassId: 'barbarian',
    baseLevel: 5,
    baseHp: 52,
    baseAC: 17,
    maxPoise: 98,
    moveSpeed: 9.5,
    abilities: { STR: 19, DEX: 12, CON: 18, INT: 10, WIS: 12, CHA: 14 },
    weaknesses: ['Psychic'],
    resistances: ['Cold'],
    skills: [
      { id: 'warchief_battlecry_cleave', name: '战酋震天战吼顺劈', actionCost: 'action', range: 2.0, damageFormula: '1d12+1d8+4', damageType: 'Slashing', effect: '激励全场荒原蛮兵下轮伤害 +1d6' },
    ],
    lootPool: [
      { id: 'itm_warchief_horn_talisman', name: '兽人战酋号角护符', dropChance: 0.85 },
    ],
  },
  gnoll_fang: {
    variantId: 'gnoll_fang',
    nameZh: '豺狼人猎手',
    nameEn: 'Gnoll Bone-Spear Pack Fang',
    family: 'wild_kin',
    tacticalRole: 'vanguard_skirmisher',
    formationRow: 'frontline',
    raceId: 'gnoll',
    portraitClassId: 'ranger',
    baseLevel: 2,
    baseHp: 24,
    baseAC: 14,
    maxPoise: 62,
    moveSpeed: 9.5,
    abilities: { STR: 15, DEX: 14, CON: 13, INT: 7, WIS: 11, CHA: 8 },
    weaknesses: ['Fire', 'Radiant'],
    resistances: [],
    skills: [
      { id: 'hyena_spear_rampage', name: '骨矛突刺与撕咬追击', actionCost: 'action', range: 2.2, damageFormula: '1d8+1d4+2', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_gnoll_spotted_hide', name: '斑点豺狼人鞣皮', dropChance: 0.65 },
    ],
  },
  gnoll_flesh_gnawer: {
    variantId: 'gnoll_flesh_gnawer',
    nameZh: '豺狼人噬肉狂兵',
    nameEn: 'Gnoll Frenzy Flesh-Gnawer',
    family: 'wild_kin',
    tacticalRole: 'sapper_flanker',
    formationRow: 'midline',
    raceId: 'gnoll',
    portraitClassId: 'barbarian',
    baseLevel: 3,
    baseHp: 28,
    baseAC: 14,
    maxPoise: 58,
    moveSpeed: 10.5,
    abilities: { STR: 16, DEX: 15, CON: 14, INT: 6, WIS: 10, CHA: 7 },
    weaknesses: ['Fire', 'Radiant'],
    resistances: [],
    skills: [
      { id: 'blood_frenzy_flurry', name: '嗜血双刃乱舞', actionCost: 'action', range: 1.5, damageFormula: '2d6+3', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_serrated_bone_fang_charm', name: '鬣狗利齿骨链', dropChance: 0.6 },
    ],
  },
  kobold_sapper: {
    variantId: 'kobold_sapper',
    nameZh: '狗头人工兵',
    nameEn: 'Kobold Powder-Basket Sapper',
    family: 'wild_kin',
    tacticalRole: 'sapper_flanker',
    formationRow: 'midline',
    raceId: 'kobold',
    portraitClassId: 'rogue',
    baseLevel: 1,
    baseHp: 12,
    baseAC: 13,
    maxPoise: 24,
    moveSpeed: 9.0,
    abilities: { STR: 8, DEX: 16, CON: 10, INT: 12, WIS: 9, CHA: 8 },
    weaknesses: ['Fire', 'Bludgeoning'],
    resistances: [],
    skills: [
      { id: 'kobold_firepot_toss', name: '背筐火药陶罐投掷', actionCost: 'action', range: 10.5, damageFormula: '2d6', damageType: 'Fire', effect: '群体战术 Pack Tactics：邻接盟友时攻击具优势' },
    ],
    lootPool: [
      { id: 'itm_kobold_blasting_pot', name: '狗头人赤陶火药罐', dropChance: 0.75 },
      { id: 'itm_red_kobold_scale', name: '赤鳞龙吻蜕鳞', dropChance: 0.55 },
    ],
  },
  kobold_scale_sorcerer: {
    variantId: 'kobold_scale_sorcerer',
    nameZh: '狗头人鳞巫',
    nameEn: 'Kobold Draconic Scale-Sorcerer',
    family: 'wild_kin',
    tacticalRole: 'caster_support',
    formationRow: 'backline',
    raceId: 'kobold',
    portraitClassId: 'sorcerer',
    baseLevel: 2,
    baseHp: 16,
    baseAC: 13,
    maxPoise: 26,
    moveSpeed: 9.0,
    abilities: { STR: 7, DEX: 15, CON: 11, INT: 10, WIS: 10, CHA: 15 },
    weaknesses: ['Cold'],
    resistances: ['Fire'],
    skills: [
      { id: 'scorching_draconic_spit', name: '伪龙炽焰连珠', actionCost: 'action', range: 18.0, damageFormula: '2d6+2', damageType: 'Fire' },
    ],
    lootPool: [
      { id: 'itm_draconic_ember_shard', name: '龙血余烬晶石', dropChance: 0.6 },
    ],
  },

  // --- 5. Undead & Rogue Zealot Hostiles Family (4 -> Total 34 Distinct Variants) ---
  skeleton_pikeman: {
    variantId: 'skeleton_pikeman',
    nameZh: '古墓骷髅长戟兵',
    nameEn: 'Ancient Tomb Skeleton Halberdier',
    family: 'undead_zealot',
    tacticalRole: 'vanguard_tank',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 2,
    baseHp: 18,
    baseAC: 14,
    maxPoise: 50,
    moveSpeed: 9.0,
    abilities: { STR: 13, DEX: 14, CON: 15, INT: 6, WIS: 8, CHA: 5 },
    weaknesses: ['Bludgeoning', 'Radiant'],
    resistances: ['Piercing', 'Poison', 'Necrotic'],
    skills: [
      { id: 'rusted_halberd_reach_thrust', name: '锈蚀墓戟迎击刺', actionCost: 'action', range: 2.5, damageFormula: '1d10+2', damageType: 'Slashing' },
    ],
    lootPool: [
      { id: 'itm_ancient_grave_bronze_coin', name: '六百年前古钟铜币', dropChance: 0.7 },
    ],
  },
  skeleton_soulbow: {
    variantId: 'skeleton_soulbow',
    nameZh: '冥火骷髅弓手',
    nameEn: 'Soulfire Skeleton Longbowman',
    family: 'undead_zealot',
    tacticalRole: 'ranged_striker',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'ranger',
    baseLevel: 2,
    baseHp: 16,
    baseAC: 13,
    maxPoise: 38,
    moveSpeed: 9.0,
    abilities: { STR: 10, DEX: 16, CON: 14, INT: 6, WIS: 8, CHA: 5 },
    weaknesses: ['Bludgeoning', 'Radiant'],
    resistances: ['Piercing', 'Poison', 'Necrotic'],
    skills: [
      { id: 'chill_soulfire_arrow', name: '幽蓝冥火长弓箭', actionCost: 'action', range: 27.0, damageFormula: '1d8+3', damageType: 'Necrotic' },
    ],
    lootPool: [
      { id: 'itm_soulfire_bone_dust', name: '冥火磷光骨粉', dropChance: 0.75 },
    ],
  },
  wight_death_knight: {
    variantId: 'wight_death_knight',
    nameZh: '古墓尸妖死骑',
    nameEn: 'Tomb Wight Dread-Knight',
    family: 'undead_zealot',
    tacticalRole: 'commander',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 50,
    baseAC: 18,
    maxPoise: 100,
    moveSpeed: 9.0,
    abilities: { STR: 18, DEX: 13, CON: 17, INT: 11, WIS: 12, CHA: 15 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison', 'Cold'],
    skills: [
      { id: 'life_drain_tomb_halberd', name: '汲魂墓戟重斩', actionCost: 'action', range: 2.5, damageFormula: '1d10+1d8+4', damageType: 'Necrotic', effect: '体质豁免失败则削减最大生命值上限' },
    ],
    lootPool: [
      { id: 'itm_corroded_tomb_crown', name: '古墓死骑青铜残冠', dropChance: 0.8 },
    ],
  },
  zealot_witch_hunter: {
    variantId: 'zealot_witch_hunter',
    nameZh: '偏执猎巫审判射手',
    nameEn: 'Rogue Witch-Hunter Arbalest',
    family: 'undead_zealot',
    tacticalRole: 'ranged_striker',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'paladin',
    baseLevel: 3,
    baseHp: 30,
    baseAC: 16,
    maxPoise: 58,
    moveSpeed: 9.0,
    abilities: { STR: 13, DEX: 16, CON: 14, INT: 12, WIS: 14, CHA: 13 },
    weaknesses: ['Psychic'],
    resistances: ['Radiant'],
    skills: [
      { id: 'spellbreaker_silver_bolt', name: '断法白银重弩狙击', actionCost: 'action', range: 27.0, damageFormula: '1d10+1d4+3', damageType: 'Piercing', effect: '令施法者专注豁免承受劣势' },
    ],
    lootPool: [
      { id: 'itm_rogue_inquisitor_writ', name: '越权焚书追缉令', dropChance: 0.7 },
    ],
  },

  // --- 6. V15 Five Major Hostile Factions Exclusive Signature Units (8) ---
  cinder_cult_zealot: {
    variantId: 'cinder_cult_zealot',
    nameZh: '烬冠余烬狂热祭司',
    nameEn: 'Cinder-Crown Ember Zealot',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'caster_artillery',
    formationRow: 'backline',
    raceId: 'human',
    portraitClassId: 'warlock',
    baseLevel: 4,
    baseHp: 32,
    baseAC: 15,
    maxPoise: 46,
    moveSpeed: 9.0,
    abilities: { STR: 10, DEX: 14, CON: 14, INT: 15, WIS: 13, CHA: 17 },
    weaknesses: ['Cold', 'Radiant'],
    resistances: ['Fire', 'Necrotic'],
    skills: [
      { id: 'molten_cinder_eruption', name: '暗红熔岩杖爆燃', actionCost: 'action', range: 21.0, damageFormula: '3d6+3', damageType: 'Fire' },
      { id: 'ashen_zeal_benediction', name: '裂冠余烬狂热祝祷', actionCost: 'bonus', range: 12.0, effect: '令教团重甲卫士武器附带 1d6 火焰伤害' },
    ],
    lootPool: [
      { id: 'itm_molten_cinder_core', name: '余烬熔岩杖芯', dropChance: 0.65 },
      { id: 'itm_blackred_cult_sigil', name: '烬冠黑红祭司圣徽', dropChance: 0.75 },
    ],
  },
  obsidian_dreadguard: {
    variantId: 'obsidian_dreadguard',
    nameZh: '裂冠黑曜尖刺重骑',
    nameEn: 'Shattered-Crown Obsidian Dreadguard',
    family: 'cinder_crown_cult',
    hostileFactionId: 'cinder_crown_cult',
    tacticalRole: 'vanguard_juggernaut',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 56,
    baseAC: 19,
    maxPoise: 108,
    moveSpeed: 8.5,
    abilities: { STR: 19, DEX: 11, CON: 18, INT: 10, WIS: 12, CHA: 14 },
    weaknesses: ['Radiant', 'Thunder'],
    resistances: ['Fire', 'Slashing'],
    skills: [
      { id: 'obsidian_cleaver_execution', name: '黑曜斩首巨剑裂地斩', actionCost: 'action', range: 2.0, damageFormula: '2d8+4', damageType: 'Slashing' },
      { id: 'magma_spiked_bulwark', name: '尖刺黑曜重盾格反', actionCost: 'reaction', range: 1.5, effect: '近战格挡时反弹 1d6 熔岩穿刺伤害' },
    ],
    lootPool: [
      { id: 'itm_obsidian_crown_shard', name: '裂冠黑曜甲片', dropChance: 0.8 },
    ],
  },
  redfang_orc_berserker: {
    variantId: 'redfang_orc_berserker',
    nameZh: '赤牙兽人狂战督军',
    nameEn: 'Redfang Orc Bone-Pauldron Berserker',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'vanguard_bruiser',
    formationRow: 'frontline',
    raceId: 'half_orc',
    portraitClassId: 'barbarian',
    baseLevel: 4,
    baseHp: 48,
    baseAC: 15,
    maxPoise: 92,
    moveSpeed: 10.0,
    abilities: { STR: 19, DEX: 13, CON: 17, INT: 8, WIS: 10, CHA: 12 },
    weaknesses: ['Psychic'],
    resistances: ['Bludgeoning'],
    skills: [
      { id: 'redfang_greataxe_rend', name: '赤牙重型战斧断骨劈', actionCost: 'action', range: 2.0, damageFormula: '1d12+5', damageType: 'Slashing' },
      { id: 'blood_tusk_war_roar', name: '兽骨战纹咆哮', actionCost: 'bonus', range: 9.0, effect: '进入狂暴并鼓舞周围地精哨兵移动速度 +2m' },
    ],
    lootPool: [
      { id: 'itm_redfang_boar_tusk_pauldron', name: '赤牙巨兽骨护肩', dropChance: 0.65 },
    ],
  },
  goblin_torch_slinger: {
    variantId: 'goblin_torch_slinger',
    nameZh: '劫道地精火把哨兵',
    nameEn: 'Hunched Goblin Torch-Slinger',
    family: 'redfang_orc_horde',
    hostileFactionId: 'redfang_orc_horde',
    tacticalRole: 'skirmisher_arsonist',
    formationRow: 'midline',
    raceId: 'goblin',
    portraitClassId: 'rogue',
    baseLevel: 2,
    baseHp: 15,
    baseAC: 14,
    maxPoise: 30,
    moveSpeed: 9.5,
    abilities: { STR: 9, DEX: 16, CON: 11, INT: 10, WIS: 10, CHA: 8 },
    weaknesses: ['Cold'],
    resistances: [],
    skills: [
      { id: 'pitch_torch_jab', name: '松脂火把燎刺', actionCost: 'action', range: 1.5, damageFormula: '1d6+1d4+2', damageType: 'Fire' },
      { id: 'firepot_sling_toss', name: '投石索火油弹', actionCost: 'action', range: 16.0, damageFormula: '2d4+2', damageType: 'Fire' },
    ],
    lootPool: [
      { id: 'itm_goblin_pitch_torch', name: '未燃尽的劫道松脂火把', dropChance: 0.7 },
    ],
  },
  sunken_death_knight: {
    variantId: 'sunken_death_knight',
    nameZh: '沉钟幽绿魂火死灵骑士',
    nameEn: 'Sunken-Bell Soulfire Death Knight',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'commander',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'paladin',
    baseLevel: 5,
    baseHp: 54,
    baseAC: 18,
    maxPoise: 104,
    moveSpeed: 8.5,
    abilities: { STR: 18, DEX: 12, CON: 18, INT: 11, WIS: 13, CHA: 16 },
    weaknesses: ['Radiant'],
    resistances: ['Necrotic', 'Poison', 'Cold'],
    skills: [
      { id: 'soulfire_runeblade_cleave', name: '幽绿魂火符文剑斩', actionCost: 'action', range: 2.0, damageFormula: '2d6+1d8+4', damageType: 'Necrotic' },
      { id: 'sunken_bell_dirge', name: '沉钟丧钟震慑', actionCost: 'bonus', range: 9.0, effect: '感知豁免失败者陷入恐慌一回合' },
    ],
    lootPool: [
      { id: 'itm_verdigris_soulfire_plate', name: '铜绿魂火残甲片', dropChance: 0.8 },
    ],
  },
  blighted_skeleton_pikeman: {
    variantId: 'blighted_skeleton_pikeman',
    nameZh: '凋零苍白骷髅长戟兵',
    nameEn: 'Blighted Pale Skeleton Pikeman',
    family: 'sunken_bell_scourge',
    hostileFactionId: 'sunken_bell_scourge',
    tacticalRole: 'vanguard_phalanx',
    formationRow: 'frontline',
    raceId: 'human',
    portraitClassId: 'fighter',
    baseLevel: 2,
    baseHp: 20,
    baseAC: 14,
    maxPoise: 52,
    moveSpeed: 9.0,
    abilities: { STR: 14, DEX: 13, CON: 15, INT: 6, WIS: 8, CHA: 5 },
    weaknesses: ['Bludgeoning', 'Radiant'],
    resistances: ['Piercing', 'Poison', 'Necrotic'],
    skills: [
      { id: 'blighted_halberd_phalanx', name: '凋零长戟方阵攒刺', actionCost: 'action', range: 2.5, damageFormula: '1d10+2', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_bleached_phalanx_halberd_head', name: '锈蚀长戟枪头', dropChance: 0.65 },
    ],
  },
  frostbone_ice_raider: {
    variantId: 'frostbone_ice_raider',
    nameZh: '霜骸白熊皮骨角蛮族战士',
    nameEn: 'Frostbone Polar-Pelt Ice Raider',
    family: 'frostbone_giant_clan',
    hostileFactionId: 'frostbone_giant_clan',
    tacticalRole: 'vanguard_raider',
    formationRow: 'frontline',
    raceId: 'goliath',
    portraitClassId: 'barbarian',
    baseLevel: 4,
    baseHp: 46,
    baseAC: 16,
    maxPoise: 94,
    moveSpeed: 9.5,
    abilities: { STR: 18, DEX: 13, CON: 17, INT: 9, WIS: 12, CHA: 11 },
    weaknesses: ['Fire'],
    resistances: ['Cold'],
    skills: [
      { id: 'frostbone_rime_axe_chop', name: '凛冬霜刃战斧破盾斩', actionCost: 'action', range: 1.8, damageFormula: '1d10+1d6+4', damageType: 'Cold' },
    ],
    lootPool: [
      { id: 'itm_polar_bear_fang_cloak', name: '北境白熊毛皮披肩', dropChance: 0.7 },
    ],
  },
  blacksail_corsair_duelist: {
    variantId: 'blacksail_corsair_duelist',
    nameZh: '黑帆三角帽火铳私掠者',
    nameEn: 'Blacksail Tricorn Corsair Duelist',
    family: 'blacksail_corsair_syndicate',
    hostileFactionId: 'blacksail_corsair_syndicate',
    tacticalRole: 'duelist_skirmisher',
    formationRow: 'midline',
    raceId: 'human',
    portraitClassId: 'rogue',
    baseLevel: 4,
    baseHp: 36,
    baseAC: 16,
    maxPoise: 64,
    moveSpeed: 9.5,
    abilities: { STR: 13, DEX: 18, CON: 14, INT: 12, WIS: 11, CHA: 15 },
    weaknesses: ['Lightning'],
    resistances: [],
    skills: [
      { id: 'corsair_scimitar_riposte', name: '海盗弯刀掠步连斩', actionCost: 'action', range: 1.5, damageFormula: '1d8+4', damageType: 'Slashing' },
      { id: 'flintlock_pointblank_shot', name: '左轮燧发火铳抵近轰击', actionCost: 'bonus', range: 14.0, damageFormula: '2d6+4', damageType: 'Piercing' },
    ],
    lootPool: [
      { id: 'itm_blacksail_gold_dubloon', name: '黑帆私掠金杜布隆币', dropChance: 0.8 },
    ],
  },
});

const _CINDER_CULT_ROSTER = Object.freeze({
  factionId: 'cinder_crown_cult',
  macroFactionId: HOSTILE_FACTIONS.CINDER_ABYSS_CULT,
  nameZh: '烬冠深渊教团',
  archetypes: Object.freeze([
    'cinder_obsidian_inquisitor',
    'cinder_magma_halberdier',
    'cinder_ash_arbalist',
    'cinder_hellforged_construct',
    'cinder_abyssal_cult_zealot',
  ]),
  eliteLeaders: Object.freeze(['cinder_obsidian_inquisitor']),
  frontlineVanguards: Object.freeze(['cinder_hellforged_construct', 'cinder_magma_halberdier']),
  rangedAndMobile: Object.freeze(['cinder_ash_arbalist', 'cinder_abyssal_cult_zealot']),
  signatureVariants: Object.freeze([
    'cinder_obsidian_inquisitor',
    'cinder_magma_halberdier',
    'cinder_ash_arbalist',
    'cinder_hellforged_construct',
    'cinder_abyssal_cult_zealot',
  ]),
  supportVariants: Object.freeze(['obsidian_dreadguard', 'cinder_cult_zealot']),
  warPaintPool: Object.freeze(['cinder_ash_sigil', 'none']),
});
const _REDFANG_ORC_ROSTER = Object.freeze({
  factionId: 'redfang_orc_horde',
  macroFactionId: HOSTILE_FACTIONS.REDFANG_ORC_LEGION,
  nameZh: '赤牙兽人狼骑与劫掠军团',
  archetypes: Object.freeze([
    'redfang_ironjaw_warlord_brute',
    'redfang_goblin_warg_lancer',
    'redfang_siege_powder_sapper',
    'redfang_blood_totem_shaman',
    'redfang_javelin_skirmisher',
  ]),
  eliteLeaders: Object.freeze(['redfang_ironjaw_warlord_brute', 'redfang_blood_totem_shaman']),
  frontlineVanguards: Object.freeze(['redfang_siege_powder_sapper', 'redfang_ironjaw_warlord_brute']),
  rangedAndMobile: Object.freeze(['redfang_goblin_warg_lancer', 'redfang_javelin_skirmisher']),
  signatureVariants: Object.freeze([
    'redfang_ironjaw_warlord_brute',
    'redfang_goblin_warg_lancer',
    'redfang_siege_powder_sapper',
    'redfang_blood_totem_shaman',
    'redfang_javelin_skirmisher',
  ]),
  supportVariants: Object.freeze(['redfang_orc_berserker', 'goblin_torch_slinger']),
  warPaintPool: Object.freeze(['redfang_crimson_stripes', 'none']),
});
const _SUNKEN_BELL_ROSTER = Object.freeze({
  factionId: 'sunken_bell_scourge',
  macroFactionId: HOSTILE_FACTIONS.SUNKEN_BELL_SCOURGE,
  nameZh: '沉钟亡灵天灾骸骨军',
  archetypes: Object.freeze([
    'sunken_bell_executioner_knight',
    'sunken_spectral_lantern_wraith',
    'sunken_bone_tower_phalanx',
    'sunken_lich_bell_chanter',
    'sunken_plague_censer_ghoul',
  ]),
  eliteLeaders: Object.freeze(['sunken_bell_executioner_knight', 'sunken_lich_bell_chanter']),
  frontlineVanguards: Object.freeze(['sunken_bone_tower_phalanx', 'sunken_plague_censer_ghoul']),
  rangedAndMobile: Object.freeze(['sunken_spectral_lantern_wraith', 'sunken_lich_bell_chanter']),
  signatureVariants: Object.freeze([
    'sunken_bell_executioner_knight',
    'sunken_spectral_lantern_wraith',
    'sunken_bone_tower_phalanx',
    'sunken_lich_bell_chanter',
    'sunken_plague_censer_ghoul',
  ]),
  supportVariants: Object.freeze(['sunken_death_knight', 'blighted_skeleton_pikeman']),
  warPaintPool: Object.freeze(['none']),
});
const _FROSTBONE_TROLL_ROSTER = Object.freeze({
  factionId: 'frostbone_giant_clan',
  macroFactionId: HOSTILE_FACTIONS.FROSTBONE_TROLL_CLAN,
  nameZh: '霜骸雪巨魔与凛冬蛮族',
  archetypes: Object.freeze([
    'frostbone_glacial_troll_crusher',
    'frostbone_mammoth_harpooner',
    'frostbone_blizzard_runewitch',
    'frostbone_ice_shield_marauder',
    'frostbone_wendigo_stalker',
  ]),
  eliteLeaders: Object.freeze(['frostbone_blizzard_runewitch']),
  frontlineVanguards: Object.freeze(['frostbone_glacial_troll_crusher', 'frostbone_ice_shield_marauder']),
  rangedAndMobile: Object.freeze(['frostbone_mammoth_harpooner', 'frostbone_wendigo_stalker']),
  signatureVariants: Object.freeze([
    'frostbone_glacial_troll_crusher',
    'frostbone_mammoth_harpooner',
    'frostbone_blizzard_runewitch',
    'frostbone_ice_shield_marauder',
    'frostbone_wendigo_stalker',
  ]),
  supportVariants: Object.freeze(['frostbone_ice_raider']),
  warPaintPool: Object.freeze(['frostbone_woad_runes', 'none']),
});
const _BLACKSAIL_PIRATE_ROSTER = Object.freeze({
  factionId: 'blacksail_corsair_syndicate',
  macroFactionId: HOSTILE_FACTIONS.BLACKSAIL_PIRATE_FLEET,
  nameZh: '黑帆海盗火铳私掠团',
  archetypes: Object.freeze([
    'blacksail_flintlock_captain',
    'blacksail_cutlass_boarder',
    'blacksail_swivel_cannoneer',
    'blacksail_abyssal_tide_siren',
    'blacksail_harpoon_netter',
  ]),
  eliteLeaders: Object.freeze(['blacksail_flintlock_captain', 'blacksail_abyssal_tide_siren']),
  frontlineVanguards: Object.freeze(['blacksail_harpoon_netter', 'blacksail_cutlass_boarder']),
  rangedAndMobile: Object.freeze(['blacksail_swivel_cannoneer', 'blacksail_abyssal_tide_siren']),
  signatureVariants: Object.freeze([
    'blacksail_flintlock_captain',
    'blacksail_cutlass_boarder',
    'blacksail_swivel_cannoneer',
    'blacksail_abyssal_tide_siren',
    'blacksail_harpoon_netter',
  ]),
  supportVariants: Object.freeze(['blacksail_corsair_duelist']),
  warPaintPool: Object.freeze(['corsair_eyepatch_scar', 'none']),
});

export const HOSTILE_FACTION_UNIT_ROSTERS = Object.freeze({
  cinder_crown_cult: _CINDER_CULT_ROSTER,
  faction_cinder_abyss_cult: _CINDER_CULT_ROSTER,
  redfang_orc_horde: _REDFANG_ORC_ROSTER,
  faction_redfang_orc_legion: _REDFANG_ORC_ROSTER,
  sunken_bell_scourge: _SUNKEN_BELL_ROSTER,
  faction_sunken_bell_scourge: _SUNKEN_BELL_ROSTER,
  frostbone_giant_clan: _FROSTBONE_TROLL_ROSTER,
  faction_frostbone_troll_clan: _FROSTBONE_TROLL_ROSTER,
  blacksail_corsair_syndicate: _BLACKSAIL_PIRATE_ROSTER,
  faction_blacksail_pirate_fleet: _BLACKSAIL_PIRATE_ROSTER,
});

export function normalizeHostileFactionRosterId(rawFactionId = '') {
  const s = String(rawFactionId || '').trim().toLowerCase();
  if (!s) return null;
  if (s.includes('cinder') || s.includes('volcano') || s.includes('abyss_cult')) return 'cinder_crown_cult';
  if (s.includes('redfang') || s.includes('orc') || s.includes('crimson_fang')) return 'redfang_orc_horde';
  if (s.includes('sunken_bell') || s.includes('undead') || s.includes('scourge')) return 'sunken_bell_scourge';
  if (s.includes('frostbone') || s.includes('troll') || s.includes('giant')) return 'frostbone_giant_clan';
  if (s.includes('blacksail') || s.includes('pirate') || s.includes('corsair')) return 'blacksail_corsair_syndicate';
  return s;
}

const BIOME_SYNERGY_FORMATIONS = Object.freeze([
  {
    id: 'formation_goblinoid_warband',
    nameZh: '断桥地精协同劫掠战团',
    family: 'goblinoid',
    biomes: ['rugged_canyon_bridge', 'riverland_gorge', 'highland_walled_city'],
    dayWeight: 38,
    nightWeight: 22,
    coreRoster: ['bugbear_brute', 'hobgoblin_warlord', 'goblin_archer', 'goblin_shaman'],
    reinforcements: ['goblin_raider', 'goblin_alchemist', 'hobgoblin_legionnaire', 'bugbear_stalker'],
    tacticalNoteZh: '前排熊地精暴徒高韧性抗线、大地精督军提供合击军令，后排地精短弓手与巫毒萨满绿火增益协同压制。',
  },
  {
    id: 'formation_underdark_drow_duergar_raid',
    nameZh: '幽暗地域卓尔与灰矮人联合猎杀队',
    family: 'underdark_cult',
    biomes: ['underdark_fungal_sinkhole', 'deep_subterranean_mine', 'dwarven_mountain_forge'],
    dayWeight: 14,
    nightWeight: 56, // 4x Nighttime Surge for Drow & Underdark Raiders!
    coreRoster: ['duergar_hammerer', 'duergar_soulblade', 'drow_assassin', 'drow_arachnomancer'],
    reinforcements: ['drow_shadowblade', 'kobold_sapper', 'corrupted_myconid_husk'],
    tacticalNoteZh: '夜晚与幽暗地底高概率出没：灰矮人重甲正面变巨凿击，卓尔刺客借黑暗术绕后双毒匕袭杀施法者。',
  },
  {
    id: 'formation_undead_grave_procession',
    nameZh: '沉钟冥火亡灵夜巡军',
    family: 'undead_zealot',
    biomes: ['misty_fen_abbey', 'toxic_ruined_aqueduct', 'volcanic_ash_sanctum'],
    dayWeight: 10,
    nightWeight: 58, // 5.8x Nighttime Surge for Undead & Necromancers!
    coreRoster: ['wight_death_knight', 'skeleton_pikeman', 'skeleton_soulbow', 'necromancer'],
    reinforcements: ['skeleton_pikeman', 'cult_cinder_acolyte', 'corrupted_myconid_husk'],
    tacticalNoteZh: '子夜阴霾浓重时苏醒：古墓尸妖死骑与骷髅戟兵结阵推进，死灵法师在后排释放枯萎死光并复活骸骨。',
  },
  {
    id: 'formation_cinder_crown_cult_cabal',
    nameZh: '裂冠邪教黑曜献祭卫队',
    family: 'underdark_cult',
    biomes: ['volcanic_ash_sanctum', 'ash_abandoned_mine', 'toxic_ruined_aqueduct'],
    dayWeight: 32,
    nightWeight: 42,
    coreRoster: ['cult_obsidian_templar', 'cult_fanatic', 'cult_cinder_acolyte', 'necromancer'],
    reinforcements: ['duergar_soulblade', 'kobold_scale_sorcerer', 'corrupted_myconid_husk'],
    tacticalNoteZh: '黑曜圣堂卫持重盾封锁正面，裂冠狂信徒与银汞侍僧施放定身咒与银汞致盲毒雾。',
  },
  {
    id: 'formation_black_sail_river_ambush',
    nameZh: '黑帆叛逆海盗与水道私枭伏击帮',
    family: 'bandit_pirate',
    biomes: ['river_delta_port', 'subterranean_smuggler_cove', 'riverland_gorge'],
    dayWeight: 34,
    nightWeight: 30,
    coreRoster: ['black_sail_harpooner', 'black_sail_pirate', 'bandit_crossbowman', 'bandit_captain'],
    reinforcements: ['bandit_cutthroat', 'rogue_sellsword_heavy'],
    tacticalNoteZh: '鱼叉手抛铅坠渔网定身我方前排，海盗与重弩劫匪以燧发火铳与破甲十字弩集火点杀。',
  },
  {
    id: 'formation_highway_brigand_toll_ambush',
    nameZh: '荒野拦路重弩匪帮与越权猎巫队',
    family: 'bandit_pirate',
    biomes: ['fortified_canyon_pass', 'fortified_plateau', 'fortified_bastion_prison', 'astral_cliff_peaks', 'ancient_emerald_forest'],
    dayWeight: 36,
    nightWeight: 20,
    coreRoster: ['rogue_sellsword_heavy', 'bandit_captain', 'bandit_crossbowman', 'zealot_witch_hunter'],
    reinforcements: ['bandit_cutthroat', 'frostpine_poacher'],
    tacticalNoteZh: '叛军重甲雇佣兵正面拖住战线，三角帽重弩劫匪与猎巫射手在林冠高地实施断法狙击。',
  },
  {
    id: 'formation_alpine_orc_gnoll_horde',
    nameZh: '北峡雪原兽人豺狼人狂猎群',
    family: 'wild_kin',
    biomes: ['alpine_snow_crags', 'rugged_canyon_bridge', 'dwarven_mountain_forge'],
    dayWeight: 34,
    nightWeight: 28,
    coreRoster: ['orc_warchief', 'orc_berserker', 'gnoll_fang', 'frostpine_poacher'],
    reinforcements: ['gnoll_flesh_gnawer', 'kobold_sapper', 'kobold_scale_sorcerer'],
    tacticalNoteZh: '兽人战酋战吼强化白骨肩甲狂战士双刃斧冲锋，豺狼人猎手与狗头人工兵侧翼包抄。',
  },
  {
    id: 'formation_v15_cinder_crown_zealot_guard',
    hostileFactionId: 'cinder_crown_cult',
    nameZh: '烬冠深渊教团黑曜战术混编巡逻队',
    family: 'cinder_crown_cult',
    biomes: ['volcanic_ash_sanctum', 'ash_abandoned_mine', 'broken_badlands', 'abyssal_crag'],
    dayWeight: 46,
    nightWeight: 58,
    // 1 Elite Inquisitor + 2 Frontline (Hellforged Construct + Magma Halberdier) + 2 Ranged/Mobile (Ash Arbalist + Twin-Blade Zealot)
    coreRoster: [
      'cinder_obsidian_inquisitor',
      'cinder_hellforged_construct',
      'cinder_magma_halberdier',
      'cinder_ash_arbalist',
      'cinder_abyssal_cult_zealot',
    ],
    reinforcements: ['cinder_ash_arbalist', 'cinder_abyssal_cult_zealot', 'cinder_magma_halberdier'],
    tacticalNoteZh: '1名黑曜铁冠审判祭司居中统御，炼狱铸铁魔像与熔炉戟卫双前排抗线，火山灰重弩手与赤纹双刃刺客远程狙击侧翼袭杀。',
  },
  {
    id: 'formation_v15_redfang_orc_goblin_raiders',
    hostileFactionId: 'redfang_orc_horde',
    nameZh: '赤牙兽人铁颚混编狼骑突击队',
    family: 'redfang_orc_horde',
    biomes: ['rugged_canyon_bridge', 'fortified_canyon_pass', 'highland_meadow'],
    dayWeight: 48,
    nightWeight: 42,
    // 1 Elite Warlord/Shaman + 2 Frontline (Siege Powder Sapper + Warlord/Javelin) + 2 Ranged/Mobile (Warg Lancer + Javelin Skirmisher)
    coreRoster: [
      'redfang_blood_totem_shaman',
      'redfang_ironjaw_warlord_brute',
      'redfang_siege_powder_sapper',
      'redfang_goblin_warg_lancer',
      'redfang_javelin_skirmisher',
    ],
    reinforcements: ['redfang_goblin_warg_lancer', 'redfang_javelin_skirmisher', 'redfang_blood_totem_shaman'],
    tacticalNoteZh: '骨冠战鼓萨满擂鼓增益，铁颚重甲督军与火药巨盾工兵正面推进，座狼突骑枪兵与猎头标枪手高速游走包抄。',
  },
  {
    id: 'formation_v15_sunken_bell_undead_phalanx',
    hostileFactionId: 'sunken_bell_scourge',
    nameZh: '沉钟亡灵天灾丧钟混编冥军',
    family: 'sunken_bell_scourge',
    biomes: ['misty_fen_abbey', 'sunken_marsh_ruins', 'toxic_ruined_aqueduct'],
    dayWeight: 28,
    nightWeight: 68,
    // 1 Elite Lich Bell Chanter + 2 Frontline (Executioner Knight + Bone Tower Phalanx) + 2 Mobile/Flank (Spectral Lantern Wraith + Plague Censer Ghoul)
    coreRoster: [
      'sunken_lich_bell_chanter',
      'sunken_bell_executioner_knight',
      'sunken_bone_tower_phalanx',
      'sunken_spectral_lantern_wraith',
      'sunken_plague_censer_ghoul',
    ],
    reinforcements: ['sunken_spectral_lantern_wraith', 'sunken_bone_tower_phalanx', 'sunken_plague_censer_ghoul'],
    tacticalNoteZh: '丧钟死灵巫师摇钟咏唱，断头台重装死骑与万骨塔盾重步兵正面锁阵，提灯幽冥缚灵与铁笼尸鬼两翼渗入。',
  },
  {
    id: 'formation_v15_frostbone_polar_warband',
    hostileFactionId: 'frostbone_giant_clan',
    nameZh: '霜骸巨魔寒霜女巫混编猎团',
    family: 'frostbone_giant_clan',
    biomes: ['alpine_snow_crags', 'alpine_pine_ridge', 'dwarven_mountain_forge'],
    dayWeight: 48,
    nightWeight: 44,
    // 1 Elite Blizzard Runewitch + 2 Frontline (Glacial Troll Crusher + Ice Shield Marauder) + 2 Ranged/Mobile (Mammoth Harpooner + Wendigo Stalker)
    coreRoster: [
      'frostbone_blizzard_runewitch',
      'frostbone_glacial_troll_crusher',
      'frostbone_ice_shield_marauder',
      'frostbone_mammoth_harpooner',
      'frostbone_wendigo_stalker',
    ],
    reinforcements: ['frostbone_mammoth_harpooner', 'frostbone_wendigo_stalker', 'frostbone_ice_shield_marauder'],
    tacticalNoteZh: '极北寒霜符文女巫唤起暴雪，1.42x冰岩巨魔碎骨者与冻土圆盾劫掠者正面碾压，猛犸骨矛手与雪原霜魇猎手远程穿刺追猎。',
  },
  {
    id: 'formation_v15_blacksail_corsair_boarding_party',
    hostileFactionId: 'blacksail_corsair_syndicate',
    nameZh: '黑帆海盗船长火器混编跳帮团',
    family: 'blacksail_corsair_syndicate',
    biomes: ['river_delta_port', 'subterranean_smuggler_cove', 'coastal_temperate'],
    dayWeight: 48,
    nightWeight: 46,
    // 1 Elite Flintlock Captain + 2 Frontline (Cutlass Boarder + Harpoon Netter) + 2 Ranged/Caster (Swivel Cannoneer + Abyssal Tide Siren)
    coreRoster: [
      'blacksail_flintlock_captain',
      'blacksail_harpoon_netter',
      'blacksail_cutlass_boarder',
      'blacksail_swivel_cannoneer',
      'blacksail_abyssal_tide_siren',
    ],
    reinforcements: ['blacksail_swivel_cannoneer', 'blacksail_abyssal_tide_siren', 'blacksail_cutlass_boarder'],
    tacticalNoteZh: '燧发枪船长指挥战线，黑礁飞爪捕网手与跳帮弯刀水手正面钩网锁敌，扛炮重炮手与暗礁唤潮海妖后排齐射轰杀。',
  },
]);

function isNightTimeContext(timeOfDay) {
  if (typeof timeOfDay === 'number') {
    return timeOfDay >= 19 || timeOfDay < 5;
  }
  const s = String(timeOfDay || 'day').trim().toLowerCase();
  return s === 'night' || s === 'midnight' || s === 'dusk_late' || s === 'nocturnal';
}

export function generateCorrelatedEnemyEncounter(context = {}) {
  const dangerTier = Math.max(1, Math.min(5, Number(context.dangerTier ?? 2)));
  const isNight = isNightTimeContext(context.timeOfDay);
  const timeLabel = isNight ? 'night' : 'day';
  const seedKey = `${context.seed ?? 'enc_seed'}::${context.biome || context.regionId || 'wild'}::T${dangerTier}::${timeLabel}`;
  const rng = createCausalRng(seedKey);

  const { profile: regionProfile } = resolveSettlementProfile({
    settlementId: context.settlementId || context.regionId,
    biome: context.biome,
  });
  const effectiveBiome = String(context.biome || regionProfile.biome).trim().toLowerCase();
  const basePos = resolveSettlementWorldPos(regionProfile.settlementId);

  // Weight formations causally by Biome match + Day/Night ecological shift!
  const weightedFormations = BIOME_SYNERGY_FORMATIONS.map((fm) => {
    const biomeHit = fm.biomes.some((b) => effectiveBiome.includes(b) || b.includes(effectiveBiome));
    const timeW = isNight ? fm.nightWeight : fm.dayWeight;
    const ecoMult = biomeHit ? 3.4 : 0.45;
    // Extra nocturnal boost for Undead & Drow across ALL outdoor regions at night!
    const nightGlobalBoost =
      isNight && (fm.id === 'formation_undead_grave_procession' || fm.id === 'formation_underdark_drow_duergar_raid')
        ? 2.2
        : 1.0;
    return { formation: fm, weight: timeW * ecoMult * nightGlobalBoost };
  });

  const rawExplicitFactionId = context.hostileFactionId ? String(context.hostileFactionId).trim() : null;
  const explicitFactionId = rawExplicitFactionId ? normalizeHostileFactionRosterId(rawExplicitFactionId) : null;
  const factionMatchedFormation = explicitFactionId
    ? BIOME_SYNERGY_FORMATIONS.find((fm) => fm.hostileFactionId === explicitFactionId)
    : null;
  const chosenFormation = factionMatchedFormation || rng.pickWeighted(weightedFormations).formation;

  // Determine tactical squad size from dangerTier or explicit squadSize
  const targetCount = Number.isFinite(Number(context.squadSize)) && Number(context.squadSize) >= 1
    ? Math.max(1, Math.min(10, Math.round(Number(context.squadSize))))
    : (dangerTier <= 1 ? 3 : dangerTier <= 3 ? 4 : dangerTier === 4 ? 5 : 6);
  const variantRoster = [];
  for (let i = 0; i < Math.min(targetCount, chosenFormation.coreRoster.length); i++) {
    variantRoster.push(chosenFormation.coreRoster[i]);
  }
  while (variantRoster.length < targetCount) {
    variantRoster.push(rng.pick(chosenFormation.reinforcements));
  }

  // Tactical 3D Formation Coordinates (Frontline ahead at +Z, Midline flanks, Backline protected at -Z)
  const rowZMap = { frontline: 2.6, midline: 0.2, backline: -2.8 };
  const rowCounts = { frontline: 0, midline: 0, backline: 0 };

  const levelBoost = Math.max(0, dangerTier - 2);
  const hpMult = 0.85 + dangerTier * 0.22;

  const walkYFn = typeof context.getWalkableY === 'function'
    ? context.getWalkableY
    : (typeof context.getHeightAt === 'function' ? context.getHeightAt : null);
  const rawAnchorX = Number.isFinite(Number(context.worldPos?.x ?? context.x))
    ? Number(context.worldPos?.x ?? context.x)
    : basePos.x + 32.5;
  const rawAnchorZ = Number.isFinite(Number(context.worldPos?.z ?? context.z))
    ? Number(context.worldPos?.z ?? context.z)
    : basePos.z + 11.5;
  const safeEncAnchor = resolveSafeActorSpawnPosition(rawAnchorX, rawAnchorZ, {
    macroGraph: context.macroGraph,
    getWalkableY: walkYFn,
    seed: seedKey,
    radius: 1.25,
    existingActors: context.existingActors,
  });
  const placedEnemies = Array.isArray(context.existingActors) ? [...context.existingActors] : [];

  const enemies = variantRoster.map((variantId, idx) => {
    const spec = HOSTILE_HUMANOID_CATALOG[variantId] || HOSTILE_HUMANOID_CATALOG.goblin_raider;
    const fallbackPreset = HEROIC_ARCHETYPE_PRESETS[variantId] || HEROIC_ARCHETYPE_PRESETS.fighter || HEROIC_ARCHETYPE_PRESETS.goblin_raider;
    const preset3D = spec.appearance3D
      ? {
          ...fallbackPreset,
          ...spec.appearance3D,
          headgear: 'none',
          rightHand: 'none',
          leftHand: 'none',
          custom3DKitId: spec.custom3DKitId || variantId,
          mountType: spec.mountType || null,
          isHoveringWraith: Boolean(spec.isHoveringWraith),
          idlePosture: spec.idlePosture || null,
        }
      : fallbackPreset;
    const morphKey = spec.subraceId || spec.raceId;
    const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;
    const stature = spec.statureOverride
      ? { ...spec.statureOverride }
      : (
          ANATOMICAL_STATURE_PROFILES[morphKey] ||
          ANATOMICAL_STATURE_PROFILES[spec.raceId] ||
          ANATOMICAL_STATURE_PROFILES.human
        );

    const row = spec.formationRow || 'frontline';
    const rIdx = rowCounts[row]++;
    const offsetX = (rIdx % 2 === 0 ? 1 : -1) * Math.ceil(rIdx / 2) * 2.1;
    const offsetZ = rowZMap[row] + (rng.nextFloat() - 0.5) * 0.5;

    const level = spec.baseLevel + levelBoost;
    const maxHp = Math.max(8, Math.round(spec.baseHp * hpMult));
    const ac = spec.baseAC + (dangerTier >= 4 ? 1 : 0);
    const maxPoise = Math.round(spec.maxPoise * (0.92 + dangerTier * 0.1));

    // Per-individual stature variance (keep signature colossi 1.32x/1.38x/1.42x close to their iconic silhouette!)
    const varianceSpan = spec.statureOverride ? 0.08 : 0.22;
    const varianceBase = spec.statureOverride ? 0.96 : 0.90;
    const indivHeightMult = Number((varianceBase + rng.nextFloat() * varianceSpan).toFixed(3));
    const indivWidthMult = Number((varianceBase + rng.nextFloat() * varianceSpan).toFixed(3));
    const variedStature = {
      ...stature,
      heightScale: Number((stature.heightScale * indivHeightMult).toFixed(3)),
      widthScale: Number((stature.widthScale * indivWidthMult).toFixed(3)),
      chestDepthScale: Number((stature.chestDepthScale * indivWidthMult).toFixed(3)),
    };
    const facRoster = HOSTILE_FACTION_UNIT_ROSTERS[spec.hostileFactionId || explicitFactionId];
    const warPaintChoices = facRoster?.warPaintPool || [preset3D.warPaintStyle || 'none', 'none'];
    const indivWarPaint = rng.pick(warPaintChoices);
    const indivScarredCloak = preset3D.cape ? rng.nextFloat() < 0.65 : false;
    const indivCape = preset3D.cape
      ? (rng.nextFloat() < 0.18 && !preset3D.metalTorso ? undefined : shadeHexIntLocal(preset3D.cape, 0.88 + rng.nextFloat() * 0.22))
      : undefined;

    const appearanceSpec = {
      archetype: spec.custom3DKitId ? (spec.portraitClassId || 'fighter') : variantId,
      variantId,
      custom3DKitId: spec.custom3DKitId || null,
      mountType: spec.mountType || null,
      isHoveringWraith: Boolean(spec.isHoveringWraith),
      idlePosture: spec.idlePosture || null,
      hostileFactionId: spec.hostileFactionId || chosenFormation.hostileFactionId || null,
      raceId: spec.raceId,
      subraceId: spec.subraceId || null,
      individualHeightMult: indivHeightMult,
      individualWidthMult: indivWidthMult,
      stature: { ...variedStature },
      voxelMorph: {
        ...baseMorph,
        raceId: spec.raceId,
        subraceId: spec.subraceId || null,
        ...variedStature,
        skinHex: preset3D.skin,
        hairHex: preset3D.hair,
      },
      ...preset3D,
      ...(spec.custom3DKitId ? { headgear: 'none', rightHand: 'none', leftHand: 'none' } : {}),
      cape: indivCape,
      scarredCloak: indivScarredCloak,
      warPaintStyle: indivWarPaint,
      seed: `${seedKey}_e${idx}`,
    };

    // Roll correlated loot drops
    const drops = spec.lootPool
      .filter((item) => rng.nextFloat() <= Math.min(0.95, item.dropChance + dangerTier * 0.05))
      .map((item) => ({ id: item.id, name: item.name, quantity: 1 }));
    if (drops.length === 0 && spec.lootPool.length > 0) {
      drops.push({ id: spec.lootPool[0].id, name: spec.lootPool[0].name, quantity: 1 });
    }

    const unitId = `enemy_${variantId}_${idx}_${hashStringFNV1a(seedKey).toString(16).slice(0, 6)}`;
    const portraitDescriptor = {
      id: unitId,
      name: spec.nameZh,
      raceId: spec.raceId,
      subraceId: spec.subraceId || null,
      classId: spec.portraitClassId,
      archetype: variantId,
      hairColor: hexIntToCss(preset3D.hair),
      armorTint: hexIntToCss(preset3D.primary),
      isHostile: true,
    };

    return {
      id: unitId,
      variantId,
      name: idx === 0 || spec.tacticalRole === 'commander' ? spec.nameZh : `${spec.nameZh}·${idx + 1}`,
      nameZh: spec.nameZh,
      nameEn: spec.nameEn,
      family: spec.family,
      faction: 'hostile',
      isHostile: true,
      tacticalRole: spec.tacticalRole,
      squadSlotRole: spec.squadSlotRole || null,
      custom3DKitId: spec.custom3DKitId || null,
      mountType: spec.mountType || null,
      isHoveringWraith: Boolean(spec.isHoveringWraith),
      idlePosture: spec.idlePosture || null,
      formationRow: row,
      // Portrait & Sculptor3D Direct Compatibility
      raceId: spec.raceId,
      subraceId: spec.subraceId || null,
      classId: spec.portraitClassId,
      archetype: variantId,
      hairColor: portraitDescriptor.hairColor,
      armorTint: portraitDescriptor.armorTint,
      portraitDescriptor,
      hostileFactionId: spec.hostileFactionId || chosenFormation.hostileFactionId || null,
      individualHeightMult: indivHeightMult,
      individualWidthMult: indivWidthMult,
      warPaintStyle: indivWarPaint,
      scarredCloak: indivScarredCloak,
      stature: { ...variedStature },
      appearanceSpec,
      // Full D&D 5e Combat Engine Stats, Weaknesses & Poise
      level,
      cr: Number((level * 0.5).toFixed(1)),
      hp: maxHp,
      maxHp,
      tempHp: 0,
      baseAC: ac,
      ac,
      maxPoise,
      poise: maxPoise,
      baseMoveSpeed: spec.moveSpeed,
      moveRemaining: spec.moveSpeed,
      action: 1,
      bonusAction: 1,
      reaction: 1,
      abilities: { ...spec.abilities },
      proficiencyBonus: 2 + Math.floor((level - 1) / 4),
      weaknesses: [...spec.weaknesses],
      vulnerabilities: [...spec.weaknesses],
      resistances: [...spec.resistances],
      knownActions: spec.skills.map((s) => s.id),
      skills: spec.skills.map((s) => ({ ...s })),
      drops,
      lootDrops: drops,
      conditions: [],
      ...(() => {
        const capRad = resolveActorCapsuleRadius(variantId, stature);
        const safeEnemyPos = resolveSafeActorSpawnPosition(
          safeEncAnchor.x + offsetX,
          safeEncAnchor.z + offsetZ,
          {
            macroGraph: context.macroGraph,
            getWalkableY: walkYFn,
            seed: seedKey,
            radius: capRad,
            existingActors: placedEnemies,
            initialAngle: idx * 1.31,
          }
        );
        const posObj = { x: safeEnemyPos.x, y: safeEnemyPos.y, z: safeEnemyPos.z };
        placedEnemies.push({ x: posObj.x, y: posObj.y, z: posObj.z, radius: capRad });
        return {
          radius: capRad,
          capsuleRadius: capRad,
          position: posObj,
          worldPos: { ...posObj },
        };
      })(),
    };
  });

  return {
    encounterId: `enc_${chosenFormation.id}_${hashStringFNV1a(seedKey).toString(16).slice(0, 8)}`,
    hostileFactionId: chosenFormation.hostileFactionId || explicitFactionId || null,
    formationId: chosenFormation.id,
    formationNameZh: chosenFormation.nameZh,
    family: chosenFormation.family,
    biome: effectiveBiome,
    regionId: regionProfile.settlementId,
    regionNameZh: regionProfile.nameZh,
    dangerTier,
    timeOfDay: timeLabel,
    isNocturnalSurge: isNight && (chosenFormation.family === 'undead_zealot' || chosenFormation.id === 'formation_underdark_drow_duergar_raid'),
    tacticalNoteZh: chosenFormation.tacticalNoteZh,
    enemyCount: enemies.length,
    enemies,
    units: enemies,
  };
}

function shadeHexIntLocal(hex, mul) {
  const h = Number(hex || 0);
  const r = Math.max(0, Math.min(255, Math.round(((h >>> 16) & 0xff) * mul)));
  const g = Math.max(0, Math.min(255, Math.round(((h >>> 8) & 0xff) * mul)));
  const b = Math.max(0, Math.min(255, Math.round((h & 0xff) * mul)));
  return (r << 16) | (g << 8) | b;
}

/**
 * Generates a dedicated patrol/garrison squad for any of the 5 Major Hostile Factions:
 *   - 'cinder_crown_cult'
 *   - 'redfang_orc_horde'
 *   - 'sunken_bell_scourge'
 *   - 'frostbone_giant_clan'
 *   - 'blacksail_corsair_syndicate'
 */
export function generateHostileFactionPatrolSquad(hostileFactionId = 'cinder_crown_cult', context = {}) {
  const normId = normalizeHostileFactionRosterId(hostileFactionId) || 'cinder_crown_cult';
  const enc = generateCorrelatedEnemyEncounter({
    ...context,
    hostileFactionId: normId,
    dangerTier: context.dangerTier ?? 3,
  });
  enc.macroFactionId = HOSTILE_FACTION_UNIT_ROSTERS[normId]?.macroFactionId || hostileFactionId;
  return enc;
}

/**
 * Causally anchors the 5 Major Hostile Faction Patrol Squads (Cinder Cult Zealots, Redfang Orc Warg-Raiders,
 * Sunken Bell Skeletal Guards, Frostbone Ice Trolls, and Blacksail Pirate Flintlock Gunners) to MacroWorldGraph's
 * 5 Dark Domains & coastal reef coves, guaranteeing 100% dry, lava-free, above-sea-level perimeter patrol loops.
 */
export function generateHostileDomainFrontierPatrols(context = {}) {
  const seed = String(context.seed || 'cinder_crown_v15_hostile_domain_patrols');
  const macroGraph = context.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof context.getWalkableY === 'function'
    ? context.getWalkableY
    : (typeof context.getHeightAt === 'function' ? context.getHeightAt : null);
  const extraObstacles = Array.isArray(context.extraObstacles) ? context.extraObstacles : null;
  const placed = Array.isArray(context.existingActors) ? [...context.existingActors] : [];
  const squadsPerDomain = Math.max(1, Number(context.squadsPerDomain ?? 2));

  const domains = typeof macroGraph?.getHostileFactionDomains === 'function'
    ? macroGraph.getHostileFactionDomains()
    : Array.isArray(macroGraph?.hostileFactionDomains)
      ? macroGraph.hostileFactionDomains
      : [];

  const domainBiomeMap = {
    cinder_crown_cult: 'volcanic_ash_sanctum',
    redfang_orc_horde: 'fortified_canyon_pass',
    sunken_bell_scourge: 'misty_fen_abbey',
    frostbone_giant_clan: 'alpine_snow_crags',
    blacksail_corsair_syndicate: 'coastal_temperate',
  };

  const findDryPerimeterPoint = (cx, cz, baseR, startAng, searchMaxMult = 1.65) => {
    const checkOpts = {
      macroGraph,
      getWalkableY,
      extraObstacles,
      radius: LARGE_HUMANOID_CAPSULE_RADIUS_M,
      existingActors: placed,
      enforceAboveSeaLevel: true,
      maxSlopeDelta: 0.72,
    };
    const radialMults = [0.78, 0.92, 0.64, 1.06, 1.22, 1.38, searchMaxMult];
    for (let aStep = 0; aStep < 24; aStep++) {
      const ang = startAng + (aStep % 2 === 0 ? 1 : -1) * Math.ceil(aStep / 2) * (Math.PI / 12);
      for (let rIdx = 0; rIdx < radialMults.length; rIdx++) {
        const rad = baseR * radialMults[rIdx];
        const px = Number((cx + Math.cos(ang) * rad).toFixed(2));
        const pz = Number((cz + Math.sin(ang) * rad).toFixed(2));
        if (Math.abs(px) > EXPANDED_CONTINENT_ACTOR_BOUND_M - 16 || Math.abs(pz) > EXPANDED_CONTINENT_ACTOR_BOUND_M - 16) {
          continue;
        }
        if (!isActorPositionBlocked(px, pz, checkOpts)) {
          const t = sampleGroundAndSlopeAt(macroGraph, px, pz, getWalkableY);
          if (!t.isLavaBlocked && !t.isWaterBlocked && t.walkableY >= SEA_LEVEL_Y) {
            return { x: px, y: Number(t.walkableY.toFixed(2)), z: pz, angle: ang, radius: rad };
          }
        }
      }
    }
    // Coastal Blacksail Cove fallback: scan specifically northward (-Z) onto the dry sea-cliff headland / beach
    for (let dNorth = 25; dNorth <= 260; dNorth += 15) {
      for (const latX of [0, -28, 28, -56, 56]) {
        const px = Number((cx + latX).toFixed(2));
        const pz = Number((cz - dNorth).toFixed(2));
        if (!isActorPositionBlocked(px, pz, checkOpts)) {
          const t = sampleGroundAndSlopeAt(macroGraph, px, pz, getWalkableY);
          if (!t.isLavaBlocked && !t.isWaterBlocked && t.walkableY >= SEA_LEVEL_Y) {
            return { x: px, y: Number(t.walkableY.toFixed(2)), z: pz, angle: -Math.PI * 0.5, radius: dNorth };
          }
        }
      }
    }
    return null;
  };

  const squads = [];
  const allPatrolUnits = [];

  for (let dIdx = 0; dIdx < domains.length; dIdx++) {
    const dom = domains[dIdx];
    const normFac = normalizeHostileFactionRosterId(dom.factionId || dom.id) || 'cinder_crown_cult';
    const isPirate = normFac === 'blacksail_corsair_syndicate';
    const domR = Number(dom.radius || 128.0);
    const biome = domainBiomeMap[normFac] || 'fortified_canyon_pass';
    const dangerTier = normFac === 'cinder_crown_cult' ? 5 : normFac === 'frostbone_giant_clan' ? 4 : 3;

    for (let sIdx = 0; sIdx < squadsPerDomain; sIdx++) {
      // Bias pirate patrols toward landward/alongshore reef bluffs (-Z), and inland factions toward center-facing roads
      const toOriginAng = Math.atan2(-dom.z, -dom.x);
      const baseAng = isPirate
        ? (-Math.PI * 0.5 + (sIdx - 0.5) * 0.72)
        : (toOriginAng + (sIdx - (squadsPerDomain - 1) * 0.5) * 0.95);

      const wp0 = findDryPerimeterPoint(dom.x, dom.z, domR * 0.84, baseAng, isPirate ? 1.95 : 1.55);
      if (!wp0) continue;
      const wp1 = findDryPerimeterPoint(dom.x, dom.z, wp0.radius, wp0.angle + 0.22, isPirate ? 1.95 : 1.55) || wp0;
      const wp2 = findDryPerimeterPoint(dom.x, dom.z, wp0.radius, wp0.angle - 0.22, isPirate ? 1.95 : 1.55) || wp0;
      const loopWps = [
        { x: wp0.x, z: wp0.z },
        { x: wp1.x, z: wp1.z },
        { x: wp2.x, z: wp2.z },
      ];

      const squadSizeForPatrol = (sIdx % 2 === 0) ? 5 : 4;
      const squad = generateHostileFactionPatrolSquad(dom.factionId || normFac, {
        seed: `${seed}::${dom.id}::sq${sIdx}`,
        biome,
        dangerTier,
        squadSize: squadSizeForPatrol,
        worldPos: { x: wp0.x, z: wp0.z },
        macroGraph,
        getWalkableY,
        existingActors: placed,
      });
      squad.tacticalComposition = {
        eliteLeaderCount: squad.enemies.filter((u) => u.tacticalRole?.includes('commander') || u.tacticalRole?.includes('caster')).length,
        frontlineCount: squad.enemies.filter((u) => u.formationRow === 'frontline').length,
        rangedOrMobileCount: squad.enemies.filter((u) => u.formationRow !== 'frontline').length,
      };

      squad.domainId = dom.id;
      squad.macroFactionId = dom.factionId;
      squad.domainNameZh = dom.nameZh;
      squad.strongholdNameZh = dom.strongholdNameZh || dom.nameZh;
      squad.patrolCenter = { x: wp0.x, y: wp0.y, z: wp0.z };
      squad.patrolWaypoints = loopWps;

      const isWargSquad = normFac === 'redfang_orc_horde';
      for (let uIdx = 0; uIdx < squad.enemies.length; uIdx++) {
        const unit = squad.enemies[uIdx];
        // Verify each individual member is also strictly >= SEA_LEVEL_Y and dry
        if (unit.worldPos.y < SEA_LEVEL_Y) {
          unit.worldPos.x = wp0.x;
          unit.worldPos.y = wp0.y;
          unit.worldPos.z = wp0.z;
          unit.position.x = wp0.x;
          unit.position.y = wp0.y;
          unit.position.z = wp0.z;
        }
        unit.domainId = dom.id;
        unit.macroFactionId = dom.factionId;
        unit.behaviorMode = 'hostile_border_patrol';
        unit.patrolWaypoints = loopWps;
        const isMountedWargUnit = unit.variantId === 'redfang_goblin_warg_lancer' || unit.appearanceSpec?.mountType === 'dire_warg';
        unit.patrolSpeed = isMountedWargUnit ? 2.05 : 1.48;
        if (uIdx > 0 && squad.enemies[0]) {
          unit.formationLeaderId = squad.enemies[0].id;
          unit.formationLateralM = ((uIdx % 2 === 0 ? 1 : -1) * (1.35 + Math.floor((uIdx - 1) / 2) * 0.85));
          unit.formationBackM = -1.25 - Math.floor((uIdx - 1) / 2) * 1.35;
        }
        if (isMountedWargUnit) {
          unit.mountArchetype = 'dire_warg';
          unit.roleTag = 'redfang_warg_rider';
        }
        placed.push(unit);
        allPatrolUnits.push(unit);
      }
      squads.push(squad);
    }
  }

  return {
    squads,
    units: allPatrolUnits,
  };
}

export const ROYAL_KINGDOM_ROAD_PATROL_PROFILES = Object.freeze([
  Object.freeze({
    polityId: 'morningstar',
    reputationFactionId: 'kingdom_morningstar',
    polityNameZh: '晨星王国',
    squadTitleZh: '晨星王室银枪骑步巡逻队',
    settlementId: 'anchor_high_town',
    captainRole: 'silver_royal_guard',
    footmanRole: 'elite_garrison_patrol',
    scoutRole: 'crag_ranger',
    targetHostileFaction: 'cinder_crown_cult',
    fallbackOrigin: { x: 245, z: -225 },
  }),
  Object.freeze({
    polityId: 'copperanvil',
    reputationFactionId: 'commonwealth_copperanvil',
    polityNameZh: '铜砧矮人山国',
    squadTitleZh: '铜砧重甲铁卫骑步巡逻队',
    settlementId: 'settlement_copperanvil_hold',
    captainRole: 'inquisitor_justiciar',
    footmanRole: 'garrison_guard',
    scoutRole: 'crag_ranger',
    targetHostileFaction: 'frostbone_giant_clan',
    fallbackOrigin: { x: -290, z: -480 },
  }),
  Object.freeze({
    polityId: 'emerald_bough',
    reputationFactionId: 'concord_emerald_bough',
    polityNameZh: '翠枝森境盟邦',
    squadTitleZh: '翠枝圣林游侠骑步巡逻队',
    settlementId: 'settlement_emerald_grove',
    captainRole: 'silver_royal_guard',
    footmanRole: 'crag_ranger',
    scoutRole: 'druid_keeper',
    targetHostileFaction: 'sunken_bell_scourge',
    fallbackOrigin: { x: -110, z: 315 },
  }),
  Object.freeze({
    polityId: 'ironthorn',
    reputationFactionId: 'marches_ironthorn',
    polityNameZh: '铁棘边疆侯国',
    squadTitleZh: '铁棘赤铠龙骑巡逻队',
    settlementId: 'dungeon_ironthorn_tollgate',
    captainRole: 'elite_garrison_patrol',
    footmanRole: 'garrison_guard',
    scoutRole: 'crag_ranger',
    targetHostileFaction: 'redfang_orc_horde',
    fallbackOrigin: { x: -460, z: 120 },
  }),
]);

export const NEUTRAL_ALLIANCE_ESCORT_PROFILES = Object.freeze([
  Object.freeze({
    enclaveFactionId: 'chile_steppe_nomads',
    reputationFactionId: 'chile_steppe_nomads',
    factionNameZh: '敕勒草原游牧部族',
    squadTitleZh: '敕勒金帐鹰猎护镖武士队',
    leadRole: 'chile_nomad_falconer',
    guardRole: 'chile_nomad_falconer',
    merchantRole: 'highland_camel_caravaneer',
    includeEscortCamel: true,
    targetHostileFaction: 'redfang_orc_horde',
    fallbackOrigin: { x: -580, z: 190 },
  }),
  Object.freeze({
    enclaveFactionId: 'greysail_freeport_league',
    reputationFactionId: 'greysail_freeport_league',
    factionNameZh: '灰帆自由港贸易同盟',
    squadTitleZh: '灰帆自由港重戟护镖武士队',
    leadRole: 'greysail_mercenary_halberdier',
    guardRole: 'greysail_mercenary_halberdier',
    merchantRole: 'greysail_freeport_magnate',
    includeEscortCamel: false,
    targetHostileFaction: 'blacksail_corsair_syndicate',
    fallbackOrigin: { x: 185, z: 615 },
  }),
  Object.freeze({
    enclaveFactionId: 'cloudpeak_ascetic_monastery',
    reputationFactionId: 'cloudpeak_ascetic_monastery',
    factionNameZh: '云顶断崖苦修僧院',
    squadTitleZh: '云顶金刚武僧护道巡行队',
    leadRole: 'cloudpeak_bell_martial_monk',
    guardRole: 'cloudpeak_bell_martial_monk',
    merchantRole: 'cloudpeak_ascetic_friar',
    includeEscortCamel: false,
    targetHostileFaction: 'frostbone_giant_clan',
    fallbackOrigin: { x: 195, z: -660 },
  }),
  Object.freeze({
    enclaveFactionId: 'mithril_archaeology_expedition',
    reputationFactionId: 'mithril_archaeology_expedition',
    factionNameZh: '秘银古遗迹考古学会',
    squadTitleZh: '秘银学会发条重卫护镖队',
    leadRole: 'mithril_clockwork_artificer',
    guardRole: 'mithril_clockwork_artificer',
    merchantRole: 'highland_camel_caravaneer',
    includeEscortCamel: true,
    targetHostileFaction: 'cinder_crown_cult',
    fallbackOrigin: { x: 585, z: -320 },
  }),
]);

/**
 * Spawns cross-polity Four-Kingdom Royal Mounted & Foot Patrol Squads and Neutral Alliance
 * Caravan Escort Warrior Squads along dry connected roads and frontier approaches near the
 * 5 Hostile Faction Patrol Squads so dynamic road standoffs & skirmishes emerge naturally.
 */
export function generateRoyalAndNeutralRoadPatrols(context = {}) {
  const seed = String(context.seed || 'cinder_crown_v17_road_patrols');
  const macroGraph = context.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof context.getWalkableY === 'function'
    ? context.getWalkableY
    : (typeof context.getHeightAt === 'function' ? context.getHeightAt : null);
  const extraObstacles = Array.isArray(context.extraObstacles) ? context.extraObstacles : null;
  const placed = Array.isArray(context.existingActors) ? [...context.existingActors] : [];
  const hostileSquads = Array.isArray(context.hostileSquads) ? context.hostileSquads : [];

  const solveDryRoadRouteNearFrontier = (fallbackPos, targetHostileFac, squadIdx) => {
    let matchedHostile = null;
    for (let i = 0; i < hostileSquads.length; i++) {
      const h = hostileSquads[i];
      const norm = normalizeHostileFactionRosterId(h.macroFactionId || h.hostileFactionId || h.domainId);
      if (norm === targetHostileFac) {
        if (!matchedHostile || (squadIdx % 2 === 1)) {
          matchedHostile = h;
          if (i % 2 === (squadIdx % 2)) break;
        }
      }
    }

    let startRawX = fallbackPos.x;
    let startRawZ = fallbackPos.z;
    let endRawX = fallbackPos.x + 24;
    let endRawZ = fallbackPos.z + 18;

    if (matchedHostile?.patrolCenter) {
      const hx = Number(matchedHostile.patrolCenter.x);
      const hz = Number(matchedHostile.patrolCenter.z);
      const toCenterAng = Math.atan2(-hz, -hx) + ((squadIdx % 3) - 1) * 0.22;
      // Start ~24m-29m landward/center-ward along the frontier road approach, with turnaround at ~15m!
      startRawX = hx + Math.cos(toCenterAng) * 26.5;
      startRawZ = hz + Math.sin(toCenterAng) * 26.5;
      endRawX = hx + Math.cos(toCenterAng) * 14.5;
      endRawZ = hz + Math.sin(toCenterAng) * 14.5;

      if (typeof macroGraph?.queryRoadAt === 'function') {
        const rd = macroGraph.queryRoadAt(startRawX, startRawZ);
        if (rd && Number.isFinite(rd.closestPoint?.x) && Math.hypot(rd.closestPoint.x - hx, rd.closestPoint.z - hz) <= 34.0) {
          startRawX = rd.closestPoint.x;
          startRawZ = rd.closestPoint.z;
        }
      }
    }

    const wpStart = resolveSafeActorSpawnPosition(startRawX, startRawZ, {
      macroGraph,
      getWalkableY,
      extraObstacles,
      radius: POST_STEED_CAPSULE_RADIUS_M,
      existingActors: placed,
      enforceAboveSeaLevel: true,
      seed: `${seed}::route_start::${squadIdx}`,
    });
    const wpMid = resolveSafeActorSpawnPosition((startRawX + endRawX) * 0.5, (startRawZ + endRawZ) * 0.5, {
      macroGraph,
      getWalkableY,
      extraObstacles,
      radius: POST_STEED_CAPSULE_RADIUS_M,
      existingActors: null,
      enforceAboveSeaLevel: true,
      seed: `${seed}::route_mid::${squadIdx}`,
    });
    const wpTurn = resolveSafeActorSpawnPosition(endRawX, endRawZ, {
      macroGraph,
      getWalkableY,
      extraObstacles,
      radius: POST_STEED_CAPSULE_RADIUS_M,
      existingActors: null,
      enforceAboveSeaLevel: true,
      seed: `${seed}::route_turn::${squadIdx}`,
    });

    return {
      wpStart,
      waypoints: [
        { x: wpStart.x, z: wpStart.z },
        { x: wpMid.x, z: wpMid.z },
        { x: wpTurn.x, z: wpTurn.z },
      ],
      matchedHostileId: matchedHostile?.encounterId || matchedHostile?.domainId || null,
    };
  };

  const royalPatrolSquads = [];
  const neutralEscortSquads = [];
  const allFriendlyPatrolUnits = [];
  const escortPackCamels = [];

  // 1. Spawn Four-Kingdom Royal Mounted & Foot Patrol Squads
  for (let rIdx = 0; rIdx < ROYAL_KINGDOM_ROAD_PATROL_PROFILES.length; rIdx++) {
    const prof = ROYAL_KINGDOM_ROAD_PATROL_PROFILES[rIdx];
    const route = solveDryRoadRouteNearFrontier(prof.fallbackOrigin, prof.targetHostileFaction, rIdx * 2);
    const squadId = `royal_road_patrol_${prof.polityId}_${rIdx + 1}`;
    const roleRoster = [prof.captainRole, prof.footmanRole, prof.footmanRole, prof.scoutRole];
    const members = [];

    for (let uIdx = 0; uIdx < roleRoster.length; uIdx++) {
      const isMountedCaptain = uIdx === 0;
      const unit = generateCorrelatedNpc({
        actorId: `${squadId}_u${uIdx + 1}`,
        settlementId: prof.settlementId,
        polityId: prof.polityId,
        settlementScale: 'grand_city',
        developmentTier: 'high_planned',
        roleHint: roleRoster[uIdx],
        seed: `${seed}::${squadId}::${uIdx}`,
        index: uIdx,
        worldPos: {
          x: route.wpStart.x + (uIdx === 0 ? 0 : ((uIdx % 2 === 0 ? 1 : -1) * 1.4)),
          z: route.wpStart.z - uIdx * 1.35,
        },
        patrolWaypoints: route.waypoints,
        macroGraph,
        getWalkableY,
        extraObstacles,
        existingActors: placed,
      });

      unit.isRoyalRoadPatrol = true;
      unit.patrolAlignment = 'friendly';
      unit.patrolSquadId = squadId;
      unit.reputationFactionId = prof.reputationFactionId;
      unit.patrolRoleId = isMountedCaptain ? 'royal_mounted_patrol_captain' : 'royal_foot_patrol_guard';
      unit.behaviorMode = 'royal_highway_patrol';
      unit.patrolSpeed = isMountedCaptain ? 1.72 : 1.66;
      if (isMountedCaptain) {
        unit.isMountedPatrolCaptain = true;
        unit.mountArchetype = 'royal_barded_warhorse';
        unit.title = `${prof.polityNameZh}皇家骑巡队长`;
        unit.fullDisplayTitle = `${unit.title}·${unit.name}`;
        if (unit.appearanceSpec) {
          unit.appearanceSpec.mountType = 'armored_warhorse';
        }
      } else if (members[0]) {
        unit.formationLeaderId = members[0].id;
        unit.formationLateralM = (uIdx % 2 === 0 ? 1 : -1) * 1.45;
        unit.formationBackM = -1.45 - Math.floor((uIdx - 1) / 2) * 1.45;
      }

      placed.push(unit);
      members.push(unit);
      allFriendlyPatrolUnits.push(unit);
    }

    royalPatrolSquads.push({
      squadId,
      squadType: 'royal_road_patrol',
      polityId: prof.polityId,
      reputationFactionId: prof.reputationFactionId,
      polityNameZh: prof.polityNameZh,
      factionNameZh: prof.polityNameZh,
      squadTitleZh: prof.squadTitleZh,
      targetHostileFaction: prof.targetHostileFaction,
      patrolCenter: { x: route.wpStart.x, y: route.wpStart.y, z: route.wpStart.z },
      patrolWaypoints: route.waypoints,
      hasMountedCaptain: true,
      members,
    });
  }

  // 2. Spawn Neutral Alliance Caravan Escort Warrior Squads
  for (let nIdx = 0; nIdx < NEUTRAL_ALLIANCE_ESCORT_PROFILES.length; nIdx++) {
    const prof = NEUTRAL_ALLIANCE_ESCORT_PROFILES[nIdx];
    const route = solveDryRoadRouteNearFrontier(prof.fallbackOrigin, prof.targetHostileFaction, nIdx * 2 + 1);
    const squadId = `neutral_caravan_escort_${prof.enclaveFactionId}_${nIdx + 1}`;
    const roles = [prof.leadRole, prof.guardRole, prof.merchantRole];
    const members = [];

    for (let uIdx = 0; uIdx < roles.length; uIdx++) {
      const tpl = NEUTRAL_ENCLAVE_INHABITANT_CATALOG[roles[uIdx]] || NEUTRAL_ENCLAVE_INHABITANT_CATALOG.greysail_mercenary_halberdier;
      const capRad = resolveActorCapsuleRadius(tpl.roleId, tpl.stature);
      const safeU = resolveSafeActorSpawnPosition(
        route.wpStart.x + (uIdx === 0 ? 0 : (uIdx === 1 ? 1.45 : -1.45)),
        route.wpStart.z - uIdx * 1.35,
        {
          macroGraph,
          getWalkableY,
          extraObstacles,
          radius: capRad,
          existingActors: placed,
          enforceAboveSeaLevel: true,
          seed: `${seed}::${squadId}::u${uIdx}`,
        }
      );

      const rng = createCausalRng(`${seed}::${squadId}::name${uIdx}`);
      const lex = RACIAL_NAME_LEXICON[tpl.raceId] || RACIAL_NAME_LEXICON.human;
      const given = rng.pick(lex.given);
      const surname = rng.pick(tpl.raceId === 'human' ? lex.surnamesRiver : lex.surnames);
      const fullNameZh = `${given}·${surname}`;
      const morphKey = (tpl.subraceId && CANONICAL_RACE_MORPHS[tpl.subraceId]) ? tpl.subraceId : tpl.raceId;
      const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;

      const actorId = `${squadId}_m${uIdx + 1}`;
      const escortUnit = {
        id: actorId,
        enclaveFactionId: prof.enclaveFactionId,
        reputationFactionId: prof.reputationFactionId,
        factionId: prof.enclaveFactionId,
        factionNameZh: prof.factionNameZh,
        isNeutralEnclaveInhabitant: true,
        isNeutralCaravanEscort: true,
        isHostile: false,
        patrolAlignment: 'friendly',
        patrolSquadId: squadId,
        roleId: tpl.roleId,
        occupationId: tpl.roleId,
        patrolRoleId: uIdx < 2 ? 'neutral_escort_warrior' : 'escorted_caravan_master',
        name: fullNameZh,
        title: uIdx < 2 ? `${prof.factionNameZh}护镖武士` : tpl.nameZh,
        fullDisplayTitle: `${prof.squadTitleZh}·${fullNameZh}`,
        raceId: tpl.raceId,
        subraceId: tpl.subraceId || null,
        classId: tpl.portraitClassId,
        archetype: tpl.portraitClassId,
        custom3DKitId: tpl.custom3DKitId,
        stature: { ...tpl.stature },
        appearanceSpec: {
          archetype: tpl.portraitClassId,
          roleId: tpl.roleId,
          custom3DKitId: tpl.custom3DKitId,
          raceId: tpl.raceId,
          subraceId: tpl.subraceId || null,
          stature: { ...tpl.stature },
          voxelMorph: {
            ...baseMorph,
            ...tpl.stature,
            skinHex: tpl.appearance3D.skin,
            hairHex: tpl.appearance3D.hair,
          },
          ...tpl.appearance3D,
          headgear: 'none',
          rightHand: 'none',
          leftHand: 'none',
        },
        behaviorMode: 'neutral_caravan_escort_patrol',
        patrolWaypoints: route.waypoints,
        patrolSpeed: 1.56,
        radius: capRad,
        capsuleRadius: capRad,
        position: { x: safeU.x, y: safeU.y, z: safeU.z },
        worldPos: { x: safeU.x, y: safeU.y, z: safeU.z },
      };

      if (uIdx > 0 && members[0]) {
        escortUnit.formationLeaderId = members[0].id;
        escortUnit.formationLateralM = uIdx === 1 ? 1.45 : -1.45;
        escortUnit.formationBackM = -1.4 - uIdx * 0.65;
      }

      placed.push(escortUnit);
      members.push(escortUnit);
      allFriendlyPatrolUnits.push(escortUnit);
    }

    if (prof.includeEscortCamel && members[0]) {
      const safeCamel = resolveSafeActorSpawnPosition(route.wpStart.x, route.wpStart.z - 3.2, {
        macroGraph,
        getWalkableY,
        extraObstacles,
        radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
        existingActors: placed,
        enforceAboveSeaLevel: true,
        seed: `${seed}::${squadId}::camel`,
      });
      const camelObj = {
        id: `${squadId}_pack_camel`,
        name: `${prof.factionNameZh}护镖双峰驮驼`,
        enclaveFactionId: prof.enclaveFactionId,
        factionId: prof.enclaveFactionId,
        archetype: 'bactrian_pack_camel',
        isPackCamel: true,
        isBactrianPackCamel: true,
        patrolSquadId: squadId,
        patrolAlignment: 'friendly',
        formationLeaderId: members[0].id,
        formationLateralM: 0,
        formationBackM: -3.2,
        patrolSpeed: 1.56,
        radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
        capsuleRadius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
        position: { x: safeCamel.x, y: safeCamel.y, z: safeCamel.z },
        worldPos: { x: safeCamel.x, y: safeCamel.y, z: safeCamel.z },
      };
      placed.push(camelObj);
      escortPackCamels.push(camelObj);
    }

    neutralEscortSquads.push({
      squadId,
      squadType: 'neutral_caravan_escort',
      enclaveFactionId: prof.enclaveFactionId,
      reputationFactionId: prof.reputationFactionId,
      factionNameZh: prof.factionNameZh,
      squadTitleZh: prof.squadTitleZh,
      targetHostileFaction: prof.targetHostileFaction,
      patrolCenter: { x: route.wpStart.x, y: route.wpStart.y, z: route.wpStart.z },
      patrolWaypoints: route.waypoints,
      members,
    });
  }

  return {
    royalPatrolSquads,
    neutralEscortSquads,
    allFriendlyPatrolSquads: [...royalPatrolSquads, ...neutralEscortSquads],
    units: allFriendlyPatrolUnits,
    escortPackCamels,
  };
}

/* ============================================================================
 * 8. Task 3: One-Click 18-Settlement & Ancient-Road Continent Ecosystem Table
 * ========================================================================== */

const ANCIENT_ROAD_CORRIDORS = Object.freeze([
  { roadId: 'road_mill_to_ironthorn', nameZh: '碎石驿至铁棘税卡商道', settlementId: 'dungeon_ironthorn_tollgate', biome: 'fortified_canyon_pass', dangerTier: 2 },
  { roadId: 'road_ironthorn_to_crowncrag', nameZh: '铁棘税卡至鸦冠南门大道', settlementId: 'anchor_high_town', biome: 'highland_walled_city', dangerTier: 2 },
  { roadId: 'road_broken_span_gorge', nameZh: '断桥峡谷地精劫道线', settlementId: 'anchor_goblin_watch', biome: 'rugged_canyon_bridge', dangerTier: 2 },
  { roadId: 'road_copperanvil_ore_trail', nameZh: '铜砧至寒铁深井运矿山道', settlementId: 'dungeon_coldiron_delve', biome: 'deep_subterranean_mine', dangerTier: 3 },
  { roadId: 'road_greyhaven_smuggler_waterway', nameZh: '灰港至黑帆溶洞暗河航道', settlementId: 'dungeon_blackwake_cove', biome: 'subterranean_smuggler_cove', dangerTier: 3 },
  { roadId: 'road_sunken_abbey_fen_causeway', nameZh: '沉钟修道院迷雾沼泽栈道', settlementId: 'anchor_sunken_abbey', biome: 'misty_fen_abbey', dangerTier: 3 },
  { roadId: 'road_emerald_to_quicksilver_sluice', nameZh: '翠环圣林至排污暗渠林道', settlementId: 'dungeon_quicksilver_sluice', biome: 'toxic_ruined_aqueduct', dangerTier: 3 },
  { roadId: 'road_frostpine_blizzard_pass', nameZh: '霜松北峡风雪山口古道', settlementId: 'settlement_frostpine_outpost', biome: 'alpine_snow_crags', dangerTier: 4 },
  { roadId: 'road_myconid_sinkhole_rim', nameZh: '幽暗天坑地底裂隙边缘小径', settlementId: 'settlement_myconid_grotto', biome: 'underdark_fungal_sinkhole', dangerTier: 4 },
  { roadId: 'road_starfall_cliff_switchback', nameZh: '星陨断崖盘山观星古径', settlementId: 'settlement_starfall_observatory', biome: 'astral_cliff_peaks', dangerTier: 3 },
  { roadId: 'road_ashfinger_defector_trail', nameZh: '灰指废矿焦岩暗径', settlementId: 'settlement_cinder_safehouse', biome: 'ash_abandoned_mine', dangerTier: 4 },
  { roadId: 'road_abyss_sanctum_siege_approach', nameZh: '裂冠深渊圣堂外环焦土大道', settlementId: 'anchor_abyss_cathedral', biome: 'volcanic_ash_sanctum', dangerTier: 5 },
]);

/* ============================================================================
 * 7B. V13 Scale-Adaptive Urban Street/Plaza Crowd, Dual Silver Guard Patrols,
 *     Conversing Plaza Citizens & Camel/Carriage Caravan Formation Generator
 * ========================================================================== */

export const SETTLEMENT_SCALE_CROWD_BLUEPRINTS = Object.freeze({
  village: Object.freeze({
    scale: 'village',
    labelZh: '乡野小村落',
    defaultHumanoidCount: 8,
    guardPairCount: 0,
    conversingPairCount: 1,
    packCamelCount: 0,
    caravanWagonCount: 0,
    signatureRoles: Object.freeze([
      'farmer',
      'village_shepherd',
      'village_woodcutter',
      'village_hunter',
      'farmer',
      'village_woodcutter',
      'village_shepherd',
      'farmer',
    ]),
  }),
  market_town: Object.freeze({
    scale: 'market_town',
    labelZh: '繁华商贸集镇',
    defaultHumanoidCount: 14,
    guardPairCount: 1,
    conversingPairCount: 2,
    packCamelCount: 1,
    caravanWagonCount: 1,
    signatureRoles: Object.freeze([
      'merchant',
      'blacksmith',
      'caravan_trader',
      'apothecary',
      'innkeeper',
      'tavern_chef',
      'merchant',
      'blacksmith',
      'royal_citizen',
      'merchant',
      'garrison_guard',
      'garrison_guard',
      'royal_citizen',
      'apothecary',
    ]),
  }),
  grand_city: Object.freeze({
    scale: 'grand_city',
    labelZh: '大型王都与重镇',
    defaultHumanoidCount: 24,
    guardPairCount: 2,
    conversingPairCount: 3,
    packCamelCount: 2,
    caravanWagonCount: 1,
    signatureRoles: Object.freeze([
      'silver_royal_guard',
      'silver_royal_guard',
      'silver_royal_guard',
      'silver_royal_guard',
      'promenade_noble',
      'noble_magnate',
      'promenade_noble',
      'academy_arcanist',
      'academy_arcanist',
      'monastic_scholar',
      'monastic_scholar',
      'royal_minstrel',
      'royal_minstrel',
      'caravan_trader',
      'royal_citizen',
      'royal_citizen',
      'royal_citizen',
      'royal_citizen',
      'royal_citizen',
      'royal_citizen',
      'merchant',
      'blacksmith',
      'guild_receptionist',
      'royal_citizen',
    ]),
  }),
});

/**
 * Extracts verified, obstacle-cleared street & central plaza stroll corridors in world space
 * for any procedural settlement spec or canonical/custom coordinate center `(cx, cz)`.
 */
export function extractSettlementWalkCorridors(settlementSpec = null, centerPos = { x: 0, y: 6, z: 0 }, scale = 'village') {
  const cx = Number(settlementSpec?.worldPos?.x ?? centerPos.x ?? 0);
  const cz = Number(settlementSpec?.worldPos?.z ?? centerPos.z ?? 0);
  const mainAvenues = [];
  const ringBoulevards = [];
  const plazaAprons = [];

  const shrinkCorridor = (id, minX, maxX, minZ, maxZ, margin = 0.68, tag = 'avenue') => {
    const sx0 = cx + minX + margin;
    const sx1 = cx + maxX - margin;
    const sz0 = cz + minZ + margin;
    const sz1 = cz + maxZ - margin;
    if (sx1 <= sx0 + 0.3 || sz1 <= sz0 + 0.3) return null;
    const isEW = (sx1 - sx0) >= (sz1 - sz0);
    const midX = (sx0 + sx1) * 0.5;
    const midZ = (sz0 + sz1) * 0.5;
    const waypoints = isEW
      ? [
          { x: Number((sx0 + 0.8).toFixed(2)), z: Number(midZ.toFixed(2)) },
          { x: Number(midX.toFixed(2)), z: Number(midZ.toFixed(2)) },
          { x: Number((sx1 - 0.8).toFixed(2)), z: Number(midZ.toFixed(2)) },
        ]
      : [
          { x: Number(midX.toFixed(2)), z: Number((sz0 + 0.8).toFixed(2)) },
          { x: Number(midX.toFixed(2)), z: Number(midZ.toFixed(2)) },
          { x: Number(midX.toFixed(2)), z: Number((sz1 - 0.8).toFixed(2)) },
        ];
    return {
      id,
      tag,
      isEastWest: isEW,
      minX: Number(sx0.toFixed(2)),
      maxX: Number(sx1.toFixed(2)),
      minZ: Number(sz0.toFixed(2)),
      maxZ: Number(sz1.toFixed(2)),
      midX: Number(midX.toFixed(2)),
      midZ: Number(midZ.toFixed(2)),
      waypoints,
    };
  };

  const streets = settlementSpec?.layout?.streets;
  if (Array.isArray(streets) && streets.length > 0) {
    for (let i = 0; i < streets.length; i++) {
      const st = streets[i];
      const isRing = String(st.id || '').includes('ring');
      const margin = isRing ? 0.58 : 0.72;
      // Trim outer gate ends by 4m so guards/citizens/wagons stay inside the city gatehouse clear span
      const clampLim = scale === 'grand_city' ? 42.5 : scale === 'market_town' ? 28.5 : 17.5;
      const c = shrinkCorridor(
        st.id || `street_${i}`,
        Math.max(-clampLim, st.minX),
        Math.min(clampLim, st.maxX),
        Math.max(-clampLim, st.minZ),
        Math.min(clampLim, st.maxZ),
        margin,
        isRing ? 'ring_boulevard' : 'main_avenue'
      );
      if (c) {
        if (isRing) ringBoulevards.push(c);
        else mainAvenues.push(c);
      }
    }
  }

  // Synthesize canonical cruciform avenues & fountain/well plaza aprons when no procedural layout is attached
  if (mainAvenues.length === 0) {
    if (scale === 'grand_city') {
      const sAve = shrinkCorridor('avenue_south', -3.2, 3.2, 21.5, 42.5, 0.72, 'main_avenue');
      const nAve = shrinkCorridor('avenue_north', -3.2, 3.2, -42.5, -21.5, 0.72, 'main_avenue');
      const eAve = shrinkCorridor('avenue_east', 21.5, 42.5, -3.2, 3.2, 0.72, 'main_avenue');
      const wAve = shrinkCorridor('avenue_west', -42.5, -21.5, -3.2, 3.2, 0.72, 'main_avenue');
      for (const c of [sAve, nAve, eAve, wAve]) if (c) mainAvenues.push(c);

      const rSW = shrinkCorridor('ring_blvd_sw', -20.5, -3.6, 17.2, 21.0, 0.58, 'ring_boulevard');
      const rSE = shrinkCorridor('ring_blvd_se', 3.6, 20.5, 17.2, 21.0, 0.58, 'ring_boulevard');
      const rNW = shrinkCorridor('ring_blvd_nw', -20.5, -3.6, -21.0, -17.2, 0.58, 'ring_boulevard');
      const rNE = shrinkCorridor('ring_blvd_ne', 3.6, 20.5, -21.0, -17.2, 0.58, 'ring_boulevard');
      for (const c of [rSW, rSE, rNW, rNE]) if (c) ringBoulevards.push(c);
    } else if (scale === 'market_town') {
      const sHigh = shrinkCorridor('high_street_s', -2.8, 2.8, 4.6, 28.0, 0.68, 'main_avenue');
      const nHigh = shrinkCorridor('high_street_n', -2.8, 2.8, -28.0, -4.6, 0.68, 'main_avenue');
      const wCross = shrinkCorridor('cross_street_w', -25.5, -4.6, -2.5, 2.5, 0.65, 'main_avenue');
      const eCross = shrinkCorridor('cross_street_e', 4.6, 25.5, -2.5, 2.5, 0.65, 'main_avenue');
      for (const c of [sHigh, nHigh, wCross, eCross]) if (c) mainAvenues.push(c);
    } else {
      const sDirt = shrinkCorridor('street_south', -2.2, 2.2, 3.8, 17.2, 0.55, 'main_avenue');
      const wDirt = shrinkCorridor('street_west', -15.5, -4.4, -1.8, 1.8, 0.52, 'main_avenue');
      const eDirt = shrinkCorridor('street_east', 4.4, 15.5, -1.8, 1.8, 0.52, 'main_avenue');
      for (const c of [sDirt, wDirt, eDirt]) if (c) mainAvenues.push(c);
    }
  }

  // Fountain Plaza / Village Well Green open promenade aprons (clear of fountain basin & market stalls!)
  if (scale === 'grand_city') {
    const pW = shrinkCorridor('fountain_plaza_west', -14.2, -4.6, 1.2, 14.5, 0.5, 'fountain_plaza');
    const pE = shrinkCorridor('fountain_plaza_east', 4.6, 14.2, 1.2, 14.5, 0.5, 'fountain_plaza');
    const pN = shrinkCorridor('fountain_forecourt_north', -11.5, 11.5, 0.4, 4.2, 0.45, 'fountain_plaza');
    for (const p of [pW, pE, pN]) if (p) plazaAprons.push(p);
  } else if (scale === 'market_town') {
    const pS = shrinkCorridor('town_fountain_south', -4.4, 4.4, 4.5, 10.6, 0.45, 'fountain_plaza');
    const pN = shrinkCorridor('town_fountain_north', -4.4, 4.4, -10.6, -4.5, 0.45, 'fountain_plaza');
    const pW = shrinkCorridor('town_fountain_west', -10.6, -4.5, -4.4, 4.4, 0.45, 'fountain_plaza');
    const pE = shrinkCorridor('town_fountain_east', 4.5, 10.6, -4.4, 4.4, 0.45, 'fountain_plaza');
    for (const p of [pS, pN, pW, pE]) if (p) plazaAprons.push(p);
  } else {
    const vS = shrinkCorridor('village_green_south', -6.8, 6.8, 3.8, 7.6, 0.45, 'well_green');
    const vE = shrinkCorridor('village_green_east', 4.3, 7.2, -3.5, 3.5, 0.45, 'well_green');
    for (const p of [vS, vE]) if (p) plazaAprons.push(p);
  }

  return {
    centerX: cx,
    centerZ: cz,
    mainAvenues,
    ringBoulevards,
    plazaAprons,
    allPedestrianCorridors: [...plazaAprons, ...mainAvenues, ...ringBoulevards],
  };
}

function _buildValidatedWaypointsInCorridor(corridor, laneOffsetM, radius, checkOpts) {
  if (!corridor) return null;
  const pts = [];
  for (let i = 0; i < corridor.waypoints.length; i++) {
    const base = corridor.waypoints[i];
    const wx = corridor.isEastWest ? base.x : clampScalar(base.x + laneOffsetM, corridor.minX, corridor.maxX);
    const wz = corridor.isEastWest ? clampScalar(base.z + laneOffsetM, corridor.minZ, corridor.maxZ) : base.z;
    const safe = resolveSafeActorSpawnPosition(wx, wz, {
      ...checkOpts,
      radius,
      corridorBox: corridor,
      existingActors: null,
    });
    pts.push({ x: safe.x, z: safe.z });
  }
  return pts.length >= 2 ? pts : null;
}

/**
 * Generates an adaptive, culturally dressed, 100% zero-wall-clipping urban/village crowd
 * and street patrol / camel-and-carriage caravan formation matched to Settlement Scale:
 *   - `village`: Farmers with pitchforks/sheaves, Shepherds, Woodcutters & Village Hunters
 *   - `market_town`: Traveling Merchants, Cold-Iron Blacksmiths, Apothecaries, Town Guards & Freight Caravan
 *   - `grand_city`: Strolling & Conversing Royal Citizens, Promenade Nobles, Dual Silver Royal Guard Patrols,
 *                   Academy Arcanists, Scholars, Minstrels, Pack Camel Train & Royal Carriage Wagons
 */
export function generateAdaptiveSettlementCrowd(context = {}) {
  const seed = String(context.seed || 'cinder_crown_v13_crowd');
  const macroGraph = context.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof context.getWalkableY === 'function'
    ? context.getWalkableY
    : (typeof context.getHeightAt === 'function' ? context.getHeightAt : null);
  const extraObstacles = Array.isArray(context.extraObstacles) ? context.extraObstacles : null;

  const polityScale = resolveSettlementPolityAndScale(
    context.settlementSpec || context.settlementId || context.id || context.regionId,
    {
      polityId: context.polityId,
      factionId: context.factionId,
      settlementType: context.settlementType,
      settlementScale: context.settlementScale || context.scale,
      x: context.worldPos?.x ?? context.x,
      z: context.worldPos?.z ?? context.z,
    }
  );

  const spec = context.settlementSpec || polityScale.proceduralSpec || null;
  const settlementId = String(context.settlementId || context.id || spec?.id || polityScale.settlementId || 'anchor_mill_gorge');
  const livePos = spec?.worldPos
    ? { x: Number(spec.worldPos.x), y: Number(spec.worldPos.y ?? 6.0), z: Number(spec.worldPos.z), nameZh: spec.name }
    : (Number.isFinite(Number(context.worldPos?.x ?? context.x)) && Number.isFinite(Number(context.worldPos?.z ?? context.z))
        ? {
            x: Number(context.worldPos?.x ?? context.x),
            y: Number(context.worldPos?.y ?? context.y ?? 6.0),
            z: Number(context.worldPos?.z ?? context.z),
            nameZh: context.settlementNameZh || context.nameZh || settlementId,
          }
        : resolveSettlementWorldPos(settlementId));

  const scale = polityScale.settlementScale;
  const developmentTier = resolveSettlementDevelopmentTier(context, spec, scale);
  const devProfile = SETTLEMENT_DEVELOPMENT_CROWD_PROFILES[developmentTier] || SETTLEMENT_DEVELOPMENT_CROWD_PROFILES.semi_organic;
  const isUnderdeveloped = developmentTier === 'underdeveloped';
  const isHighPlanned = developmentTier === 'high_planned';
  const blueprint = SETTLEMENT_SCALE_CROWD_BLUEPRINTS[scale] || SETTLEMENT_SCALE_CROWD_BLUEPRINTS.village;
  const palette = polityScale.palette;
  const rng = createCausalRng(`${seed}::crowd::${settlementId}::${scale}::${palette.polityId}`);

  const corridors = extractSettlementWalkCorridors(spec, livePos, scale);
  const allCorridors = corridors.allPedestrianCorridors;
  const mainAvenues = corridors.mainAvenues.length > 0 ? corridors.mainAvenues : allCorridors;
  const plazaCorridors = corridors.plazaAprons.length > 0 ? corridors.plazaAprons : mainAvenues;

  const placedActors = Array.isArray(context.existingActors) ? [...context.existingActors] : [];
  const npcs = [];
  const guardPatrolPairs = [];
  const conversingPairs = [];
  const caravanUnits = [];

  const targetHumanoidCount = Math.max(
    4,
    Number(context.humanoidCount ?? blueprint.defaultHumanoidCount)
  );
  const baseCheckOpts = { macroGraph, getWalkableY, extraObstacles, seed };

  // 1. Dual Silver Royal Guard / Town Garrison Guard Patrol Formations on Cruciform Triumphal Main Avenues
  let npcIdx = 0;
  const effectiveGuardPairCount = isUnderdeveloped ? 1 : blueprint.guardPairCount;
  for (let gPair = 0; gPair < effectiveGuardPairCount && npcIdx + 1 < targetHumanoidCount; gPair++) {
    const ave = mainAvenues[gPair % mainAvenues.length];
    const guardRole = isUnderdeveloped
      ? 'wooden_spear_militia'
      : isHighPlanned
        ? (scale === 'grand_city' ? 'silver_royal_guard' : 'elite_garrison_patrol')
        : 'garrison_guard';
    const leaderId = `npc_${settlementId}_guard_leader_${gPair}`;
    const wingmanId = `npc_${settlementId}_guard_wingman_${gPair}`;

    const leaderWps = _buildValidatedWaypointsInCorridor(ave, -0.72, HUMANOID_CAPSULE_RADIUS_M, baseCheckOpts);
    const wingmanWps = _buildValidatedWaypointsInCorridor(ave, 0.72, HUMANOID_CAPSULE_RADIUS_M, baseCheckOpts);
    const startPt = leaderWps ? leaderWps[0] : { x: ave.midX, z: ave.midZ };
    const wingStartPt = wingmanWps
      ? wingmanWps[0]
      : { x: startPt.x + (ave.isEastWest ? 0 : 1.44), z: startPt.z + (ave.isEastWest ? 1.44 : 0) };

    const leader = generateCorrelatedNpc({
      actorId: leaderId,
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementSpec: spec,
      settlementScale: scale,
      polityId: palette.polityId,
      developmentTier,
      roleHint: guardRole,
      seed: `${seed}::${settlementId}`,
      index: npcIdx++,
      worldPos: startPt,
      corridorBox: ave,
      patrolWaypoints: leaderWps,
      patrolSpeed: 1.40,
      behaviorMode: 'dual_guard_patrol',
      formationType: 'silver_guard_dual_patrol',
      socialGroupRole: 'guard_pair_leader',
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placedActors,
    });
    placedActors.push(leader);
    npcs.push(leader);

    const wingman = generateCorrelatedNpc({
      actorId: wingmanId,
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementSpec: spec,
      settlementScale: scale,
      polityId: palette.polityId,
      developmentTier,
      roleHint: guardRole,
      seed: `${seed}::${settlementId}`,
      index: npcIdx++,
      worldPos: wingStartPt,
      corridorBox: ave,
      patrolWaypoints: wingmanWps,
      patrolSpeed: 1.40,
      behaviorMode: 'dual_guard_patrol',
      formationType: 'silver_guard_dual_patrol',
      socialGroupRole: 'guard_pair_wingman',
      conversePartnerId: leader.id,
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placedActors,
    });
    placedActors.push(wingman);
    npcs.push(wingman);
    guardPatrolPairs.push({
      pairId: `guard_pair_${settlementId}_${gPair}`,
      corridorId: ave.id,
      leaderId: leader.id,
      wingmanId: wingman.id,
    });
  }

  // 2. Conversing & Strolling Citizen / Noble / Farmer Pairs around Central Fountain Plaza or Village Well Green
  const pairRolesByScale = isUnderdeveloped
    ? devProfile.conversingPairs
    : isHighPlanned
      ? devProfile.conversingPairs
      : scale === 'market_town'
        ? [
            ['merchant', 'royal_citizen'],
            ['apothecary', 'merchant'],
          ]
        : [['farmer', 'village_shepherd']];

  for (let cPair = 0; cPair < blueprint.conversingPairCount && npcIdx + 1 < targetHumanoidCount; cPair++) {
    const plaza = plazaCorridors[cPair % plazaCorridors.length];
    const [roleA, roleB] = pairRolesByScale[cPair % pairRolesByScale.length];
    const idA = `npc_${settlementId}_converse_a_${cPair}`;
    const idB = `npc_${settlementId}_converse_b_${cPair}`;
    const wpsA = _buildValidatedWaypointsInCorridor(plaza, -0.45, HUMANOID_CAPSULE_RADIUS_M, baseCheckOpts);
    const wpsB = _buildValidatedWaypointsInCorridor(plaza, 0.55, HUMANOID_CAPSULE_RADIUS_M, baseCheckOpts);

    const citizenA = generateCorrelatedNpc({
      actorId: idA,
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementSpec: spec,
      settlementScale: scale,
      polityId: palette.polityId,
      developmentTier,
      roleHint: roleA,
      seed: `${seed}::${settlementId}`,
      index: npcIdx++,
      worldPos: wpsA ? wpsA[0] : { x: plaza.midX - 0.65, z: plaza.midZ },
      corridorBox: plaza,
      patrolWaypoints: wpsA,
      patrolSpeed: 1.18,
      behaviorMode: 'plaza_converse_stroll',
      socialGroupRole: 'conversing_pair',
      conversePartnerId: idB,
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placedActors,
    });
    placedActors.push(citizenA);
    npcs.push(citizenA);

    const citizenB = generateCorrelatedNpc({
      actorId: idB,
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementSpec: spec,
      settlementScale: scale,
      polityId: palette.polityId,
      developmentTier,
      roleHint: roleB,
      seed: `${seed}::${settlementId}`,
      index: npcIdx++,
      worldPos: { x: citizenA.worldPos.x + 1.24, z: citizenA.worldPos.z + 0.25 },
      corridorBox: plaza,
      patrolWaypoints: wpsB,
      patrolSpeed: 1.18,
      behaviorMode: 'plaza_converse_stroll',
      socialGroupRole: 'conversing_pair',
      conversePartnerId: idA,
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placedActors,
    });
    placedActors.push(citizenB);
    npcs.push(citizenB);
    conversingPairs.push({
      pairId: `converse_pair_${settlementId}_${cPair}`,
      corridorId: plaza.id,
      memberIds: [citizenA.id, citizenB.id],
    });
  }

  // 3. Remaining Signature Boulevard Strollers (Academy Mages, Minstrels, Nobles, Blacksmiths, Woodcutters, Hunters)
  const strollerRoleSchedule = isUnderdeveloped
    ? ['burlap_straw_farmer', 'firewood_woodcutter', 'windworn_refugee', 'wooden_spear_militia', 'burlap_straw_farmer', 'firewood_woodcutter']
    : isHighPlanned
      ? ['velvet_noble_gentleman', 'royal_academy_scholar', 'court_lute_minstrel', 'guild_master_artisan', 'promenade_noble', 'elite_garrison_patrol', 'royal_citizen']
      : blueprint.signatureRoles.filter(
          (r) => r !== 'silver_royal_guard' && (scale === 'village' || r !== 'garrison_guard')
        );
  let strollerSlot = 0;
  while (npcIdx < targetHumanoidCount) {
    const roleHint = strollerRoleSchedule[strollerSlot % strollerRoleSchedule.length];
    strollerSlot++;
    const corridor = allCorridors[npcIdx % allCorridors.length];
    const laneShift = ((npcIdx % 3) - 1) * 0.55;
    const wps = _buildValidatedWaypointsInCorridor(corridor, laneShift, HUMANOID_CAPSULE_RADIUS_M, baseCheckOpts);
    const wpStart = wps ? wps[npcIdx % wps.length] : { x: corridor.midX, z: corridor.midZ };

    const stroller = generateCorrelatedNpc({
      actorId: `npc_${settlementId}_resident_${npcIdx}`,
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementSpec: spec,
      settlementScale: scale,
      polityId: palette.polityId,
      developmentTier,
      roleHint,
      seed: `${seed}::${settlementId}`,
      index: npcIdx,
      worldPos: wpStart,
      corridorBox: corridor,
      patrolWaypoints: wps,
      patrolSpeed: 1.24 + (rng.nextFloat() * 0.26),
      behaviorMode: 'boulevard_stroll',
      socialGroupRole: 'boulevard_stroller',
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placedActors,
    });
    placedActors.push(stroller);
    npcs.push(stroller);
    npcIdx++;
  }

  // 4. Camel Train & Horse-Drawn Carriage Caravans along Wide Main Gate Avenues (for Market Towns & Grand Cities)
  const effCamelCount = isUnderdeveloped ? 0 : blueprint.packCamelCount;
  for (let cIdx = 0; cIdx < effCamelCount; cIdx++) {
    const ave = mainAvenues[cIdx % mainAvenues.length];
    const camelWps = _buildValidatedWaypointsInCorridor(ave, 0, CARAVAN_CAMEL_CAPSULE_RADIUS_M, baseCheckOpts);
    const startWp = camelWps ? camelWps[camelWps.length - 1] : { x: ave.midX, z: ave.midZ };
    const safeCamel = resolveSafeActorSpawnPosition(startWp.x, startWp.z, {
      ...baseCheckOpts,
      radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
      corridorBox: ave,
      existingActors: placedActors,
    });
    const camelUnit = {
      id: `caravan_camel_${settlementId}_${cIdx}`,
      name: `${palette.polityNameZh}丝路驮货商驼`,
      settlementId,
      settlementScale: scale,
      polityId: palette.polityId,
      polityNameZh: palette.polityNameZh,
      culturalPaletteThemeZh: palette.themeZh,
      archetype: 'pack_camel',
      occupationId: 'pack_camel',
      isPackCamel: true,
      behaviorMode: 'avenue_caravan',
      corridorBox: ave,
      patrolWaypoints: camelWps,
      patrolSpeed: 1.55,
      liveryColors: {
        canopyHex: palette.caravanCanopyHex,
        trimHex: palette.caravanTrimHex,
      },
      radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
      capsuleRadius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
      worldPos: { x: safeCamel.x, y: safeCamel.y, z: safeCamel.z },
      position: { x: safeCamel.x, y: safeCamel.y, z: safeCamel.z },
    };
    placedActors.push(camelUnit);
    caravanUnits.push(camelUnit);
  }

  const effWagonCount = isUnderdeveloped ? 0 : blueprint.caravanWagonCount;
  for (let wIdx = 0; wIdx < effWagonCount; wIdx++) {
    const ave = mainAvenues[(wIdx + 1) % mainAvenues.length];
    const wagonWps = _buildValidatedWaypointsInCorridor(ave, 0, CARAVAN_WAGON_CAPSULE_RADIUS_M, baseCheckOpts);
    const startWp = wagonWps ? wagonWps[0] : { x: ave.midX, z: ave.midZ };
    const safeWagon = resolveSafeActorSpawnPosition(startWp.x, startWp.z, {
      ...baseCheckOpts,
      radius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      corridorBox: ave,
      existingActors: placedActors,
    });
    const wagonUnit = {
      id: `caravan_wagon_${settlementId}_${wIdx}`,
      name: scale === 'grand_city' ? `${palette.polityNameZh}皇家大道巡游马车` : `${palette.polityNameZh}行商拱篷货车`,
      settlementId,
      settlementScale: scale,
      polityId: palette.polityId,
      polityNameZh: palette.polityNameZh,
      culturalPaletteThemeZh: palette.themeZh,
      archetype: 'caravan_wagon',
      occupationId: 'caravan_wagon',
      isCaravanWagon: true,
      behaviorMode: 'avenue_caravan',
      corridorBox: ave,
      patrolWaypoints: wagonWps,
      patrolSpeed: 1.68,
      liveryColors: {
        canopyHex: palette.caravanCanopyHex,
        trimHex: palette.caravanTrimHex,
      },
      radius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      capsuleRadius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      worldPos: { x: safeWagon.x, y: safeWagon.y, z: safeWagon.z },
      position: { x: safeWagon.x, y: safeWagon.y, z: safeWagon.z },
    };
    placedActors.push(wagonUnit);
    caravanUnits.push(wagonUnit);
  }

  // 5. 3D Grey-Star Adventurers' Guild Hall Resident & Quest-Board Ensemble
  let guildHallEnsemble = null;
  let mergedExtraObstacles = extraObstacles;
  if (context.includeGuildHallEnsemble !== false) {
    const resolvedGuildAnchor = resolveGuildHallAnchorSpec({
      settlementId,
      settlementSpec: spec,
      settlementScale: scale,
      worldPos: livePos,
      guildHallAnchor: context.guildHallAnchor || context.guildHall,
      guildHallAnchors: context.guildHallAnchors,
      settlementGuildHalls: context.settlementGuildHalls,
      allowScaleFallback:
        scale === 'market_town' ||
        scale === 'grand_city' ||
        settlementId === 'anchor_mill_gorge' ||
        settlementId === 'anchor_high_town',
    });
    if (resolvedGuildAnchor) {
      guildHallEnsemble = generateGuildHallEnsemble({
        settlementId,
        settlementNameZh: livePos.nameZh,
        settlementSpec: spec,
        settlementScale: scale,
        polityId: palette.polityId,
        guildHallAnchor: resolvedGuildAnchor,
        seed: `${seed}::guild_hall::${settlementId}`,
        macroGraph,
        getWalkableY,
        extraObstacles,
        existingActors: placedActors,
      });
      for (let g = 0; g < guildHallEnsemble.members.length; g++) {
        placedActors.push(guildHallEnsemble.members[g]);
        npcs.push(guildHallEnsemble.members[g]);
      }
      if (guildHallEnsemble.exclusionBoxes.length > 0) {
        mergedExtraObstacles = Array.isArray(extraObstacles)
          ? [...extraObstacles, ...guildHallEnsemble.exclusionBoxes]
          : [...guildHallEnsemble.exclusionBoxes];
      }
    }
  }

  // 6. V19 R7-06: Bind All Scale-Eligible Specialized Buildings (12 Archetypes) & Street Neighbor Social Graph
  const specializedBuildingPlan = _getOrPlanSettlementSpecializedBuildings({
    settlementId,
    settlementNameZh: livePos.nameZh,
    settlementScale: scale,
    developmentTier,
    polityId: palette.polityId,
    centerPos: livePos,
  });
  for (let i = 0; i < npcs.length; i++) {
    const npcRec = npcs[i];
    resolveNpcAuthenticV19WardrobeLoadout(npcRec, {
      settlementScale: scale,
      developmentTier,
      polityId: palette.polityId,
      settlementId,
      crowdIndex: i,
      forceRecompute: true,
    });
    assignSpecializedBuildingLifeWaypoints(npcRec, {
      settlementId,
      settlementNameZh: livePos.nameZh,
      settlementScale: scale,
      developmentTier,
      polityId: palette.polityId,
      centerPos: livePos,
      specializedBuildingPlan,
      crowdIndex: i,
      totalCrowdCount: npcs.length,
      forceReassign: true,
    });
    if (npcRec.lifePersona) {
      npcRec.lifePersona.streetBlockId = `${settlementId}_street_${i % Math.max(1, Math.min(6, Math.ceil(npcs.length / 8)))}`;
    }
  }
  for (let i = 0; i < npcs.length; i++) {
    const pA = npcs[i]?.lifePersona;
    if (!pA) continue;
    for (let step = 1; step <= 4; step++) {
      const pB = npcs[(i + step) % npcs.length]?.lifePersona;
      if (!pB || pA.npcId === pB.npcId) continue;
      if (step <= 2) {
        if (!pA.neighborNpcIds.includes(pB.npcId)) pA.neighborNpcIds.push(pB.npcId);
        if (!pB.neighborNpcIds.includes(pA.npcId)) pB.neighborNpcIds.push(pA.npcId);
      } else {
        if (!pA.acquaintanceNpcIds.includes(pB.npcId)) pA.acquaintanceNpcIds.push(pB.npcId);
        if (!pB.acquaintanceNpcIds.includes(pA.npcId)) pB.acquaintanceNpcIds.push(pA.npcId);
      }
    }
  }

  const allActors = [...npcs, ...caravanUnits];
  const patrolSolver = context.createSolver === false
    ? null
    : new NpcAndCaravanPatrolSolver3D({
        seed: `${seed}::solver::${settlementId}`,
        macroGraph,
        getWalkableY,
        focusPos: context.focusPos || livePos,
        disableDistanceLod: Boolean(context.disableDistanceLod),
        disableGroundCache: Boolean(context.disableGroundCache),
        strictDuplicateTick: Boolean(context.strictDuplicateTick),
        extraObstacles: mergedExtraObstacles,
        actors: allActors,
      });

  const roleCounts = {};
  for (let i = 0; i < allActors.length; i++) {
    const rKey = allActors[i].occupationId || allActors[i].archetype;
    roleCounts[rKey] = (roleCounts[rKey] || 0) + 1;
  }

  return {
    settlementId,
    nameZh: livePos.nameZh || settlementId,
    polityId: palette.polityId,
    polityNameZh: palette.polityNameZh,
    culturalThemeZh: palette.themeZh,
    settlementScale: scale,
    developmentTier,
    developmentLabelZh: devProfile.labelZh,
    scaleLabelZh: blueprint.labelZh,
    worldPos: { x: livePos.x, y: livePos.y, z: livePos.z },
    corridors,
    npcs,
    guardPatrolPairs,
    conversingPairs,
    caravanUnits,
    guildHallEnsemble,
    specializedBuildingPlan,
    lifeRoutineDirector: patrolSolver ? patrolSolver.lifeRoutineDirector : null,
    allActors,
    patrolSolver,
    roleCounts,
    update(dtSeconds = 0.016, envContext = null) {
      return patrolSolver ? patrolSolver.update(dtSeconds, envContext) : allActors;
    },
  };
}

/* ============================================================================
 * 7C. V14 3D Grey-Star Adventurers' Guild Hall Resident & Quest-Board Ensemble
 *     (Chief Receptionist Alicia Starfeather + Veteran Mentor Renn Ironshield
 *      + Porch 3D Bounty-Board Adventurer Duo: Swordsman & Arcanist)
 * ========================================================================== */

const CANONICAL_GUILD_HALL_HUB_IDS = new Set([
  'anchor_mill_gorge',
  'anchor_high_town',
  'settlement_greyhaven_port',
  'anchor_faction_keep',
  'settlement_copperanvil_hold',
  'settlement_starfall_observatory',
]);

function _isGuildBuildingTag(val) {
  if (!val) return false;
  const s = String(val).toLowerCase();
  return (
    s === 'guild_hall' ||
    s === 'adventurers_guild' ||
    s === 'adventurer_guild' ||
    s === 'guild_pavilion' ||
    s === 'wayfarer_guild_hall' ||
    s.includes('adventurers_guild') ||
    s.includes('guild_hall')
  );
}

function _directionFromDoorSideOrYaw(doorSide, rotationY, fallbackDx = 0, fallbackDz = 1) {
  if (typeof doorSide === 'string') {
    const ds = doorSide.trim().toLowerCase();
    if (ds === '+z' || ds === 'south') return { fx: 0, fz: 1, yaw: 0 };
    if (ds === '-z' || ds === 'north') return { fx: 0, fz: -1, yaw: Math.PI };
    if (ds === '+x' || ds === 'east') return { fx: 1, fz: 0, yaw: Math.PI * 0.5 };
    if (ds === '-x' || ds === 'west') return { fx: -1, fz: 0, yaw: -Math.PI * 0.5 };
  }
  if (Number.isFinite(Number(rotationY))) {
    const y = Number(rotationY);
    return { fx: Math.sin(y), fz: Math.cos(y), yaw: y };
  }
  const len = Math.hypot(fallbackDx, fallbackDz) || 1;
  const fx = fallbackDx / len;
  const fz = fallbackDz / len;
  return { fx, fz, yaw: Math.atan2(fx, fz) };
}

function _lookupAnchorInCollection(coll, settlementId) {
  if (!coll) return null;
  const sid = String(settlementId || '').trim();
  if (coll instanceof Map) {
    return coll.get(sid) || null;
  }
  if (Array.isArray(coll)) {
    for (let i = 0; i < coll.length; i++) {
      const item = coll[i];
      if (!item || typeof item !== 'object') continue;
      const itemSid = String(item.settlementId || item.branchId || item.anchorId || item.regionId || item.id || '');
      if (itemSid === sid || (sid === 'anchor_mill_gorge' && itemSid.includes('mill'))) {
        return item;
      }
    }
    return null;
  }
  if (typeof coll === 'object') {
    if (coll[sid] && typeof coll[sid] === 'object') return coll[sid];
    const mapped = SETTLEMENT_ALIASES[sid.toLowerCase()];
    if (mapped && coll[mapped] && typeof coll[mapped] === 'object') return coll[mapped];
  }
  return null;
}

/**
 * Dynamically resolves a 3D Grey-Star Adventurers' Guild Hall building anchor and its solid wall/counter
 * AABB exclusion boxes from explicit `guildHallAnchors` / `settlementGuildHalls`, procedural settlement
 * building layouts, dynamic obstacle registries, or verified safe forecourt fallbacks.
 */
export function resolveGuildHallAnchorSpec(options = {}) {
  const settlementId = String(options.settlementId || options.settlementSpec?.id || 'anchor_mill_gorge');
  const spec = options.settlementSpec || null;

  // 1. Priority 1: Explicit caller anchor or passed guildHallAnchors / settlementGuildHalls collections
  let rawAnchor =
    (options.guildHallAnchor && typeof options.guildHallAnchor === 'object' ? options.guildHallAnchor : null) ||
    _lookupAnchorInCollection(options.guildHallAnchors, settlementId) ||
    _lookupAnchorInCollection(options.settlementGuildHalls, settlementId) ||
    _lookupAnchorInCollection(GLOBAL_CONTENT_REGISTRY?.guildHallAnchors, settlementId) ||
    _lookupAnchorInCollection(GLOBAL_CONTENT_REGISTRY?.settlementGuildHalls, settlementId) ||
    _lookupAnchorInCollection(globalThis.__CINDER_GUILD_HALL_ANCHORS__, settlementId) ||
    _lookupAnchorInCollection(globalThis.__CINDER_SETTLEMENT_GUILD_HALLS__, settlementId) ||
    spec?.guildHallAnchor ||
    spec?.guildHall ||
    null;

  // 2. Priority 2: Inspect procedural settlement building lots & worldExclusionBoxes for 3D Guild Hall
  if (!rawAnchor && spec) {
    const sx = Number(spec.worldPos?.x ?? 0);
    const sz = Number(spec.worldPos?.z ?? 0);
    const boxes = Array.isArray(spec.worldExclusionBoxes) ? spec.worldExclusionBoxes : [];
    const guildBox = boxes.find(
      (b) => _isGuildBuildingTag(b?.role) || _isGuildBuildingTag(b?.category) || _isGuildBuildingTag(b?.id)
    );
    const lots = Array.isArray(spec.lots) ? spec.lots : Array.isArray(spec.buildings) ? spec.buildings : [];
    const guildLot = lots.find(
      (l) => _isGuildBuildingTag(l?.role) || _isGuildBuildingTag(l?.buildingType) || _isGuildBuildingTag(l?.id)
    );
    if (guildBox || guildLot) {
      const bMinX = guildBox ? Number(guildBox.minX) : sx + Number(guildLot.centerX ?? guildLot.cx ?? 0) - 4.8;
      const bMaxX = guildBox ? Number(guildBox.maxX) : sx + Number(guildLot.centerX ?? guildLot.cx ?? 0) + 4.8;
      const bMinZ = guildBox ? Number(guildBox.minZ) : sz + Number(guildLot.centerZ ?? guildLot.cz ?? 0) - 4.4;
      const bMaxZ = guildBox ? Number(guildBox.maxZ) : sz + Number(guildLot.centerZ ?? guildLot.cz ?? 0) + 4.4;
      const bcx = (bMinX + bMaxX) * 0.5;
      const bcz = (bMinZ + bMaxZ) * 0.5;
      // Default front faces toward settlement central plaza if doorSide is omitted
      const toPlazaX = sx - bcx;
      const toPlazaZ = sz - bcz;
      let inferredDoor = guildBox?.doorSide || guildLot?.doorSide || null;
      if (!inferredDoor) {
        inferredDoor = Math.abs(toPlazaZ) >= Math.abs(toPlazaX)
          ? (toPlazaZ >= 0 ? '+z' : '-z')
          : (toPlazaX >= 0 ? '+x' : '-x');
      }
      rawAnchor = {
        id: String(guildBox?.id || guildLot?.id || `guild_hall_${settlementId}`),
        settlementId,
        source: 'procedural_settlement_building',
        minX: bMinX,
        maxX: bMaxX,
        minZ: bMinZ,
        maxZ: bMaxZ,
        x: bcx,
        z: bcz,
        doorSide: inferredDoor,
        rotationY: guildLot?.yaw ?? guildBox?.yaw,
      };
    }
  }

  // 3. Priority 2B: Check dynamic collision obstacle store for registered 3D Guild Hall walls near settlement
  if (!rawAnchor) {
    const dynObs = getSharedDynamicObstacleStore();
    const refPos = options.worldPos || spec?.worldPos || resolveSettlementWorldPos(settlementId);
    if (refPos && dynObs.length > 0) {
      for (let i = 0; i < dynObs.length; i++) {
        const ob = dynObs[i];
        if (!ob || ob.shape !== 'box') continue;
        if (!_isGuildBuildingTag(ob.tag) && !_isGuildBuildingTag(ob.id)) continue;
        const ocx = (ob.minX + ob.maxX) * 0.5;
        const ocz = (ob.minZ + ob.maxZ) * 0.5;
        if (Math.hypot(ocx - Number(refPos.x || 0), ocz - Number(refPos.z || 0)) <= 95.0) {
          rawAnchor = {
            id: ob.id,
            settlementId,
            source: 'dynamic_guild_hall_obstacle',
            minX: ob.minX,
            maxX: ob.maxX,
            minZ: ob.minZ,
            maxZ: ob.maxZ,
            x: ocx,
            z: ocz,
            doorSide: '+z',
          };
          break;
        }
      }
    }
  }

  // 4. Priority 3: Safe Canonical Guild Hall Forecourt Fallbacks
  if (!rawAnchor) {
    const allowFallback =
      options.allowScaleFallback !== undefined
        ? Boolean(options.allowScaleFallback)
        : CANONICAL_GUILD_HALL_HUB_IDS.has(settlementId);
    if (!allowFallback) return null;

    if (settlementId === 'anchor_mill_gorge') {
      rawAnchor = {
        id: 'guild_hall_mill_gorge',
        settlementId: 'anchor_mill_gorge',
        nameZh: '灰星冒险者公会（碎石水车峡谷分堂）',
        source: 'canonical_forecourt_fallback',
        minX: -12.15,
        maxX: -9.05,
        minZ: 7.0,
        maxZ: 9.8,
        x: -10.6,
        y: 6.0,
        z: 8.4,
        doorSide: '+z',
        receptionPos: { x: -11.15, z: 10.65 },
        mentorPos: { x: -12.75, z: 11.20 },
        questBoardPos: { x: -9.55, z: 9.85 },
        adventurerDuoPositions: [
          { x: -10.10, z: 11.45 },
          { x: -8.95, z: 11.30 },
        ],
      };
    } else if (settlementId === 'anchor_high_town') {
      const ht = resolveSettlementWorldPos('anchor_high_town') || { x: 168, y: 7.0, z: -96 };
      const tx = Number(ht.x) || 168;
      const tz = Number(ht.z) || -96;
      rawAnchor = {
        id: 'guild_hall_ravencrown_grand',
        settlementId: 'anchor_high_town',
        nameZh: '灰星冒险者公会（鸦冠边城总堂大楼）',
        source: 'canonical_forecourt_fallback',
        minX: tx - 12.2,
        maxX: tx - 7.8,
        minZ: tz - 3.6,
        maxZ: tz - 0.4,
        x: tx - 10.0,
        y: Number(ht.y ?? 7.0),
        z: tz - 2.0,
        doorSide: '+z',
        receptionPos: { x: tx - 10.2, z: tz + 0.95 },
        mentorPos: { x: tx - 12.75, z: tz + 1.45 },
        questBoardPos: { x: tx - 8.2, z: tz - 0.25 },
        adventurerDuoPositions: [
          { x: tx - 8.75, z: tz + 1.55 },
          { x: tx - 7.52, z: tz + 1.40 },
        ],
      };
    } else {
      const spPos = options.worldPos || spec?.worldPos || resolveSettlementWorldPos(settlementId) || { x: 0, y: 6.5, z: 0 };
      const hx = Number(spPos.x || 0) + 7.5;
      const hz = Number(spPos.z || 0) + 5.5;
      rawAnchor = {
        id: `guild_hall_${settlementId}`,
        settlementId,
        nameZh: `灰星冒险者公会（${spPos.nameZh || settlementId}分堂）`,
        source: 'canonical_forecourt_fallback',
        minX: hx - 3.6,
        maxX: hx + 3.6,
        minZ: hz - 3.2,
        maxZ: hz + 3.2,
        x: hx,
        y: Number(spPos.y ?? 6.5),
        z: hz,
        doorSide: '+z',
      };
    }
  }

  // Normalize AABB exclusion boxes & porch/forecourt geometry
  const exclusionBoxes = [];
  const pushNormBox = (boxLike, defaultId, defaultTag = 'guild_hall_architecture') => {
    const n = normalizeObstacleSpec(
      {
        id: boxLike?.id || defaultId,
        tag: boxLike?.tag || defaultTag,
        ...boxLike,
      },
      exclusionBoxes.length + 1
    );
    if (n) exclusionBoxes.push(n);
  };

  if (Array.isArray(rawAnchor.exclusionBoxes)) {
    for (let i = 0; i < rawAnchor.exclusionBoxes.length; i++) {
      pushNormBox(rawAnchor.exclusionBoxes[i], `${settlementId}_guild_excl_${i}`);
    }
  }
  if (Array.isArray(rawAnchor.wallBoxes)) {
    for (let i = 0; i < rawAnchor.wallBoxes.length; i++) {
      pushNormBox(rawAnchor.wallBoxes[i], `${settlementId}_guild_wall_${i}`, 'guild_hall_wall');
    }
  }
  if (rawAnchor.counterBox && typeof rawAnchor.counterBox === 'object') {
    pushNormBox(rawAnchor.counterBox, `${settlementId}_guild_counter`, 'guild_hall_counter');
  }
  if (Array.isArray(rawAnchor.counterBoxes)) {
    for (let i = 0; i < rawAnchor.counterBoxes.length; i++) {
      pushNormBox(rawAnchor.counterBoxes[i], `${settlementId}_guild_counter_${i}`, 'guild_hall_counter');
    }
  }
  if (rawAnchor.questBoardBox && typeof rawAnchor.questBoardBox === 'object') {
    pushNormBox(rawAnchor.questBoardBox, `${settlementId}_guild_quest_board`, 'guild_quest_board');
  }

  const hasExplicitBounds =
    Number.isFinite(Number(rawAnchor.minX)) &&
    Number.isFinite(Number(rawAnchor.maxX)) &&
    Number.isFinite(Number(rawAnchor.minZ)) &&
    Number.isFinite(Number(rawAnchor.maxZ));
  const halfW = Math.max(1.5, Number(rawAnchor.width ?? rawAnchor.spanX ?? 7.6) * 0.5);
  const halfD = Math.max(1.4, Number(rawAnchor.depth ?? rawAnchor.spanZ ?? 6.8) * 0.5);
  const centerX = hasExplicitBounds
    ? (Number(rawAnchor.minX) + Number(rawAnchor.maxX)) * 0.5
    : Number(rawAnchor.x ?? rawAnchor.worldPos?.x ?? 0);
  const centerZ = hasExplicitBounds
    ? (Number(rawAnchor.minZ) + Number(rawAnchor.maxZ)) * 0.5
    : Number(rawAnchor.z ?? rawAnchor.worldPos?.z ?? 0);
  const minX = hasExplicitBounds ? Math.min(Number(rawAnchor.minX), Number(rawAnchor.maxX)) : centerX - halfW;
  const maxX = hasExplicitBounds ? Math.max(Number(rawAnchor.minX), Number(rawAnchor.maxX)) : centerX + halfW;
  const minZ = hasExplicitBounds ? Math.min(Number(rawAnchor.minZ), Number(rawAnchor.maxZ)) : centerZ - halfD;
  const maxZ = hasExplicitBounds ? Math.max(Number(rawAnchor.minZ), Number(rawAnchor.maxZ)) : centerZ + halfD;

  // When granular cutaway wallBoxes are not separately listed, enforce the full building footprint AABB
  // so no NPC ever clips inside the solid walls or counter volume!
  if (!Array.isArray(rawAnchor.wallBoxes) || rawAnchor.wallBoxes.length === 0) {
    if (rawAnchor.aabb && typeof rawAnchor.aabb === 'object') {
      pushNormBox(rawAnchor.aabb, `${settlementId}_guild_hall_aabb`);
    } else if (hasExplicitBounds || Number.isFinite(Number(rawAnchor.width)) || Number.isFinite(Number(rawAnchor.depth))) {
      pushNormBox(
        { id: `${settlementId}_guild_hall_footprint`, minX, maxX, minZ, maxZ },
        `${settlementId}_guild_hall_footprint`
      );
    }
  }

  const orient = _directionFromDoorSideOrYaw(
    rawAnchor.doorSide,
    rawAnchor.rotationY ?? rawAnchor.yaw,
    rawAnchor.frontDir?.x ?? 0,
    rawAnchor.frontDir?.z ?? 1
  );
  // Right-hand lateral tangent vector looking out from the Guild Hall front door
  const rx = -orient.fz;
  const rz = orient.fx;
  const halfExtentAlongFront =
    Math.abs(orient.fx) * ((maxX - minX) * 0.5) + Math.abs(orient.fz) * ((maxZ - minZ) * 0.5);
  const halfExtentLateral =
    Math.abs(rx) * ((maxX - minX) * 0.5) + Math.abs(rz) * ((maxZ - minZ) * 0.5);

  const porchEdgeX = centerX + orient.fx * halfExtentAlongFront;
  const porchEdgeZ = centerZ + orient.fz * halfExtentAlongFront;

  const receptionPos = rawAnchor.receptionPos || rawAnchor.porchReceptionPos || {
    x: porchEdgeX + orient.fx * 0.96 - rx * Math.min(1.15, halfExtentLateral * 0.28),
    z: porchEdgeZ + orient.fz * 0.96 - rz * Math.min(1.15, halfExtentLateral * 0.28),
  };
  const mentorPos = rawAnchor.mentorPos || rawAnchor.forecourtMentorPos || {
    x: porchEdgeX + orient.fx * 1.62 - rx * Math.max(1.95, Math.min(3.1, halfExtentLateral * 0.62)),
    z: porchEdgeZ + orient.fz * 1.62 - rz * Math.max(1.95, Math.min(3.1, halfExtentLateral * 0.62)),
  };
  const boardOffsetLat = Math.max(1.25, Math.min(2.45, halfExtentLateral * 0.45));
  const questBoardPos = rawAnchor.questBoardPos || {
    x: porchEdgeX + orient.fx * 0.16 + rx * boardOffsetLat,
    z: porchEdgeZ + orient.fz * 0.16 + rz * boardOffsetLat,
  };
  const adventurerDuoPositions =
    Array.isArray(rawAnchor.adventurerDuoPositions) && rawAnchor.adventurerDuoPositions.length >= 2
      ? rawAnchor.adventurerDuoPositions
      : [
          {
            x: questBoardPos.x + orient.fx * 1.52 - rx * 0.58,
            z: questBoardPos.z + orient.fz * 1.52 - rz * 0.58,
          },
          {
            x: questBoardPos.x + orient.fx * 1.46 + rx * 0.62,
            z: questBoardPos.z + orient.fz * 1.46 + rz * 0.62,
          },
        ];

  return {
    id: String(rawAnchor.id || `guild_hall_${settlementId}`),
    settlementId,
    nameZh: String(rawAnchor.nameZh || '灰星冒险者公会大楼'),
    source: String(rawAnchor.source || 'explicit_guild_hall_anchor'),
    centerX,
    centerZ,
    minX,
    maxX,
    minZ,
    maxZ,
    doorSide: rawAnchor.doorSide || null,
    frontDir: { x: orient.fx, z: orient.fz },
    rightDir: { x: rx, z: rz },
    frontYaw: orient.yaw,
    receptionPos,
    mentorPos,
    questBoardPos,
    adventurerDuoPositions,
    exclusionBoxes,
  };
}

/**
 * Spawns the 4 signature RPG characters bringing the 3D Grey-Star Adventurers' Guild Hall to life:
 *   1. Chief Receptionist Alicia Starfeather (艾莉西亚·星羽) in cobalt-blue & gold uniform holding quill & parchment ledger
 *   2. Resident Mentor Renn Ironshield (雷恩·铁盾) in veteran plate armor & scarred wool cloak flanking the forecourt steps
 *   3. Wandering Adventurer Duo (Swordsman + Arcanist) discussing hunting commissions before the 3D Porch Bounty Board
 * Every spawn coordinate strictly respects all building wall & counter AABB exclusion boxes with zero penetration.
 */
export function generateGuildHallEnsemble(context = {}) {
  const settlementId = String(context.settlementId || context.guildHallAnchor?.settlementId || 'anchor_mill_gorge');
  const seed = String(context.seed || `cinder_guild_ensemble_${settlementId}`);
  const macroGraph = context.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof context.getWalkableY === 'function' ? context.getWalkableY : null;

  const anchor =
    context.guildHallAnchor && context.guildHallAnchor.receptionPos && Array.isArray(context.guildHallAnchor.exclusionBoxes)
      ? context.guildHallAnchor
      : resolveGuildHallAnchorSpec({
          ...context,
          settlementId,
          allowScaleFallback: true,
        });

  const polityMeta = resolveSettlementPolityAndScale(context.settlementSpec || settlementId, {
    polityId: context.polityId,
    settlementScale: context.settlementScale,
  });
  const { profile } = resolveSettlementProfile({ settlementId });
  const settlementNameZh = String(context.settlementNameZh || context.settlementSpec?.name || profile.nameZh);

  const combinedObstacles = [
    ...(Array.isArray(context.extraObstacles) ? context.extraObstacles : []),
    ...(anchor?.exclusionBoxes || []),
  ];
  const placedActors = Array.isArray(context.existingActors) ? [...context.existingActors] : [];
  const frontYaw = anchor?.frontYaw ?? 0;

  // 1. Chief Receptionist Alicia Starfeather (公会首席接待员【艾莉西亚·星羽】)
  const aliciaStature = { heightScale: 1.02, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 0.99 };
  const aliciaRadius = resolveActorCapsuleRadius('guild_receptionist', aliciaStature);
  const safeAliciaPos = resolveSafeActorSpawnPosition(anchor.receptionPos.x, anchor.receptionPos.z, {
    macroGraph,
    getWalkableY,
    extraObstacles: combinedObstacles,
    seed: `${seed}::alicia`,
    radius: aliciaRadius,
    existingActors: placedActors,
    initialAngle: frontYaw,
  });
  const aliciaAppearance = {
    archetype: 'guild_receptionist',
    raceId: 'half_elf',
    subraceId: 'high_half_elf',
    stature: aliciaStature,
    voxelMorph: {
      ...CANONICAL_RACE_MORPHS.high_half_elf,
      ...aliciaStature,
      earType: 'half_elf_pointed',
      skinHex: 0xf3d5bc,
      hairHex: 0xf5d78e,
      eyeHex: 0x38bdf8,
    },
    bodyStyle: 'guild_double_breasted',
    headgear: 'receptionist_ribbon_beret',
    pauldronStyle: 'cloth',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'pouch',
    rightHand: 'guild_quill_clipboard',
    leftHand: 'wax_sealed_quest_scroll',
    primary: 0x415468,
    secondary: 0xdad1be,
    trim: 0xb38b46,
    pants: 0x1e293b,
    boots: 0x3e2723,
    skin: 0xf3d5bc,
    hair: 0xf5d78e,
    eyes: 0x38bdf8,
    glowColor: 0x38bdf8,
    guildIdlePose: 'guild_receptionist_greet',
    seed: `${seed}::alicia_mesh`,
  };
  const chiefReceptionist = {
    id: `npc_guild_alicia_${settlementId}`,
    guildNpcId: 'alicia_starfeather',
    guildRole: 'chief_receptionist',
    name: '艾莉西亚·星羽',
    nameEn: 'Alicia Starfeather',
    title: '灰星冒险者公会首席接待员',
    fullDisplayTitle: '灰星冒险者公会首席接待员 艾莉西亚·星羽',
    settlementId,
    settlementNameZh,
    settlementScale: polityMeta.settlementScale,
    polityId: polityMeta.polityId,
    polityNameZh: polityMeta.polityNameZh,
    factionId: 'wayfarer_guild',
    factionNameZh: '灰星冒险者公会',
    raceId: 'half_elf',
    subraceId: 'high_half_elf',
    raceNameZh: '高等半精灵',
    classId: 'bard',
    archetype: 'guild_receptionist',
    occupationId: 'guild_receptionist',
    occupationNameZh: '公会首席接待员',
    socialClass: 'guild_staff',
    isHostile: false,
    hairColor: hexIntToCss(0xf5d78e),
    armorTint: hexIntToCss(0x1d4ed8),
    portraitDescriptor: {
      id: `npc_guild_alicia_${settlementId}`,
      name: '艾莉西亚·星羽',
      raceId: 'half_elf',
      subraceId: 'high_half_elf',
      classId: 'bard',
      archetype: 'guild_receptionist',
      hairColor: hexIntToCss(0xf5d78e),
      armorTint: hexIntToCss(0x1d4ed8),
      isHostile: false,
    },
    stature: aliciaStature,
    appearanceSpec: aliciaAppearance,
    guildIdlePose: 'guild_receptionist_greet',
    behaviorMode: 'guild_porch_station',
    patrolSpeed: 0,
    yaw: Number(frontYaw.toFixed(3)),
    greeting: `“欢迎来到${settlementNameZh}灰星冒险者公会大厅！今日新到的火漆讨伐委托都已登记在羊皮册上，需要我为你办理接取或升阶核验吗？”`,
    greetingZh: `“欢迎来到${settlementNameZh}灰星冒险者公会大厅！今日新到的火漆讨伐委托都已登记在羊皮册上，需要我为你办理接取或升阶核验吗？”`,
    backstory: '身着钴蓝镶金公会制服、手持羽笔登记羊皮册的灰星公会首席接待员，熟记剑湾每一桩魔物悬赏与小队功绩。',
    radius: aliciaRadius,
    capsuleRadius: aliciaRadius,
    position: { x: safeAliciaPos.x, y: safeAliciaPos.y, z: safeAliciaPos.z },
    worldPos: { x: safeAliciaPos.x, y: safeAliciaPos.y, z: safeAliciaPos.z },
  };
  placedActors.push(chiefReceptionist);

  // 2. Veteran Resident Mentor Renn Ironshield (驻堂导师【雷恩·铁盾】)
  const rennStature = { heightScale: 1.08, widthScale: 1.15, chestDepthScale: 1.15, headRatio: 0.98 };
  const rennRadius = resolveActorCapsuleRadius('paladin', rennStature);
  const safeRennPos = resolveSafeActorSpawnPosition(anchor.mentorPos.x, anchor.mentorPos.z, {
    macroGraph,
    getWalkableY,
    extraObstacles: combinedObstacles,
    seed: `${seed}::renn`,
    radius: rennRadius,
    existingActors: placedActors,
    initialAngle: frontYaw - 0.5,
  });
  const mentorYaw = wrapAngleRad(frontYaw + 0.32);
  const rennAppearance = {
    archetype: 'paladin',
    raceId: 'human',
    subraceId: 'heartlands_human',
    stature: rennStature,
    voxelMorph: {
      ...CANONICAL_RACE_MORPHS.heartlands_human,
      ...rennStature,
      beardType: 'full_beard',
      skinHex: 0xd8ad88,
      hairHex: 0x64748b,
      eyeHex: 0x334155,
    },
    bodyStyle: 'plate_tabard',
    headgear: 'none',
    pauldronStyle: 'layered_plate',
    beardStyle: 'full_beard',
    beardColor: 0x64748b,
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: true,
    scarredCloak: true,
    primary: 0x3b4d61,
    secondary: 0x94a3b8,
    trim: 0xd97706,
    cape: 0x334155,
    pants: 0x1e293b,
    boots: 0x64748b,
    skin: 0xd8ad88,
    hair: 0x64748b,
    eyes: 0x334155,
    guildIdlePose: 'guild_mentor_watch',
    seed: `${seed}::renn_mesh`,
  };
  const residentMentor = {
    id: `npc_guild_renn_${settlementId}`,
    guildNpcId: 'renn_ironshield',
    guildRole: 'resident_mentor',
    name: '雷恩·铁盾',
    nameEn: 'Renn Ironshield',
    title: '灰星冒险者公会驻堂导师',
    fullDisplayTitle: '灰星冒险者公会驻堂导师 雷恩·铁盾',
    settlementId,
    settlementNameZh,
    settlementScale: polityMeta.settlementScale,
    polityId: polityMeta.polityId,
    polityNameZh: polityMeta.polityNameZh,
    factionId: 'wayfarer_guild',
    factionNameZh: '灰星冒险者公会',
    raceId: 'human',
    subraceId: 'heartlands_human',
    raceNameZh: '腹地人类',
    classId: 'paladin',
    archetype: 'paladin',
    occupationId: 'guild_mentor',
    occupationNameZh: '公会驻堂导师',
    socialClass: 'guild_staff',
    isHostile: false,
    hairColor: hexIntToCss(0x64748b),
    armorTint: hexIntToCss(0x94a3b8),
    portraitDescriptor: {
      id: `npc_guild_renn_${settlementId}`,
      name: '雷恩·铁盾',
      raceId: 'human',
      subraceId: 'heartlands_human',
      classId: 'paladin',
      archetype: 'paladin',
      hairColor: hexIntToCss(0x64748b),
      armorTint: hexIntToCss(0x94a3b8),
      isHostile: false,
    },
    stature: rennStature,
    appearanceSpec: rennAppearance,
    guildIdlePose: 'guild_mentor_watch',
    behaviorMode: 'guild_forecourt_mentor',
    patrolSpeed: 0,
    yaw: Number(mentorYaw.toFixed(3)),
    greeting: '“出城讨伐前先检查剑刃卡扣与盾带！斗篷上的爪痕是勋章，莽撞送命可不是。”',
    greetingZh: '“出城讨伐前先检查剑刃卡扣与盾带！斗篷上的爪痕是勋章，莽撞送命可不是。”',
    backstory: '身披百战冷钢重甲与伤痕羊毛斗篷的退役高阶盾卫，常年驻守公会台阶前庭指点年轻冒险者的战术架势。',
    radius: rennRadius,
    capsuleRadius: rennRadius,
    position: { x: safeRennPos.x, y: safeRennPos.y, z: safeRennPos.z },
    worldPos: { x: safeRennPos.x, y: safeRennPos.y, z: safeRennPos.z },
  };
  placedActors.push(residentMentor);

  // 3 & 4. Wandering Adventurer Duo (Swordsman + Arcanist) discussing quests before the 3D Porch Bounty Board
  const rng = createCausalRng(`${seed}::duo`);
  const swordsmanId = `npc_guild_duo_swordsman_${settlementId}`;
  const arcanistId = `npc_guild_duo_arcanist_${settlementId}`;

  const rawDuoA = anchor.adventurerDuoPositions[0];
  const rawDuoB = anchor.adventurerDuoPositions[1];

  const swordsmanBase = generateCorrelatedNpc({
    actorId: swordsmanId,
    settlementId,
    settlementNameZh,
    settlementSpec: context.settlementSpec,
    settlementScale: polityMeta.settlementScale,
    polityId: polityMeta.polityId,
    roleHint: 'wandering_swordsman',
    seed: `${seed}::duo_swordsman`,
    index: 0,
    worldPos: rawDuoA,
    macroGraph,
    getWalkableY,
    extraObstacles: combinedObstacles,
    existingActors: placedActors,
  });

  // Ensure crisp metal breastplate + oiled leather boots/scabbard + wool cloak contrast on Swordsman
  swordsmanBase.appearanceSpec = {
    ...swordsmanBase.appearanceSpec,
    archetype: 'fighter',
    bodyStyle: 'plate_tabard',
    headgear: 'none',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
    metalTorso: true,
    metalBoots: false,
    primary: 0x435569,
    secondary: 0xa4acb5,
    trim: 0xab833e,
    cape: 0x364554,
    boots: 0x3d2616,
    guildIdlePose: 'bounty_board_discuss_swordsman',
  };
  const yawToBoardA = Math.atan2(
    anchor.questBoardPos.x - swordsmanBase.worldPos.x,
    anchor.questBoardPos.z - swordsmanBase.worldPos.z
  );
  swordsmanBase.guildRole = 'quest_board_swordsman';
  swordsmanBase.guildIdlePose = 'bounty_board_discuss_swordsman';
  swordsmanBase.behaviorMode = 'guild_quest_board_duo';
  swordsmanBase.socialGroupRole = 'quest_board_partner_swordsman';
  swordsmanBase.conversePartnerId = arcanistId;
  swordsmanBase.patrolWaypoints = null;
  swordsmanBase.patrolSpeed = 0;
  swordsmanBase.lookAtTarget = { ...anchor.questBoardPos };
  swordsmanBase.yaw = Number(wrapAngleRad(yawToBoardA + 0.18).toFixed(3));
  swordsmanBase.title = '揭榜巡游剑士';
  swordsmanBase.fullDisplayTitle = `揭榜巡游剑士 ${swordsmanBase.name}`;
  swordsmanBase.greeting = '“你看告示板右上角那张红火漆悬赏——酬金够换整套冷铁护手了，只要你的奥术火球能封住魔物退路！”';
  swordsmanBase.greetingZh = swordsmanBase.greeting;
  placedActors.push(swordsmanBase);

  const arcanistBase = generateCorrelatedNpc({
    actorId: arcanistId,
    settlementId,
    settlementNameZh,
    settlementSpec: context.settlementSpec,
    settlementScale: polityMeta.settlementScale,
    polityId: polityMeta.polityId,
    roleHint: 'wandering_arcanist',
    seed: `${seed}::duo_arcanist`,
    index: 1,
    worldPos: rawDuoB,
    macroGraph,
    getWalkableY,
    extraObstacles: combinedObstacles,
    existingActors: placedActors,
  });

  arcanistBase.appearanceSpec = {
    ...arcanistBase.appearanceSpec,
    archetype: 'wizard',
    bodyStyle: 'layered_robe',
    headgear: rng.nextFloat() < 0.5 ? 'arcane_circlet' : 'wizard_hat',
    pauldronStyle: 'mantle',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'spellbook',
    rightHand: 'sorcerer_crystal_staff',
    leftHand: 'wax_sealed_quest_scroll',
    metalTorso: false,
    metalBoots: false,
    primary: 0x3d495c,
    secondary: 0x59483d,
    trim: 0xb08843,
    cape: 0x313b4a,
    boots: 0x3b2314,
    glowColor: 0x7aa6c2,
    guildIdlePose: 'bounty_board_discuss_arcanist',
  };
  const yawToBoardB = Math.atan2(
    anchor.questBoardPos.x - arcanistBase.worldPos.x,
    anchor.questBoardPos.z - arcanistBase.worldPos.z
  );
  arcanistBase.guildRole = 'quest_board_arcanist';
  arcanistBase.guildIdlePose = 'bounty_board_discuss_arcanist';
  arcanistBase.behaviorMode = 'guild_quest_board_duo';
  arcanistBase.socialGroupRole = 'quest_board_partner_arcanist';
  arcanistBase.conversePartnerId = swordsmanId;
  arcanistBase.patrolWaypoints = null;
  arcanistBase.patrolSpeed = 0;
  arcanistBase.lookAtTarget = { ...anchor.questBoardPos };
  arcanistBase.yaw = Number(wrapAngleRad(yawToBoardB - 0.18).toFixed(3));
  arcanistBase.title = '揭榜巡游秘术师';
  arcanistBase.fullDisplayTitle = `揭榜巡游秘术师 ${arcanistBase.name}`;
  arcanistBase.greeting = '“别急着揭榜，委托附注写了目标惧怕雷电与钝击，等跟艾莉西亚核对完地形图咱们再出发。”';
  arcanistBase.greetingZh = arcanistBase.greeting;
  placedActors.push(arcanistBase);

  const members = [chiefReceptionist, residentMentor, swordsmanBase, arcanistBase];

  return {
    ensembleId: `guild_ensemble_${settlementId}`,
    settlementId,
    settlementNameZh,
    guildHallNameZh: anchor.nameZh,
    anchorSource: anchor.source,
    anchor,
    exclusionBoxes: anchor.exclusionBoxes,
    chiefReceptionist,
    residentMentor,
    questBoardDuo: [swordsmanBase, arcanistBase],
    members,
  };
}

/**
 * Coordinate-Driven Population Streamer:
 * Streams & simulates the scale-matched urban/town/village crowd around `(wx, wz)`.
 */
export function streamSettlementPopulationAt(wx, wz, options = {}) {
  const qx = Number(wx) || 0;
  const qz = Number(wz) || 0;
  const searchRadiusM = Math.max(30, Number(options.streamRadiusM ?? 180));
  let bestSpec = options.settlementSpec || null;
  let bestSettlementId = options.settlementId || null;
  let bestDist = Infinity;

  if (!bestSpec && !bestSettlementId) {
    if (Array.isArray(options.settlements)) {
      for (const s of options.settlements) {
        const sx = Number(s.worldPos?.x ?? s.x ?? 0);
        const sz = Number(s.worldPos?.z ?? s.z ?? 0);
        const d = Math.hypot(qx - sx, qz - sz);
        if (d < bestDist) {
          bestDist = d;
          bestSpec = s;
          bestSettlementId = s.id;
        }
      }
    }
    const procMap = GLOBAL_CONTENT_REGISTRY.proceduralSettlements;
    if (procMap && procMap.size > 0) {
      for (const sp of procMap.values()) {
        const d = Math.hypot(qx - sp.worldPos.x, qz - sp.worldPos.z);
        if (d < bestDist) {
          bestDist = d;
          bestSpec = sp;
          bestSettlementId = sp.id;
        }
      }
    }
    for (const [sid, meta] of Object.entries(SWORD_COAST_SETTLEMENT_ATLAS)) {
      const d = Math.hypot(qx - meta.x, qz - meta.z);
      if (d < bestDist) {
        bestDist = d;
        bestSpec = null;
        bestSettlementId = sid;
      }
    }
  }

  if (bestDist > searchRadiusM && options.settlementScale) {
    return generateAdaptiveSettlementCrowd({
      ...options,
      settlementId: options.settlementId || `streamed_${options.settlementScale}_${Math.round(qx)}_${Math.round(qz)}`,
      worldPos: { x: qx, y: Number(options.y ?? 6.5), z: qz },
    });
  }

  return generateAdaptiveSettlementCrowd({
    ...options,
    settlementSpec: bestSpec,
    settlementId: bestSettlementId || 'anchor_mill_gorge',
  });
}

export function populateContinentNpcsAndEnemies(seed = 'cinder_crown_continent_2026', options = {}) {
  if (seed && typeof seed === 'object') {
    options = seed;
    seed = String(options.seed || 'cinder_crown_continent_2026');
  }
  const macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof options.getWalkableY === 'function'
    ? options.getWalkableY
    : (typeof options.getHeightAt === 'function' ? options.getHeightAt : null);
  const placedActors = [];

  const settlementIds = Object.keys(SWORD_COAST_SETTLEMENT_ATLAS);
  const settlementPopulations = {};
  const proceduralSettlementCrowds = {};
  const guildHallEnsembles = {};
  const guildHallExtraObstacles = [];
  const allNpcs = [];
  const proceduralCamelAndWagonUnits = [];

  // 1. Populate all 18 Canonical Settlements with Scale-Adaptive & Polity-Colored Residents
  for (let sIdx = 0; sIdx < settlementIds.length; sIdx++) {
    const settlementId = settlementIds[sIdx];
    const atlasMeta = SWORD_COAST_SETTLEMENT_ATLAS[settlementId];
    const { profile } = resolveSettlementProfile({ settlementId });
    const polityScale = resolveSettlementPolityAndScale(settlementId);
    const scaleBp = SETTLEMENT_SCALE_CROWD_BLUEPRINTS[polityScale.settlementScale] || SETTLEMENT_SCALE_CROWD_BLUEPRINTS.village;
    const isMajorHub = !settlementId.startsWith('dungeon_') && settlementId !== 'anchor_abyss_cathedral';
    const defaultCount = polityScale.settlementScale === 'grand_city' ? 10 : isMajorHub ? 6 : 4;
    const npcCount = Number(options.npcsPerSettlement ?? defaultCount);
    const corridors = extractSettlementWalkCorridors(null, atlasMeta, polityScale.settlementScale);

    const npcs = [];
    for (let i = 0; i < npcCount; i++) {
      const roleHint =
        i < Math.min(2, profile.roles.length)
          ? profile.roles[i].roleId
          : scaleBp.signatureRoles[i % scaleBp.signatureRoles.length];
      const corr = corridors.allPedestrianCorridors[i % corridors.allPedestrianCorridors.length];
      const wps = _buildValidatedWaypointsInCorridor(corr, ((i % 3) - 1) * 0.45, HUMANOID_CAPSULE_RADIUS_M, {
        macroGraph,
        getWalkableY,
        seed,
      });
      const inferredDevTier =
        polityScale.settlementScale === 'grand_city'
          ? 'high_planned'
          : isMajorHub
            ? 'semi_organic'
            : 'underdeveloped';
      const npc = generateCorrelatedNpc({
        settlementId,
        biome: profile.biome,
        factionId: atlasMeta.defaultOwnerId,
        polityId: polityScale.polityId,
        settlementScale: polityScale.settlementScale,
        developmentTier: inferredDevTier,
        roleHint,
        seed: `${seed}::settlement::${settlementId}`,
        index: i,
        corridorBox: corr,
        patrolWaypoints: wps,
        macroGraph,
        getWalkableY,
        existingActors: placedActors,
      });
      placedActors.push(npc);
      npcs.push(npc);
      allNpcs.push(npc);
    }

    let guildHallEnsemble = null;
    if (options.includeGuildHallEnsemble !== false) {
      const guildAnchor = resolveGuildHallAnchorSpec({
        settlementId,
        settlementScale: polityScale.settlementScale,
        worldPos: atlasMeta,
        guildHallAnchors: options.guildHallAnchors,
        settlementGuildHalls: options.settlementGuildHalls,
        allowScaleFallback: CANONICAL_GUILD_HALL_HUB_IDS.has(settlementId),
      });
      if (guildAnchor) {
        guildHallEnsemble = generateGuildHallEnsemble({
          settlementId,
          settlementNameZh: atlasMeta.nameZh,
          settlementScale: polityScale.settlementScale,
          polityId: polityScale.polityId,
          guildHallAnchor: guildAnchor,
          seed: `${seed}::guild_hall::${settlementId}`,
          macroGraph,
          getWalkableY,
          extraObstacles: options.extraObstacles,
          existingActors: placedActors,
        });
        guildHallEnsembles[settlementId] = guildHallEnsemble;
        for (let g = 0; g < guildHallEnsemble.members.length; g++) {
          placedActors.push(guildHallEnsemble.members[g]);
          npcs.push(guildHallEnsemble.members[g]);
          allNpcs.push(guildHallEnsemble.members[g]);
        }
        for (let b = 0; b < guildHallEnsemble.exclusionBoxes.length; b++) {
          guildHallExtraObstacles.push(guildHallEnsemble.exclusionBoxes[b]);
        }
      }
    }

    settlementPopulations[settlementId] = {
      settlementId,
      nameZh: atlasMeta.nameZh,
      nameEn: atlasMeta.nameEn,
      factionId: atlasMeta.defaultOwnerId,
      polityId: polityScale.polityId,
      polityNameZh: polityScale.polityNameZh,
      culturalThemeZh: polityScale.culturalThemeZh,
      settlementScale: polityScale.settlementScale,
      biome: profile.biome,
      worldPos: { x: atlasMeta.x, y: atlasMeta.y, z: atlasMeta.z },
      industrySummary: profile.industrySummary,
      npcCount: npcs.length,
      npcs,
      guildHallEnsemble,
    };
  }

  // 1B. Populate Registered Four-Kingdom Procedural Settlements (Villages, Market Towns & 50+ Building Grand Cities)
  const procSettlements = Array.isArray(options.proceduralSettlements)
    ? options.proceduralSettlements
    : options.includeProceduralSettlements === false
      ? []
      : Array.from(GLOBAL_CONTENT_REGISTRY.proceduralSettlements?.values?.() || []);

  for (let pIdx = 0; pIdx < procSettlements.length; pIdx++) {
    const sp = procSettlements[pIdx];
    if (!sp || !sp.id || settlementPopulations[sp.id]) continue;
    const scale = normalizeSettlementScaleTier(sp.settlementType);
    const scaleQuota = options.proceduralCrowdScaleQuota?.[scale] ??
      (scale === 'grand_city' ? 18 : scale === 'market_town' ? 10 : 6);
    const crowd = generateAdaptiveSettlementCrowd({
      settlementSpec: sp,
      settlementId: sp.id,
      polityId: sp.polityId,
      settlementScale: scale,
      humanoidCount: scaleQuota,
      guildHallAnchors: options.guildHallAnchors,
      settlementGuildHalls: options.settlementGuildHalls,
      includeGuildHallEnsemble: options.includeGuildHallEnsemble,
      extraObstacles: options.extraObstacles,
      seed: `${seed}::proc_crowd::${sp.id}`,
      macroGraph,
      getWalkableY,
      existingActors: placedActors,
      createSolver: false,
    });
    if (crowd.guildHallEnsemble) {
      guildHallEnsembles[sp.id] = crowd.guildHallEnsemble;
      for (let b = 0; b < crowd.guildHallEnsemble.exclusionBoxes.length; b++) {
        guildHallExtraObstacles.push(crowd.guildHallEnsemble.exclusionBoxes[b]);
      }
    }
    for (let i = 0; i < crowd.npcs.length; i++) {
      placedActors.push(crowd.npcs[i]);
      allNpcs.push(crowd.npcs[i]);
    }
    for (let i = 0; i < crowd.caravanUnits.length; i++) {
      placedActors.push(crowd.caravanUnits[i]);
      proceduralCamelAndWagonUnits.push(crowd.caravanUnits[i]);
    }
    proceduralSettlementCrowds[sp.id] = crowd;
    settlementPopulations[sp.id] = {
      settlementId: sp.id,
      nameZh: sp.name,
      nameEn: sp.nameEn || sp.id,
      factionId: sp.factionId,
      polityId: crowd.polityId,
      polityNameZh: crowd.polityNameZh,
      culturalThemeZh: crowd.culturalThemeZh,
      settlementScale: crowd.settlementScale,
      biome: 'kingdom_settlement',
      worldPos: { ...sp.worldPos },
      industrySummary: `${crowd.polityNameZh}${crowd.scaleLabelZh}`,
      npcCount: crowd.npcs.length,
      npcs: crowd.npcs,
      guardPatrolPairs: crowd.guardPatrolPairs,
      conversingPairs: crowd.conversingPairs,
      caravanUnits: crowd.caravanUnits,
      guildHallEnsemble: crowd.guildHallEnsemble || null,
    };
  }

  // 1C. Support any additional custom guildHallAnchors / settlementGuildHalls entries whose settlementId wasn't in the 18-atlas or proc list
  const customAnchorCollections = [options.guildHallAnchors, options.settlementGuildHalls];
  for (let c = 0; c < customAnchorCollections.length; c++) {
    const coll = customAnchorCollections[c];
    if (!coll || options.includeGuildHallEnsemble === false) continue;
    const entries = coll instanceof Map
      ? Array.from(coll.entries())
      : Array.isArray(coll)
        ? coll.map((item, idx) => [String(item?.settlementId || item?.branchId || item?.id || `custom_guild_${idx}`), item])
        : typeof coll === 'object'
          ? Object.entries(coll)
          : [];
    for (let e = 0; e < entries.length; e++) {
      const [rawSid, anchorObj] = entries[e];
      if (!anchorObj || typeof anchorObj !== 'object' || guildHallEnsembles[rawSid]) continue;
      const resolved = resolveGuildHallAnchorSpec({
        settlementId: rawSid,
        guildHallAnchor: anchorObj,
        allowScaleFallback: true,
      });
      if (!resolved) continue;
      const ens = generateGuildHallEnsemble({
        settlementId: rawSid,
        guildHallAnchor: resolved,
        seed: `${seed}::custom_guild_hall::${rawSid}`,
        macroGraph,
        getWalkableY,
        extraObstacles: options.extraObstacles,
        existingActors: placedActors,
      });
      guildHallEnsembles[rawSid] = ens;
      for (let g = 0; g < ens.members.length; g++) {
        placedActors.push(ens.members[g]);
        allNpcs.push(ens.members[g]);
      }
      for (let b = 0; b < ens.exclusionBoxes.length; b++) {
        guildHallExtraObstacles.push(ens.exclusionBoxes[b]);
      }
    }
  }

  // 2. Populate 7 Rival Adventurer Squads across Ranks F ~ S stationed at Guild Hubs & Frontier Thresholds
  const rankSchedule = [
    { rankTier: 'F', regionId: 'anchor_mill_gorge' },
    { rankTier: 'E', regionId: 'settlement_greyhaven_port' },
    { rankTier: 'D', regionId: 'dungeon_ironthorn_tollgate' },
    { rankTier: 'C', regionId: 'anchor_high_town' },
    { rankTier: 'B', regionId: 'settlement_copperanvil_hold' },
    { rankTier: 'A', regionId: 'settlement_frostpine_outpost' },
    { rankTier: 'S', regionId: 'settlement_starfall_observatory' },
  ];
  const rivalAdventurerSquads = rankSchedule.map((item, idx) => {
    const sq = generateRivalAdventurerSquad({
      rankTier: item.rankTier,
      regionId: item.regionId,
      seed: `${seed}::rival::${idx}`,
      macroGraph,
      getWalkableY,
      existingActors: placedActors,
    });
    for (let m = 0; m < sq.members.length; m++) {
      placedActors.push(sq.members[m]);
    }
    return sq;
  });

  // 3. Populate Day & Night Ancient-Road & Dungeon-Threshold Enemy Encounters
  const roadAndWildernessEncounters = [];
  const placedNightActors = [...placedActors];
  for (let rIdx = 0; rIdx < ANCIENT_ROAD_CORRIDORS.length; rIdx++) {
    const road = ANCIENT_ROAD_CORRIDORS[rIdx];
    const dayEnc = generateCorrelatedEnemyEncounter({
      settlementId: road.settlementId,
      biome: road.biome,
      dangerTier: road.dangerTier,
      timeOfDay: 'day',
      seed: `${seed}::road_day::${road.roadId}`,
      macroGraph,
      getWalkableY,
      existingActors: placedActors,
    });
    for (let eIdx = 0; eIdx < dayEnc.enemies.length; eIdx++) {
      placedActors.push(dayEnc.enemies[eIdx]);
    }
    const nightEnc = generateCorrelatedEnemyEncounter({
      settlementId: road.settlementId,
      biome: road.biome,
      dangerTier: Math.min(5, road.dangerTier + 1),
      timeOfDay: 'night',
      seed: `${seed}::road_night::${road.roadId}`,
      macroGraph,
      getWalkableY,
      existingActors: placedNightActors,
    });
    for (let eIdx = 0; eIdx < nightEnc.enemies.length; eIdx++) {
      placedNightActors.push(nightEnc.enemies[eIdx]);
    }
    roadAndWildernessEncounters.push({
      roadId: road.roadId,
      roadNameZh: road.nameZh,
      settlementId: road.settlementId,
      biome: road.biome,
      dayEncounter: dayEnc,
      nightEncounter: nightEnc,
    });
  }

  const representedHostileVariants = new Set();
  let totalEnemyUnits = 0;
  for (const corridor of roadAndWildernessEncounters) {
    for (const u of corridor.dayEncounter.enemies) {
      representedHostileVariants.add(u.variantId);
      totalEnemyUnits++;
    }
    for (const u of corridor.nightEncounter.enemies) {
      representedHostileVariants.add(u.variantId);
      totalEnemyUnits++;
    }
  }

  // 4. Populate Road Caravan Wagons (r = 1.65m) & Pack Camel Convoys strictly outside Sunbend Homestead & Walls
  const caravanSeeds = [
    { id: 'caravan_mill_south_road', nameZh: '灰铁南道拱篷货运马车', settlementId: 'anchor_mill_gorge', rawX: -24.0, rawZ: 27.2 },
    { id: 'caravan_mill_east_turnout', nameZh: '碎石驿东桥头商队马车', settlementId: 'anchor_mill_gorge', rawX: -10.8, rawZ: 12.8 },
    { id: 'caravan_ironthorn_approach', nameZh: '铁棘税卡候检商队马车', settlementId: 'dungeon_ironthorn_tollgate', rawX: 71.5, rawZ: -121.5 },
    { id: 'caravan_crowncrag_south_gate', nameZh: '鸦冠官道重装补给马车', settlementId: 'anchor_high_town', rawX: 115.0, rawZ: -46.5 },
  ];
  const caravanWagons = caravanSeeds.map((cw, idx) => {
    const safeCaravanPos = resolveSafeActorSpawnPosition(cw.rawX, cw.rawZ, {
      macroGraph,
      getWalkableY,
      seed: `${seed}::caravan::${idx}`,
      radius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      existingActors: placedActors,
      initialAngle: 2.1 + idx * 0.85,
    });
    const wagonObj = {
      id: cw.id,
      name: cw.nameZh,
      settlementId: cw.settlementId,
      archetype: 'caravan_wagon',
      isCaravanWagon: true,
      radius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      capsuleRadius: CARAVAN_WAGON_CAPSULE_RADIUS_M,
      worldPos: { x: safeCaravanPos.x, y: safeCaravanPos.y, z: safeCaravanPos.z },
      position: { x: safeCaravanPos.x, y: safeCaravanPos.y, z: safeCaravanPos.z },
    };
    placedActors.push(wagonObj);
    return wagonObj;
  });

  const activeDayEnemies = [];
  for (let i = 0; i < roadAndWildernessEncounters.length; i++) {
    const list = roadAndWildernessEncounters[i].dayEncounter.enemies;
    for (let j = 0; j < list.length; j++) {
      activeDayEnemies.push(list[j]);
    }
  }
  const activeRivalMembers = [];
  for (let i = 0; i < rivalAdventurerSquads.length; i++) {
    const list = rivalAdventurerSquads[i].members;
    for (let j = 0; j < list.length; j++) {
      activeRivalMembers.push(list[j]);
    }
  }

  // 4B. Five MacroWorldGraph Hostile Dark Domains & Coastal Reef Cove Frontier Patrol Squads
  const hostileDomainPatrolPack = options.includeHostileDomainPatrols === false
    ? { squads: [], units: [] }
    : generateHostileDomainFrontierPatrols({
        seed: `${seed}::hostile_domains_v15`,
        macroGraph,
        getWalkableY,
        extraObstacles: solverExtraObstaclesInput(options.extraObstacles, guildHallExtraObstacles),
        existingActors: placedActors,
        squadsPerDomain: Number(options.hostileSquadsPerDomain ?? 2),
      });
  for (let i = 0; i < hostileDomainPatrolPack.units.length; i++) {
    const u = hostileDomainPatrolPack.units[i];
    placedActors.push(u);
    activeDayEnemies.push(u);
    representedHostileVariants.add(u.variantId);
    totalEnemyUnits++;
  }

  // 4C. Six Neutral Factions x 12 Signature Enclave Inhabitants (+ Highland Bactrian Pack Camel Caravans)
  const neutralEnclavePack = options.includeNeutralEnclaves === false
    ? { enclaveCount: 0, enclavePopulations: [], inhabitants: [], packCamels: [], allActors: [] }
    : generateNeutralEnclaveInhabitants(options.neutralEnclaves || options.enclaves || null, getWalkableY, {
        seed: `${seed}::neutral_enclaves_v16`,
        macroGraph,
        extraObstacles: solverExtraObstaclesInput(options.extraObstacles, guildHallExtraObstacles),
        existingActors: placedActors,
      });
  for (let i = 0; i < neutralEnclavePack.inhabitants.length; i++) {
    placedActors.push(neutralEnclavePack.inhabitants[i]);
    allNpcs.push(neutralEnclavePack.inhabitants[i]);
  }
  for (let i = 0; i < neutralEnclavePack.packCamels.length; i++) {
    placedActors.push(neutralEnclavePack.packCamels[i]);
    proceduralCamelAndWagonUnits.push(neutralEnclavePack.packCamels[i]);
  }

  // 4D. Cross-City Four-Kingdom Royal Mounted & Foot Patrols + Neutral Alliance Caravan Escort Warriors
  const friendlyRoadPatrolPack = options.includeFriendlyRoadPatrols === false
    ? { royalPatrolSquads: [], neutralEscortSquads: [], allFriendlyPatrolSquads: [], units: [], escortPackCamels: [] }
    : generateRoyalAndNeutralRoadPatrols({
        seed: `${seed}::friendly_road_patrols_v17`,
        macroGraph,
        getWalkableY,
        extraObstacles: solverExtraObstaclesInput(options.extraObstacles, guildHallExtraObstacles),
        existingActors: placedActors,
        hostileSquads: hostileDomainPatrolPack.squads,
      });
  for (let i = 0; i < friendlyRoadPatrolPack.units.length; i++) {
    placedActors.push(friendlyRoadPatrolPack.units[i]);
    allNpcs.push(friendlyRoadPatrolPack.units[i]);
  }
  for (let i = 0; i < friendlyRoadPatrolPack.escortPackCamels.length; i++) {
    placedActors.push(friendlyRoadPatrolPack.escortPackCamels[i]);
    proceduralCamelAndWagonUnits.push(friendlyRoadPatrolPack.escortPackCamels[i]);
  }

  // 5. Four-Tier Road Network Living Wayfarers strictly on Road Shoulders (1.2m ~ 2.6m from road center)
  const roadWayfarerPack = generateRoadNetworkWayfarers({
    seed: `${seed}::road_wayfarers_v15`,
    macroGraph,
    roadSegments: options.roadSegments,
    roads: options.roads,
    getWalkableY,
    extraObstacles: solverExtraObstaclesInput(options.extraObstacles, guildHallExtraObstacles),
    existingActors: placedActors,
    wayfarerGroupCount: Number(options.roadWayfarerGroupCount ?? 14),
  });
  for (let i = 0; i < roadWayfarerPack.humanoids.length; i++) {
    placedActors.push(roadWayfarerPack.humanoids[i]);
    allNpcs.push(roadWayfarerPack.humanoids[i]);
  }
  for (let i = 0; i < roadWayfarerPack.packAnimals.length; i++) {
    placedActors.push(roadWayfarerPack.packAnimals[i]);
  }

  const combinedCaravanUnits = [...caravanWagons, ...proceduralCamelAndWagonUnits, ...roadWayfarerPack.packAnimals];

  const solverExtraObstacles = [
    ...(Array.isArray(options.extraObstacles) ? options.extraObstacles : []),
    ...guildHallExtraObstacles,
  ];
  const patrolSolver = new NpcAndCaravanPatrolSolver3D({
    seed,
    macroGraph,
    getWalkableY,
    focusX: options.focusX ?? options.focusPos?.x ?? 0,
    focusZ: options.focusZ ?? options.focusPos?.z ?? 5,
    disableDistanceLod: Boolean(options.disableDistanceLod),
    disableGroundCache: Boolean(options.disableGroundCache),
    strictDuplicateTick: Boolean(options.strictDuplicateTick),
    groundCacheCellM: options.groundCacheCellM ?? 0.5,
    hourOfDay: options.hourOfDay ?? 12.0,
    weatherState: options.weatherState ?? 'clear',
    meshStreamGroup: options.meshStreamGroup || options.sceneGroup || options.parentGroup || null,
    streamLoadRadiusM: options.streamLoadRadiusM ?? options.activeRadiusM ?? 96.0,
    streamUnloadRadiusM: options.streamUnloadRadiusM ?? 128.0,
    sculptor: options.sculptor || null,
    extraObstacles: solverExtraObstacles.length > 0 ? solverExtraObstacles : null,
    actors: [...allNpcs, ...activeRivalMembers, ...activeDayEnemies, ...combinedCaravanUnits],
  });

  for (let i = 0; i < friendlyRoadPatrolPack.allFriendlyPatrolSquads.length; i++) {
    patrolSolver.registerFactionPatrolSquad(friendlyRoadPatrolPack.allFriendlyPatrolSquads[i], 'friendly');
  }
  for (let i = 0; i < hostileDomainPatrolPack.squads.length; i++) {
    patrolSolver.registerFactionPatrolSquad(hostileDomainPatrolPack.squads[i], 'hostile');
  }

  const result = {
    seed,
    settlementCount: Object.keys(settlementPopulations).length,
    canonicalSettlementCount: settlementIds.length,
    proceduralSettlementCount: Object.keys(proceduralSettlementCrowds).length,
    settlementPopulations,
    proceduralSettlementCrowds,
    guildHallEnsembles,
    allNpcs,
    rivalAdventurerSquads,
    roadAndWildernessEncounters,
    hostileDomainPatrolSquads: hostileDomainPatrolPack.squads,
    hostileDomainPatrolUnits: hostileDomainPatrolPack.units,
    royalPatrolSquads: friendlyRoadPatrolPack.royalPatrolSquads,
    neutralEscortSquads: friendlyRoadPatrolPack.neutralEscortSquads,
    friendlyRoadPatrolSquads: friendlyRoadPatrolPack.allFriendlyPatrolSquads,
    friendlyRoadPatrolUnits: friendlyRoadPatrolPack.units,
    neutralEnclavePopulations: neutralEnclavePack.enclavePopulations,
    neutralEnclaveInhabitants: neutralEnclavePack.inhabitants,
    neutralEnclavePackCamels: neutralEnclavePack.packCamels,
    roadWayfarers: roadWayfarerPack.allWayfarerActors,
    roadWayfarerGroups: roadWayfarerPack.groups,
    caravanWagons: combinedCaravanUnits,
    patrolSolver,
    update(dtSeconds = 0.016, envContext = null) {
      return patrolSolver.update(dtSeconds, envContext);
    },
    updatePatrols(dtSeconds = 0.016, envContext = null) {
      return patrolSolver.update(dtSeconds, envContext);
    },
    streamMeshesAroundFocus(focusX = 0, focusZ = 0, streamOpts = {}) {
      return patrolSolver.streamActorMeshesAroundFocus(focusX, focusZ, streamOpts);
    },
    setWorldClockAndWeather(hourOfDay = 12.0, weatherState = 'clear') {
      return patrolSolver.setWorldClockAndWeather(hourOfDay, weatherState);
    },
    getScheduleSummary() {
      return patrolSolver.getScheduleSummary();
    },
    getActiveRoadSkirmishes() {
      return patrolSolver.getActiveRoadSkirmishes();
    },
    assistPatrolSkirmish(skirmishIdOrPos = null, partyContext = {}) {
      return patrolSolver.assistPatrolSkirmish(skirmishIdOrPos, partyContext);
    },
    registerCollisionObstacle(spec) {
      return registerCollisionObstacle(spec);
    },
    invalidateGroundCache(regionOrRevision = null) {
      return patrolSolver.invalidateGroundCache(regionOrRevision);
    },
    getSimulationTelemetry() {
      return patrolSolver.getSimulationTelemetry();
    },
    resetSimulationTelemetry() {
      return patrolSolver.resetSimulationTelemetry();
    },
    hostileCatalogVariantCount: Object.keys(HOSTILE_HUMANOID_CATALOG).length,
    summaryStats: {
      totalSettlements: Object.keys(settlementPopulations).length,
      canonicalSettlements: settlementIds.length,
      proceduralSettlements: Object.keys(proceduralSettlementCrowds).length,
      totalNpcs: allNpcs.length,
      totalGuildHallEnsembles: Object.keys(guildHallEnsembles).length,
      totalGuildHallActors: Object.values(guildHallEnsembles).reduce((acc, e) => acc + e.members.length, 0),
      totalRivalSquads: rivalAdventurerSquads.length,
      totalRivalAdventurers: rivalAdventurerSquads.reduce((acc, s) => acc + s.members.length, 0),
      totalRoadCorridors: roadAndWildernessEncounters.length,
      totalSpawnedEnemyUnits: totalEnemyUnits,
      totalCaravanWagons: combinedCaravanUnits.length,
      activeDistinctHostileVariantsInEncounters: representedHostileVariants.size,
      totalSupportedHostileVariants3D: HOSTILE_HUMANOID_VARIANT_IDS.length,
    },
  };

  if (options.includeIsekaiRecurringCast !== false) {
    const v18Pack = generateOverworldIsekaiCastAndRivalParties({
      seed: `${seed}::v18_isekai_cast`,
      macroGraph,
      getWalkableY,
      hourOfDay: options.hourOfDay ?? 12.0,
      weatherState: options.weatherState ?? 'clear',
      currentDungeonFloor: options.currentDungeonFloor ?? 0,
      completedSagas: options.completedSagas,
      unlockedFlags: options.unlockedFlags,
      extraObstacles: solverExtraObstacles.length > 0 ? solverExtraObstacles : null,
      existingActors: placedActors,
    });
    result.isekaiRecurringCastNpcs = v18Pack.recurringCastNpcs;
    result.isekaiRivalParties = v18Pack.rivalParties;
    result.summaryStats.totalIsekaiRecurringCastNpcs = v18Pack.recurringCastNpcs.length;
    result.summaryStats.totalIsekaiRivalParties = v18Pack.rivalParties.length;
  } else {
    result.isekaiRecurringCastNpcs = [];
    result.isekaiRivalParties = [];
    result.summaryStats.totalIsekaiRecurringCastNpcs = 0;
    result.summaryStats.totalIsekaiRivalParties = 0;
  }

  result.resolveRecurringNpcLocationAndActivity = (
    npcId,
    hourOfDay = options.hourOfDay ?? 12.0,
    weatherId = options.weatherState ?? 'clear',
    currentDungeonFloor = 0,
    extraOpts = {}
  ) =>
    resolveRecurringNpcLocationAndActivity(npcId, hourOfDay, weatherId, currentDungeonFloor, {
      macroGraph,
      getWalkableY,
      ...extraOpts,
    });

  result.spawnDungeonSafeHouseCastAndParties3D = (
    floorNumber = 1,
    safeHouseOrigin = { x: 0, y: 0, z: 0 },
    extraOpts = {}
  ) =>
    spawnDungeonSafeHouseCastAndParties3D(floorNumber, safeHouseOrigin, {
      macroGraph,
      getWalkableY,
      ...extraOpts,
    });

  return result;
}

function solverExtraObstaclesInput(optObs, guildObs) {
  const a = Array.isArray(optObs) ? optObs : [];
  const b = Array.isArray(guildObs) ? guildObs : [];
  return a.length + b.length > 0 ? [...a, ...b] : null;
}

export const ROAD_TIER_WAYFARER_PROFILES = Object.freeze({
  imperial_highway: Object.freeze([
    'imperial_post_courier',
    'pack_donkey_peddler',
    'road_warden_ranger',
    'wayside_pilgrim',
  ]),
  wagon_road: Object.freeze([
    'pack_donkey_peddler',
    'market_pole_farmer',
    'wayside_pilgrim',
    'road_warden_ranger',
  ]),
  country_lane: Object.freeze([
    'pack_donkey_peddler',
    'market_pole_farmer',
    'wayside_pilgrim',
    'firewood_woodcutter',
  ]),
  wild_footpath: Object.freeze([
    'wayside_pilgrim',
    'road_warden_ranger',
    'pack_donkey_peddler',
    'firewood_woodcutter',
  ]),
  ancient_pass: Object.freeze([
    'wayside_pilgrim',
    'road_warden_ranger',
    'pack_donkey_peddler',
  ]),
  hunter_trail: Object.freeze([
    'road_warden_ranger',
    'firewood_woodcutter',
    'wayside_pilgrim',
  ]),
});

function _minDistanceToRoadSegmentsAt(px, pz, segList, macroGraph = null) {
  let minDSq = Infinity;
  // Fast spatial lookup via macroGraph._chunkIndex if available
  if (macroGraph && typeof macroGraph._chunkArrayIdx === 'function' && Array.isArray(macroGraph._chunkIndex)) {
    const cx = Math.floor(px / 16);
    const cz = Math.floor(pz / 16);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const idx = macroGraph._chunkArrayIdx(cx + dx, cz + dz);
        const cell = idx >= 0 ? macroGraph._chunkIndex[idx] : null;
        const rds = cell?.roads;
        if (!rds) continue;
        for (let i = 0; i < rds.length; i++) {
          const sg = rds[i];
          const vx = sg.bx - sg.ax;
          const vz = sg.bz - sg.az;
          const lenSq = vx * vx + vz * vz;
          const t = lenSq > 1e-8 ? clampScalar(((px - sg.ax) * vx + (pz - sg.az) * vz) / lenSq, 0, 1) : 0;
          const ddx = px - (sg.ax + vx * t);
          const ddz = pz - (sg.az + vz * t);
          const dSq = ddx * ddx + ddz * ddz;
          if (dSq < minDSq) minDSq = dSq;
        }
      }
    }
    if (minDSq < Infinity) return Math.sqrt(minDSq);
  }

  for (let i = 0; i < segList.length; i++) {
    const sg = segList[i].seg || segList[i];
    const vx = sg.bx - sg.ax;
    const vz = sg.bz - sg.az;
    const lenSq = vx * vx + vz * vz;
    const t = lenSq > 1e-8 ? clampScalar(((px - sg.ax) * vx + (pz - sg.az) * vz) / lenSq, 0, 1) : 0;
    const ddx = px - (sg.ax + vx * t);
    const ddz = pz - (sg.az + vz * t);
    const dSq = ddx * ddx + ddz * ddz;
    if (dSq < minDSq) minDSq = dSq;
  }
  return Math.sqrt(minDSq);
}

/**
 * Generates living Four-Tier Road Travelers (pack-donkey peddlers + loaded 3D grey donkeys,
 * imperial post couriers + post steeds, pilgrims, road wardens, and carrying-pole farmers)
 * strictly placed on dry Four-Tier Road Shoulders (1.2m ~ 2.6m from road centerline),
 * guaranteed never to spawn in ocean, lakes, rivers, or volcanic lava.
 */
export function generateRoadNetworkWayfarers(context = {}) {
  const seed = String(context.seed || 'cinder_crown_v15_road_wayfarers');
  const rng = createCausalRng(seed);
  const macroGraph = context.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof context.getWalkableY === 'function'
    ? context.getWalkableY
    : (typeof context.getHeightAt === 'function' ? context.getHeightAt : null);
  const extraObstacles = Array.isArray(context.extraObstacles) ? context.extraObstacles : null;
  const placed = Array.isArray(context.existingActors) ? [...context.existingActors] : [];

  let convertedPolylineSegs = null;
  if ((!Array.isArray(context.roadSegments) || context.roadSegments.length === 0) && Array.isArray(context.roads) && context.roads.length > 0) {
    convertedPolylineSegs = [];
    for (let r = 0; r < context.roads.length; r++) {
      const rd = context.roads[r];
      const pts = rd?.polyline || rd?.points || rd?.waypoints || [];
      for (let p = 0; p + 1 < pts.length; p++) {
        convertedPolylineSegs.push({
          ax: Number(pts[p].x ?? 0),
          az: Number(pts[p].z ?? 0),
          bx: Number(pts[p + 1].x ?? 0),
          bz: Number(pts[p + 1].z ?? 0),
          roadTier: rd.roadTier || rd.tier || 'wagon_road',
          tier: rd.tier || rd.roadTier || 'wagon_road',
        });
      }
    }
  }
  const rawSegs = Array.isArray(context.roadSegments) && context.roadSegments.length > 0
    ? context.roadSegments
    : (convertedPolylineSegs && convertedPolylineSegs.length > 0 ? convertedPolylineSegs : (macroGraph?.roadSegments || []));

  // Filter strictly to dry, non-bridge, non-lava, above-sea-level road segments outside starter gorge
  const candidateSegs = [];
  for (let i = 0; i < rawSegs.length; i++) {
    const seg = rawSegs[i];
    if (seg.isBridgeSpan) continue;
    const mx = 0.5 * (seg.ax + seg.bx);
    const mz = 0.5 * (seg.az + seg.bz);
    if (Math.hypot(mx, mz) < 52.0) continue;
    if (isInsideSunbendHomesteadZone(mx, mz, 8.0)) continue;
    const len = Math.hypot(seg.bx - seg.ax, seg.bz - seg.az);
    if (len < 7.5) continue;

    if (macroGraph && typeof macroGraph.sampleMacro === 'function') {
      const ms = macroGraph.sampleMacro(mx, mz);
      if (ms.isWater || ms.isOcean || ms.isLake || ms.isRiver || ms.isWaterfall || ms.isLava || ms.bridgeY !== null) continue;
      if (ms.height < SEA_LEVEL_Y + 0.45 || ms.cliffiness > 0.46) continue;
    }

    const rtRaw = String(seg.roadTier || seg.tier || '').toLowerCase();
    let tier = 'imperial_highway';
    if (rtRaw === ROAD_TIERS.WAGON_ROAD || rtRaw.includes('wagon') || seg.style === 'rural_dirt') {
      tier = 'wagon_road';
    } else if (rtRaw === ROAD_TIERS.COUNTRY_LANE || rtRaw.includes('country') || rtRaw.includes('lane')) {
      tier = 'country_lane';
    } else if (rtRaw === ROAD_TIERS.WILD_FOOTPATH || rtRaw.includes('footpath') || rtRaw.includes('trail')) {
      tier = 'wild_footpath';
    } else if (rtRaw === 'ancient_pass') {
      tier = 'ancient_pass';
    } else if (rtRaw === 'hunter_trail') {
      tier = 'hunter_trail';
    }
    const tx = (seg.bx - seg.ax) / len;
    const tz = (seg.bz - seg.az) / len;
    candidateSegs.push({ seg, tier, mx, mz, len, tx, tz, nx: -tz, nz: tx });
  }

  const targetGroups = Math.max(4, Number(context.wayfarerGroupCount ?? context.targetGroupCount ?? 12));
  const stepStride = Math.max(1, Math.floor(candidateSegs.length / targetGroups));

  const humanoids = [];
  const packAnimals = [];
  const groups = [];

  const guaranteedRoles = [
    'pack_donkey_peddler',
    'imperial_post_courier',
    'wayside_pilgrim',
    'pack_donkey_peddler',
    'road_warden_ranger',
    'market_pole_farmer',
  ];

  const tryFindShoulderPair = (cand, preferredSide, companionTrailM, companionRadius) => {
    const latOffsets = [1.85, 1.55, 2.15, 1.35, 2.40];
    const sides = [preferredSide, -preferredSide];
    for (let sIdx = 0; sIdx < sides.length; sIdx++) {
      const side = sides[sIdx];
      for (let lIdx = 0; lIdx < latOffsets.length; lIdx++) {
        const lat = latOffsets[lIdx];
        // Traveler point at segment midpoint + shoulder offset
        const ax = Number((cand.mx + cand.nx * side * lat).toFixed(2));
        const az = Number((cand.mz + cand.nz * side * lat).toFixed(2));
        const dRoadA = _minDistanceToRoadSegmentsAt(ax, az, rawSegs, macroGraph);
        if (dRoadA < 1.20 || dRoadA > 2.60) continue;

        if (
          isActorPositionBlocked(ax, az, {
            macroGraph,
            getWalkableY,
            extraObstacles,
            radius: HUMANOID_CAPSULE_RADIUS_M,
            existingActors: placed,
            enforceAboveSeaLevel: true,
          })
        ) {
          continue;
        }

        // Forward patrol target 4.5m ahead along the same road shoulder
        const bx = Number((ax + cand.tx * 4.2).toFixed(2));
        const bz = Number((az + cand.tz * 4.2).toFixed(2));
        const bBlocked = isActorPositionBlocked(bx, bz, {
          macroGraph,
          getWalkableY,
          extraObstacles,
          radius: HUMANOID_CAPSULE_RADIUS_M,
          existingActors: null,
          enforceAboveSeaLevel: true,
        });
        const wpEnd = !bBlocked ? { x: bx, z: bz } : { x: Number((ax - cand.tx * 3.6).toFixed(2)), z: Number((az - cand.tz * 3.6).toFixed(2)) };

        // Optional trailing donkey / post steed along the exact same [1.2m .. 2.6m] shoulder
        let compPos = null;
        if (companionTrailM > 0) {
          const cx = Number((ax - cand.tx * companionTrailM).toFixed(2));
          const cz = Number((az - cand.tz * companionTrailM).toFixed(2));
          const dRoadC = _minDistanceToRoadSegmentsAt(cx, cz, rawSegs, macroGraph);
          if (dRoadC < 1.20 || dRoadC > 2.60) continue;
          if (
            isActorPositionBlocked(cx, cz, {
              macroGraph,
              getWalkableY,
              extraObstacles,
              radius: companionRadius,
              existingActors: placed,
              enforceAboveSeaLevel: true,
            })
          ) {
            continue;
          }
          const tComp = sampleGroundAndSlopeAt(macroGraph, cx, cz, getWalkableY);
          compPos = { x: cx, y: Number(tComp.walkableY.toFixed(2)), z: cz, lateralOffsetM: Number(dRoadC.toFixed(2)) };
        }

        const tTrav = sampleGroundAndSlopeAt(macroGraph, ax, az, getWalkableY);
        return {
          wpA: { x: ax, y: Number(tTrav.walkableY.toFixed(2)), z: az, lateralOffsetM: Number(dRoadA.toFixed(2)) },
          wpB: wpEnd,
          compPos,
        };
      }
    }
    return null;
  };

  for (let g = 0; g < targetGroups; g++) {
    const baseIdx = g * stepStride;
    let chosenCand = null;
    let chosenRole = null;
    let shoulderMatch = null;

    for (let probe = 0; probe < Math.min(28, Math.max(1, candidateSegs.length)); probe++) {
      const cand = candidateSegs[(baseIdx + probe * 3) % candidateSegs.length];
      if (!cand) break;
      const tierPool = ROAD_TIER_WAYFARER_PROFILES[cand.tier] || ROAD_TIER_WAYFARER_PROFILES.wagon_road;
      let roleHint = g < guaranteedRoles.length ? guaranteedRoles[g] : tierPool[g % tierPool.length];
      if (roleHint === 'imperial_post_courier' && cand.tier === 'wild_footpath') {
        roleHint = 'wayside_pilgrim';
      }
      const compTrail = roleHint === 'pack_donkey_peddler' ? 1.85 : roleHint === 'imperial_post_courier' ? 1.95 : 0;
      const compRad = roleHint === 'pack_donkey_peddler' ? PACK_DONKEY_CAPSULE_RADIUS_M : POST_STEED_CAPSULE_RADIUS_M;
      const preferredSide = (g & 1) === 0 ? 1 : -1;
      const match = tryFindShoulderPair(cand, preferredSide, compTrail, compRad);
      if (match) {
        chosenCand = cand;
        chosenRole = roleHint;
        shoulderMatch = match;
        break;
      }
    }

    if (!chosenCand || !shoulderMatch) continue;

    const tier = chosenCand.tier;
    const roleHint = chosenRole;
    const { wpA, wpB, compPos } = shoulderMatch;
    const waypoints = [{ x: wpA.x, z: wpA.z }, { x: wpB.x, z: wpB.z }];
    const yaw = Math.atan2(chosenCand.tx, chosenCand.tz);

    const traveler = generateCorrelatedNpc({
      actorId: `road_wayfarer_${tier}_${g}_${roleHint}`,
      settlementId: 'anchor_mill_gorge',
      roleHint,
      developmentTier: tier === 'imperial_highway' ? 'high_planned' : tier === 'wagon_road' ? 'semi_organic' : 'underdeveloped',
      seed: `${seed}::traveler`,
      index: g,
      worldPos: { x: wpA.x, z: wpA.z },
      patrolWaypoints: waypoints,
      patrolSpeed: roleHint === 'imperial_post_courier' ? 2.15 : 1.32,
      yaw,
      behaviorMode: 'road_network_journey',
      macroGraph,
      getWalkableY,
      extraObstacles,
      existingActors: placed,
    });
    // Lock exact pre-validated [1.2m..2.6m] shoulder coordinates
    traveler.worldPos = { x: wpA.x, y: wpA.y, z: wpA.z };
    traveler.position = { x: wpA.x, y: wpA.y, z: wpA.z };
    traveler.roadShoulderOffsetM = wpA.lateralOffsetM;
    traveler.roadTier = tier;
    traveler.isRoadWayfarer = true;
    placed.push(traveler);
    humanoids.push(traveler);

    let companionAnimal = null;
    if (roleHint === 'pack_donkey_peddler' && compPos) {
      companionAnimal = {
        id: `road_pack_donkey_${g}`,
        name: '灰耳行商驮驴',
        roadTier: tier,
        archetype: 'pack_donkey',
        occupationId: 'pack_donkey',
        isPackDonkey: true,
        isRoadWayfarer: true,
        ownerPeddlerId: traveler.id,
        behaviorMode: 'road_network_journey',
        patrolWaypoints: waypoints,
        patrolSpeed: 1.32,
        yaw,
        roadShoulderOffsetM: compPos.lateralOffsetM,
        liveryColors: {
          canopyHex: traveler.culturalPalette?.primaryHex ?? 0x92400e,
          trimHex: 0xf59e0b,
        },
        radius: PACK_DONKEY_CAPSULE_RADIUS_M,
        capsuleRadius: PACK_DONKEY_CAPSULE_RADIUS_M,
        worldPos: { x: compPos.x, y: compPos.y, z: compPos.z },
        position: { x: compPos.x, y: compPos.y, z: compPos.z },
      };
      placed.push(companionAnimal);
      packAnimals.push(companionAnimal);
    } else if (roleHint === 'imperial_post_courier' && compPos) {
      companionAnimal = {
        id: `road_post_steed_${g}`,
        name: '皇家急递驿马',
        roadTier: tier,
        archetype: 'post_steed',
        occupationId: 'post_steed',
        isPostHorse: true,
        isRoadWayfarer: true,
        ownerCourierId: traveler.id,
        behaviorMode: 'road_network_journey',
        patrolWaypoints: waypoints,
        patrolSpeed: 2.15,
        yaw,
        roadShoulderOffsetM: compPos.lateralOffsetM,
        liveryColors: {
          canopyHex: 0x991b1b,
          trimHex: 0xfbbf24,
        },
        radius: POST_STEED_CAPSULE_RADIUS_M,
        capsuleRadius: POST_STEED_CAPSULE_RADIUS_M,
        worldPos: { x: compPos.x, y: compPos.y, z: compPos.z },
        position: { x: compPos.x, y: compPos.y, z: compPos.z },
      };
      placed.push(companionAnimal);
      packAnimals.push(companionAnimal);
    }

    groups.push({
      groupId: `wayfarer_group_${g}`,
      roadTier: tier,
      roleId: roleHint,
      roadShoulderOffsetM: wpA.lateralOffsetM,
      traveler,
      companionAnimal,
    });
  }

  return {
    groups,
    humanoids,
    packAnimals,
    allWayfarerActors: [...humanoids, ...packAnimals],
  };
}


/* ============================================================================
 * 8B-V16. Six Neutral Factions x 12 Signature Inhabitants + Bactrian Pack Camel
 *         (`NEUTRAL_ENCLAVE_INHABITANT_CATALOG` & `generateNeutralEnclaveInhabitants`)
 * ========================================================================== */

export const NEUTRAL_ENCLAVE_INHABITANT_CATALOG = Object.freeze({
  // 1. 敕勒游牧营帐 (Chile Steppe Nomads)
  chile_nomad_falconer: {
    roleId: 'chile_nomad_falconer',
    enclaveFactionId: 'chile_steppe_nomads',
    enclaveNameZh: '敕勒草原游牧牙帐',
    nameZh: '敕勒游牧鹰猎手',
    nameEn: 'Chile Steppe Eagle-Falconer',
    raceId: 'human',
    portraitClassId: 'ranger',
    custom3DKitId: 'chile_nomad_falconer',
    stature: { heightScale: 1.05, widthScale: 1.04, chestDepthScale: 1.04, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'fur_pelt',
      quiver: true,
      primary: 0x664c36,
      secondary: 0xd1c4ab,
      trim: 0x9c7438,
      cape: 0x4f3b2a,
      pants: 0x362d26,
      boots: 0x291e16,
      skin: 0xd4a67e,
      hair: 0x241d18,
      restLArmX: -0.62,
      restRArmX: -0.24,
    },
    greetingZh: '“苍鹰刚掠过断层草甸，北边的风里没有赤牙狼骑的腥味，旅人尽可安心饮马。”',
    toolMentionZh: '翻毛毡帽、厚皮护臂猎鹰与筋角反曲弓',
  },
  chile_nomad_robe_elder: {
    roleId: 'chile_nomad_robe_elder',
    enclaveFactionId: 'chile_steppe_nomads',
    enclaveNameZh: '敕勒草原游牧牙帐',
    nameZh: '敕勒长袍长老',
    nameEn: 'Chile Steppe Silver-Staff Elder',
    raceId: 'human',
    portraitClassId: 'druid',
    custom3DKitId: 'chile_nomad_robe_elder',
    stature: { heightScale: 1.02, widthScale: 1.02, chestDepthScale: 1.02, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'fur_pelt',
      beardStyle: 'full_beard',
      primary: 0x5c3d2e,
      secondary: 0xd8ceb8,
      trim: 0xb08843,
      cape: 0x473025,
      pants: 0x2e2620,
      boots: 0x261d16,
      skin: 0xcfa17a,
      hair: 0xd6d1c7,
      restTorsoPitch: 0.05,
      restRArmX: -0.44,
      restLArmX: -0.34,
    },
    greetingZh: '“毡帐里的奶茶刚滚过三沸，牵双峰驼远行的商客都爱在咱们敕勒营盘歇脚换盐。”',
    toolMentionZh: '狐毛镶边胡桃锦袍、狼首白银牧杖与青铜酥油灯',
  },

  // 2. 翠环德鲁伊林地 (Emerald Druid Sanctuary)
  druid_antler_archsage: {
    roleId: 'druid_antler_archsage',
    enclaveFactionId: 'emerald_druid_circle',
    enclaveNameZh: '翠环古林德鲁伊秘苑',
    nameZh: '德鲁伊鹿角大贤者',
    nameEn: 'Archdruid Antlered Elder-Sage',
    raceId: 'elf',
    subraceId: 'wood_elf',
    portraitClassId: 'druid',
    custom3DKitId: 'druid_antler_archsage',
    stature: { heightScale: 1.08, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.98 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      primary: 0x4b5c40,
      secondary: 0xd6ccb6,
      trim: 0xa38546,
      cape: 0x3a4a31,
      pants: 0x332b22,
      boots: 0x2e2218,
      skin: 0xebd0b3,
      hair: 0xd9d4c7,
      restRArmX: -0.46,
      restLArmX: -0.38,
    },
    greetingZh: '“古橡年轮记下了每一场春雨与灰烬，只要你不伤林间母树，翠环泉水便为你敞开。”',
    toolMentionZh: '枝杈鹿角木冠、苔绿亚麻圣袍与翠玉盘根古木杖',
  },
  druid_herb_apprentice: {
    roleId: 'druid_herb_apprentice',
    enclaveFactionId: 'emerald_druid_circle',
    enclaveNameZh: '翠环古林德鲁伊秘苑',
    nameZh: '德鲁伊采药学徒',
    nameEn: 'Emerald Grove Herb-Gatherer Apprentice',
    raceId: 'half_elf',
    subraceId: 'wood_half_elf',
    portraitClassId: 'druid',
    custom3DKitId: 'druid_herb_apprentice',
    stature: { heightScale: 0.98, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.01 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      primary: 0x59694b,
      secondary: 0xdad0bc,
      trim: 0x99753d,
      pants: 0x3b3328,
      boots: 0x33251a,
      skin: 0xe6be9a,
      hair: 0x5c3d24,
      restRArmX: -0.38,
      restLArmX: -0.42,
    },
    greetingZh: '“刚从覆苔倒木旁采到带着晨露的银叶草，熬成净毒膏最能克制沼泽瘴气！”',
    toolMentionZh: '背负草编采药竹篓、弯月银药镰与灵草束',
  },

  // 3. 云顶苦修僧院 (Cloudpeak Ascetic Monastery)
  cloudpeak_ascetic_friar: {
    roleId: 'cloudpeak_ascetic_friar',
    enclaveFactionId: 'cloudpeak_ascetic_monastery',
    enclaveNameZh: '云顶断崖苦修禅院',
    nameZh: '云顶苦修灰褐僧侣',
    nameEn: 'Cloudpeak Ash-Robe Ascetic Friar',
    raceId: 'human',
    portraitClassId: 'monk',
    custom3DKitId: 'cloudpeak_ascetic_friar',
    stature: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'cloth',
      primary: 0x63584c,
      secondary: 0xc9beaa,
      trim: 0x8f6d3b,
      pants: 0x36312c,
      boots: 0x2b221a,
      skin: 0xd9b08c,
      hair: 0x3b3530,
      restRArmX: -0.46,
      restLArmX: -0.42,
    },
    greetingZh: '“山风凛冽方能涤清妄念，施主登此云顶石阶，不妨饮一钵雪泉暖茶。”',
    toolMentionZh: '粗麻灰褐苦修袍、木念珠、六环铜锡杖与化缘木钵',
  },
  cloudpeak_bell_martial_monk: {
    roleId: 'cloudpeak_bell_martial_monk',
    enclaveFactionId: 'cloudpeak_ascetic_monastery',
    enclaveNameZh: '云顶断崖苦修禅院',
    nameZh: '云顶撞钟武僧',
    nameEn: 'Cloudpeak Bell-Ram Martial Monk',
    raceId: 'goliath',
    portraitClassId: 'monk',
    custom3DKitId: 'cloudpeak_bell_martial_monk',
    stature: { heightScale: 1.14, widthScale: 1.16, chestDepthScale: 1.14, headRatio: 0.96 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      primary: 0x525c48,
      secondary: 0xcfc4ae,
      trim: 0xa6803f,
      pants: 0x33362f,
      boots: 0x292119,
      skin: 0x9aa6b2,
      hair: 0x1e242b,
      restRArmX: -0.52,
      restLArmX: -0.36,
    },
    greetingZh: '“晨钟暮鼓皆是拳架呼吸，若有邪祟敢犯山门，这根包铜撞钟杵便是降魔金刚杵！”',
    toolMentionZh: '灰橄榄武僧劲装、古铜护腕与包铜撞钟重木杵',
  },

  // 4. 灰帆自由港同盟 (Greysail Freeport League)
  greysail_freeport_magnate: {
    roleId: 'greysail_freeport_magnate',
    enclaveFactionId: 'greysail_freeport_league',
    enclaveNameZh: '灰帆自由贸易港埠',
    nameZh: '灰帆自由港豪商',
    nameEn: 'Greysail Freeport Maritime Magnate',
    raceId: 'human',
    portraitClassId: 'bard',
    custom3DKitId: 'greysail_freeport_magnate',
    stature: { heightScale: 1.04, widthScale: 1.06, chestDepthScale: 1.06, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'velvet_highcollar_coat',
      pauldronStyle: 'fur_pelt',
      primary: 0x415366,
      secondary: 0xdad0bc,
      trim: 0xb38b46,
      cape: 0x334252,
      pants: 0x283038,
      boots: 0x241c17,
      skin: 0xd9ad87,
      hair: 0x4a3728,
      beardStyle: 'short_mustache',
      restRArmX: -0.52,
      restLArmX: -0.40,
    },
    greetingZh: '“在灰帆自由港，不问王庭出身只认契约与现银！刚靠岸的南洋香料和北山冷铁应有尽有。”',
    toolMentionZh: '海獭毛领板岩蓝大衣、黄铜单筒望远镜与海贸总账册',
  },
  greysail_mercenary_halberdier: {
    roleId: 'greysail_mercenary_halberdier',
    enclaveFactionId: 'greysail_freeport_league',
    enclaveNameZh: '灰帆自由贸易港埠',
    nameZh: '灰帆雇佣兵戟卫',
    nameEn: 'Greysail Free-Company Halberdier',
    raceId: 'dwarf',
    subraceId: 'shield_dwarf',
    portraitClassId: 'fighter',
    custom3DKitId: 'greysail_mercenary_halberdier',
    stature: { heightScale: 0.92, widthScale: 1.18, chestDepthScale: 1.16, headRatio: 1.04 },
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      beardStyle: 'dwarf_braided',
      primary: 0x4a5968,
      secondary: 0x9aa2ab,
      trim: 0xa8823e,
      pants: 0x2e353d,
      boots: 0x29211a,
      skin: 0xd49b72,
      hair: 0x783c1e,
      restRArmX: -0.42,
      restLArmX: -0.38,
    },
    greetingZh: '“自由港规矩简单：交足泊位费平平安安，敢在码头拔刀闹事就尝尝矮人钩戟的厉害。”',
    toolMentionZh: '宽檐铁盔、哑光半身胸甲、钩镰长戟与包铁圆盾',
  },

  // 5. 草泽炼金药师聚落 (Fen Alchemist Conclave)
  marsh_beakmask_apothecary: {
    roleId: 'marsh_beakmask_apothecary',
    enclaveFactionId: 'fen_alchemist_conclave',
    enclaveNameZh: '草泽百草炼金水寨',
    nameZh: '草泽鸟嘴面具炼金药师',
    nameEn: 'Fenland Beak-Mask Plague Apothecary',
    raceId: 'human',
    portraitClassId: 'wizard',
    custom3DKitId: 'marsh_beakmask_apothecary',
    stature: { heightScale: 1.04, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'bandit_leather_duster',
      pauldronStyle: 'mantle',
      primary: 0x465242,
      secondary: 0x5c4735,
      trim: 0xa3803e,
      cape: 0x364033,
      pants: 0x282e26,
      boots: 0x241c16,
      skin: 0xd4b296,
      hair: 0x292420,
      restRArmX: -0.46,
      restLArmX: -0.44,
    },
    greetingZh: '“鸟嘴皮罩里塞满了苦艾、迷迭香与樟脑，在这片毒沼熬制解毒灵药全靠它隔绝死雾。”',
    toolMentionZh: '油蜡皮革鸟嘴防瘴面具、防毒风衣、蒸馏药剂瓶与黄铜防雾灯',
  },
  marsh_punt_herb_gatherer: {
    roleId: 'marsh_punt_herb_gatherer',
    enclaveFactionId: 'fen_alchemist_conclave',
    enclaveNameZh: '草泽百草炼金水寨',
    nameZh: '草泽撑篙采药人',
    nameEn: 'Fenland Reed-Hat Punt Herbalist',
    raceId: 'halfling',
    subraceId: 'strongheart_halfling',
    portraitClassId: 'ranger',
    custom3DKitId: 'marsh_punt_herb_gatherer',
    stature: { heightScale: 0.80, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 1.12 },
    appearance3D: {
      bodyStyle: 'fisher_oilskin',
      pauldronStyle: 'cloth',
      primary: 0x546148,
      secondary: 0xcfc3aa,
      trim: 0x8f6b36,
      pants: 0x363b30,
      boots: 0x261f18,
      skin: 0xe2b48f,
      hair: 0x6b4222,
      restRArmX: -0.44,
      restLArmX: -0.34,
    },
    greetingZh: '“浅滩芦苇荡底下藏着最珍贵的沼泽睡莲根，跟着我的竹篙走准不会踩进流泥坑！”',
    toolMentionZh: '宽檐芦苇斗笠、背负水草药篓与长竹撑船篙',
  },

  // 6. 秘银考古团营地 (Mithril Archaeology Expedition)
  mithril_goggle_archivist: {
    roleId: 'mithril_goggle_archivist',
    enclaveFactionId: 'mithril_archaeology_expedition',
    enclaveNameZh: '秘银古遗迹考古营地',
    nameZh: '秘银考古团黄铜护目镜学者',
    nameEn: 'Mithril Expedition Brass-Goggle Archivist',
    raceId: 'gnome',
    subraceId: 'rock_gnome',
    portraitClassId: 'wizard',
    custom3DKitId: 'mithril_goggle_archivist',
    stature: { heightScale: 0.82, widthScale: 0.90, chestDepthScale: 0.90, headRatio: 1.14 },
    appearance3D: {
      bodyStyle: 'noble_doublet',
      pauldronStyle: 'leather',
      primary: 0x634934,
      secondary: 0xd8ceb8,
      trim: 0xb38b46,
      cape: 0x475666,
      pants: 0x2e343b,
      boots: 0x291e16,
      skin: 0xe5b899,
      hair: 0x8c5828,
      restRArmX: -0.48,
      restLArmX: -0.44,
    },
    greetingZh: '“这方断碑上的古帝国星轨铭文终于对上了！快帮我扶稳黄铜星盘，别让风吹偏了铅垂线。”',
    toolMentionZh: '双镜片黄铜放大护目镜、测绘卷筒、黄铜星盘仪与石刻拓板',
  },
  mithril_clockwork_artificer: {
    roleId: 'mithril_clockwork_artificer',
    enclaveFactionId: 'mithril_archaeology_expedition',
    enclaveNameZh: '秘银古遗迹考古营地',
    nameZh: '秘银发条技师',
    nameEn: 'Mithril Clockwork Gear-Artificer',
    raceId: 'dwarf',
    subraceId: 'gold_dwarf',
    portraitClassId: 'fighter',
    custom3DKitId: 'mithril_clockwork_artificer',
    stature: { heightScale: 0.92, widthScale: 1.14, chestDepthScale: 1.14, headRatio: 1.04 },
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'leather',
      beardStyle: 'dwarf_forked_rings',
      primary: 0x543f2d,
      secondary: 0x465563,
      trim: 0xb89047,
      pants: 0x2b3036,
      boots: 0x241b14,
      skin: 0xcfa078,
      hair: 0x5c361c,
      restRArmX: -0.42,
      restLArmX: -0.46,
    },
    greetingZh: '“古遗迹闸门全是精密青铜擒纵齿结构，硬砸只会触发自毁，得靠我的发条扭矩扳手！”',
    toolMentionZh: '背负双齿轮黄铜发条动力箱、齿轮扳手锤与秘银发条芯',
  },

  // Bonus Highland Camel Caravan Trader paired with `bactrian_pack_camel`
  highland_camel_caravaneer: {
    roleId: 'highland_camel_caravaneer',
    enclaveFactionId: 'chile_steppe_nomads',
    enclaveNameZh: '高原双峰驼丝路商帮',
    nameZh: '高原双峰驼行商客',
    nameEn: 'Highland Bactrian-Camel Caravaneer',
    raceId: 'human',
    portraitClassId: 'bard',
    custom3DKitId: 'highland_camel_caravaneer',
    leadsBactrianCamel: true,
    stature: { heightScale: 1.04, widthScale: 1.04, chestDepthScale: 1.04, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'bandit_leather_duster',
      pauldronStyle: 'fur_pelt',
      primary: 0x6e4b34,
      secondary: 0xd6cbb5,
      trim: 0xb08842,
      cape: 0x523928,
      pants: 0x332d28,
      boots: 0x291e16,
      skin: 0xd1a17b,
      hair: 0x261e18,
      restRArmX: -0.44,
      restLArmX: -0.38,
    },
    greetingZh: '“双峰老驼最耐高原寒风与碎石坡，驼背上驮的尽是敕勒毛毡、岩盐与秘银古玩！”',
    toolMentionZh: '高原防风皮袍、引驼铜铃木杖与随行双峰驮驼',
  },
});

export const NEUTRAL_ENCLAVE_FACTION_PROFILES = Object.freeze({
  chile_steppe_nomads: Object.freeze({
    factionId: 'chile_steppe_nomads',
    nameZh: '敕勒草原游牧部族',
    defaultPos: { x: -620, z: 185 },
    primaryRoles: Object.freeze(['chile_nomad_falconer', 'chile_nomad_robe_elder']),
    includeBactrianCamelTrader: true,
    camelRugHex: 0x73382e,
    camelTrimHex: 0xb38b46,
  }),
  emerald_druid_circle: Object.freeze({
    factionId: 'emerald_druid_circle',
    nameZh: '翠环古林德鲁伊结社',
    defaultPos: { x: 540, z: 120 },
    primaryRoles: Object.freeze(['druid_antler_archsage', 'druid_herb_apprentice']),
    includeBactrianCamelTrader: false,
    camelRugHex: 0x4c5c41,
    camelTrimHex: 0xad8b48,
  }),
  cloudpeak_ascetic_monastery: Object.freeze({
    factionId: 'cloudpeak_ascetic_monastery',
    nameZh: '云顶断崖苦修僧院',
    defaultPos: { x: 210, z: -690 },
    primaryRoles: Object.freeze(['cloudpeak_ascetic_friar', 'cloudpeak_bell_martial_monk']),
    includeBactrianCamelTrader: false,
    camelRugHex: 0x63584c,
    camelTrimHex: 0xa6803f,
  }),
  greysail_freeport_league: Object.freeze({
    factionId: 'greysail_freeport_league',
    nameZh: '灰帆自由港贸易同盟',
    defaultPos: { x: 185, z: 620 },
    primaryRoles: Object.freeze(['greysail_freeport_magnate', 'greysail_mercenary_halberdier']),
    includeBactrianCamelTrader: true,
    camelRugHex: 0x415366,
    camelTrimHex: 0xb38b46,
  }),
  fen_alchemist_conclave: Object.freeze({
    factionId: 'fen_alchemist_conclave',
    nameZh: '草泽百草炼金药师会',
    defaultPos: { x: -340, z: 430 },
    primaryRoles: Object.freeze(['marsh_beakmask_apothecary', 'marsh_punt_herb_gatherer']),
    includeBactrianCamelTrader: false,
    camelRugHex: 0x465242,
    camelTrimHex: 0xa3803e,
  }),
  mithril_archaeology_expedition: Object.freeze({
    factionId: 'mithril_archaeology_expedition',
    nameZh: '秘银古遗迹考古学会',
    defaultPos: { x: 610, z: -310 },
    primaryRoles: Object.freeze(['mithril_goggle_archivist', 'mithril_clockwork_artificer']),
    includeBactrianCamelTrader: true,
    camelRugHex: 0x634934,
    camelTrimHex: 0xb38b46,
  }),
});

function _resolveNeutralEnclaveProfileKey(enclaveLike, index = 0) {
  const keys = Object.keys(NEUTRAL_ENCLAVE_FACTION_PROFILES);
  if (!enclaveLike || typeof enclaveLike !== 'object') {
    return keys[index % keys.length];
  }
  const raw = [
    enclaveLike.enclaveFactionId,
    enclaveLike.factionId,
    enclaveLike.enclaveType,
    enclaveLike.type,
    enclaveLike.archetype,
    enclaveLike.theme,
    enclaveLike.id,
    enclaveLike.name,
    enclaveLike.nameZh,
    enclaveLike.biome,
    enclaveLike.macroZone,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (NEUTRAL_ENCLAVE_FACTION_PROFILES[enclaveLike.enclaveFactionId]) return enclaveLike.enclaveFactionId;
  if (NEUTRAL_ENCLAVE_FACTION_PROFILES[enclaveLike.factionId]) return enclaveLike.factionId;
  if (raw.includes('nomad') || raw.includes('chile') || raw.includes('steppe') || raw.includes('yurt') || raw.includes('敕勒') || raw.includes('游牧') || raw.includes('plateau')) {
    return 'chile_steppe_nomads';
  }
  if (raw.includes('druid') || raw.includes('grove') || raw.includes('sylvan') || raw.includes('德鲁伊') || raw.includes('古橡') || raw.includes('圣林')) {
    return 'emerald_druid_circle';
  }
  if (raw.includes('monk') || raw.includes('monastic') || raw.includes('astral') || raw.includes('monastery') || raw.includes('ascetic') || raw.includes('cloud') || raw.includes('苦修') || raw.includes('隐修') || raw.includes('僧') || raw.includes('禅')) {
    return 'cloudpeak_ascetic_monastery';
  }
  if (raw.includes('freeport') || raw.includes('greysail') || raw.includes('harbor') || raw.includes('port') || raw.includes('灰帆') || raw.includes('自由港')) {
    return 'greysail_freeport_league';
  }
  if (raw.includes('alchem') || raw.includes('apothecary') || raw.includes('marsh') || raw.includes('fen') || raw.includes('swamp') || raw.includes('草泽') || raw.includes('药师')) {
    return 'fen_alchemist_conclave';
  }
  if (raw.includes('mithril') || raw.includes('archaeolog') || raw.includes('clockwork') || raw.includes('expedition') || raw.includes('ruin') || raw.includes('秘银') || raw.includes('考古')) {
    return 'mithril_archaeology_expedition';
  }
  return keys[index % keys.length];
}

/**
 * Spawns all 12 culturally & occupationally bespoke 3D Neutral Enclave Inhabitants
 * (+ Highland Bactrian Pack Camel Caravans `bactrian_pack_camel`) across the 6 Major Neutral Factions,
 * strictly respecting dry ground (>= SEA_LEVEL_Y), lava-free terrain, and enclave building exclusion boxes.
 */
export function generateNeutralEnclaveInhabitants(enclaves = null, getWalkableY = null, options = {}) {
  const seed = String(options.seed || 'cinder_crown_v16_neutral_enclaves');
  const macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(seed);
  const walkYFn = typeof getWalkableY === 'function'
    ? getWalkableY
    : (typeof options.getWalkableY === 'function' ? options.getWalkableY : null);

  let enclaveList = [];
  if (Array.isArray(enclaves) && enclaves.length > 0) {
    enclaveList = enclaves;
  } else if (enclaves instanceof Map && enclaves.size > 0) {
    enclaveList = Array.from(enclaves.values());
  } else if (enclaves && typeof enclaves === 'object' && Object.keys(enclaves).length > 0) {
    if (Array.isArray(enclaves.enclaves)) enclaveList = enclaves.enclaves;
    else if (Array.isArray(enclaves.sites)) enclaveList = enclaves.sites;
    else enclaveList = Object.values(enclaves);
  }

  if (enclaveList.length === 0 && Array.isArray(macroGraph?.neutralFactionEnclaves) && macroGraph.neutralFactionEnclaves.length > 0) {
    enclaveList = macroGraph.neutralFactionEnclaves;
  }
  if (enclaveList.length === 0) {
    enclaveList = Object.values(NEUTRAL_ENCLAVE_FACTION_PROFILES).map((prof, idx) => ({
      id: `enclave_${prof.factionId}_${idx}`,
      enclaveFactionId: prof.factionId,
      nameZh: prof.nameZh,
      x: prof.defaultPos.x,
      z: prof.defaultPos.z,
      radius: 18.0,
    }));
  }

  const placedActors = Array.isArray(options.existingActors) ? [...options.existingActors] : [];
  const baseObstacles = Array.isArray(options.extraObstacles) ? [...options.extraObstacles] : [];
  const inhabitants = [];
  const packCamels = [];
  const enclavePopulations = [];

  for (let eIdx = 0; eIdx < enclaveList.length; eIdx++) {
    const enc = enclaveList[eIdx] || {};
    const profileKey = _resolveNeutralEnclaveProfileKey(enc, eIdx);
    const facProfile = NEUTRAL_ENCLAVE_FACTION_PROFILES[profileKey];
    const encId = String(enc.id || enc.enclaveId || `enclave_${profileKey}_${eIdx}`);
    const encNameZh = String(enc.nameZh || enc.name || facProfile.nameZh);
    const centerX = Number(enc.worldPos?.x ?? enc.position?.x ?? enc.x ?? facProfile.defaultPos.x);
    const centerZ = Number(enc.worldPos?.z ?? enc.position?.z ?? enc.z ?? facProfile.defaultPos.z);
    const encRadius = Math.max(8.0, Number(enc.radius ?? enc.outerRadiusM ?? 16.0));

    const localObstacles = [...baseObstacles];
    const rawBoxes = enc.exclusionBoxes || enc.worldExclusionBoxes || enc.buildingBoxes;
    if (Array.isArray(rawBoxes)) {
      for (let b = 0; b < rawBoxes.length; b++) {
        const norm = normalizeObstacleSpec(rawBoxes[b], b + 1);
        if (norm) localObstacles.push(norm);
      }
    }

    const rng = createCausalRng(`${seed}::${encId}::${profileKey}`);
    const rolesToSpawn = [
      facProfile.primaryRoles[0],
      facProfile.primaryRoles[1],
      facProfile.primaryRoles[0],
      facProfile.primaryRoles[1],
    ];
    const wantsCamelTrader =
      enc.includeCamelCaravan !== undefined
        ? Boolean(enc.includeCamelCaravan)
        : facProfile.includeBactrianCamelTrader;
    if (wantsCamelTrader) {
      rolesToSpawn.push('highland_camel_caravaneer');
    }

    const enclaveMembers = [];
    const enclaveCamels = [];

    for (let rIdx = 0; rIdx < rolesToSpawn.length; rIdx++) {
      const roleId = rolesToSpawn[rIdx];
      const tpl = NEUTRAL_ENCLAVE_INHABITANT_CATALOG[roleId];
      if (!tpl) continue;

      const ang = (rIdx / Math.max(1, rolesToSpawn.length)) * Math.PI * 2 + rng.nextFloat() * 0.42;
      const dist = Math.min(encRadius * 0.56, 4.2 + (rIdx % 3) * 2.4);
      const rawX = centerX + Math.cos(ang) * dist;
      const rawZ = centerZ + Math.sin(ang) * dist;
      const capRad = resolveActorCapsuleRadius(roleId, tpl.stature);

      const safePos = resolveSafeActorSpawnPosition(rawX, rawZ, {
        macroGraph,
        getWalkableY: walkYFn,
        extraObstacles: localObstacles,
        radius: capRad,
        existingActors: placedActors,
        enforceAboveSeaLevel: true,
        seed: `${seed}::${encId}::m${rIdx}`,
        initialAngle: ang,
      });

      const wpB = resolveSafeActorSpawnPosition(
        safePos.x + Math.cos(ang + 1.1) * 4.2,
        safePos.z + Math.sin(ang + 1.1) * 4.2,
        {
          macroGraph,
          getWalkableY: walkYFn,
          extraObstacles: localObstacles,
          radius: capRad,
          existingActors: null,
          enforceAboveSeaLevel: true,
          seed: `${seed}::${encId}::wp${rIdx}`,
        }
      );
      const patrolWaypoints = [
        { x: safePos.x, z: safePos.z },
        { x: wpB.x, z: wpB.z },
      ];

      const lexKey = RACIAL_NAME_LEXICON[tpl.raceId] ? tpl.raceId : 'human';
      const lex = RACIAL_NAME_LEXICON[lexKey];
      const given = rng.pick(lex.given);
      const surname = rng.pick(lexKey === 'human' ? lex.surnamesRiver : lex.surnames);
      const fullNameZh = `${given}·${surname}`;
      const morphKey = (tpl.subraceId && CANONICAL_RACE_MORPHS[tpl.subraceId]) ? tpl.subraceId : tpl.raceId;
      const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;

      const appearanceSpec = {
        archetype: tpl.portraitClassId,
        roleId: tpl.roleId,
        custom3DKitId: tpl.custom3DKitId,
        raceId: tpl.raceId,
        subraceId: tpl.subraceId || null,
        stature: { ...tpl.stature },
        voxelMorph: {
          ...baseMorph,
          raceId: tpl.raceId,
          subraceId: tpl.subraceId || null,
          ...tpl.stature,
          skinHex: tpl.appearance3D.skin,
          hairHex: tpl.appearance3D.hair,
          beardType: tpl.appearance3D.beardStyle || baseMorph.beardType || 'none',
        },
        ...tpl.appearance3D,
        headgear: 'none',
        rightHand: 'none',
        leftHand: 'none',
        seed: `${seed}::${encId}::mesh${rIdx}`,
      };

      const actorId = `neutral_${encId}_${roleId}_${rIdx}`;
      const yaw = Number(Math.atan2(wpB.x - safePos.x, wpB.z - safePos.z).toFixed(3));
      const npcRecord = {
        id: actorId,
        enclaveId: encId,
        enclaveNameZh: encNameZh,
        enclaveFactionId: facProfile.factionId,
        factionId: facProfile.factionId,
        factionNameZh: facProfile.nameZh,
        isNeutralEnclaveInhabitant: true,
        isHostile: false,
        roleId: tpl.roleId,
        occupationId: tpl.roleId,
        occupationNameZh: tpl.nameZh,
        name: fullNameZh,
        title: tpl.nameZh,
        fullDisplayTitle: `${encNameZh} ${tpl.nameZh} ${fullNameZh}`,
        raceId: tpl.raceId,
        subraceId: tpl.subraceId || null,
        classId: tpl.portraitClassId,
        archetype: tpl.portraitClassId,
        custom3DKitId: tpl.custom3DKitId,
        stature: { ...tpl.stature },
        appearanceSpec,
        culturalPalette: {
          primaryHex: tpl.appearance3D.primary,
          secondaryHex: tpl.appearance3D.secondary,
          trimHex: tpl.appearance3D.trim,
          primaryCss: hexIntToCss(tpl.appearance3D.primary),
          secondaryCss: hexIntToCss(tpl.appearance3D.secondary),
          trimCss: hexIntToCss(tpl.appearance3D.trim),
        },
        portraitDescriptor: {
          id: actorId,
          name: fullNameZh,
          raceId: tpl.raceId,
          subraceId: tpl.subraceId || null,
          classId: tpl.portraitClassId,
          archetype: tpl.portraitClassId,
          hairColor: hexIntToCss(tpl.appearance3D.hair),
          armorTint: hexIntToCss(tpl.appearance3D.primary),
          isHostile: false,
        },
        greeting: tpl.greetingZh,
        greetingZh: tpl.greetingZh,
        toolMentionZh: tpl.toolMentionZh,
        behaviorMode: 'enclave_patrol_stroll',
        patrolWaypoints,
        patrolSpeed: 1.22,
        yaw,
        radius: capRad,
        capsuleRadius: capRad,
        position: { x: safePos.x, y: safePos.y, z: safePos.z },
        worldPos: { x: safePos.x, y: safePos.y, z: safePos.z },
      };

      placedActors.push(npcRecord);
      inhabitants.push(npcRecord);
      enclaveMembers.push(npcRecord);

      if (tpl.leadsBactrianCamel) {
        const camelRawX = safePos.x - Math.sin(yaw) * 2.15;
        const camelRawZ = safePos.z - Math.cos(yaw) * 2.15;
        const safeCamelPos = resolveSafeActorSpawnPosition(camelRawX, camelRawZ, {
          macroGraph,
          getWalkableY: walkYFn,
          extraObstacles: localObstacles,
          radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
          existingActors: placedActors,
          enforceAboveSeaLevel: true,
          seed: `${seed}::${encId}::camel${rIdx}`,
        });
        const camelUnit = {
          id: `neutral_${encId}_bactrian_camel_${rIdx}`,
          enclaveId: encId,
          enclaveFactionId: facProfile.factionId,
          name: `${encNameZh}双峰驮货商驼`,
          archetype: 'bactrian_pack_camel',
          mountArchetype: 'bactrian_pack_camel',
          occupationId: 'bactrian_pack_camel',
          isPackCamel: true,
          isBactrianPackCamel: true,
          isHostile: false,
          ownerTraderId: actorId,
          formationLeaderId: actorId,
          formationLateralM: 0,
          formationBackM: -2.15,
          behaviorMode: 'enclave_camel_follow',
          patrolWaypoints,
          patrolSpeed: 1.22,
          yaw,
          liveryColors: {
            canopyHex: facProfile.camelRugHex,
            trimHex: facProfile.camelTrimHex,
          },
          radius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
          capsuleRadius: CARAVAN_CAMEL_CAPSULE_RADIUS_M,
          position: { x: safeCamelPos.x, y: safeCamelPos.y, z: safeCamelPos.z },
          worldPos: { x: safeCamelPos.x, y: safeCamelPos.y, z: safeCamelPos.z },
        };
        npcRecord.companionCamelId = camelUnit.id;
        npcRecord.companionMountArchetype = 'bactrian_pack_camel';
        placedActors.push(camelUnit);
        packCamels.push(camelUnit);
        enclaveCamels.push(camelUnit);
      }
    }

    enclavePopulations.push({
      enclaveId: encId,
      enclaveFactionId: facProfile.factionId,
      nameZh: encNameZh,
      center: { x: centerX, z: centerZ },
      inhabitants: enclaveMembers,
      packCamels: enclaveCamels,
    });
  }

  return {
    enclaveCount: enclavePopulations.length,
    enclavePopulations,
    inhabitants,
    packCamels,
    allActors: [...inhabitants, ...packCamels],
  };
}

/* ============================================================================
 * 8C-V16. 0.032m Greedy-Meshed Micro-Voxel 3D Equipment, Helmets, Weapons,
 *         Dire Warg Mount & Bactrian Twin-Hump Pack Camel Prototype Sculptor
 * ========================================================================== */

const _V16_KIT_GEOMETRY_CACHE = new Map();
let _v16FallbackMaterials = null;

function _getV16SharedVoxelMaterials(rig = null) {
  if (rig?.pbrMat && rig?.emissiveMat) {
    return { pbrMaterial: rig.pbrMat, emissiveMaterial: rig.emissiveMat };
  }
  if (!_v16FallbackMaterials) {
    _v16FallbackMaterials = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  return _v16FallbackMaterials;
}

function _createVoxelPen(sx, sy, sz) {
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const box = (x0, y0, z0, x1, y1, z1, hex, mat = MAT_MATTE) => {
    const ax = Math.max(0, Math.min(sx - 1, Math.round(Math.min(x0, x1))));
    const bx = Math.max(0, Math.min(sx - 1, Math.round(Math.max(x0, x1))));
    const ay = Math.max(0, Math.min(sy - 1, Math.round(Math.min(y0, y1))));
    const by = Math.max(0, Math.min(sy - 1, Math.round(Math.max(y0, y1))));
    const az = Math.max(0, Math.min(sz - 1, Math.round(Math.min(z0, z1))));
    const bz = Math.max(0, Math.min(sz - 1, Math.round(Math.max(z0, z1))));
    for (let y = ay; y <= by; y++) {
      for (let z = az; z <= bz; z++) {
        for (let x = ax; x <= bx; x++) {
          vol.set(x, y, z, hex, mat);
        }
      }
    }
  };
  const line = (x0, y0, z0, x1, y1, z1, r, hex, mat = MAT_MATTE) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    const rr = Math.max(0, Math.round(r));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      const cz = Math.round(z0 + (z1 - z0) * t);
      box(cx - rr, cy - rr, cz - rr, cx + rr, cy + rr, cz + rr, hex, mat);
    }
  };
  return { vol, box, line };
}

function _buildCachedKitPartMesh(cacheKey, voxelSize, originOffset, mats, buildFn) {
  let entry = _V16_KIT_GEOMETRY_CACHE.get(cacheKey);
  if (!entry) {
    const vol = buildFn();
    const rawGroup = buildVoxelMeshGroup(vol, voxelSize, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const ch of rawGroup.children) {
      if (ch.isMesh && ch.name === 'voxel_solid' && ch.geometry.attributes.position?.count > 0) {
        solidGeometry = ch.geometry;
      } else if (ch.isMesh && ch.name === 'voxel_emissive' && ch.geometry.attributes.position?.count > 0) {
        emissiveGeometry = ch.geometry;
      }
    }
    entry = { solidGeometry, emissiveGeometry };
    _V16_KIT_GEOMETRY_CACHE.set(cacheKey, entry);
  }

  const partGroup = new THREE.Group();
  partGroup.name = `kit_${cacheKey}`;
  if (entry.solidGeometry) {
    const sm = new THREE.Mesh(entry.solidGeometry, mats.pbrMaterial);
    sm.castShadow = true;
    sm.receiveShadow = true;
    partGroup.add(sm);
  }
  if (entry.emissiveGeometry) {
    const em = new THREE.Mesh(entry.emissiveGeometry, mats.emissiveMaterial);
    partGroup.add(em);
  }
  return partGroup;
}

const _DARK_IRON = 0x242629;
const _BLACK_STEEL = 0x1a1c1f;
const _AGED_STEEL = 0x5d646b;
const _RUST_IRON = 0x4f3629;
const _ANTIQUE_BRASS = 0xa6803e;
const _TARNISHED_BRONZE = 0x7a6239;
const _VERDIGRIS_BRONZE = 0x3b5954;
const _DARK_OAK = 0x4a3321;
const _ASH_WOOD = 0x634b35;
const _BLEACHED_BONE = 0xc7beaa;
const _AGED_BONE = 0xa69c86;
const _OLD_LEATHER = 0x523b29;
const _DARK_LEATHER = 0x33251b;
const _EMBER_COAL = 0xc94a18;
const _SPECTRAL_WISP = 0x52b896;
const _RIME_ICE = 0x8cb8cc;

function _buildBactrianPackCamel3D(entitySpec) {
  const canopyHex = harmonizeMedievalAttireHex(entitySpec.liveryColors?.canopyHex ?? 0x6e382d, 0.36);
  const trimHex = harmonizeMedievalAttireHex(entitySpec.liveryColors?.trimHex ?? _ANTIQUE_BRASS, 0.42);
  const mats = _getV16SharedVoxelMaterials(null);
  const vs = 0.042;
  const key = `bactrian_pack_camel::${canopyHex.toString(16)}::${trimHex.toString(16)}`;
  const mesh = _buildCachedKitPartMesh(key, vs, { x: -12 * vs, y: 0, z: -22 * vs }, mats, () => {
    const { vol, box, line } = _createVoxelPen(25, 48, 46);
    const furMain = 0x9c7853;
    const furMane = 0x5c4228;
    const furLight = 0xb5926b;
    // Four sturdy camel legs + padded two-toed feet
    for (const [lx, lz] of [[7, 11], [17, 11], [7, 32], [17, 32]]) {
      box(lx - 1, 0, lz - 1, lx + 1, 1, lz + 2, 0x3b2c20);
      box(lx - 1, 2, lz - 1, lx + 1, 18, lz + 1, furMain);
      box(lx - 1, 10, lz - 1, lx + 1, 12, lz + 1, furMane);
    }
    // Deep barrel torso + shaggy winter throat/belly mane
    box(6, 18, 9, 18, 29, 34, furMain);
    box(7, 16, 12, 17, 18, 32, furMane);
    // Signature Twin Bactrian Furry Humps (front & rear)
    box(8, 30, 25, 16, 37, 32, furMain);
    box(9, 37, 26, 15, 39, 31, furMane);
    box(8, 30, 12, 16, 36, 19, furMain);
    box(9, 36, 13, 15, 38, 18, furMane);
    // Saddle blanket + twin timber cargo pannier crates + rolled wool carpet + brass camel bell
    box(5, 23, 15, 19, 31, 29, canopyHex);
    box(5, 22, 15, 19, 23, 29, trimHex, MAT_METAL);
    box(2, 20, 16, 5, 29, 28, _DARK_OAK);
    box(19, 20, 16, 22, 29, 28, _DARK_OAK);
    box(2, 24, 16, 22, 25, 28, _ANTIQUE_BRASS, MAT_METAL);
    box(7, 31, 19, 17, 35, 25, canopyHex);
    // Curved U-shaped camel neck, shaggy throat beard, head, ears & halter bridle
    line(12, 22, 33, 12, 35, 40, 2, furMain);
    box(10, 18, 34, 14, 26, 38, furMane);
    box(9, 34, 38, 15, 40, 42, furLight);
    box(10, 35, 41, 14, 38, 45, furLight);
    box(9, 40, 38, 10, 42, 40, furMane);
    box(14, 40, 38, 15, 42, 40, furMane);
    box(9, 36, 39, 15, 37, 43, _OLD_LEATHER);
    box(11, 28, 39, 13, 31, 41, _ANTIQUE_BRASS, MAT_METAL);
    // Tail
    line(12, 26, 8, 12, 17, 6, 1, furMane);
    return vol;
  });
  return mesh;
}

function _buildDireWargMount3D(mats) {
  const vs = 0.038;
  return _buildCachedKitPartMesh('mount_dire_warg_v16', vs, { x: -11 * vs, y: 0, z: -21 * vs }, mats, () => {
    const { vol, box, line } = _createVoxelPen(23, 30, 44);
    const peltDark = 0x2e2a27;
    const peltMid = 0x453e38;
    const peltBelly = 0x61584f;
    // Muscular 4 wolf legs & clawed paws
    for (const [lx, lz] of [[6, 10], [16, 10], [6, 30], [16, 30]]) {
      box(lx - 1, 0, lz - 1, lx + 1, 1, lz + 2, _BLACK_STEEL);
      box(lx - 1, 2, lz - 1, lx + 1, 11, lz + 1, peltDark);
    }
    // Broad chest, shaggy hackles, leaner waist & iron-studded orc saddle
    box(6, 11, 9, 16, 19, 25, peltMid);
    box(5, 12, 23, 17, 22, 33, peltDark);
    box(7, 10, 13, 15, 11, 28, peltBelly);
    box(5, 18, 15, 17, 21, 24, _OLD_LEATHER);
    box(5, 20, 15, 17, 21, 24, _RUST_IRON, MAT_METAL);
    // Snarling warg head, fangs, glowing amber eyes & swept ears
    box(7, 16, 32, 15, 24, 38, peltDark);
    box(8, 16, 37, 14, 20, 42, peltMid);
    box(8, 15, 38, 9, 16, 41, _BLEACHED_BONE);
    box(13, 15, 38, 14, 16, 41, _BLEACHED_BONE);
    box(7, 21, 36, 8, 22, 38, _EMBER_COAL, MAT_EMISSIVE);
    box(14, 21, 36, 15, 22, 38, _EMBER_COAL, MAT_EMISSIVE);
    box(7, 24, 32, 9, 28, 35, peltDark);
    box(13, 24, 32, 15, 28, 35, peltDark);
    // Bushy tail
    line(11, 17, 8, 11, 12, 2, 2, peltDark);
    return vol;
  });
}

function _attachBespoke3DKitToRig(group, kitId, spec = {}) {
  const rig = group?.userData?.rig;
  if (!rig || !kitId) return group;
  const mats = _getV16SharedVoxelMaterials(rig);
  const vs = 0.030;

  const addHead = (subKey, sx, sy, sz, ox, oy, oz, fn) => {
    const m = _buildCachedKitPartMesh(`head::${kitId}::${subKey}`, vs, { x: ox * vs, y: oy * vs, z: oz * vs }, mats, () => {
      const pen = _createVoxelPen(sx, sy, sz);
      fn(pen);
      return pen.vol;
    });
    rig.headPivot.add(m);
  };

  const addTorso = (subKey, sx, sy, sz, ox, oy, oz, fn) => {
    const m = _buildCachedKitPartMesh(`torso::${kitId}::${subKey}`, vs, { x: ox * vs, y: oy * vs, z: oz * vs }, mats, () => {
      const pen = _createVoxelPen(sx, sy, sz);
      fn(pen);
      return pen.vol;
    });
    rig.torsoMesh.add(m);
  };

  const addRightHand = (subKey, sx, sy, sz, ox, oy, oz, fn, rot = null) => {
    const m = _buildCachedKitPartMesh(`rh::${kitId}::${subKey}`, vs, { x: ox * vs, y: oy * vs, z: oz * vs }, mats, () => {
      const pen = _createVoxelPen(sx, sy, sz);
      fn(pen);
      return pen.vol;
    });
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    rig.rightGripPivot.add(m);
  };

  const addLeftHand = (subKey, sx, sy, sz, ox, oy, oz, fn, rot = null) => {
    const m = _buildCachedKitPartMesh(`lh::${kitId}::${subKey}`, vs, { x: ox * vs, y: oy * vs, z: oz * vs }, mats, () => {
      const pen = _createVoxelPen(sx, sy, sz);
      fn(pen);
      return pen.vol;
    });
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    rig.leftGripPivot.add(m);
  };

  switch (kitId) {
    // -------------------- 1. Cinder-Crown Abyssal Cult (5) --------------------
    case 'cinder_obsidian_inquisitor': {
      addHead('iron_crown', 16, 20, 16, -8, 6, -8, ({ box }) => {
        box(2, 4, 2, 13, 11, 13, _BLACK_STEEL, MAT_METAL);
        for (const sx of [2, 5, 10, 13]) box(sx, 11, 2, sx + 1, 18, 4, _BLACK_STEEL, MAT_METAL);
        for (const sx of [2, 13]) box(sx, 11, 11, sx + 1, 17, 13, _BLACK_STEEL, MAT_METAL);
        box(4, 5, 13, 11, 9, 14, _TARNISHED_BRONZE, MAT_METAL);
      });
      addRightHand('censer_flail', 11, 34, 15, -5, -8, -5, ({ box, line }) => {
        box(4, 0, 4, 6, 22, 6, _DARK_IRON, MAT_METAL);
        box(3, 20, 3, 7, 23, 7, _TARNISHED_BRONZE, MAT_METAL);
        line(5, 22, 5, 5, 16, 11, 0, _AGED_STEEL, MAT_METAL);
        box(2, 9, 9, 8, 16, 14, _BLACK_STEEL, MAT_METAL);
        box(3, 11, 10, 7, 14, 13, _EMBER_COAL, MAT_EMISSIVE);
      });
      addLeftHand('obsidian_tome', 10, 12, 14, -5, -3, -4, ({ box }) => {
        box(1, 2, 2, 8, 9, 12, _BLACK_STEEL, MAT_METAL);
        box(2, 4, 3, 7, 8, 11, 0xc7baa1);
        box(4, 9, 5, 6, 10, 9, _EMBER_COAL, MAT_EMISSIVE);
      });
      break;
    }
    case 'cinder_magma_halberdier': {
      addHead('forge_helm', 16, 18, 17, -8, 2, -8, ({ box }) => {
        box(2, 2, 2, 13, 13, 14, _BLACK_STEEL, MAT_METAL);
        box(3, 5, 14, 12, 10, 15, _ANTIQUE_BRASS, MAT_METAL);
        box(5, 7, 15, 10, 8, 15, _EMBER_COAL, MAT_EMISSIVE);
        box(2, 13, 4, 4, 17, 11, _BLACK_STEEL, MAT_METAL);
        box(11, 13, 4, 13, 17, 11, _BLACK_STEEL, MAT_METAL);
      });
      addRightHand('magma_halberd', 13, 62, 15, -6, -18, -7, ({ box }) => {
        box(5, 0, 6, 7, 52, 8, _DARK_OAK);
        box(5, 42, 6, 7, 61, 8, _BLACK_STEEL, MAT_METAL);
        box(5, 44, 8, 7, 55, 14, _BLACK_STEEL, MAT_METAL);
        box(5, 46, 13, 7, 53, 14, _ANTIQUE_BRASS, MAT_METAL);
        box(5, 48, 2, 7, 52, 6, _BLACK_STEEL, MAT_METAL);
        box(6, 48, 10, 6, 52, 12, _EMBER_COAL, MAT_EMISSIVE);
      });
      break;
    }
    case 'cinder_ash_arbalist': {
      addHead('ash_mask_hood', 16, 16, 17, -8, 1, -8, ({ box }) => {
        box(2, 2, 2, 13, 14, 13, 0x2b2625);
        box(4, 2, 12, 11, 8, 15, _DARK_IRON, MAT_METAL);
      });
      addTorso('bolt_case', 12, 18, 8, -6, 4, -12, ({ box }) => {
        box(2, 1, 1, 9, 13, 6, _OLD_LEATHER);
        box(3, 13, 2, 8, 17, 5, _AGED_STEEL, MAT_METAL);
      });
      addRightHand('siege_arbalest', 26, 12, 28, -13, -3, -6, ({ box, line }) => {
        box(11, 3, 0, 14, 7, 23, _DARK_OAK);
        line(12, 6, 22, 1, 6, 16, 1, _AGED_STEEL, MAT_METAL);
        line(13, 6, 22, 24, 6, 16, 1, _AGED_STEEL, MAT_METAL);
        box(10, 5, 6, 15, 8, 9, _TARNISHED_BRONZE, MAT_METAL);
        box(12, 7, 8, 13, 8, 26, _BLACK_STEEL, MAT_METAL);
      });
      break;
    }
    case 'cinder_hellforged_construct': {
      addHead('golem_head', 16, 16, 16, -8, 1, -8, ({ box }) => {
        box(2, 1, 2, 13, 14, 13, _DARK_IRON, MAT_METAL);
        box(4, 7, 13, 11, 9, 14, _EMBER_COAL, MAT_EMISSIVE);
        box(2, 12, 2, 13, 14, 13, _TARNISHED_BRONZE, MAT_METAL);
      });
      addTorso('furnace_core', 22, 26, 18, -11, 2, -9, ({ box }) => {
        box(5, 6, 13, 16, 17, 16, _DARK_IRON, MAT_METAL);
        for (const gx of [7, 10, 13]) box(gx, 8, 16, gx + 1, 15, 17, _EMBER_COAL, MAT_EMISSIVE);
        box(4, 16, 1, 7, 25, 4, _DARK_IRON, MAT_METAL);
        box(14, 16, 1, 17, 25, 4, _DARK_IRON, MAT_METAL);
      });
      addRightHand('siege_maul', 14, 42, 16, -7, -10, -8, ({ box }) => {
        box(6, 0, 7, 8, 30, 9, _DARK_IRON, MAT_METAL);
        box(2, 28, 2, 11, 40, 13, _BLACK_STEEL, MAT_METAL);
        box(3, 32, 1, 10, 36, 14, _TARNISHED_BRONZE, MAT_METAL);
      });
      addLeftHand('tower_bulwark', 8, 34, 20, -4, -14, -8, ({ box }) => {
        box(2, 1, 1, 5, 32, 18, _DARK_IRON, MAT_METAL);
        box(1, 3, 3, 2, 30, 16, _TARNISHED_BRONZE, MAT_METAL);
        box(1, 14, 8, 2, 20, 11, _EMBER_COAL, MAT_EMISSIVE);
      });
      break;
    }
    case 'cinder_abyssal_cult_zealot': {
      addHead('zealot_cowl', 16, 17, 17, -8, 1, -8, ({ box }) => {
        box(2, 2, 1, 13, 15, 13, 0x211a1b);
        box(4, 3, 13, 11, 10, 14, _BLACK_STEEL, MAT_METAL);
        box(7, 6, 14, 8, 11, 15, 0x7d2922);
      });
      const krisBuilder = ({ box, line }) => {
        box(3, 0, 3, 5, 6, 5, _OLD_LEATHER);
        box(2, 6, 2, 6, 7, 6, _TARNISHED_BRONZE, MAT_METAL);
        line(4, 7, 4, 4, 14, 6, 1, _BLACK_STEEL, MAT_METAL);
        line(4, 14, 6, 4, 22, 3, 1, _BLACK_STEEL, MAT_METAL);
      };
      addRightHand('kris_r', 9, 24, 9, -4, -3, -4, krisBuilder);
      addLeftHand('kris_l', 9, 24, 9, -4, -3, -4, krisBuilder, [Math.PI, 0, 0]);
      break;
    }

    // -------------------- 2. Redfang Orc Legion (5) --------------------
    case 'redfang_ironjaw_warlord_brute': {
      addHead('ironjaw_helm', 18, 18, 18, -9, 0, -9, ({ box }) => {
        box(3, 0, 10, 14, 6, 16, _DARK_IRON, MAT_METAL);
        box(4, 6, 14, 5, 10, 16, _BLEACHED_BONE);
        box(12, 6, 14, 13, 10, 16, _BLEACHED_BONE);
        box(3, 9, 3, 14, 15, 13, _DARK_IRON, MAT_METAL);
        box(0, 12, 7, 3, 17, 10, _BLEACHED_BONE);
        box(14, 12, 7, 17, 17, 10, _BLEACHED_BONE);
      });
      addTorso('bone_pauldrons_banner', 28, 34, 18, -14, 4, -10, ({ box }) => {
        box(0, 10, 4, 6, 18, 13, _BLEACHED_BONE);
        box(21, 10, 4, 27, 18, 13, _BLEACHED_BONE);
        box(13, 8, 0, 14, 33, 2, _DARK_OAK);
        box(8, 22, 0, 13, 32, 1, 0x6e2b23);
      });
      const cleaverFn = ({ box }) => {
        box(4, 0, 5, 6, 18, 7, _DARK_OAK);
        box(4, 14, 6, 6, 30, 15, _DARK_IRON, MAT_METAL);
        box(4, 16, 13, 6, 28, 15, _AGED_STEEL, MAT_METAL);
      };
      addRightHand('cleaver_r', 11, 32, 17, -5, -5, -6, cleaverFn);
      addLeftHand('cleaver_l', 11, 32, 17, -5, -5, -6, cleaverFn);
      break;
    }
    case 'redfang_goblin_warg_lancer': {
      addHead('wolf_nasal_helm', 15, 16, 16, -7, 2, -8, ({ box }) => {
        box(2, 3, 2, 12, 13, 13, 0x453e38);
        box(6, 4, 13, 8, 11, 14, _DARK_IRON, MAT_METAL);
        box(6, 13, 6, 8, 15, 9, _DARK_IRON, MAT_METAL);
      });
      addRightHand('hooked_lance', 10, 60, 12, -5, -14, -5, ({ box }) => {
        box(4, 0, 5, 6, 48, 7, _ASH_WOOD);
        box(4, 48, 5, 6, 59, 7, _AGED_STEEL, MAT_METAL);
        box(4, 45, 7, 6, 49, 11, _DARK_IRON, MAT_METAL);
      }, [0.52, 0, 0]);
      addLeftHand('orc_targe', 8, 18, 18, -4, -8, -8, ({ box }) => {
        box(2, 2, 2, 5, 15, 15, _OLD_LEATHER);
        box(1, 7, 7, 3, 10, 10, _DARK_IRON, MAT_METAL);
      });
      break;
    }
    case 'redfang_siege_powder_sapper': {
      addHead('sapper_pot_helm', 17, 14, 17, -8, 4, -8, ({ box }) => {
        box(1, 3, 1, 15, 5, 15, _DARK_IRON, MAT_METAL);
        box(3, 5, 3, 13, 12, 13, _DARK_IRON, MAT_METAL);
      });
      addTorso('powder_keg', 18, 20, 14, -9, 2, -16, ({ box }) => {
        box(3, 2, 1, 14, 17, 11, _DARK_OAK);
        box(2, 5, 1, 15, 7, 11, _DARK_IRON, MAT_METAL);
        box(2, 12, 1, 15, 14, 11, _DARK_IRON, MAT_METAL);
      });
      addRightHand('match_hammer', 10, 22, 12, -5, -4, -5, ({ box }) => {
        box(4, 0, 5, 6, 17, 7, _DARK_OAK);
        box(2, 15, 3, 8, 19, 9, _DARK_IRON, MAT_METAL);
        box(4, 19, 8, 6, 21, 10, _EMBER_COAL, MAT_EMISSIVE);
      });
      addLeftHand('iron_pavise', 8, 36, 22, -4, -15, -10, ({ box }) => {
        box(2, 1, 1, 5, 34, 20, _DARK_IRON, MAT_METAL);
        box(1, 4, 3, 2, 31, 18, _RUST_IRON, MAT_METAL);
        box(1, 25, 7, 6, 27, 14, _BLACK_STEEL);
      });
      break;
    }
    case 'redfang_blood_totem_shaman': {
      addHead('wolf_antler_crown', 24, 22, 18, -12, 4, -8, ({ box, line }) => {
        box(7, 2, 3, 16, 11, 15, _BLEACHED_BONE);
        box(8, 2, 14, 15, 6, 17, _AGED_BONE);
        line(7, 9, 8, 1, 20, 6, 1, _AGED_BONE);
        line(3, 15, 7, 5, 20, 10, 1, _AGED_BONE);
        line(16, 9, 8, 22, 20, 6, 1, _AGED_BONE);
        line(20, 15, 7, 18, 20, 10, 1, _AGED_BONE);
      });
      addTorso('hip_wardrum', 14, 12, 14, 5, -6, 2, ({ box }) => {
        box(2, 1, 2, 11, 10, 11, 0x6e2d24);
        box(2, 9, 2, 11, 11, 11, _BLEACHED_BONE);
      });
      addRightHand('totem_bone_staff', 14, 52, 14, -7, -14, -7, ({ box }) => {
        box(6, 0, 6, 8, 42, 8, _DARK_OAK);
        box(3, 41, 4, 11, 49, 11, _BLEACHED_BONE);
        box(1, 38, 6, 3, 45, 8, _AGED_BONE);
        box(11, 38, 6, 13, 45, 8, _AGED_BONE);
      });
      addLeftHand('bone_mallet', 8, 18, 8, -4, -3, -4, ({ box }) => {
        box(3, 0, 3, 5, 13, 5, _DARK_OAK);
        box(2, 13, 2, 6, 17, 6, _BLEACHED_BONE);
      });
      break;
    }
    case 'redfang_javelin_skirmisher': {
      addHead('wolf_hood', 16, 16, 18, -8, 2, -8, ({ box }) => {
        box(2, 2, 2, 13, 13, 15, 0x4d4339);
        box(3, 13, 4, 5, 15, 7, 0x3b332b);
        box(10, 13, 4, 12, 15, 7, 0x3b332b);
      });
      addTorso('back_javelins', 18, 34, 10, -9, 2, -12, ({ box, line }) => {
        box(4, 2, 2, 13, 16, 7, _OLD_LEATHER);
        line(5, 6, 4, 2, 32, 4, 0, _ASH_WOOD);
        line(9, 6, 4, 9, 33, 4, 0, _ASH_WOOD);
        line(12, 6, 4, 15, 32, 4, 0, _ASH_WOOD);
        box(1, 30, 3, 3, 33, 5, _AGED_STEEL, MAT_METAL);
        box(8, 31, 3, 10, 33, 5, _AGED_STEEL, MAT_METAL);
        box(14, 30, 3, 16, 33, 5, _AGED_STEEL, MAT_METAL);
      });
      addRightHand('throwing_javelin', 8, 48, 8, -4, -18, -4, ({ box }) => {
        box(3, 0, 3, 5, 40, 5, _ASH_WOOD);
        box(3, 40, 2, 5, 47, 6, _AGED_STEEL, MAT_METAL);
      }, [1.22, 0, 0]);
      addLeftHand('hide_buckler', 7, 14, 14, -3, -6, -6, ({ box }) => {
        box(2, 2, 2, 4, 12, 12, _OLD_LEATHER);
      });
      break;
    }

    // -------------------- 3. Sunken-Bell Undead Scourge (5) --------------------
    case 'sunken_bell_executioner_knight': {
      addHead('gothic_executioner_helm', 16, 20, 16, -8, 1, -8, ({ box }) => {
        box(2, 1, 2, 13, 16, 13, _BLACK_STEEL, MAT_METAL);
        box(4, 7, 13, 11, 8, 14, _SPECTRAL_WISP, MAT_EMISSIVE);
        box(3, 16, 4, 6, 19, 10, _VERDIGRIS_BRONZE, MAT_METAL);
      });
      addRightHand('executioner_bardiche', 12, 60, 18, -6, -16, -8, ({ box }) => {
        box(5, 0, 5, 7, 50, 7, _DARK_OAK);
        box(5, 36, 7, 7, 58, 16, _BLACK_STEEL, MAT_METAL);
        box(5, 38, 14, 7, 56, 16, _AGED_STEEL, MAT_METAL);
      });
      break;
    }
    case 'sunken_spectral_lantern_wraith': {
      addHead('void_shroud', 16, 18, 17, -8, 1, -8, ({ box }) => {
        box(2, 1, 1, 13, 16, 14, 0x182628);
        box(4, 3, 11, 11, 11, 14, 0x090f10);
      });
      addRightHand('soul_lantern_rod', 12, 34, 18, -6, -8, -4, ({ box, line }) => {
        box(5, 0, 3, 7, 26, 5, _DARK_IRON, MAT_METAL);
        line(6, 26, 4, 6, 26, 13, 1, _DARK_IRON, MAT_METAL);
        box(3, 13, 10, 9, 22, 16, _VERDIGRIS_BRONZE, MAT_METAL);
        box(4, 15, 11, 8, 20, 15, _SPECTRAL_WISP, MAT_EMISSIVE);
      });
      addLeftHand('wraith_chain', 8, 20, 8, -4, -14, -4, ({ box }) => {
        for (let y = 0; y < 18; y += 3) box(3, y, 3, 5, y + 2, 5, _VERDIGRIS_BRONZE, MAT_METAL);
      });
      break;
    }
    case 'sunken_bone_tower_phalanx': {
      addHead('grave_nasal_skull', 15, 16, 16, -7, 2, -8, ({ box }) => {
        box(2, 5, 2, 12, 14, 13, _RUST_IRON, MAT_METAL);
        box(6, 3, 13, 8, 10, 14, _RUST_IRON, MAT_METAL);
      });
      addRightHand('grave_pike', 8, 56, 8, -4, -16, -4, ({ box }) => {
        box(3, 0, 3, 5, 46, 5, _DARK_OAK);
        box(3, 46, 2, 5, 55, 6, _RUST_IRON, MAT_METAL);
      });
      addLeftHand('bone_tower_shield', 9, 36, 20, -4, -16, -9, ({ box }) => {
        box(3, 1, 1, 6, 34, 18, _DARK_IRON, MAT_METAL);
        for (let ry = 4; ry <= 30; ry += 5) {
          box(1, ry, 2, 3, ry + 2, 17, _BLEACHED_BONE);
        }
        box(1, 3, 8, 3, 32, 11, _AGED_BONE);
      });
      break;
    }
    case 'sunken_lich_bell_chanter': {
      addHead('broken_bishop_mitre', 16, 24, 16, -8, 4, -8, ({ box }) => {
        box(3, 2, 3, 12, 13, 12, 0x26212e);
        box(4, 13, 4, 11, 22, 10, 0x26212e);
        box(7, 4, 12, 8, 19, 13, _TARNISHED_BRONZE, MAT_METAL);
      });
      addRightHand('bell_crozier_staff', 12, 52, 18, -6, -14, -5, ({ box }) => {
        box(5, 0, 4, 7, 45, 6, _DARK_OAK);
        box(5, 45, 4, 7, 49, 14, _TARNISHED_BRONZE, MAT_METAL);
        box(3, 36, 10, 9, 44, 16, _TARNISHED_BRONZE, MAT_METAL);
        box(5, 34, 12, 7, 36, 14, _SPECTRAL_WISP, MAT_EMISSIVE);
      });
      addLeftHand('decayed_scroll', 10, 14, 10, -5, -4, -4, ({ box }) => {
        box(2, 2, 2, 7, 12, 8, 0xb5a88b);
        box(1, 1, 4, 8, 2, 6, _DARK_OAK);
        box(1, 12, 4, 8, 13, 6, _DARK_OAK);
      });
      break;
    }
    case 'sunken_plague_censer_ghoul': {
      addHead('iron_muzzle', 15, 12, 16, -7, 0, -8, ({ box }) => {
        box(3, 1, 9, 11, 7, 15, _RUST_IRON, MAT_METAL);
      });
      addTorso('carrion_crow_cage', 16, 26, 14, -8, 4, -16, ({ box }) => {
        box(2, 1, 1, 13, 3, 12, _DARK_IRON, MAT_METAL);
        box(2, 22, 1, 13, 24, 12, _DARK_IRON, MAT_METAL);
        for (const [cx, cz] of [[2, 1], [13, 1], [2, 12], [13, 12], [7, 1], [7, 12]]) {
          box(cx, 3, cz, cx, 22, cz, _RUST_IRON, MAT_METAL);
        }
        box(5, 8, 5, 10, 14, 9, 0x1a1c1e);
      });
      const hookClaw = ({ box, line }) => {
        box(2, 0, 3, 6, 4, 6, _DARK_IRON, MAT_METAL);
        line(2, 4, 4, 2, 15, 9, 0, _RUST_IRON, MAT_METAL);
        line(6, 4, 4, 6, 15, 9, 0, _RUST_IRON, MAT_METAL);
      };
      addRightHand('hook_r', 9, 18, 12, -4, -2, -4, hookClaw);
      addLeftHand('hook_l', 9, 18, 12, -4, -2, -4, hookClaw);
      break;
    }

    // -------------------- 4. Frostbone Troll Clan (5) --------------------
    case 'frostbone_glacial_troll_crusher': {
      addHead('troll_horns_tusks', 20, 18, 18, -10, 0, -8, ({ box, line }) => {
        box(5, 1, 14, 6, 6, 16, _BLEACHED_BONE);
        box(13, 1, 14, 14, 6, 16, _BLEACHED_BONE);
        line(4, 10, 10, 0, 16, 14, 1, _RIME_ICE);
        line(15, 10, 10, 19, 16, 14, 1, _RIME_ICE);
        box(5, 11, 2, 14, 16, 11, 0xc2ccd4);
      });
      addRightHand('ice_kanabo_club', 16, 52, 16, -8, -10, -8, ({ box }) => {
        box(6, 0, 6, 9, 18, 9, _DARK_OAK);
        box(3, 18, 3, 12, 49, 12, _DARK_OAK);
        for (let sy = 22; sy <= 45; sy += 7) {
          box(1, sy, 6, 14, sy + 3, 9, _RIME_ICE);
          box(6, sy, 1, 9, sy + 3, 14, _RIME_ICE);
        }
      });
      break;
    }
    case 'frostbone_mammoth_harpooner': {
      addHead('polar_bear_hood', 17, 17, 18, -8, 1, -8, ({ box }) => {
        box(2, 2, 2, 14, 14, 14, 0xc7bfb0);
        box(5, 11, 13, 11, 15, 17, 0xb5ad9e);
      });
      addTorso('whale_rope_coil', 14, 16, 8, -7, 3, -12, ({ box }) => {
        box(2, 2, 2, 11, 13, 6, 0x7d6b53);
      });
      addRightHand('mammoth_harpoon', 10, 56, 12, -5, -16, -6, ({ box }) => {
        box(4, 0, 5, 6, 38, 7, _DARK_OAK);
        box(4, 38, 5, 6, 55, 7, _BLEACHED_BONE);
        box(4, 45, 7, 6, 48, 10, _BLEACHED_BONE);
        box(4, 50, 2, 6, 52, 5, _BLEACHED_BONE);
      });
      addLeftHand('bone_buckler', 7, 15, 15, -3, -7, -7, ({ box }) => {
        box(2, 2, 2, 4, 13, 13, _OLD_LEATHER);
        box(1, 5, 5, 3, 10, 10, _BLEACHED_BONE);
      });
      break;
    }
    case 'frostbone_blizzard_runewitch': {
      addHead('ice_antler_crown', 24, 22, 16, -12, 5, -8, ({ box, line }) => {
        box(6, 2, 4, 17, 6, 13, _RIME_ICE);
        line(6, 5, 8, 1, 20, 6, 1, _RIME_ICE);
        line(3, 13, 7, 6, 19, 10, 1, _BLEACHED_BONE);
        line(17, 5, 8, 22, 20, 6, 1, _RIME_ICE);
        line(20, 13, 7, 17, 19, 10, 1, _BLEACHED_BONE);
      });
      addRightHand('frost_crystal_staff', 12, 50, 12, -6, -14, -6, ({ box }) => {
        box(5, 0, 5, 7, 40, 7, _ASH_WOOD);
        box(3, 39, 3, 9, 49, 9, _RIME_ICE, MAT_EMISSIVE);
      });
      addLeftHand('rune_talisman', 8, 14, 8, -4, -4, -4, ({ box }) => {
        box(2, 2, 2, 6, 12, 5, _BLEACHED_BONE);
      });
      break;
    }
    case 'frostbone_ice_shield_marauder': {
      addHead('viking_spectacle_helm', 16, 17, 16, -8, 2, -8, ({ box }) => {
        box(2, 5, 2, 13, 14, 13, _AGED_STEEL, MAT_METAL);
        box(3, 4, 13, 12, 8, 14, _DARK_IRON, MAT_METAL);
        box(0, 10, 7, 2, 15, 9, _AGED_BONE);
        box(13, 10, 7, 15, 15, 9, _AGED_BONE);
      });
      addRightHand('bearded_battleaxe', 10, 32, 15, -5, -6, -6, ({ box }) => {
        box(4, 0, 5, 6, 28, 7, _ASH_WOOD);
        box(4, 17, 7, 6, 29, 14, _AGED_STEEL, MAT_METAL);
      });
      addLeftHand('viking_round_shield', 8, 24, 24, -4, -12, -12, ({ box }) => {
        box(2, 2, 2, 5, 22, 22, _DARK_OAK);
        box(2, 1, 5, 5, 23, 19, 0x3b4a57);
        box(1, 9, 9, 3, 15, 15, _AGED_STEEL, MAT_METAL);
      });
      break;
    }
    case 'frostbone_wendigo_stalker': {
      addHead('wendigo_stag_skull', 24, 24, 20, -12, 0, -8, ({ box, line }) => {
        box(7, 2, 4, 16, 12, 18, _BLEACHED_BONE);
        box(9, 8, 13, 10, 10, 15, _RIME_ICE, MAT_EMISSIVE);
        box(13, 8, 13, 14, 10, 15, _RIME_ICE, MAT_EMISSIVE);
        line(7, 11, 7, 1, 22, 3, 1, _AGED_BONE);
        line(4, 16, 5, 6, 22, 9, 1, _AGED_BONE);
        line(16, 11, 7, 22, 22, 3, 1, _AGED_BONE);
        line(19, 16, 5, 17, 22, 9, 1, _AGED_BONE);
      });
      const iceTalons = ({ line }) => {
        line(2, 0, 3, 1, 18, 9, 0, _RIME_ICE);
        line(4, 0, 3, 4, 20, 10, 0, _RIME_ICE);
        line(6, 0, 3, 7, 18, 9, 0, _RIME_ICE);
      };
      addRightHand('talon_r', 9, 22, 12, -4, -2, -4, iceTalons);
      addLeftHand('talon_l', 9, 22, 12, -4, -2, -4, iceTalons);
      break;
    }

    // -------------------- 5. Blacksail Pirate Fleet (5) --------------------
    case 'blacksail_flintlock_captain': {
      addHead('captain_tricorn', 20, 14, 20, -10, 7, -10, ({ box }) => {
        box(2, 1, 2, 17, 4, 17, 0x1d262e);
        box(5, 4, 5, 14, 9, 14, 0x25323d);
        box(2, 3, 2, 17, 5, 4, _ANTIQUE_BRASS, MAT_METAL);
        box(13, 6, 4, 16, 13, 9, 0xd4c39e);
      });
      addRightHand('naval_rapier', 10, 42, 12, -5, -5, -6, ({ box }) => {
        box(4, 0, 5, 6, 7, 7, _OLD_LEATHER);
        box(2, 7, 3, 8, 10, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 10, 5, 5, 41, 7, _AGED_STEEL, MAT_METAL);
      });
      addLeftHand('brass_flintlock', 8, 10, 20, -4, -3, -4, ({ box }) => {
        box(3, 1, 1, 5, 6, 8, _DARK_OAK);
        box(3, 4, 7, 5, 8, 19, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'blacksail_cutlass_boarder': {
      addHead('pirate_bandana', 16, 12, 17, -8, 6, -9, ({ box }) => {
        box(2, 2, 3, 13, 9, 14, 0x6e352c);
        box(6, 1, 0, 10, 6, 3, 0x6e352c);
      });
      addRightHand('boarding_cutlass', 10, 34, 14, -5, -5, -5, ({ box }) => {
        box(4, 0, 4, 6, 7, 6, _DARK_OAK);
        box(3, 2, 6, 7, 8, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 8, 4, 6, 32, 11, _AGED_STEEL, MAT_METAL);
      });
      addLeftHand('boarding_gaff', 8, 22, 10, -4, -4, -4, ({ box }) => {
        box(3, 0, 3, 5, 17, 5, _DARK_OAK);
        box(3, 17, 3, 5, 21, 8, _DARK_IRON, MAT_METAL);
      });
      break;
    }
    case 'blacksail_swivel_cannoneer': {
      addHead('gunner_leather_cap', 16, 12, 17, -8, 6, -8, ({ box }) => {
        box(2, 2, 2, 13, 10, 14, _DARK_LEATHER);
      });
      addRightHand('brass_swivel_cannon', 14, 16, 32, -7, -4, -8, ({ box }) => {
        box(4, 1, 0, 9, 7, 10, _DARK_OAK);
        box(3, 4, 8, 10, 12, 29, _ANTIQUE_BRASS, MAT_METAL);
        box(2, 3, 27, 11, 13, 31, _DARK_IRON, MAT_METAL);
      });
      addLeftHand('linstock_powderhorn', 8, 22, 10, -4, -5, -4, ({ box }) => {
        box(3, 0, 4, 5, 19, 6, _DARK_OAK);
        box(3, 19, 4, 5, 21, 7, _EMBER_COAL, MAT_EMISSIVE);
      });
      break;
    }
    case 'blacksail_abyssal_tide_siren': {
      addHead('coral_barnacle_crown', 20, 18, 16, -10, 6, -8, ({ box, line }) => {
        box(3, 1, 3, 16, 5, 13, _VERDIGRIS_BRONZE);
        line(4, 5, 8, 1, 16, 8, 1, 0x996d54);
        line(9, 5, 12, 9, 17, 13, 1, _BLEACHED_BONE);
        line(15, 5, 8, 18, 16, 8, 1, 0x996d54);
      });
      addRightHand('coral_bone_trident', 16, 56, 10, -8, -16, -5, ({ box }) => {
        box(7, 0, 4, 9, 42, 6, _VERDIGRIS_BRONZE);
        box(3, 40, 4, 13, 43, 6, _BLEACHED_BONE);
        box(3, 43, 4, 4, 53, 6, _BLEACHED_BONE);
        box(7, 43, 4, 9, 55, 6, _BLEACHED_BONE);
        box(12, 43, 4, 13, 53, 6, _BLEACHED_BONE);
      });
      addLeftHand('abyssal_conch', 10, 12, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 8, 10, 10, 0xb8a992);
      });
      break;
    }
    case 'blacksail_harpoon_netter': {
      addHead('souwester_storm_hat', 18, 12, 20, -9, 6, -11, ({ box }) => {
        box(1, 1, 1, 16, 3, 18, 0x2c383b);
        box(4, 3, 5, 13, 10, 14, 0x2c383b);
      });
      addRightHand('anchor_grapnel', 14, 28, 14, -7, -6, -7, ({ box }) => {
        box(6, 0, 6, 8, 22, 8, _DARK_IRON, MAT_METAL);
        box(1, 18, 6, 13, 21, 8, _DARK_IRON, MAT_METAL);
        box(6, 18, 1, 8, 21, 13, _DARK_IRON, MAT_METAL);
      });
      addLeftHand('oiled_capture_net', 14, 24, 14, -7, -14, -7, ({ box }) => {
        for (let y = 2; y <= 20; y += 4) box(2, y, 2, 11, y + 1, 11, 0x6e5c44);
        for (let x = 2; x <= 11; x += 3) box(x, 2, 2, x + 1, 21, 11, 0x594934);
      });
      break;
    }

    // -------------------- 6. Six Neutral Enclaves (12 Signature Inhabitants + Camel Trader) --------------------
    case 'chile_nomad_falconer': {
      addHead('fur_yurt_cap', 17, 14, 17, -8, 5, -8, ({ box }) => {
        box(2, 1, 2, 14, 6, 14, 0xd4c8b2);
        box(4, 6, 4, 12, 12, 12, 0x6e3a2e);
      });
      addLeftHand('perched_hunting_eagle', 18, 18, 16, -9, -2, -6, ({ box }) => {
        box(6, 0, 4, 11, 3, 9, _OLD_LEATHER);
        box(6, 3, 5, 11, 12, 11, 0x4f3b28);
        box(7, 12, 7, 10, 16, 12, 0xd9d2c5);
        box(8, 13, 12, 9, 14, 14, _ANTIQUE_BRASS);
        box(2, 5, 4, 6, 11, 10, 0x3b2c1e);
        box(11, 5, 4, 15, 11, 10, 0x3b2c1e);
      });
      addRightHand('horn_bow', 8, 30, 14, -4, -12, -5, ({ line }) => {
        line(4, 2, 3, 4, 15, 11, 1, _ASH_WOOD);
        line(4, 15, 11, 4, 28, 3, 1, _ASH_WOOD);
      });
      break;
    }
    case 'chile_nomad_robe_elder': {
      addHead('fox_brim_cap', 17, 13, 17, -8, 5, -8, ({ box }) => {
        box(2, 1, 2, 14, 6, 14, 0x8c6342);
        box(4, 6, 4, 12, 11, 12, 0x5c3d2e);
      });
      addRightHand('wolfhead_silver_staff', 10, 48, 12, -5, -14, -5, ({ box }) => {
        box(4, 0, 5, 6, 40, 7, _DARK_OAK);
        box(3, 40, 4, 7, 46, 10, 0xb8bfc7, MAT_METAL);
      });
      addLeftHand('butter_lamp', 10, 12, 10, -5, -3, -5, ({ box }) => {
        box(2, 1, 2, 7, 7, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 7, 4, 5, 10, 5, 0xe0a958, MAT_EMISSIVE);
      });
      break;
    }
    case 'druid_antler_archsage': {
      addHead('wooden_antler_crown', 24, 20, 16, -12, 6, -8, ({ box, line }) => {
        box(6, 1, 4, 17, 4, 12, 0x546342);
        line(6, 3, 8, 1, 18, 7, 1, _ASH_WOOD);
        line(17, 3, 8, 22, 18, 7, 1, _ASH_WOOD);
      });
      addRightHand('gnarled_jade_staff', 12, 52, 12, -6, -14, -6, ({ box }) => {
        box(5, 0, 5, 7, 41, 7, _ASH_WOOD);
        box(3, 40, 3, 9, 49, 9, _ASH_WOOD);
        box(5, 43, 5, 7, 47, 7, 0x6ba376, MAT_EMISSIVE);
      });
      addLeftHand('herb_scroll', 10, 12, 10, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 10, 8, 0xd4c8b0);
      });
      break;
    }
    case 'druid_herb_apprentice': {
      addHead('vine_cap', 15, 10, 15, -7, 6, -7, ({ box }) => {
        box(2, 1, 2, 12, 7, 12, 0x4f6142);
      });
      addTorso('wicker_herb_basket', 14, 18, 11, -7, 2, -13, ({ box }) => {
        box(2, 1, 1, 11, 13, 9, 0x8f7246);
        box(3, 13, 2, 10, 17, 8, 0x556b45);
      });
      addRightHand('silver_herb_sickle', 10, 18, 12, -5, -3, -4, ({ box, line }) => {
        box(4, 0, 3, 6, 7, 5, _ASH_WOOD);
        line(5, 7, 4, 5, 15, 10, 1, 0xb8c0c7, MAT_METAL);
      });
      addLeftHand('herb_sheaf', 10, 14, 10, -5, -4, -5, ({ box }) => {
        box(2, 2, 2, 7, 12, 7, 0x586e47);
      });
      break;
    }
    case 'cloudpeak_ascetic_friar': {
      addTorso('wooden_prayer_beads', 16, 12, 14, -8, 12, -6, ({ box }) => {
        box(2, 2, 2, 13, 6, 12, _DARK_OAK);
      });
      addRightHand('khakkhara_ring_staff', 12, 52, 12, -6, -14, -6, ({ box }) => {
        box(5, 0, 5, 7, 41, 7, _ASH_WOOD);
        box(3, 41, 4, 9, 50, 8, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('wooden_alms_bowl', 10, 9, 10, -5, -2, -5, ({ box }) => {
        box(2, 1, 2, 8, 7, 8, _DARK_OAK);
      });
      break;
    }
    case 'cloudpeak_bell_martial_monk': {
      addHead('monk_headband', 15, 8, 16, -7, 6, -8, ({ box }) => {
        box(2, 2, 2, 12, 5, 13, 0xcfc4ae);
      });
      addRightHand('bronze_bell_ram_pole', 12, 50, 12, -6, -16, -6, ({ box }) => {
        box(4, 2, 4, 8, 46, 8, _DARK_OAK);
        box(3, 0, 3, 9, 6, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 42, 3, 9, 49, 9, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'greysail_freeport_magnate': {
      addHead('magnate_plumed_hat', 18, 13, 18, -9, 6, -9, ({ box }) => {
        box(2, 1, 2, 15, 4, 15, 0x334252);
        box(4, 4, 4, 13, 10, 13, 0x415366);
        box(12, 5, 5, 15, 12, 9, 0xd8ceb8);
      });
      addRightHand('brass_spyglass', 8, 8, 18, -4, -2, -3, ({ box }) => {
        box(2, 2, 0, 5, 5, 17, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('trade_ledger', 10, 13, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 11, 10, 0x5c3d28);
        box(3, 3, 3, 6, 10, 9, 0xdad0bc);
      });
      break;
    }
    case 'greysail_mercenary_halberdier': {
      addHead('kettle_steel_helm', 18, 13, 18, -9, 5, -9, ({ box }) => {
        box(1, 2, 1, 16, 4, 16, _AGED_STEEL, MAT_METAL);
        box(4, 4, 4, 13, 11, 13, _AGED_STEEL, MAT_METAL);
      });
      addRightHand('mercenary_billhook', 12, 56, 14, -6, -16, -6, ({ box }) => {
        box(5, 0, 5, 7, 45, 7, _ASH_WOOD);
        box(5, 43, 5, 7, 55, 12, _AGED_STEEL, MAT_METAL);
      });
      addLeftHand('iron_buckler', 8, 18, 18, -4, -8, -8, ({ box }) => {
        box(2, 2, 2, 5, 16, 16, 0x415366);
        box(1, 7, 7, 3, 11, 11, _AGED_STEEL, MAT_METAL);
      });
      break;
    }
    case 'marsh_beakmask_apothecary': {
      addHead('plague_doctor_beak_hat', 18, 15, 24, -9, 2, -8, ({ box, line }) => {
        box(1, 8, 1, 16, 10, 16, 0x26221e);
        box(4, 10, 4, 13, 14, 13, 0x26221e);
        box(4, 2, 8, 13, 8, 15, _OLD_LEATHER);
        line(8, 5, 15, 8, 2, 22, 2, _OLD_LEATHER);
        box(5, 5, 14, 7, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(10, 5, 14, 12, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('alembic_flask', 10, 14, 10, -5, -3, -5, ({ box }) => {
        box(2, 1, 2, 7, 8, 7, 0x6ba37c, MAT_EMISSIVE);
        box(4, 8, 4, 5, 13, 5, 0xc8d6d0);
      });
      addLeftHand('brass_fog_lantern', 10, 16, 10, -5, -10, -5, ({ box }) => {
        box(2, 1, 2, 7, 12, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 3, 3, 6, 9, 6, 0xdba858, MAT_EMISSIVE);
      });
      break;
    }
    case 'marsh_punt_herb_gatherer': {
      addHead('wide_reed_conical_hat', 22, 11, 22, -11, 6, -11, ({ box }) => {
        box(1, 1, 1, 20, 3, 20, 0xb8a374);
        box(5, 3, 5, 16, 7, 16, 0xa89263);
        box(8, 7, 8, 13, 10, 13, 0x968053);
      });
      addTorso('reed_herb_creel', 13, 16, 10, -6, 2, -12, ({ box }) => {
        box(2, 1, 1, 10, 13, 8, 0x7d653e);
        box(3, 13, 2, 9, 15, 7, 0x4f6341);
      });
      addRightHand('bamboo_punt_pole', 8, 60, 8, -4, -20, -4, ({ box }) => {
        box(3, 0, 3, 5, 59, 5, 0x8c7b4b);
      });
      break;
    }
    case 'mithril_goggle_archivist': {
      addHead('brass_magnifier_goggles', 16, 12, 18, -8, 4, -8, ({ box }) => {
        box(2, 3, 2, 13, 7, 14, _OLD_LEATHER);
        box(3, 3, 13, 7, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(9, 3, 13, 13, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 4, 16, 6, 6, 17, 0x99c2d6, MAT_EMISSIVE);
        box(10, 4, 16, 12, 6, 17, 0x99c2d6, MAT_EMISSIVE);
      });
      addTorso('map_scroll_tubes', 14, 20, 9, -7, 3, -12, ({ box }) => {
        box(2, 2, 2, 6, 18, 6, _OLD_LEATHER);
        box(7, 2, 2, 11, 17, 6, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('brass_astrolabe', 12, 16, 12, -6, -3, -6, ({ box }) => {
        box(4, 0, 4, 7, 5, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(2, 5, 2, 9, 14, 9, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('rubbing_slate', 10, 13, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 11, 10, 0x52585e);
      });
      break;
    }
    case 'mithril_clockwork_artificer': {
      addHead('artificer_visor_cap', 16, 13, 17, -8, 4, -8, ({ box }) => {
        box(2, 3, 2, 13, 11, 13, _OLD_LEATHER);
        box(3, 4, 13, 12, 8, 16, _ANTIQUE_BRASS, MAT_METAL);
      });
      addTorso('clockwork_gear_pack', 18, 20, 12, -9, 2, -14, ({ box }) => {
        box(3, 2, 2, 14, 17, 9, _DARK_IRON, MAT_METAL);
        box(1, 7, 1, 7, 15, 3, _ANTIQUE_BRASS, MAT_METAL);
        box(10, 5, 1, 16, 13, 3, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('gear_spanner_wrench', 12, 26, 10, -6, -5, -5, ({ box }) => {
        box(5, 0, 4, 7, 17, 6, _DARK_IRON, MAT_METAL);
        box(2, 17, 3, 10, 20, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(2, 20, 3, 4, 25, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(8, 20, 3, 10, 25, 7, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('mithril_spring_core', 10, 12, 10, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 10, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 4, 3, 6, 8, 6, 0x9abfd1, MAT_EMISSIVE);
      });
      break;
    }
    case 'highland_camel_caravaneer': {
      addHead('caravaneer_turban_cap', 17, 13, 17, -8, 5, -8, ({ box }) => {
        box(2, 2, 2, 14, 10, 14, 0xd4c7ae);
        box(4, 8, 4, 12, 12, 12, 0x6e3a2e);
      });
      addRightHand('camel_bell_crook', 10, 48, 14, -5, -14, -5, ({ box }) => {
        box(4, 0, 4, 6, 43, 6, _ASH_WOOD);
        box(4, 42, 4, 6, 46, 11, _ASH_WOOD);
        box(3, 36, 9, 7, 41, 13, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }

    // -------------------- 7. V18 Isekai Recurring Cast (24) & Rival Party Specialists (6) --------------------
    case 'kit_laios_ironpot': {
      addHead('winged_steel_circlet', 16, 10, 16, -8, 6, -8, ({ box }) => {
        box(2, 1, 2, 13, 3, 14, _AGED_STEEL, MAT_METAL);
        box(1, 2, 10, 2, 6, 13, _AGED_STEEL, MAT_METAL);
        box(13, 2, 10, 14, 6, 13, _AGED_STEEL, MAT_METAL);
        box(5, 3, 12, 10, 7, 15, 0xd8b25c);
      });
      addTorso('expedition_pot_bedroll', 16, 20, 10, -8, 2, -13, ({ box }) => {
        box(3, 13, 2, 12, 18, 8, 0x8f6b47);
        box(4, 3, 2, 11, 12, 7, _DARK_IRON, MAT_METAL);
        box(7, 6, 1, 8, 9, 2, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('winged_hilt_broadsword', 12, 44, 10, -6, -6, -5, ({ box }) => {
        box(5, 0, 4, 6, 8, 6, _OLD_LEATHER);
        box(2, 8, 3, 9, 10, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 10, 4, 7, 41, 6, 0xb8c0c8, MAT_METAL);
        box(5, 41, 4, 6, 43, 6, 0xd0d7de, MAT_METAL);
      });
      addLeftHand('monster_ecology_bestiary', 12, 12, 14, -6, -3, -5, ({ box }) => {
        box(2, 2, 2, 9, 5, 12, 0x6b3d28);
        box(3, 5, 3, 8, 9, 11, 0xe3d8c1);
        box(5, 5, 11, 6, 10, 13, 0x8a3b36);
      });
      break;
    }
    case 'kit_senshi_rockhearth': {
      addHead('horned_pot_helm_and_beard', 22, 22, 18, -11, -5, -8, ({ box, line }) => {
        box(5, 11, 3, 16, 18, 14, _DARK_IRON, MAT_METAL);
        box(4, 10, 2, 17, 12, 15, _AGED_STEEL, MAT_METAL);
        line(5, 14, 9, 1, 20, 11, 1, _BLEACHED_BONE);
        line(16, 14, 9, 20, 20, 11, 1, _BLEACHED_BONE);
        box(6, 0, 12, 15, 9, 16, 0x543822);
        box(8, 0, 15, 13, 7, 17, 0x452d1b);
      });
      addTorso('heirloom_wok_and_chef_apron', 18, 22, 24, -9, 0, -13, ({ box }) => {
        box(3, 4, 1, 14, 17, 5, _BLACK_STEEL, MAT_METAL);
        box(5, 6, 0, 12, 15, 2, _DARK_IRON, MAT_METAL);
        box(4, 1, 19, 13, 13, 22, 0xd8ceb8);
      });
      addRightHand('long_oak_tasting_ladle', 10, 34, 12, -5, -6, -5, ({ box }) => {
        box(4, 0, 4, 6, 27, 6, _ASH_WOOD);
        box(3, 27, 4, 7, 32, 10, _ASH_WOOD);
        box(4, 30, 5, 6, 32, 9, 0xe0d5bc);
      });
      addLeftHand('sizzling_iron_skillet', 12, 10, 18, -6, -3, -4, ({ box }) => {
        box(5, 3, 0, 6, 5, 7, _DARK_IRON, MAT_METAL);
        box(2, 2, 7, 9, 6, 16, _BLACK_STEEL, MAT_METAL);
        box(4, 5, 9, 7, 8, 14, 0x9c4836);
      });
      break;
    }
    case 'kit_marcil_starleaf': {
      addHead('half_elf_ears_and_loop_braids', 20, 16, 16, -10, 0, -8, ({ box }) => {
        box(0, 5, 8, 3, 8, 11, 0xebd0b8);
        box(16, 5, 8, 19, 8, 11, 0xebd0b8);
        box(3, 3, 2, 6, 13, 6, 0xe3be68);
        box(13, 3, 2, 16, 13, 6, 0xe3be68);
        box(5, 11, 4, 14, 14, 12, 0x456682);
      });
      addTorso('scroll_satchel_hip', 16, 14, 14, -8, 1, -7, ({ box }) => {
        box(12, 1, 4, 15, 9, 11, _OLD_LEATHER);
        box(13, 9, 6, 14, 12, 9, 0xe3d8c1);
      });
      addRightHand('ambrosia_spiral_staff', 12, 52, 12, -6, -14, -6, ({ box }) => {
        box(5, 0, 5, 7, 40, 7, _ASH_WOOD);
        box(3, 40, 4, 9, 49, 8, _ASH_WOOD);
        box(5, 43, 5, 7, 47, 7, 0x78d4cf, MAT_EMISSIVE);
      });
      addLeftHand('hexagram_chalk_slate', 10, 13, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 11, 10, 0x3b424a);
        box(3, 4, 4, 6, 9, 8, 0x78d4cf, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_chil_copperlock': {
      addHead('wool_muffler_scarf', 16, 10, 16, -8, -2, -8, ({ box }) => {
        box(2, 1, 2, 13, 6, 14, 0x7a4838);
        box(10, 0, 11, 13, 4, 15, 0x7a4838);
      });
      addTorso('locksmith_key_bandolier', 16, 18, 14, -8, 2, -7, ({ box, line }) => {
        line(2, 15, 12, 13, 3, 12, 1, _OLD_LEATHER);
        box(5, 9, 13, 7, 12, 13, _ANTIQUE_BRASS, MAT_METAL);
        box(9, 6, 13, 11, 9, 13, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('mithril_lockpick_set', 8, 18, 12, -4, -3, -4, ({ box }) => {
        box(3, 0, 3, 5, 7, 5, _OLD_LEATHER);
        box(3, 7, 4, 4, 16, 6, 0xc2cad1, MAT_METAL);
        box(5, 7, 4, 5, 15, 8, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('mimic_brass_ear_horn', 10, 14, 14, -5, -3, -4, ({ box }) => {
        box(4, 2, 2, 6, 6, 6, _ANTIQUE_BRASS, MAT_METAL);
        box(2, 4, 6, 8, 11, 12, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_hoshino_chronicler': {
      addHead('appraisal_monocle', 16, 10, 18, -8, 3, -8, ({ box }) => {
        box(9, 3, 14, 13, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(10, 4, 16, 12, 6, 17, 0x78d4cf, MAT_EMISSIVE);
      });
      addTorso('pocketwatch_vest_chain', 14, 16, 14, -7, 2, -7, ({ line }) => {
        line(4, 11, 12, 10, 6, 12, 0, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('hoshino_1924_pocketwatch', 10, 14, 12, -5, -3, -4, ({ box }) => {
        box(4, 7, 4, 5, 13, 5, 0xc2cad1, MAT_METAL);
        box(2, 1, 3, 7, 7, 9, 0xd0d7de, MAT_METAL);
        box(3, 2, 8, 6, 6, 10, 0xefe9d8);
      });
      addLeftHand('calculus_manuscript_codex', 10, 14, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 12, 10, 0x3b4856);
        box(3, 3, 3, 6, 11, 9, 0xe8dfc8);
      });
      break;
    }
    case 'kit_margaret_border_widow': {
      addHead('silver_bun_and_hairpin', 16, 14, 16, -8, 4, -8, ({ box }) => {
        box(5, 5, 1, 10, 10, 6, 0xd4d2cc);
        box(2, 7, 3, 13, 8, 4, _ASH_WOOD);
      });
      addTorso('warm_wool_shawl', 18, 16, 16, -9, 6, -8, ({ box }) => {
        box(1, 3, 1, 16, 13, 14, 0x824c3b);
      });
      addRightHand('knitting_needles_and_sock', 10, 18, 12, -5, -3, -4, ({ box, line }) => {
        line(2, 3, 4, 8, 15, 8, 0, _ASH_WOOD);
        line(8, 3, 4, 2, 15, 8, 0, _ASH_WOOD);
        box(3, 2, 5, 7, 10, 9, 0x8a3b36);
      });
      addLeftHand('wicker_yarn_basket', 12, 14, 12, -6, -6, -6, ({ box }) => {
        box(2, 1, 2, 9, 9, 9, 0x9c7b4c);
        box(3, 9, 3, 6, 12, 6, 0x8a3b36);
        box(6, 9, 5, 9, 12, 8, 0xe3d8c1);
      });
      break;
    }
    case 'kit_tobias_silvermirror': {
      addHead('linen_blindfold_band', 16, 10, 17, -8, 3, -8, ({ box }) => {
        box(2, 3, 2, 13, 7, 15, 0xdad2be);
      });
      addTorso('glassblower_leather_apron', 16, 18, 14, -8, 0, -7, ({ box }) => {
        box(3, 1, 11, 12, 15, 13, _OLD_LEATHER);
      });
      addLeftHand('concave_quicksilver_mirror', 10, 18, 18, -5, -8, -8, ({ box }) => {
        box(2, 2, 2, 5, 16, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(1, 4, 4, 3, 14, 14, 0xd8e2e8, MAT_METAL);
      });
      addRightHand('chamois_polishing_cloth', 8, 10, 10, -4, -3, -4, ({ box }) => {
        box(2, 2, 2, 6, 8, 8, 0xd9c298);
      });
      break;
    }
    case 'kit_elena_mithril_blade': {
      addHead('valkyrie_wing_circlet', 18, 14, 16, -9, 5, -8, ({ box }) => {
        box(3, 2, 3, 14, 4, 14, 0xcad4de, MAT_METAL);
        box(1, 3, 6, 3, 11, 11, 0xe8edf2);
        box(14, 3, 6, 16, 11, 11, 0xe8edf2);
      });
      addTorso('mithril_rank_a_wing_plaque', 18, 18, 16, -9, 3, -8, ({ box }) => {
        box(6, 9, 13, 11, 14, 15, 0xd0dae3, MAT_METAL);
        box(1, 11, 3, 4, 16, 11, 0xe6ebf0);
        box(13, 11, 3, 16, 16, 11, 0xe6ebf0);
      });
      addRightHand('gale_mithril_rapier', 10, 46, 12, -5, -6, -6, ({ box }) => {
        box(4, 0, 5, 6, 7, 7, 0x456682);
        box(2, 7, 3, 8, 10, 9, 0xd0dae3, MAT_METAL);
        box(4, 10, 5, 5, 44, 7, 0xdce6ef, MAT_METAL);
        box(5, 14, 6, 5, 38, 6, 0x78d4cf, MAT_EMISSIVE);
      });
      addLeftHand('silver_rapier_scabbard', 8, 34, 8, -4, -22, -4, ({ box }) => {
        box(3, 0, 3, 5, 32, 5, 0x456682);
        box(3, 28, 3, 5, 33, 5, 0xd0dae3, MAT_METAL);
      });
      break;
    }
    case 'kit_cid_nightowl_peddler': {
      addHead('nightowl_cowl_and_visor', 18, 16, 18, -9, 2, -9, ({ box }) => {
        box(2, 2, 2, 15, 14, 14, 0x2c3038);
        box(5, 6, 14, 8, 9, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(10, 6, 14, 13, 9, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(6, 7, 16, 7, 8, 17, 0xe0a958, MAT_EMISSIVE);
        box(11, 7, 16, 12, 8, 17, 0xe0a958, MAT_EMISSIVE);
      });
      addTorso('towering_curio_relic_pack', 18, 26, 13, -9, 1, -15, ({ box }) => {
        box(2, 1, 2, 15, 22, 11, _DARK_OAK);
        box(3, 14, 1, 8, 20, 4, 0x4a3b54);
        box(9, 15, 1, 14, 24, 5, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('veiled_spirit_lantern', 10, 18, 10, -5, -11, -5, ({ box }) => {
        box(2, 1, 2, 7, 13, 7, _DARK_IRON, MAT_METAL);
        box(3, 3, 3, 6, 10, 6, 0x78d4cf, MAT_EMISSIVE);
      });
      addRightHand('unappraised_rune_cube', 10, 10, 10, -5, -2, -5, ({ box }) => {
        box(2, 2, 2, 7, 7, 7, 0x4a3b54);
        box(4, 4, 7, 5, 5, 8, 0xb08ae0, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_grum_herb_orc': {
      addHead('chef_bandana_and_tusks', 18, 14, 18, -9, 0, -8, ({ box }) => {
        box(3, 8, 3, 14, 12, 14, 0xa88450);
        box(5, 1, 14, 6, 4, 16, _BLEACHED_BONE);
        box(11, 1, 14, 12, 4, 16, _BLEACHED_BONE);
      });
      addTorso('chili_garlic_spice_belt', 18, 18, 16, -9, 1, -8, ({ box, line }) => {
        line(2, 15, 13, 15, 4, 13, 1, 0x944838);
        box(5, 10, 14, 7, 12, 15, 0xe3d8c1);
        box(10, 7, 14, 12, 9, 15, 0xe3d8c1);
      });
      addLeftHand('aged_dungeon_cheese_wheel', 12, 10, 12, -6, -2, -6, ({ box }) => {
        box(2, 2, 2, 10, 7, 10, 0xd4a84e);
        box(3, 4, 9, 7, 6, 11, 0xe8d9a8);
      });
      addRightHand('salt_mortar_pestle', 10, 16, 10, -5, -3, -5, ({ box }) => {
        box(4, 0, 4, 6, 14, 6, _ASH_WOOD);
      });
      break;
    }
    case 'kit_witch_verbena_earmuff': {
      addHead('witch_hat_and_wool_earmuffs', 22, 20, 22, -11, 2, -11, ({ box }) => {
        box(1, 2, 8, 4, 8, 13, 0xe3d8c1);
        box(17, 2, 8, 20, 8, 13, 0xe3d8c1);
        box(2, 7, 9, 19, 9, 11, _OLD_LEATHER);
        box(2, 8, 2, 19, 10, 19, 0x3b3542);
        box(6, 10, 6, 15, 15, 15, 0x4a3b54);
        box(8, 15, 5, 13, 19, 11, 0x4a3b54);
      });
      addLeftHand('potted_mandrake_seedling', 12, 18, 12, -6, -4, -6, ({ box }) => {
        box(3, 1, 3, 9, 8, 9, 0x8f563e);
        box(5, 8, 5, 7, 11, 7, 0xb5956b);
        box(3, 11, 3, 9, 16, 9, 0x547047);
      });
      addRightHand('honey_salve_vial', 8, 12, 8, -4, -2, -4, ({ box }) => {
        box(2, 1, 2, 6, 8, 6, 0xf0b565, MAT_EMISSIVE);
        box(3, 8, 3, 5, 10, 5, _ASH_WOOD);
      });
      break;
    }
    case 'kit_chef_raymond_exile': {
      addHead('royal_chef_toque_and_mustache', 16, 20, 18, -8, 1, -8, ({ box }) => {
        box(3, 7, 3, 12, 18, 13, 0xe6dfd0);
        box(3, 6, 3, 12, 8, 13, 0xcfc5b0);
        box(4, 2, 14, 11, 4, 16, 0x7c8085);
      });
      addTorso('royal_chef_double_apron', 16, 18, 14, -8, 0, -7, ({ box }) => {
        box(3, 1, 11, 12, 15, 13, 0xe6dfd0);
        box(5, 9, 13, 6, 14, 14, _ANTIQUE_BRASS, MAT_METAL);
        box(9, 9, 13, 10, 14, 14, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('golden_royal_soup_ladle', 10, 34, 12, -5, -6, -5, ({ box }) => {
        box(4, 0, 4, 6, 27, 6, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 27, 4, 7, 32, 10, 0xd9ba68, MAT_METAL);
      });
      addLeftHand('monster_materia_medica_scroll', 10, 16, 10, -5, -4, -5, ({ box }) => {
        box(2, 2, 3, 8, 14, 7, 0xe8dfc8);
        box(1, 1, 4, 9, 2, 6, _ANTIQUE_BRASS, MAT_METAL);
        box(1, 14, 4, 9, 15, 6, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_clara_slime_warden': {
      addHead('aqueduct_warden_cap', 16, 11, 18, -8, 5, -8, ({ box }) => {
        box(2, 2, 2, 13, 8, 14, 0x3b5954);
        box(3, 2, 13, 12, 4, 17, _DARK_LEATHER);
        box(7, 5, 14, 8, 7, 15, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('purifying_slime_terrarium_jar', 12, 16, 12, -6, -4, -6, ({ box }) => {
        box(2, 1, 2, 9, 3, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(2, 12, 2, 9, 14, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 3, 3, 8, 10, 8, 0x7ad4b4, MAT_EMISSIVE);
      });
      addRightHand('brass_water_dipper', 10, 30, 10, -5, -6, -5, ({ box }) => {
        box(4, 0, 4, 6, 24, 6, _ASH_WOOD);
        box(3, 24, 4, 7, 29, 9, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_balin_keystone_architect': {
      addHead('mason_caliper_visor_and_beard', 18, 20, 18, -9, -4, -8, ({ box }) => {
        box(3, 10, 3, 14, 14, 15, _ANTIQUE_BRASS, MAT_METAL);
        box(5, 0, 12, 12, 8, 16, 0x8c5628);
        box(7, 2, 16, 10, 4, 17, _ANTIQUE_BRASS, MAT_METAL);
      });
      addTorso('blueprint_tube_pack', 16, 20, 10, -8, 2, -13, ({ box }) => {
        box(3, 2, 2, 7, 18, 6, _OLD_LEATHER);
        box(8, 2, 2, 12, 18, 6, _OLD_LEATHER);
      });
      addRightHand('keystone_rune_hammer', 10, 26, 14, -5, -5, -6, ({ box }) => {
        box(4, 0, 5, 6, 19, 7, _ASH_WOOD);
        box(3, 18, 2, 7, 24, 12, _AGED_STEEL, MAT_METAL);
      });
      addLeftHand('unmovable_cipher_brick', 10, 10, 12, -5, -2, -5, ({ box }) => {
        box(2, 2, 2, 7, 8, 10, 0x7a756c);
        box(4, 4, 9, 5, 6, 11, 0x78d4cf, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_gareth_griffon_commander': {
      addHead('griffon_crest_and_mustache', 18, 16, 18, -9, 1, -8, ({ box }) => {
        box(3, 7, 3, 14, 10, 14, _AGED_STEEL, MAT_METAL);
        box(7, 10, 5, 10, 15, 15, 0xd9ba68, MAT_METAL);
        box(4, 2, 14, 13, 4, 16, 0xdad6ce);
      });
      addTorso('feathered_sky_pauldrons', 20, 14, 14, -10, 6, -7, ({ box }) => {
        box(0, 6, 3, 4, 12, 11, 0xd8dfe6);
        box(15, 6, 3, 19, 12, 11, 0xd8dfe6);
      });
      addRightHand('griffon_lance_cane', 10, 44, 10, -5, -14, -5, ({ box }) => {
        box(4, 0, 4, 6, 38, 6, _ASH_WOOD);
        box(3, 38, 3, 7, 43, 8, 0xd9ba68, MAT_METAL);
      });
      addLeftHand('draconic_recipe_meteor_tablet', 10, 14, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 12, 10, 0x454347);
        box(4, 4, 9, 5, 10, 11, 0xe37a36, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_locke_greysail_inspector': {
      addHead('customs_tricorn_badge_hat', 18, 12, 18, -9, 6, -9, ({ box }) => {
        box(2, 1, 2, 15, 4, 15, 0x2a3642);
        box(4, 4, 4, 13, 9, 13, 0x354656);
        box(7, 4, 13, 10, 7, 15, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('mimic_acoustic_probe_rod', 8, 34, 8, -4, -6, -4, ({ box }) => {
        box(3, 0, 3, 5, 29, 5, _AGED_STEEL, MAT_METAL);
        box(2, 29, 2, 6, 33, 6, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('customs_wax_audit_ledger', 10, 14, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 12, 10, 0x354656);
        box(4, 6, 9, 6, 8, 11, 0x8a3b36);
      });
      break;
    }
    case 'kit_jeanne_sword_abbess': {
      addHead('monastic_wimple_veil', 18, 16, 18, -9, 1, -9, ({ box }) => {
        box(2, 4, 2, 15, 14, 13, 0x383e47);
        box(3, 3, 4, 14, 6, 15, 0xe8e4da);
      });
      addTorso('silver_lily_scapular', 14, 16, 14, -7, 1, -7, ({ box }) => {
        box(4, 2, 11, 9, 14, 13, 0xe8e4da);
        box(6, 8, 13, 7, 12, 14, 0xcad4de, MAT_METAL);
      });
      addLeftHand('silver_lily_spur_reliquary', 10, 10, 12, -5, -2, -5, ({ box }) => {
        box(2, 2, 2, 8, 5, 10, 0x4a3b54);
        box(4, 5, 4, 6, 8, 9, 0xd8e2e8, MAT_METAL);
      });
      addRightHand('vigil_prayer_lantern', 10, 16, 10, -5, -10, -5, ({ box }) => {
        box(2, 1, 2, 7, 12, 7, _DARK_IRON, MAT_METAL);
        box(3, 3, 3, 6, 9, 6, 0xf0b565, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_baturu_camel_master': {
      addHead('steppe_blizzard_fur_cap', 18, 14, 18, -9, 5, -9, ({ box }) => {
        box(2, 1, 2, 15, 6, 15, 0x6e4b34);
        box(4, 6, 4, 13, 11, 13, 0x8a3b36);
      });
      addTorso('almiraj_courier_rabbit_basket', 16, 22, 12, -8, 3, -14, ({ box }) => {
        box(3, 1, 2, 12, 12, 10, 0x8f7045);
        box(5, 12, 4, 10, 17, 9, 0xefeae0);
        box(5, 17, 4, 6, 20, 6, 0xefeae0);
        box(9, 17, 4, 10, 20, 6, 0xefeae0);
        box(7, 17, 8, 8, 21, 10, 0xd9ba68, MAT_METAL);
      });
      addRightHand('low_bell_blizzard_staff', 12, 50, 14, -6, -14, -5, ({ box }) => {
        box(5, 0, 4, 7, 44, 6, _DARK_OAK);
        box(3, 36, 7, 9, 43, 13, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_augustus_chief_appraiser': {
      addHead('elf_ears_and_triple_loupe', 20, 12, 18, -10, 2, -8, ({ box }) => {
        box(0, 3, 8, 3, 6, 11, 0xebd0b8);
        box(16, 3, 8, 19, 6, 11, 0xebd0b8);
        box(3, 5, 3, 16, 7, 14, _ANTIQUE_BRASS, MAT_METAL);
        box(10, 3, 14, 14, 7, 17, _ANTIQUE_BRASS, MAT_METAL);
        box(11, 4, 17, 13, 6, 17, 0x78d4cf, MAT_EMISSIVE);
      });
      addLeftHand('refractive_appraisal_orb_dish', 12, 14, 12, -6, -3, -6, ({ box }) => {
        box(2, 1, 2, 9, 4, 9, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 4, 3, 8, 10, 8, 0x78d4cf, MAT_EMISSIVE);
      });
      addRightHand('gold_appraisal_quill', 8, 16, 8, -4, -2, -4, ({ line }) => {
        line(4, 1, 4, 4, 14, 7, 0, 0xd9ba68, MAT_METAL);
      });
      break;
    }
    case 'kit_lorelei_wandering_diva': {
      addHead('plumed_bard_beret_and_elf_ears', 20, 14, 18, -10, 2, -9, ({ box }) => {
        box(0, 2, 8, 3, 5, 11, 0xebd0b8);
        box(16, 2, 8, 19, 5, 11, 0xebd0b8);
        box(3, 6, 3, 16, 11, 15, 0x546b4d);
        box(14, 8, 5, 17, 13, 12, 0xe8dfc8);
      });
      addLeftHand('rosewood_micro_voxel_lute', 12, 28, 10, -6, -6, -4, ({ box }) => {
        box(3, 2, 3, 9, 13, 8, 0x7d492d);
        box(4, 4, 8, 8, 11, 9, 0xd9b882);
        box(5, 13, 5, 7, 26, 7, _DARK_OAK);
      });
      addRightHand('ribboned_saga_songbook', 10, 12, 10, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 10, 8, 0xe8dfc8);
      });
      break;
    }
    case 'kit_greta_mandarin_pot_matron': {
      addHead('farmstead_linen_kerchief', 17, 13, 17, -8, 4, -9, ({ box }) => {
        box(2, 2, 2, 14, 11, 14, 0xe3d8c1);
      });
      addTorso('hearth_embroidered_apron', 16, 16, 14, -8, 0, -7, ({ box }) => {
        box(3, 1, 11, 12, 14, 13, 0xd8ceb8);
      });
      addLeftHand('mandarin_duck_twin_hotpot', 14, 10, 14, -7, -2, -7, ({ box }) => {
        box(2, 1, 2, 11, 7, 11, _BLACK_STEEL, MAT_METAL);
        box(3, 6, 3, 6, 8, 10, 0x944838);
        box(7, 6, 3, 10, 8, 10, 0xe0d5bc);
      });
      addRightHand('frozen_tofu_wicker_basket', 10, 12, 10, -5, -4, -5, ({ box }) => {
        box(2, 1, 2, 8, 7, 8, 0x9c7b4c);
        box(3, 7, 3, 7, 10, 7, 0xe8dfc8);
      });
      break;
    }
    case 'kit_thorin_unmovable_mason': {
      addHead('mason_cap_and_silver_beard', 18, 20, 18, -9, -4, -8, ({ box }) => {
        box(3, 11, 3, 14, 16, 14, _OLD_LEATHER);
        box(5, 0, 12, 12, 9, 16, 0xb8bcc2);
      });
      addTorso('riveted_mason_apron', 16, 16, 14, -8, 0, -7, ({ box }) => {
        box(3, 1, 11, 12, 14, 13, _OLD_LEATHER);
      });
      addRightHand('pot_riveting_hammer', 10, 24, 12, -5, -4, -5, ({ box }) => {
        box(4, 0, 4, 6, 17, 6, _ASH_WOOD);
        box(3, 17, 2, 7, 22, 10, _DARK_IRON, MAT_METAL);
      });
      addLeftHand('brass_plumb_level', 10, 14, 10, -5, -3, -5, ({ box }) => {
        box(2, 2, 4, 8, 11, 6, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_finn_hexagram_surveyor': {
      addHead('round_brass_spectacles', 16, 10, 18, -8, 3, -8, ({ box }) => {
        box(3, 3, 14, 7, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(9, 3, 14, 13, 7, 16, _ANTIQUE_BRASS, MAT_METAL);
      });
      addTorso('folded_survey_tripod_back', 14, 24, 8, -7, 1, -12, ({ box }) => {
        box(4, 1, 2, 9, 22, 6, _ASH_WOOD);
      });
      addLeftHand('hoshino_equation_slate', 10, 12, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 10, 10, 0x3b424a);
        box(3, 4, 4, 6, 8, 8, 0xe8dfc8);
      });
      addRightHand('survey_chalk_compass', 8, 14, 8, -4, -2, -4, ({ box }) => {
        box(3, 1, 3, 5, 12, 5, _ANTIQUE_BRASS, MAT_METAL);
      });
      break;
    }
    case 'kit_mira_vanguard_chronicler': {
      addHead('ranger_scribe_cowl_and_elf_ears', 20, 15, 18, -10, 1, -9, ({ box }) => {
        box(0, 3, 8, 3, 6, 11, 0xe8c7a4);
        box(16, 3, 8, 19, 6, 11, 0xe8c7a4);
        box(3, 3, 2, 16, 13, 14, 0x465945);
      });
      addTorso('crossed_map_cylinders', 16, 20, 9, -8, 2, -12, ({ line }) => {
        line(2, 3, 4, 13, 17, 4, 1, _OLD_LEATHER);
        line(13, 3, 4, 2, 17, 4, 1, _ANTIQUE_BRASS, MAT_METAL);
      });
      addLeftHand('spore_ink_lantern', 10, 16, 10, -5, -10, -5, ({ box }) => {
        box(2, 1, 2, 7, 12, 7, _ANTIQUE_BRASS, MAT_METAL);
        box(3, 3, 3, 6, 9, 6, 0x7ad4b4, MAT_EMISSIVE);
      });
      addRightHand('reunion_shortcut_atlas', 10, 12, 12, -5, -3, -5, ({ box }) => {
        box(2, 2, 2, 7, 10, 10, 0x5c402c);
        box(3, 4, 3, 6, 9, 9, 0xe8dfc8);
      });
      break;
    }
    case 'kit_rival_wing_paladin': {
      addHead('silver_visor_greathelm', 16, 16, 16, -8, 3, -8, ({ box }) => {
        box(2, 2, 2, 13, 14, 14, 0xcad4de, MAT_METAL);
        box(4, 7, 14, 11, 9, 15, _DARK_IRON, MAT_METAL);
      });
      addRightHand('sun_winged_mace', 12, 34, 12, -6, -5, -6, ({ box }) => {
        box(5, 0, 5, 7, 23, 7, _AGED_STEEL, MAT_METAL);
        box(3, 23, 3, 9, 32, 9, 0xd9ba68, MAT_METAL);
      });
      addLeftHand('azure_wing_tower_shield', 8, 28, 20, -4, -14, -10, ({ box }) => {
        box(2, 1, 2, 5, 26, 18, 0xd0dae3, MAT_METAL);
        box(1, 5, 5, 3, 22, 15, 0x456682);
      });
      break;
    }
    case 'kit_rival_wing_cleric': {
      addHead('white_feather_mitre_circlet', 18, 14, 16, -9, 4, -8, ({ box }) => {
        box(3, 2, 3, 14, 5, 14, 0xd9ba68, MAT_METAL);
        box(7, 5, 12, 10, 12, 14, 0xf2efe6);
      });
      addRightHand('seraph_caduceus_staff', 12, 50, 12, -6, -14, -6, ({ box }) => {
        box(5, 0, 5, 7, 40, 7, 0xd8dfe6, MAT_METAL);
        box(2, 40, 4, 10, 48, 8, 0xd9ba68, MAT_METAL);
        box(5, 42, 5, 7, 46, 7, 0x78d4cf, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_rival_wing_archer': {
      addHead('wood_elf_feather_hood', 20, 14, 16, -10, 2, -8, ({ box }) => {
        box(0, 3, 8, 3, 6, 11, 0xe8c7a4);
        box(16, 3, 8, 19, 6, 11, 0xe8c7a4);
        box(3, 4, 2, 16, 12, 13, 0x456682);
      });
      addLeftHand('mithril_recurve_longbow', 8, 38, 16, -4, -16, -5, ({ line }) => {
        line(4, 2, 3, 4, 19, 13, 1, 0xd0dae3, MAT_METAL);
        line(4, 19, 13, 4, 36, 3, 1, 0xd0dae3, MAT_METAL);
      });
      break;
    }
    case 'kit_rival_gear_musketeer': {
      addHead('gnome_clockwork_goggle_tricorne', 16, 12, 18, -8, 4, -8, ({ box }) => {
        box(2, 4, 2, 13, 10, 14, 0x5c402c);
        box(3, 2, 13, 7, 6, 16, _ANTIQUE_BRASS, MAT_METAL);
        box(9, 2, 13, 13, 6, 16, _ANTIQUE_BRASS, MAT_METAL);
      });
      addRightHand('clockwork_coil_carbine', 10, 12, 28, -5, -3, -6, ({ box }) => {
        box(3, 2, 0, 6, 7, 10, _DARK_OAK);
        box(3, 5, 9, 6, 9, 26, _ANTIQUE_BRASS, MAT_METAL);
        box(4, 6, 15, 5, 10, 20, 0x78d4cf, MAT_EMISSIVE);
      });
      break;
    }
    case 'kit_rival_gear_alchemist': {
      addTorso('alchemist_vial_bandolier', 16, 16, 14, -8, 2, -7, ({ line, box }) => {
        line(2, 14, 12, 13, 3, 12, 1, _OLD_LEATHER);
        box(5, 9, 13, 6, 12, 14, 0x7ad4b4, MAT_EMISSIVE);
        box(9, 6, 13, 10, 9, 14, 0xf0b565, MAT_EMISSIVE);
      });
      addRightHand('emerald_alchemical_flask', 10, 12, 10, -5, -2, -5, ({ box }) => {
        box(2, 1, 2, 7, 8, 7, 0x7ad4b4, MAT_EMISSIVE);
        box(4, 8, 4, 5, 11, 5, _ASH_WOOD);
      });
      break;
    }
    case 'kit_rival_lotus_greatsword': {
      addHead('scarred_mercenary_band', 18, 12, 18, -9, 1, -8, ({ box }) => {
        box(3, 7, 3, 14, 10, 14, 0x823832);
        box(5, 1, 14, 6, 4, 16, _BLEACHED_BONE);
        box(11, 1, 14, 12, 4, 16, _BLEACHED_BONE);
      });
      addRightHand('notched_iron_greatsword', 14, 52, 10, -7, -6, -5, ({ box }) => {
        box(6, 0, 4, 8, 10, 6, _OLD_LEATHER);
        box(2, 10, 3, 12, 12, 7, _DARK_IRON, MAT_METAL);
        box(5, 12, 4, 9, 50, 6, _AGED_STEEL, MAT_METAL);
      });
      break;
    }
    default:
      break;
  }

  // Apply custom rest arm & torso posture overrides cleanly
  if (typeof spec.restTorsoPitch === 'number') {
    rig.restTorsoPitch = spec.restTorsoPitch;
    rig.torsoMesh.rotation.x = spec.restTorsoPitch;
  }
  if (typeof spec.restHeadPitch === 'number') {
    rig.restHeadPitch = spec.restHeadPitch;
    rig.headPivot.rotation.x = spec.restHeadPitch;
  }
  if (typeof spec.restRArmX === 'number') {
    rig.restRArmX = spec.restRArmX;
    rig.rightArmPivot.rotation.x = spec.restRArmX;
  }
  if (typeof spec.restLArmX === 'number') {
    rig.restLArmX = spec.restLArmX;
    rig.leftArmPivot.rotation.x = spec.restLArmX;
  }

  // Hovering spectral wraith elevation
  if (spec.isHoveringWraith) {
    rig.torsoMesh.position.y += 0.16;
    rig.headPivot.position.y += 0.16;
    rig.leftArmPivot.position.y += 0.16;
    rig.rightArmPivot.position.y += 0.16;
    rig.leftLegPivot.visible = false;
    rig.rightLegPivot.visible = false;
  }

  // Mounted Dire Warg Lancer assembly (`redfang_goblin_warg_lancer`)
  if (spec.mountType === 'dire_warg') {
    const mountWrapper = new THREE.Group();
    mountWrapper.name = `MountedWarg_${kitId}`;
    const wargMesh = _buildDireWargMount3D(mats);
    mountWrapper.add(wargMesh);

    group.position.set(0, 0.56, -0.04);
    rig.leftLegPivot.rotation.set(-0.42, 0, -0.46);
    rig.rightLegPivot.rotation.set(-0.42, 0, 0.46);
    mountWrapper.add(group);
    mountWrapper.userData = {
      ...group.userData,
      isMountedWargUnit: true,
      mountArchetype: 'dire_warg',
      riderGroup: group,
    };
    return mountWrapper;
  }

  return group;
}

function _buildCaravanCamelOrWagonGroup3D(entitySpec) {
  if (entitySpec.isBactrianPackCamel || entitySpec.archetype === 'bactrian_pack_camel' || entitySpec.isPackCamel) {
    return _buildBactrianPackCamel3D(entitySpec);
  }
  const canopyHex = harmonizeMedievalAttireHex(entitySpec.liveryColors?.canopyHex ?? 0x435466, 0.34);
  const trimHex = harmonizeMedievalAttireHex(entitySpec.liveryColors?.trimHex ?? _ANTIQUE_BRASS, 0.38);
  const mats = _getV16SharedVoxelMaterials(null);
  const vs = 0.042;

  if (entitySpec.isPackDonkey) {
    const key = `v19_pack_donkey::${canopyHex.toString(16)}::${trimHex.toString(16)}`;
    const donkeyGrp = _buildCachedKitPartMesh(key, vs, { x: -11 * vs, y: 0, z: -16 * vs }, mats, () => {
      const { vol, box } = _createVoxelPen(23, 36, 33);
      const coat = 0x767068;
      const muzzle = 0xcfc8bc;
      const wicker = 0x8f6638;
      // Four legs & hooves
      for (const [lx, lz] of [[7, 7], [14, 7], [7, 22], [14, 22]]) {
        box(lx, 0, lz, lx + 2, 13, lz + 2, coat);
        box(lx, 0, lz, lx + 2, 2, lz + 2, 0x2b2622);
      }
      // Body, neck, head, muzzle & long upright donkey ears
      box(7, 13, 6, 15, 22, 24, coat);
      box(9, 20, 22, 13, 28, 27, coat);
      box(8, 25, 25, 14, 30, 30, coat);
      box(9, 25, 30, 13, 28, 32, muzzle);
      box(8, 30, 25, 9, 35, 27, coat);
      box(13, 30, 25, 14, 35, 27, coat);
      // Twin woven wicker pannier baskets & top cloth bundle + brass bell
      box(2, 15, 9, 6, 23, 21, wicker);
      box(16, 15, 9, 20, 23, 21, wicker);
      box(6, 23, 10, 16, 26, 20, canopyHex);
      box(10, 21, 27, 12, 23, 29, trimHex, MAT_METAL);
      return vol;
    });
    donkeyGrp.name = entitySpec.id || 'pack_donkey_3d';
    return donkeyGrp;
  }

  if (entitySpec.isPostHorse) {
    const key = `v19_post_horse::${canopyHex.toString(16)}`;
    const horseGrp = _buildCachedKitPartMesh(key, vs, { x: -11 * vs, y: 0, z: -18 * vs }, mats, () => {
      const { vol, box } = _createVoxelPen(23, 42, 37);
      const bay = 0x663a24;
      for (const [lx, lz] of [[7, 7], [14, 7], [7, 26], [14, 26]]) {
        box(lx, 0, lz, lx + 2, 17, lz + 2, bay);
      }
      box(6, 17, 6, 16, 28, 29, bay);
      box(9, 26, 26, 13, 36, 32, bay);
      box(8, 33, 29, 14, 39, 36, bay);
      box(5, 24, 12, 17, 30, 22, canopyHex);
      box(9, 30, 11, 13, 32, 15, trimHex, MAT_METAL);
      return vol;
    });
    horseGrp.name = entitySpec.id || 'post_steed_3d';
    return horseGrp;
  }

  const key = `v19_caravan_wagon::${canopyHex.toString(16)}::${trimHex.toString(16)}`;
  const wagonGrp = _buildCachedKitPartMesh(key, 0.06, { x: -15 * 0.06, y: 0, z: -22 * 0.06 }, mats, () => {
    const { vol, box } = _createVoxelPen(31, 32, 45);
    const oak = 0x634124;
    for (const [wx, wz] of [[1, 8], [28, 8], [1, 32], [28, 32]]) {
      box(wx, 0, wz - 4, wx + 1, 10, wz + 4, oak);
      box(wx, 4, wz - 1, wx + 1, 6, wz + 1, _DARK_IRON, MAT_METAL);
    }
    box(3, 9, 4, 27, 14, 40, oak);
    box(4, 14, 6, 26, 29, 38, canopyHex);
    box(3, 14, 5, 27, 16, 39, trimHex, MAT_METAL);
    return vol;
  });
  wagonGrp.name = entitySpec.id || 'caravan_wagon_3d';
  return wagonGrp;
}

/**
 * Direct convenience instancer turning any generated NPC, Rival Adventurer, Hostile Unit,
 * Pack Camel, or Royal Carriage Wagon into a live 3D `THREE.Group`.
 */
export function instantiateCorrelatedActor3D(entitySpec, sculptorOrOptions = null) {
  if (typeof entitySpec === 'string') {
    const resolvedById =
      ISEKAI_RECURRING_CAST_NPC_BY_ID[entitySpec] ||
      RIVAL_ADVENTURER_PARTY_MEMBER_BY_ID[entitySpec] ||
      HOSTILE_UNIT_ARCHETYPE_CATALOG[entitySpec] ||
      NEUTRAL_ENCLAVE_INHABITANT_CATALOG[entitySpec] ||
      null;
    if (resolvedById) {
      entitySpec = resolvedById;
    }
  }
  if (!entitySpec || typeof entitySpec !== 'object') {
    return HeroicMiniatureSculptor3D.buildCharacter('townsfolk');
  }
  if (
    entitySpec.isPackCamel ||
    entitySpec.isBactrianPackCamel ||
    entitySpec.archetype === 'bactrian_pack_camel' ||
    entitySpec.isCaravanWagon ||
    entitySpec.isPackDonkey ||
    entitySpec.isPostHorse
  ) {
    const convoyGroup = _buildCaravanCamelOrWagonGroup3D(entitySpec);
    if (entitySpec.worldPos || entitySpec.position) {
      const pos = entitySpec.worldPos || entitySpec.position;
      convoyGroup.position.set(Number(pos.x || 0), Number(pos.y || 0), Number(pos.z || 0));
    }
    if (Number.isFinite(Number(entitySpec.yaw))) {
      convoyGroup.rotation.y = Number(entitySpec.yaw);
    }
    convoyGroup.userData.correlatedEntityId = entitySpec.id || null;
    convoyGroup.userData.correlatedTitle = entitySpec.name || null;
    return convoyGroup;
  }

  // Allow direct instantiation from raw variantId/roleId catalog entry (e.g. HOSTILE_UNIT_ARCHETYPE_CATALOG[id] or NEUTRAL_ENCLAVE_INHABITANT_CATALOG[id])
  let baseSpec = entitySpec.appearanceSpec || entitySpec;
  const catalogUnit =
    ISEKAI_RECURRING_CAST_NPC_BY_ID[entitySpec.npcId || entitySpec.id] ||
    RIVAL_ADVENTURER_PARTY_MEMBER_BY_ID[entitySpec.memberId || entitySpec.id] ||
    HOSTILE_UNIT_ARCHETYPE_CATALOG[entitySpec.variantId || entitySpec.id] ||
    NEUTRAL_ENCLAVE_INHABITANT_CATALOG[entitySpec.roleId || entitySpec.occupationId || entitySpec.id] ||
    null;
  if (!entitySpec.appearanceSpec && catalogUnit?.appearance3D) {
    const statureObj = entitySpec.stature || entitySpec.statureOverride || catalogUnit.statureOverride || catalogUnit.stature || {
      heightScale: 1.0,
      widthScale: 1.0,
      chestDepthScale: 1.0,
      headRatio: 1.0,
    };
    baseSpec = {
      archetype: catalogUnit.portraitClassId || 'fighter',
      raceId: catalogUnit.raceId || 'human',
      subraceId: catalogUnit.subraceId || null,
      stature: { ...statureObj },
      voxelMorph: {
        ...(CANONICAL_RACE_MORPHS[catalogUnit.subraceId || catalogUnit.raceId] || CANONICAL_RACE_MORPHS.human),
        ...statureObj,
        skinHex: catalogUnit.appearance3D.skin,
        hairHex: catalogUnit.appearance3D.hair,
      },
      ...catalogUnit.appearance3D,
      headgear: 'none',
      rightHand: 'none',
      leftHand: 'none',
      custom3DKitId: catalogUnit.custom3DKitId,
      mountType: catalogUnit.mountType || null,
      isHoveringWraith: Boolean(catalogUnit.isHoveringWraith),
    };
  }

  const spec =
    entitySpec.guildIdlePose && !baseSpec.guildIdlePose
      ? { ...baseSpec, guildIdlePose: entitySpec.guildIdlePose }
      : baseSpec;
  const sculptor =
    sculptorOrOptions instanceof HeroicMiniatureSculptor3D
      ? sculptorOrOptions
      : HeroicMiniatureSculptor3D._getDefault();
  let group = sculptor.buildCharacter(spec.archetype || entitySpec.archetype || 'townsfolk', spec);

  const kitId =
    spec.custom3DKitId ||
    entitySpec.custom3DKitId ||
    catalogUnit?.custom3DKitId ||
    (HOSTILE_UNIT_ARCHETYPE_CATALOG[entitySpec.variantId]?.custom3DKitId) ||
    null;
  if (kitId) {
    group = _attachBespoke3DKitToRig(group, kitId, spec);
  }

  // V19 R7-06: Mount Authentic 7-Slot Socioeconomic x 9-Polity Wardrobe Loadout onto Articulated 3D Rig
  const mountedV19Slots = _mountCachedV19WardrobeOnHeroicRig3D(group, entitySpec, spec);
  if (!mountedV19Slots || Object.keys(mountedV19Slots).length === 0) {
    _attachSocioeconomicAttireVoxelOverlay3D(group, entitySpec, spec);
  }

  // Apply initial V19 30-state daily life action pose if scheduleState or liveRoutineSnapshot is present
  if (entitySpec.scheduleState || entitySpec.liveRoutineSnapshot) {
    const initSched = entitySpec.scheduleState || evaluateNpcDailySchedule(entitySpec, 11.0, 'clear');
    applyNpcSchedulePoseAndLighting3D(group, initSched, 0.25, { ref: entitySpec, seedParity: 0, homeX: 0 });
  }

  if (entitySpec.worldPos || entitySpec.position) {
    const pos = entitySpec.worldPos || entitySpec.position;
    group.position.set(Number(pos.x || 0), Number(pos.y || 0), Number(pos.z || 0));
  }
  if (Number.isFinite(Number(entitySpec.yaw))) {
    group.rotation.y = Number(entitySpec.yaw);
  }
  group.userData.correlatedEntityId = entitySpec.id || entitySpec.variantId || entitySpec.roleId || null;
  group.userData.correlatedTitle = entitySpec.fullDisplayTitle || entitySpec.nameZh || entitySpec.name || null;
  group.userData.custom3DKitId = kitId;
  if (entitySpec.guildRole) group.userData.guildRole = entitySpec.guildRole;
  if (entitySpec.guildNpcId) group.userData.guildNpcId = entitySpec.guildNpcId;
  if (entitySpec.guildIdlePose) group.userData.guildIdlePose = entitySpec.guildIdlePose;
  if (entitySpec.behaviorMode) group.userData.behaviorMode = entitySpec.behaviorMode;
  if (entitySpec.lookAtTarget) group.userData.lookAtTarget = { ...entitySpec.lookAtTarget };
  const recMeta = ISEKAI_RECURRING_CAST_NPC_BY_ID[entitySpec.npcId || entitySpec.id] || null;
  if (recMeta || entitySpec.isIsekaiRecurringCast) {
    group.userData.isIsekaiRecurringCast = true;
    group.userData.npcId = entitySpec.npcId || entitySpec.id || recMeta?.id;
    group.userData.primarySagaId = entitySpec.primarySagaId || recMeta?.primarySagaId || null;
    group.userData.linkedSagaIds = entitySpec.linkedSagaIds || recMeta?.linkedSagaIds || [];
    group.userData.partyId = entitySpec.partyId || recMeta?.partyId || null;
    group.userData.interactionOptions = entitySpec.interactionOptions || recMeta?.interactionOptions || [];
  }
  return group;
}


/* ============================================================================
 * 8D-V18. 24 Cross-Overworld & Subterranean Safe-House Recurring Cast NPCs,
 *         4 Named Isekai Rival/Peer Adventurer Parties, Dynamic Saga Ballad
 *         Improvisation & Dual-Domain Migration Schedule State Machine (R2-06)
 * ========================================================================== */

export const DUNGEON_SAFEHOUSE_ANCHOR_CATALOG = Object.freeze({
  1: Object.freeze({
    floor: 1,
    safeHouseId: 'safehouse_f1_gorge_watervein',
    nameZh: '地下一层 碎石水脉前哨篝火安全屋',
    archetypeHint: 'starter_guard_campfire_alcove',
    campfirePropId: 'dungeon_meshi_cast_iron_hotpot',
    ambientNoteZh: '潮湿石拱下燃着果木篝火，铁锅热气驱散了浅层地精洞窟的寒意。',
  }),
  2: Object.freeze({
    floor: 2,
    safeHouseId: 'safehouse_f2_sunken_watermill',
    nameZh: '地下二层 半沉水车磨坊魔物料理屋',
    archetypeHint: 'sunken_waterwheel_mill_kitchen',
    campfirePropId: 'dungeon_meshi_cast_iron_hotpot',
    ambientNoteZh: '暗河推动残存木水轮吱呀作响，橡木砧板旁正慢火熬煮奶白大蝎子走路菇浓汤。',
  }),
  3: Object.freeze({
    floor: 3,
    safeHouseId: 'safehouse_f3_canal_glass_bridge',
    nameZh: '地下三层 暗河运河拱桥与银镜玻璃坊安全屋',
    archetypeHint: 'subterranean_canal_bridge_atelier',
    campfirePropId: 'monster_skewer_stone_hearth',
    ambientNoteZh: '净水史莱姆在石渠下泛出微光，玻璃退火窑余温正适合烘烤香料魔物肉串。',
  }),
  4: Object.freeze({
    floor: 4,
    safeHouseId: 'safehouse_f4_sunken_inn_vestry',
    nameZh: '地下四层 半沉旅舍鸳鸯锅厨房与沉没圣器室',
    archetypeHint: 'sunken_inn_mandarin_hotpot_kitchen',
    campfirePropId: 'sunken_house_fireplace_hearth',
    ambientNoteZh: '红白双格铸铁鸳鸯锅咕嘟翻滚，百草椒麻香气将回廊外的噬梦魔音隔绝于门外。',
  }),
  5: Object.freeze({
    floor: 5,
    safeHouseId: 'safehouse_f5_golden_country_farmstead',
    nameZh: '地下五层 沉没黄金乡地热农舍大灶安全屋',
    archetypeHint: 'golden_country_geothermal_homestead',
    campfirePropId: 'dungeon_meshi_cast_iron_hotpot',
    ambientNoteZh: '地热穹顶照亮金穗梯田与青苔古井，流亡御厨与矮人料理师在此合撰百味本草。',
  }),
  6: Object.freeze({
    floor: 6,
    safeHouseId: 'safehouse_f6_sunken_observatory_spire',
    nameZh: '地下六层 沉没观星炼金尖塔书斋安全屋',
    archetypeHint: 'sunken_astrolabe_damping_study',
    campfirePropId: 'isekai_summoning_hexagram_altar',
    ambientNoteZh: '阻尼六芒阵散发宁静星辉，书斋长案上陈列着三百年前异界学者的演算草稿与热茶。',
  }),
});

const RAW_ISEKAI_RECURRING_CAST_DEFS = [
  // ---- A. Dungeon Meshi Ecological Gastronomy Quartet (1 ~ 4) ----
  {
    id: 'npc_laios_ironpot',
    nameZh: '莱奥·铁釜',
    nameEn: 'Laios Ironpot',
    titleZh: '迷宫生态美食调查队长',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'fighter',
    custom3DKitId: 'kit_laios_ironpot',
    partyId: 'party_dungeon_gourmet_survey',
    primarySagaId: 'saga_01_golden_country_chef',
    linkedSagaIds: ['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories', 'saga_03_living_armor_old_veteran'],
    stature: { heightScale: 1.05, widthScale: 1.06, chestDepthScale: 1.05, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      primary: 0x64707d,
      secondary: 0x3b4d63,
      trim: 0xb59148,
      cape: 0x4a3b2c,
      pants: 0x332d26,
      boots: 0x291f17,
      skin: 0xe6be9a,
      hair: 0xd8b25c,
      restRArmX: -0.34,
      restLArmX: -0.56,
    },
    overworldHomeId: 'anchor_mill_gorge',
    overworldSubZone: '公会前坪与路畔魔物汤棚',
    overworldOffset: { dx: 11.4, dz: 4.8 },
    overworldDayActivityZh: '在公会前坪对照翻烂的《魔物图鉴》采购岩盐与迷迭香',
    overworldRainActivityZh: '躲在路畔汤棚屋檐下认真记录雨天史莱姆凝胶吸水膨胀率',
    overworldNightActivityZh: '围坐酒馆壁炉旁向新晋冒险者科普活动铠甲软体部位的口感',
    dungeonFloors: [1, 2, 3, 5],
    dungeonActivityByFloor: {
      1: { activityId: 'cook_slime_broth_prep', labelZh: '在篝火铁锅旁切分走路菇菌柄并核对魔物生态笔记', poseId: 'scholar_read_scroll', slotAngle: 0.25 },
      2: { activityId: 'watermill_scorpion_tasting', labelZh: '在二层水车屋铁锅前试喝奶白大蝎子高汤并赞叹鲜味', poseId: 'tavern_bonfire_gather', slotAngle: 0.35 },
      3: { activityId: 'canal_living_armor_study', labelZh: '在三层运河桥安全屋观察剥离后的活动铠甲贝柱纹理', poseId: 'scholar_read_scroll', slotAngle: 0.30 },
      5: { activityId: 'golden_country_feast_notes', labelZh: '在五层黄金乡农舍帮森西与雷蒙御厨校订《百味魔物本草》', poseId: 'tavern_bonfire_gather', slotAngle: 0.28 },
    },
    tradeSpecialtyZh: '走路菇厚切菌片、炙烤大蝎子钳肉与魔物弱点生态手记',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'query_monster_ecology', 'trade_rare_ingredients'],
    greetingOverworldZh: '“你听说过活动铠甲其实是一群寄居软体生物吗？咳，别用那种眼神看我，只要去腥得当，味道真的像极了炭烤扇贝！”',
    greetingDungeonZh: '“来得正好！森西刚把大蝎子壳熬出奶白色高汤，快拿碗过来拼一桌，吃饱了才有力气应付深层魔物！”',
    sagaEchoZh: '“雷蒙老御厨和森西合编的《百味魔物本草》终于把迷宫食物链讲透了——尊重生态、不浪费每一份食材，才是长久探险之道！”',
  },
  {
    id: 'npc_senshi_rockhearth',
    nameZh: '森西·岩炉',
    nameEn: 'Senshi Rockhearth',
    titleZh: '矮人魔物料理与生态保育大师',
    raceId: 'dwarf',
    subraceId: 'shield_dwarf',
    portraitClassId: 'tavern_chef',
    custom3DKitId: 'kit_senshi_rockhearth',
    partyId: 'party_dungeon_gourmet_survey',
    primarySagaId: 'saga_01_golden_country_chef',
    linkedSagaIds: ['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories', 'saga_09_slime_aqueduct_purification_project'],
    stature: { heightScale: 0.90, widthScale: 1.20, chestDepthScale: 1.18, headRatio: 1.05 },
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'leather',
      beardStyle: 'dwarf_braided',
      primary: 0x5c4632,
      secondary: 0xd8ceb8,
      trim: 0xa6803e,
      pants: 0x36302a,
      boots: 0x261d16,
      skin: 0xd49b72,
      hair: 0x543822,
      restRArmX: -0.52,
      restLArmX: -0.48,
    },
    overworldHomeId: 'settlement_copperanvil_hold',
    overworldSubZone: '铜砧集市香料摊与碎石驿汤棚',
    overworldOffset: { dx: 9.2, dz: -6.4 },
    overworldDayActivityZh: '挑选高原粗粒岩盐并用山羊脂细心保养传世精钢大炒锅',
    overworldRainActivityZh: '在汤棚石灶前慢煨驱寒走路菇浓汤分给淋雨旅人',
    overworldNightActivityZh: '在篝火边清点干制史莱姆凝胶条与根茎蔬菜储备',
    dungeonFloors: [2, 3, 4, 5],
    dungeonActivityByFloor: {
      2: { activityId: 'simmer_watermill_hotpot', labelZh: '在二层水车屋黑铁大锅前掌杓翻炒大蝎子钳与走路菇浓汤', poseId: 'stoke_forge', slotAngle: 0.0 },
      3: { activityId: 'skewer_canal_roast', labelZh: '在三层运河桥石灶上均匀翻动涂满香草油的魔物肉串', poseId: 'stoke_forge', slotAngle: -0.25 },
      4: { activityId: 'maintain_mandarin_ironpot', labelZh: '在四层半沉旅舍用热猪油养护格蕾塔大娘亡夫锻造的鸳鸯铁锅', poseId: 'stoke_forge', slotAngle: 0.12 },
      5: { activityId: 'golden_country_banquet_cook', labelZh: '在五层黄金乡农舍与雷蒙御厨联手烹制赤金松露地脉晨曦盅', poseId: 'stoke_forge', slotAngle: -0.18 },
    },
    tradeSpecialtyZh: '奶白蝎子走路菇浓汤、冷水锁鲜便携魔物肉脯与留根采摘指南',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'trade_rare_ingredients', 'learn_monster_recipe'],
    greetingOverworldZh: '“年轻人，脸色怎么这么差？光啃干硬行军口粮可不行，蔬菜、肉类和热汤一样都不能少！”',
    greetingDungeonZh: '“采走路菇记得留三成菌根，捉水栖宝箱怪莫伤幼卵——迷宫养活了咱们，咱们也得替迷宫护好水土。来，趁热喝碗浓汤！”',
    sagaEchoZh: '“雷蒙老哥握菜刀的本事真是令老夫佩服！如今五层黄金乡的梯田与二层水车屋互通了菌种，往后下迷宫的后生再也不会饿肚子喽。”',
  },
  {
    id: 'npc_marcil_starleaf',
    nameZh: '玛露·星叶',
    nameEn: 'Marcil Starleaf',
    titleZh: '半精灵古代召唤几何学者',
    raceId: 'half_elf',
    subraceId: 'high_half_elf',
    portraitClassId: 'wizard',
    custom3DKitId: 'kit_marcil_starleaf',
    partyId: 'party_dungeon_gourmet_survey',
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    linkedSagaIds: ['saga_02_otherworlder_hoshino_pocketwatch', 'saga_07_mandrake_midnight_choir_earmuffs', 'saga_01_golden_country_chef'],
    stature: { heightScale: 1.01, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.01 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      primary: 0x456682,
      secondary: 0xe6dfd0,
      trim: 0xb89348,
      cape: 0x7a3e38,
      pants: 0x303842,
      boots: 0x4a3525,
      skin: 0xebd0b8,
      hair: 0xe3be68,
      restRArmX: -0.44,
      restLArmX: -0.52,
    },
    overworldHomeId: 'anchor_high_town',
    overworldSubZone: '鸦冠藏书阁与路畔六芒石环',
    overworldOffset: { dx: -10.8, dz: -7.2 },
    overworldDayActivityZh: '在路畔六芒石环旁用粉笔验算三百年前的空间曲率阻尼方程',
    overworldRainActivityZh: '抱紧羊皮卷轴躲进公会回廊抱怨潮气弄乱了编发',
    overworldNightActivityZh: '在灯下比对古代召唤阵母本与薇薇安的防曼德拉草隔音术式',
    dungeonFloors: [2, 3, 5, 6],
    dungeonActivityByFloor: {
      2: { activityId: 'reluctant_hotpot_tasting', labelZh: '嘴上抗拒大蝎子汤却在尝了一口后偷偷盛第二碗', poseId: 'tavern_bonfire_gather', slotAngle: 0.72 },
      3: { activityId: 'slime_noodle_surprise', labelZh: '一边核对暗河魔素流向一边惊讶于史莱姆凝胶凉面的爽滑口感', poseId: 'scholar_read_scroll', slotAngle: 0.68 },
      5: { activityId: 'golden_country_barrier_audit', labelZh: '在五层黄金乡测绘维持地下日照穹顶的古代复合结界', poseId: 'scholar_read_scroll', slotAngle: 0.62 },
      6: { activityId: 'sunken_spire_hoshino_notes', labelZh: '在六层沉没尖塔书斋激动地研读星野先生留下的微积分阻尼手札', poseId: 'scholar_read_scroll', slotAngle: -0.35 },
    },
    tradeSpecialtyZh: '召唤阵几何破译批注、防尖叫隔音符纸与便携魔力浓缩露',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'decipher_summoning_geometry'],
    greetingOverworldZh: '“事先声明，我下迷宫是为了研究古代空间稳定锚与地下生态学，绝不是为了吃什么奇怪的虫子和软体魔物！”',
    greetingDungeonZh: '“呜……虽然看着还是有点吓人，但森西熬的这锅浓汤居然能这么快恢复枯竭的魔力回路，简直不合魔导常理！”',
    sagaEchoZh: '“星野前辈三百年前不用神迹、仅靠粉笔微积分与阻尼石环就锁住了地壳裂隙……这才是我们魔导学者毕生仰望的最高境界！”',
  },
  {
    id: 'npc_chil_copperlock',
    nameZh: '奇尔·铜锁',
    nameEn: 'Chil Copperlock',
    titleZh: '半身人首席听音锁匠',
    raceId: 'halfling',
    subraceId: 'lightfoot_halfling',
    portraitClassId: 'rogue',
    custom3DKitId: 'kit_chil_copperlock',
    partyId: 'party_dungeon_gourmet_survey',
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case',
    linkedSagaIds: ['saga_04_greysail_mimic_smuggling_case', 'saga_10_dungeon_cleaner_unmovable_brick_cipher', 'saga_12_four_companions_campfire_hotpot_memories'],
    stature: { heightScale: 0.78, widthScale: 0.90, chestDepthScale: 0.90, headRatio: 1.13 },
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'leather',
      primary: 0x4f4339,
      secondary: 0x7a4838,
      trim: 0xa6803e,
      pants: 0x2e2924,
      boots: 0x241c16,
      skin: 0xe5b894,
      hair: 0x6b4428,
      restRArmX: -0.42,
      restLArmX: -0.46,
    },
    overworldHomeId: 'settlement_greyhaven_port',
    overworldSubZone: '灰港锁匠行会与碎石驿悬赏栏',
    overworldOffset: { dx: 7.4, dz: 6.2 },
    overworldDayActivityZh: '在公会旁摆摊兜售防宝箱怪探针并吐槽莽撞开箱的新手',
    overworldRainActivityZh: '在酒馆吧台给精密秘银拨锁钩涂抹防锈钟表油',
    overworldNightActivityZh: '替灰帆税关暗中核查夹带呼吸樟木箱的走私货单',
    dungeonFloors: [1, 2, 3, 4],
    dungeonActivityByFloor: {
      1: { activityId: 'disarm_starter_wire', labelZh: '在一层安全屋门廊检修警示绊线并演示宝箱怪听音辨识法', poseId: 'stoke_forge', slotAngle: -0.55 },
      2: { activityId: 'watermill_gear_tune', labelZh: '在二层水车屋等开饭时顺手修好了卡死的青铜水闸棘轮', poseId: 'stoke_forge', slotAngle: -0.62 },
      3: { activityId: 'canal_mimic_inspection', labelZh: '在三层运河桥用黄铜听音筒排查漂流木箱里的拟态寄居蟹', poseId: 'scholar_read_scroll', slotAngle: -0.65 },
      4: { activityId: 'inn_kitchen_door_ward', labelZh: '在四层半沉旅舍给厨房橡木门加装防夜魔拨弦震动的铜锁簧', poseId: 'stoke_forge', slotAngle: -0.52 },
    },
    tradeSpecialtyZh: '大师级秘银开锁套组、宝箱怪呼吸听音筒与机关安全路线图',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'trade_lockpick_kits', 'inspect_mimic_chest'],
    greetingOverworldZh: '“听好了菜鸟：真宝箱没有脉搏，宝箱怪每分钟会贴着锁孔换三次气。不想手指头被当点心，开箱前先把耳朵贴上来！”',
    greetingDungeonZh: '“这层回廊第三块压板底下藏着双向毒针槽，我已经用铜楔卡死了。先坐下喝碗热汤吧，别白白去送人头。”',
    sagaEchoZh: '“灰帆那帮蠢贼居然敢私养拟态宝箱怪走私军火，幸亏洛克稽查官和你联手掀了孵化船坞，不然全大陆的锁匠都得跟着背锅！”',
  },

  // ---- B. Cross-Continent Saga Core Cast (5 ~ 24) ----
  {
    id: 'npc_hoshino_chronicler',
    nameZh: '星野·观星司',
    nameEn: 'Hoshino Astrolabe-Chronicler',
    titleZh: '异界贤者遗稿守望后裔',
    raceId: 'human',
    subraceId: 'cormyr_noble_human',
    portraitClassId: 'scholar',
    custom3DKitId: 'kit_hoshino_chronicler',
    partyId: null,
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    linkedSagaIds: ['saga_02_otherworlder_hoshino_pocketwatch'],
    stature: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.95, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'noble_doublet',
      pauldronStyle: 'mantle',
      primary: 0x3b4856,
      secondary: 0xe3dac6,
      trim: 0xb08a46,
      cape: 0x2c3642,
      pants: 0x252c33,
      boots: 0x211a15,
      skin: 0xe6c4a8,
      hair: 0x23262b,
      restRArmX: -0.48,
      restLArmX: -0.44,
    },
    overworldHomeId: 'settlement_starfall_observatory',
    overworldSubZone: '星陨断崖观星台赤道仪廊',
    overworldOffset: { dx: 6.8, dz: -5.4 },
    overworldDayActivityZh: '擦拭刻有“Hoshino 1924”的十九石银壳机械怀表并校对裂隙阻尼常数',
    overworldRainActivityZh: '在观星穹顶书库整理先祖留下的无穷小微积分手稿',
    overworldNightActivityZh: '仰望剑湾夜空记录烬冠相位偏移角与怀表摆轮节拍',
    dungeonFloors: [6],
    dungeonActivityByFloor: {
      6: { activityId: 'spire_damping_calibration', labelZh: '在六层沉没尖塔书斋将机械怀表摆频接入中央空间阻尼仪', poseId: 'scholar_read_scroll', slotAngle: 0.15 },
    },
    tradeSpecialtyZh: '抗时滞机械节拍器、空间裂隙阻尼拓片与星陨观测手记',
    interactionOptions: ['dialogue_saga_echo', 'inspect_1924_pocketwatch', 'trade_arcane_manuscripts'],
    greetingOverworldZh: '“三百年前先祖星野诚一被王室法阵误召至此，他没有勇者神剑，唯有一支粉笔、一本微积分讲义，与这枚停在故乡樱花季的银怀表。”',
    greetingDungeonZh: '“在这座沉没尖塔书斋里，怀表秒针又开始走动了……先祖当年放弃返乡能量钉死地壳裂隙，这份温柔至今仍在守护我们。”',
    sagaEchoZh: '“多亏你寻回《归乡观测手札》并平息噬时魔犬，遍布荒野的六芒石环已重新连成稳固大地脉络的守护星网。”',
  },
  {
    id: 'npc_margaret_border_widow',
    nameZh: '玛格丽特婆婆',
    nameEn: 'Granny Margaret',
    titleZh: '铁棘边镇守望老织妇',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'townsfolk',
    custom3DKitId: 'kit_margaret_border_widow',
    partyId: null,
    primarySagaId: 'saga_03_living_armor_old_veteran',
    linkedSagaIds: ['saga_03_living_armor_old_veteran', 'saga_12_four_companions_campfire_hotpot_memories'],
    stature: { heightScale: 0.94, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 1.03 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'cloth',
      primary: 0x6e4e42,
      secondary: 0xdfd6c3,
      trim: 0x9c7844,
      pants: 0x3b332d,
      boots: 0x2b2119,
      skin: 0xdec0a6,
      hair: 0xd4d2cc,
      restTorsoPitch: 0.08,
      restRArmX: -0.54,
      restLArmX: -0.50,
    },
    overworldHomeId: 'anchor_high_town',
    overworldSubZone: '鸦冠北门老兵抚恤巷廊',
    overworldOffset: { dx: 13.5, dz: 9.2 },
    overworldDayActivityZh: '坐在北门向阳石阶上一针一线编织加厚立冬红褐羊毛袜',
    overworldRainActivityZh: '在门廊油灯下烘烤干果麦饼留给巡夜的年轻守城兵',
    overworldNightActivityZh: '擦亮窗台旧军徽引路灯等待四十年前深入地底未归的丈夫',
    dungeonFloors: [1],
    dungeonActivityByFloor: {
      1: { activityId: 'deliver_winter_wool_socks', labelZh: '在一层前哨安全屋篝火旁将新织羊毛袜与热麦粥分给守备新兵', poseId: 'tavern_bonfire_gather', slotAngle: 0.85 },
    },
    tradeSpecialtyZh: '防寒厚羊毛长袜、老兵家传烤麦饼与旧卫戍团胸章线索',
    interactionOptions: ['dialogue_saga_echo', 'receive_warm_rations'],
    greetingOverworldZh: '“我家老头子左臂受过伤，一到立冬骨头缝就怕冷。这第四十双羊毛袜得把脚踝织得更密实些，省得他在地底下冻着……”',
    greetingDungeonZh: '“孩子们，迷宫石板寒气重，快把婆婆织的羊毛袜套进铁靴里！若在深层见到左肩刻着白桦叶纹的旧胸甲，替我带声平安。”',
    sagaEchoZh: '“原来那副独臂古铠甲直到最后一刻还在替年轻冒险者挡落石……谢谢你把他的家书与白桦军牌带回老婆子身边，这个冬天他终于到家了。”',
  },
  {
    id: 'npc_tobias_silvermirror',
    nameZh: '盲眼银镜匠托比亚斯',
    nameEn: 'Tobias the Blind Mirror-Master',
    titleZh: '抗石化水银凹面镜巨匠',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'guild_master_artisan',
    custom3DKitId: 'kit_tobias_silvermirror',
    partyId: null,
    primarySagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    linkedSagaIds: ['saga_05_petrified_gorge_cockatrice_mirror'],
    stature: { heightScale: 1.00, widthScale: 1.04, chestDepthScale: 1.04, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'linen_rolled',
      beardStyle: 'full_beard',
      primary: 0x4d565e,
      secondary: 0xd6cfc0,
      trim: 0xa8884c,
      pants: 0x2e3338,
      boots: 0x241d17,
      skin: 0xd9b391,
      hair: 0x9ea2a6,
      restRArmX: -0.50,
      restLArmX: -0.56,
    },
    overworldHomeId: 'settlement_emerald_grove',
    overworldSubZone: '翠环圣林外缘石英砂溪畔',
    overworldOffset: { dx: 10.4, dz: -8.6 },
    overworldDayActivityZh: '凭指腹触觉淘洗高纯白石英砂并校准银镜焦距曲率',
    overworldRainActivityZh: '在林间草庐内用麂皮细细打磨防石化护心镜片',
    overworldNightActivityZh: '聆听夜风回声辨识石化峡谷方向的鸡蛇兽啼鸣',
    dungeonFloors: [3],
    dungeonActivityByFloor: {
      3: { activityId: 'polish_anti_cockatrice_mirror', labelZh: '在三层地下玻璃工坊安全屋凭指尖触感抛光水银凹面反射盾镜', poseId: 'stoke_forge', slotAngle: 1.15 },
    },
    tradeSpecialtyZh: '抗鸡蛇兽水银凹面镜盾、解石化温养灵膏与光学折射棱晶',
    interactionOptions: ['dialogue_saga_echo', 'commission_silver_mirror', 'trade_rare_ingredients'],
    greetingOverworldZh: '“双眼虽盲，鸡蛇兽的灰白死光便再也奈何不得老夫；指尖只要摸过三遍，水银镜面的半毫焦差也逃不过这双手。”',
    greetingDungeonZh: '“这间地下三层玻璃窑的余温最稳。拿好这面凹面银镜——唯有将鸡蛇兽母皇的石化凝视原路聚焦弹回，才能救醒峡谷里那些化作石像的骑士！”',
    sagaEchoZh: '“听见了吗？石化峡谷里沉寂十年的银甲铿锵声又响起来了！老夫这辈子打磨的最后一面镜子，总算没辜负当年立下的誓言。”',
  },
  {
    id: 'npc_elena_mithril_blade',
    nameZh: '艾琳娜·银羽',
    nameEn: 'Elena Mithril-Plume',
    titleZh: 'A阶秘银疾风女剑圣（苍穹白翼队长）',
    raceId: 'human',
    subraceId: 'cormyr_noble_human',
    portraitClassId: 'paladin',
    custom3DKitId: 'kit_elena_mithril_blade',
    partyId: 'party_azure_white_wings',
    primarySagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    linkedSagaIds: ['saga_11_sky_island_dragon_recipe_griffon_knight', 'saga_05_petrified_gorge_cockatrice_mirror'],
    stature: { heightScale: 1.04, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      primary: 0xc2ccd6,
      secondary: 0x456682,
      trim: 0xd9ba68,
      cape: 0xe6ebf0,
      pants: 0x323d4a,
      boots: 0x2b333d,
      skin: 0xebd0b8,
      hair: 0xe8e4d8,
      restRArmX: -0.38,
      restLArmX: -0.32,
    },
    overworldHomeId: 'anchor_high_town',
    overworldSubZone: '鸦冠冒险者公会总堂悬赏牌坊',
    overworldOffset: { dx: -7.5, dz: 6.4 },
    overworldDayActivityZh: '率领【苍穹白翼小队】在公会悬赏坊前核查S级魔物暴走动向',
    overworldRainActivityZh: '在公会演武廊指点新晋剑士如何在泥泞雨战中保持剑锋重心',
    overworldNightActivityZh: '巡视城垣烽火台与狮鹫骑士团交接高空侦察简报',
    dungeonFloors: [3, 4, 6],
    dungeonActivityByFloor: {
      3: { activityId: 'brief_boss_telegraph_f3', labelZh: '在三层安全屋篝火旁擦拭秘银细剑并分享深层领主连斩前摇情报', poseId: 'guard_column_march', slotAngle: -1.12 },
      4: { activityId: 'ward_nightmare_corridor_f4', labelZh: '在四层安全屋门前驻剑警戒并邀请同行队伍共饮热汤备战', poseId: 'tavern_bonfire_gather', slotAngle: -1.05 },
      6: { activityId: 'abyss_threshold_vanguard_f6', labelZh: '在六层沉没尖塔整备白翼阵列准备迎击时空裂隙魔兽潮', poseId: 'combat_standoff_brace', slotAngle: 0.95 },
    },
    tradeSpecialtyZh: '高阶领主剑技前摇图谱、秘银磨剑石与公会讨伐联名荐书',
    interactionOptions: ['dialogue_saga_echo', 'friendly_subjugation_wager', 'share_boss_telegraph_intel'],
    greetingOverworldZh: '“我是【苍穹白翼】队长艾琳娜。最近深层魔素潮汐异常活跃，若在迷宫里遇上棘手的领主，不妨与我们小队互通声气！”',
    greetingDungeonZh: '“在迷宫深层逞强独行可是大忌。过来烤烤火吧——只要你们不乱抢战利品，下一道领主回廊的破绽节拍我可以悉数相告。”',
    sagaEchoZh: '“加雷斯老团长的老狮鹫竟真的借着那道云端龙语烤肉重返苍穹了！白翼小队全体骑士已向老团长行鸣剑礼致敬！”',
  },
  {
    id: 'npc_cid_nightowl_peddler',
    nameZh: '夜枭席德',
    nameEn: 'Night-Owl Cid',
    titleZh: '暗河黑市未鉴定遗物奇货商',
    raceId: 'tiefling',
    subraceId: 'asmodeus_tiefling',
    portraitClassId: 'pack_donkey_peddler',
    custom3DKitId: 'kit_cid_nightowl_peddler',
    partyId: null,
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case',
    linkedSagaIds: ['saga_04_greysail_mimic_smuggling_case', 'saga_02_otherworlder_hoshino_pocketwatch'],
    stature: { heightScale: 1.03, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'bandit_leather_duster',
      pauldronStyle: 'mantle',
      primary: 0x33353b,
      secondary: 0x4a3b54,
      trim: 0xa6803e,
      cape: 0x26282e,
      pants: 0x222429,
      boots: 0x1d1a17,
      skin: 0xc99c8e,
      hair: 0x1f2229,
      restRArmX: -0.46,
      restLArmX: -0.52,
    },
    overworldHomeId: 'settlement_greyhaven_port',
    overworldSubZone: '灰港暗河夜渡栈桥',
    overworldOffset: { dx: -9.6, dz: 8.8 },
    overworldDayActivityZh: '白昼潜藏于灰港栈桥暗影拱洞下清点地底捞起的封印盲盒',
    overworldRainActivityZh: '趁雨雾笼罩码头悄然摆开未鉴定古遗物与发条零件奇货摊',
    overworldNightActivityZh: '提着幽青防风灯在夜市码头收购深层魔核与异界残片',
    dungeonFloors: [2, 3, 4, 6],
    dungeonActivityByFloor: {
      2: { activityId: 'peddle_watermill_curios', labelZh: '在二层水车屋角落卸下高耸背架兜售未鉴定迷宫遗物匣', poseId: 'merchant_hawk', slotAngle: 1.48 },
      3: { activityId: 'canal_wharf_blackmarket', labelZh: '在三层暗河码头安全屋用幽青提灯照亮刚打捞的古星盘残件', poseId: 'merchant_hawk', slotAngle: 1.52 },
      4: { activityId: 'inn_hearth_relic_barter', labelZh: '在四层旅舍壁炉旁用稀有解咒符纸交换冒险者多余的魔石', poseId: 'merchant_hawk', slotAngle: 1.42 },
      6: { activityId: 'spire_chrono_curio_trade', labelZh: '在六层尖塔外廊兜售能抵御相位剪切的古银齿轮护符', poseId: 'merchant_hawk', slotAngle: 1.45 },
    },
    tradeSpecialtyZh: '未鉴定古代遗物盲盒、紧急脱出传送卷轴与稀有发条擒纵轮',
    interactionOptions: ['dialogue_saga_echo', 'buy_unappraised_relic', 'trade_magic_cores'],
    greetingOverworldZh: '“嘘……白天的太阳太晃眼，唯有雨雾与子夜才配得上真正的奇珍。来看看这只没开封的青铜匣？说不定是异界贤者的遗物，也说不定只是一枚旧硬币。”',
    greetingDungeonZh: '“能在这一层安全屋碰面说明你财运不浅！背包塞满了吧？把沉甸甸的魔核换成我的轻便奇货，双赢的买卖！”',
    sagaEchoZh: '“嘿嘿，灰帆走私团倒台后，正规航道反而畅通多了——席德某虽爱奇货，可从不碰害人的活体宝箱怪生意！”',
  },
  {
    id: 'npc_grum_herb_orc',
    nameZh: '格鲁姆·野椒',
    nameEn: 'Grum Wild-Pepper',
    titleZh: '友善地下半兽人采食发酵厨师',
    raceId: 'half_orc',
    subraceId: null,
    portraitClassId: 'tavern_chef',
    custom3DKitId: 'kit_grum_herb_orc',
    partyId: null,
    primarySagaId: 'saga_01_golden_country_chef',
    linkedSagaIds: ['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories'],
    stature: { heightScale: 1.12, widthScale: 1.16, chestDepthScale: 1.15, headRatio: 0.97 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      primary: 0x6b533b,
      secondary: 0xd4c7ae,
      trim: 0x944838,
      pants: 0x38322a,
      boots: 0x292018,
      skin: 0x8ca17d,
      hair: 0x24201d,
      restRArmX: -0.44,
      restLArmX: -0.50,
    },
    overworldHomeId: 'anchor_goblin_watch',
    overworldSubZone: '断桥休战互市石坪',
    overworldOffset: { dx: 11.2, dz: 7.6 },
    overworldDayActivityZh: '挂着白布厨巾在休战石坪用洞窟红椒与冒险者换取地表精盐',
    overworldRainActivityZh: '在岩檐下翻晒地下荧光蕈干片并熬煮辣味暖身汤',
    overworldNightActivityZh: '守着炭火熏制涂满野蒜泥的岩羊火腿',
    dungeonFloors: [1, 2, 5],
    dungeonActivityByFloor: {
      1: { activityId: 'barter_cavern_cheese_f1', labelZh: '在一层篝火旁切开金黄醇厚的迷宫白霉发酵奶酪招待过路小队', poseId: 'merchant_hawk', slotAngle: -1.35 },
      2: { activityId: 'watermill_chili_paste_f2', labelZh: '在二层水车屋与森西切磋地下野椒豆瓣酱与蝎肉去腥秘方', poseId: 'stoke_forge', slotAngle: 1.10 },
      5: { activityId: 'golden_orchard_ferment_f5', labelZh: '在五层黄金乡地窖协助调配麦芽金果奶酪发酵温湿度', poseId: 'tavern_bonfire_gather', slotAngle: -1.18 },
    },
    tradeSpecialtyZh: '洞窟白霉熟成奶酪轮、火蜥蜴油辣酱与地下止血苔藓粉（可以地表精盐易物）',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'barter_salt_for_cavern_cheese'],
    greetingOverworldZh: '“别拔剑别拔剑！格鲁姆手里拿的是木头捣蒜槌不是狼牙棒！只要你有两撮白花花的精盐，这整块洞窟熟成奶酪就归你啦！”',
    greetingDungeonZh: '“哈哈，闻着森西大叔的锅香我就找过来啦！往奶白浓汤里刨两片格鲁姆酿了半年的洞窟奶酪，鲜得舌头都要化掉！”',
    sagaEchoZh: '“自从黄金乡粮道打通，咱们温和派地下部族也能名正言顺用地底香料换地表盐巴，再也不用提心吊胆挨饿受冻了！”',
  },
  {
    id: 'npc_witch_verbena_earmuff',
    nameZh: '迷雾药师薇薇安',
    nameEn: 'Witch Verbena of the Mists',
    titleZh: '防尖叫蜂蜡耳罩发明人与草泽女巫',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'apothecary',
    custom3DKitId: 'kit_witch_verbena_earmuff',
    partyId: null,
    primarySagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    linkedSagaIds: ['saga_07_mandrake_midnight_choir_earmuffs', 'saga_09_slime_aqueduct_purification_project'],
    stature: { heightScale: 0.99, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 1.02 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'mantle',
      primary: 0x4a3b54,
      secondary: 0x54684d,
      trim: 0xb08a46,
      cape: 0x382e40,
      pants: 0x2a2530,
      boots: 0x241c18,
      skin: 0xe6c7ad,
      hair: 0x3b2838,
      restRArmX: -0.46,
      restLArmX: -0.52,
    },
    overworldHomeId: 'settlement_myconid_grotto',
    overworldSubZone: '草泽迷雾温室与蕈人天坑畔',
    overworldOffset: { dx: 8.6, dz: 7.4 },
    overworldDayActivityZh: '戴着厚实绵羊绒耳罩在隔音木箱旁给曼德拉草幼苗松土浇灌蜂蜜水',
    overworldRainActivityZh: '在蒸馏台前熬制能修复耳膜震伤的安神甘菊灵药',
    overworldNightActivityZh: '在午夜曼德拉草低吟时段记录不同根须年份的和声频率',
    dungeonFloors: [2, 3],
    dungeonActivityByFloor: {
      2: { activityId: 'mandrake_soup_detox_f2', labelZh: '在二层水车屋教冒险者如何去除曼德拉草根须麻痹苦涩味保留安神甘甜', poseId: 'scholar_read_scroll', slotAngle: -1.48 },
      3: { activityId: 'buried_greenhouse_care_f3', labelZh: '在三层地下温室安全屋分发双层蜂蜡隔音耳罩并照料合唱母株', poseId: 'tavern_bonfire_gather', slotAngle: -1.45 },
    },
    tradeSpecialtyZh: '双层蜂蜡绵羊绒防尖叫耳罩、熟制蜜渍曼德拉草片与清心醒神药剂',
    interactionOptions: ['dialogue_saga_echo', 'equip_anti_scream_earmuffs', 'trade_rare_ingredients'],
    greetingOverworldZh: '“大点声说话，再比个手势！我耳朵上扣着双层蜂蜡绵羊绒耳罩呢——要是没这宝贝，拔曼德拉草时一声尖叫就能让人昏睡三天！”',
    greetingDungeonZh: '“嘘，轻手轻脚！刚拔出的曼德拉嫩根切薄片下进热汤里最能抚平精神疲劳，拿好这副备用耳罩再去温室采摘！”',
    sagaEchoZh: '“谁能想到午夜曼德拉草齐唱并非诅咒，而是地脉湿度失衡的求救共鸣？如今温室水脉调顺，它们的歌声温润得像摇篮曲一样。”',
  },
  {
    id: 'npc_chef_raymond_exile',
    nameZh: '流亡前御厨雷蒙',
    nameEn: 'Exiled Royal Chef Raymond',
    titleZh: '前王室总司膳兼黄金乡食谱传人',
    raceId: 'human',
    subraceId: 'cormyr_noble_human',
    portraitClassId: 'tavern_chef',
    custom3DKitId: 'kit_chef_raymond_exile',
    partyId: null,
    primarySagaId: 'saga_01_golden_country_chef',
    linkedSagaIds: ['saga_01_golden_country_chef', 'saga_11_sky_island_dragon_recipe_griffon_knight'],
    stature: { heightScale: 1.03, widthScale: 1.08, chestDepthScale: 1.08, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      beardStyle: 'short_mustache',
      primary: 0xdad2c0,
      secondary: 0x5c4634,
      trim: 0xc49c45,
      pants: 0x332f2b,
      boots: 0x261e17,
      skin: 0xdcb492,
      hair: 0x7c8085,
      restRArmX: -0.46,
      restLArmX: -0.44,
    },
    overworldHomeId: 'anchor_mill_gorge',
    overworldSubZone: '碎石官道驿站后院汤棚',
    overworldOffset: { dx: 20.5, dz: 10.2 },
    overworldDayActivityZh: '隐姓埋名在官道驿站汤棚用宫廷隔水慢焙法吊制澄澈魔物清汤',
    overworldRainActivityZh: '在驿站灶房烘焙黄金麦芽糖饼赠予往来脚夫与吟游诗人',
    overworldNightActivityZh: '借着灶膛余烬在羊皮卷上默写《百味魔物本草》残卷',
    dungeonFloors: [5],
    dungeonActivityByFloor: {
      5: { activityId: 'golden_country_master_hearth', labelZh: '在五层黄金乡地热大灶前挥动金汤杓主持地下桃源百味开炉宴', poseId: 'stoke_forge', slotAngle: 0.05 },
    },
    tradeSpecialtyZh: '宫廷隔水慢焙高汤冻、地脉晨曦松露盅与黄金麦芽润喉糖',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'learn_monster_recipe'],
    greetingOverworldZh: '“厨子的刀只该用来切菜救人，绝不该沾内廷阴谋的毒粉。离开金碧辉煌的御膳房后，老夫反倒在这口粗铁锅里尝到了久违的真滋味。”',
    greetingDungeonZh: '“欢迎来到五层黄金乡！有森西老弟的生态铁律加上老夫半辈子的宫廷火候，哪怕最凶悍的深层魔物也能化作滋养苍生的珍馐！”',
    sagaEchoZh: '“小徒弟克拉拉保全了当年的密账，老夫的冤屈既已昭雪，便更无挂碍——这辈子就留在黄金乡与地表驿站之间，做个快乐的掌勺人吧！”',
  },
  {
    id: 'npc_clara_slime_warden',
    nameZh: '水渠史莱姆保育官克拉拉',
    nameEn: 'Clara the Aqueduct Slime-Warden',
    titleZh: '王都净水渠生态官兼前副司膳',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'apothecary',
    custom3DKitId: 'kit_clara_slime_warden',
    partyId: null,
    primarySagaId: 'saga_09_slime_aqueduct_purification_project',
    linkedSagaIds: ['saga_09_slime_aqueduct_purification_project', 'saga_01_golden_country_chef'],
    stature: { heightScale: 0.98, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 1.01 },
    appearance3D: {
      bodyStyle: 'fisher_oilskin',
      pauldronStyle: 'mantle',
      primary: 0x3b5954,
      secondary: 0xd8d0be,
      trim: 0xa6803e,
      cape: 0x2f4743,
      pants: 0x2b3634,
      boots: 0x221d18,
      skin: 0xe6c2a3,
      hair: 0x5c3e28,
      restRArmX: -0.44,
      restLArmX: -0.52,
    },
    overworldHomeId: 'anchor_high_town',
    overworldSubZone: '鸦冠古引水渠吐水壁泉广场',
    overworldOffset: { dx: 6.4, dz: 12.2 },
    overworldDayActivityZh: '提着生态玻璃罐向市民现场演示翠绿净水史莱姆如何吞噬水垢重金属',
    overworldRainActivityZh: '巡检城内排水明渠防止暴雨冲散刚驯化的净水史莱姆幼体',
    overworldNightActivityZh: '在市政水务司记录四十座地下净水池的澄澈度曲线',
    dungeonFloors: [3],
    dungeonActivityByFloor: {
      3: { activityId: 'aqueduct_slime_feeding_f3', labelZh: '在三层地下染坊净水池安全屋投喂矿砂培育翠绿净水史莱姆种群', poseId: 'scholar_read_scroll', slotAngle: 1.88 },
    },
    tradeSpecialtyZh: '纯净史莱姆过滤饮水囊、解酸蚀中和粉与御膳房岩盐鼠尾草',
    interactionOptions: ['dialogue_saga_echo', 'taste_purified_aqueduct_water', 'trade_rare_ingredients'],
    greetingOverworldZh: '“请别拿火把吓唬罐子里的小家伙！温顺的翠绿净水史莱姆一天能滤清三车污水，它们不是下水道害兽，而是整座城市的水脉清道夫！”',
    greetingDungeonZh: '“瞧这第三层水闸过滤后的泉水，清甜得能直接泡茶煮汤！把酸腐黑泥怪清理干净后，翠绿史莱姆们干活可卖力啦。”',
    sagaEchoZh: '“市政议会已正式颁布《翠绿净水史莱姆保护令》，连雷蒙师父都夸我把当年御膳房辨水试毒的本事用在了造福万民的正道上！”',
  },
  {
    id: 'npc_balin_keystone_architect',
    nameZh: '矮人拱心石建筑师巴林',
    nameEn: 'Balin Keystone-Architect',
    titleZh: '铜砧皇家石匠宗师兼活体迷宫破译者',
    raceId: 'dwarf',
    subraceId: 'gold_dwarf',
    portraitClassId: 'guild_master_artisan',
    custom3DKitId: 'kit_balin_keystone_architect',
    partyId: null,
    primarySagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    linkedSagaIds: ['saga_10_dungeon_cleaner_unmovable_brick_cipher'],
    stature: { heightScale: 0.91, widthScale: 1.18, chestDepthScale: 1.16, headRatio: 1.04 },
    appearance3D: {
      bodyStyle: 'noble_doublet',
      pauldronStyle: 'leather',
      beardStyle: 'dwarf_forked_rings',
      primary: 0x5c4735,
      secondary: 0x455463,
      trim: 0xc49c45,
      pants: 0x2e3338,
      boots: 0x241c15,
      skin: 0xd19f76,
      hair: 0x8c5628,
      restRArmX: -0.46,
      restLArmX: -0.48,
    },
    overworldHomeId: 'settlement_copperanvil_hold',
    overworldSubZone: '铜砧石匠宗师会馆拱廊',
    overworldOffset: { dx: -11.5, dz: 7.8 },
    overworldDayActivityZh: '用黄铜游标卡尺向学徒讲解“迷宫承重拱心石不可强炸定律”',
    overworldRainActivityZh: '在会馆沙盘推演地下清道夫石像鬼的自动修墙巡回路线',
    overworldNightActivityZh: '对照先祖蓝图破译坍塌回廊的石砖敲击摩斯密码',
    dungeonFloors: [2, 4],
    dungeonActivityByFloor: {
      2: { activityId: 'inspect_watermill_arch_f2', labelZh: '在二层水车屋校准暗河石拱承重楔石并开启隐秘捷径暗门', poseId: 'stoke_forge', slotAngle: -1.88 },
      4: { activityId: 'recalibrate_cleaner_golem_f4', labelZh: '在四层地下石匠会馆安全屋用符文石锤向清道夫魔像输入通行口令', poseId: 'hammer_anvil', slotAngle: 1.78 },
    },
    tradeSpecialtyZh: '活体迷宫捷径通行楔石、防坍塌加固木撑与清道夫魔像识别符',
    interactionOptions: ['dialogue_saga_echo', 'unlock_labyrinth_shortcut', 'trade_mason_tools'],
    greetingOverworldZh: '“用爆裂火球乱轰迷宫墙壁的莽汉听着：清道夫魔像一夜就能把炸塌的砖原样砌回去！想开近路，得懂我们矮人先祖留下的拱心石密码！”',
    greetingDungeonZh: '“听这三长两短的敲砖回音——墙后就是先代石匠留下的通风捷径廊！只要按规矩抽掉副楔石，清道夫魔像还会替咱们掌灯引路呢！”',
    sagaEchoZh: '“失控的条石魔像既已重归校准，一至六层安全屋之间的石匠暗道网已全线贯通，你们随时都能安全往返补给！”',
  },
  {
    id: 'npc_gareth_griffon_commander',
    nameZh: '老狮鹫骑士团长加雷斯',
    nameEn: 'Old Griffon-Commander Gareth',
    titleZh: '晨星初代云端苍翼骑士团长',
    raceId: 'human',
    subraceId: 'cormyr_noble_human',
    portraitClassId: 'paladin',
    custom3DKitId: 'kit_gareth_griffon_commander',
    partyId: null,
    primarySagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    linkedSagaIds: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
    stature: { heightScale: 1.06, widthScale: 1.08, chestDepthScale: 1.06, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'plate_tabard',
      pauldronStyle: 'layered_plate',
      metalTorso: true,
      beardStyle: 'short_mustache',
      primary: 0x4b5f73,
      secondary: 0xc8d0d8,
      trim: 0xc49c45,
      cape: 0x384959,
      pants: 0x2b323a,
      boots: 0x241d17,
      skin: 0xd9b392,
      hair: 0xdad6ce,
      restTorsoPitch: 0.04,
      restRArmX: -0.44,
      restLArmX: -0.46,
    },
    overworldHomeId: 'anchor_faction_keep',
    overworldSubZone: '白银守望军塞皇家狮鹫栖架',
    overworldOffset: { dx: 9.8, dz: -8.4 },
    overworldDayActivityZh: '拄着羽饰断枪手杖梳理老搭档狮鹫“银岚”的退化飞羽',
    overworldRainActivityZh: '在栖棚草垫旁温热骨汤照料关节畏寒的退役老狮鹫',
    overworldNightActivityZh: '摩挲从云端浮空岛坠落的龙语食谱陨石板追忆高空岁月',
    dungeonFloors: [5],
    dungeonActivityByFloor: {
      5: { activityId: 'translate_draconic_recipe_f5', labelZh: '在五层黄金乡膳房安全屋请雷蒙御厨复刻能唤醒老狮鹫气血的云端龙语炙肉', poseId: 'tavern_bonfire_gather', slotAngle: 1.55 },
    },
    tradeSpecialtyZh: '高空抗风压狮鹫鞍具油脂、云端浮空岛气流海图与骑士团荣誉徽记',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'query_sky_island_currents'],
    greetingOverworldZh: '“老伙计‘银岚’陪我守了四十年领空，如今翅膀飞不动高云了……若能破译那块坠自浮空神殿的古龙语食谱，或许还能让它最后振翅冲一次云霄。”',
    greetingDungeonZh: '“原来古龙语里写的‘天火石炙风龙胸肉’需要五层黄金乡的地热果木慢熏！闻着这股香气，老夫仿佛又听见了万米云海上的风啸！”',
    sagaEchoZh: '“哈哈哈哈！吃下那顿云端龙语盛宴后，‘银岚’昨晚驮着老夫直冲上浮空群岛最高峰！苍翼骑士团的荣光永不坠落！”',
  },
  {
    id: 'npc_locke_greysail_inspector',
    nameZh: '灰帆税关稽查官洛克',
    nameEn: 'Inspector Locke of Greysail Customs',
    titleZh: '四国联席港务缉私与拟态生物稽查官',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'inquisitor_justiciar',
    custom3DKitId: 'kit_locke_greysail_inspector',
    partyId: null,
    primarySagaId: 'saga_04_greysail_mimic_smuggling_case',
    linkedSagaIds: ['saga_04_greysail_mimic_smuggling_case'],
    stature: { heightScale: 1.04, widthScale: 1.02, chestDepthScale: 1.02, headRatio: 0.99 },
    appearance3D: {
      bodyStyle: 'velvet_highcollar_coat',
      pauldronStyle: 'leather',
      primary: 0x354656,
      secondary: 0xd6ccb8,
      trim: 0xa6803e,
      cape: 0x283542,
      pants: 0x242c33,
      boots: 0x1f1915,
      skin: 0xdcb492,
      hair: 0x3b322b,
      restRArmX: -0.46,
      restLArmX: -0.42,
    },
    overworldHomeId: 'dungeon_ironthorn_tollgate',
    overworldSubZone: '铁棘税卡与灰港联合验货坪',
    overworldOffset: { dx: -8.5, dz: 10.4 },
    overworldDayActivityZh: '手持精钢共鸣探杆逐箱敲击过关樟木货箱排查走私宝箱怪',
    overworldRainActivityZh: '在税卡值房核对四国关税火漆印鉴与异常货船吃水线记录',
    overworldNightActivityZh: '率缉私卫队在暗河渡口蹲守夜间偷运拟态卵的走私舢板',
    dungeonFloors: [3],
    dungeonActivityByFloor: {
      3: { activityId: 'audit_smuggler_hatchery_f3', labelZh: '在三层暗河安全屋封存走私团遗留的拟态樟木箱并签发合法讨伐赏格', poseId: 'scholar_read_scroll', slotAngle: -1.85 },
    },
    tradeSpecialtyZh: '四国税关免检通行火漆令、拟态怪显形樟脑粉与缉私悬赏金结算',
    interactionOptions: ['dialogue_saga_echo', 'claim_contraband_bounty'],
    greetingOverworldZh: '“例行公事，请配合敲箱验货！近来有灰帆内鬼把幼年宝箱怪伪装成免税樟木衣箱运往内陆，本官绝不容许此等祸害流入市集！”',
    greetingDungeonZh: '“顺着暗河水路一路追查到第三层，总算摸清了这群私枭的地下孵化船坞。奇尔锁匠的听音术加上你们的武力，今日定能人赃并获！”',
    sagaEchoZh: '“四国海关总署已凭你们缴获的暗账彻底肃清了走私网，凭本官签发的金漆通行令，你们往后过任何关卡皆享贵宾免检礼遇！”',
  },
  {
    id: 'npc_jeanne_sword_abbess',
    nameZh: '圣剑守墓修女贞德',
    nameEn: 'Sister Jeanne of the Sacred Pedestal',
    titleZh: '沉钟修道院守誓修女',
    raceId: 'human',
    subraceId: 'cormyr_noble_human',
    portraitClassId: 'cleric',
    custom3DKitId: 'kit_jeanne_sword_abbess',
    partyId: null,
    primarySagaId: 'saga_06_dullahan_seventh_general_oath',
    linkedSagaIds: ['saga_06_dullahan_seventh_general_oath'],
    stature: { heightScale: 1.00, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'layered_robe',
      pauldronStyle: 'cloth',
      primary: 0x383e47,
      secondary: 0xe8e4da,
      trim: 0xb8c0c8,
      cape: 0x2d323a,
      pants: 0x262a30,
      boots: 0x1f1c19,
      skin: 0xebd4be,
      hair: 0x3b3530,
      restRArmX: -0.48,
      restLArmX: -0.46,
    },
    overworldHomeId: 'anchor_sunken_abbey',
    overworldSubZone: '沉钟修道院白百合残碑庭',
    overworldOffset: { dx: 7.2, dz: -9.4 },
    overworldDayActivityZh: '在修道院残碑前擦拭白百合骑士团阵亡名录并更换净水鲜花',
    overworldRainActivityZh: '撑灯伫立雨幕中默诵安魂祷文，遥望古战冢方向徘徊的无头黑骑',
    overworldNightActivityZh: '守护圣器匣中那枚染有旧誓血迹的白百合银马刺',
    dungeonFloors: [4],
    dungeonActivityByFloor: {
      4: { activityId: 'vestry_sacred_sword_vigil_f4', labelZh: '在四层沉没圣器室安全屋点燃驱瘴圣烛为迷途英灵净化深渊怨气', poseId: 'scholar_read_scroll', slotAngle: 2.12 },
    },
    tradeSpecialtyZh: '白百合驱瘴圣水、亡灵安魂祝祷护符与破除死雾祝福',
    interactionOptions: ['dialogue_saga_echo', 'receive_purification_blessing'],
    greetingOverworldZh: '“每逢冷雨夜，那位被称作魔王军第七干部的无头骑士总会勒马停在修道院墙外，却从不踏碎院门前一朵白百合……他心中仍记着生前的守护誓约。”',
    greetingDungeonZh: '“第四层沉没圣器室的封印圣剑座仍在共鸣。请不要用仇恨的火焰焚毁他的残甲，用白百合圣水洗去深渊瘴气，让他以骑士之名安息吧。”',
    sagaEchoZh: '“无头银甲终于卸下百年重担，化作护佑圣剑石座的清风……愿晨星微光照亮每一位守誓者的归途。”',
  },
  {
    id: 'npc_baturu_camel_master',
    nameZh: '双峰驼商帮领队巴图鲁',
    nameEn: 'Caravan-Master Baturu',
    titleZh: '高原双峰驼与一角兔急递总把头',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'highland_camel_caravaneer',
    custom3DKitId: 'kit_baturu_camel_master',
    partyId: null,
    primarySagaId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    linkedSagaIds: ['saga_08_almiraj_courier_camel_blizzard_rescue', 'saga_01_golden_country_chef'],
    stature: { heightScale: 1.07, widthScale: 1.10, chestDepthScale: 1.10, headRatio: 0.98 },
    appearance3D: {
      bodyStyle: 'bandit_leather_duster',
      pauldronStyle: 'fur_pelt',
      beardStyle: 'full_beard',
      primary: 0x6e4b34,
      secondary: 0xd6cbb5,
      trim: 0xb38b46,
      cape: 0x523928,
      pants: 0x332d28,
      boots: 0x291e16,
      skin: 0xcfa078,
      hair: 0x241d17,
      restRArmX: -0.44,
      restLArmX: -0.38,
    },
    overworldHomeId: 'settlement_frostpine_outpost',
    overworldSubZone: '霜松北峡驼铃驿坪',
    overworldOffset: { dx: 10.6, dz: 8.4 },
    overworldDayActivityZh: '给背篓里的金角信使一角兔喂食雪莲草并检修双峰驼鞍架',
    overworldRainActivityZh: '敲响穿透风雪的低频青铜驼铃为迷途旅队标定山口方位',
    overworldNightActivityZh: '围着牛粪火盆熬煮咸酥油茶与商帮兄弟核对跨雪山邮路',
    dungeonFloors: [1, 5],
    dungeonActivityByFloor: {
      1: { activityId: 'unload_highland_salt_f1', labelZh: '在一层前哨安全屋卸下高原青盐砖与探险队交换迷宫照明魔晶', poseId: 'merchant_hawk', slotAngle: 1.65 },
      5: { activityId: 'golden_wheat_caravan_pact_f5', labelZh: '在五层黄金乡农舍与雷蒙御厨签订跨地表雪山与地下麦庄的盐粮互助契约', poseId: 'tavern_bonfire_gather', slotAngle: -1.62 },
    },
    tradeSpecialtyZh: '高原防冻酥油茶砖、雪山青盐块与一角兔加急寄仓服务',
    interactionOptions: ['dialogue_saga_echo', 'pet_almiraj_courier_rabbit', 'trade_rare_ingredients'],
    greetingOverworldZh: '“瞧见我背篓里探脑袋的小家伙没？别看金角一角兔个头小，暴风雪封山时它头顶那支金角能感应地磁，带着双峰驼队穿过零下三十度的白毛风！”',
    greetingDungeonZh: '“地底五层暖和得像春天！巴图鲁把敕勒高原最纯净的青盐驮下来啦，换几袋黄金乡抗寒麦种带回北峡，山民们今年冬天再也不愁断粮！”',
    sagaEchoZh: '“冰缝矿井里被困的商队兄弟全救出来了！打今儿起，咱们双峰驼商帮与一角兔信使驿站全线为你免费托运重货！”',
  },
  {
    id: 'npc_augustus_chief_appraiser',
    nameZh: '公会首席真眼鉴定师奥古斯都',
    nameEn: 'Chief Appraiser Augustus',
    titleZh: '万邦冒险者公会真眼鉴定司长',
    raceId: 'elf',
    subraceId: 'high_elf',
    portraitClassId: 'monastic_scholar',
    custom3DKitId: 'kit_augustus_chief_appraiser',
    partyId: null,
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    linkedSagaIds: ['saga_02_otherworlder_hoshino_pocketwatch', 'saga_04_greysail_mimic_smuggling_case'],
    stature: { heightScale: 1.08, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 0.98 },
    appearance3D: {
      bodyStyle: 'velvet_highcollar_coat',
      pauldronStyle: 'mantle',
      primary: 0x3e4d5e,
      secondary: 0xe6dfd0,
      trim: 0xc49c45,
      cape: 0x2f3b4a,
      pants: 0x262e38,
      boots: 0x211b16,
      skin: 0xebd4be,
      hair: 0xe6e0d0,
      restRArmX: -0.44,
      restLArmX: -0.52,
    },
    overworldHomeId: 'anchor_high_town',
    overworldSubZone: '鸦冠公会总堂真眼鉴定水晶座旁',
    overworldOffset: { dx: -11.2, dz: -1.8 },
    overworldDayActivityZh: '旋动三叠黄铜放大目镜为冒险者鉴定迷宫出土魔剑与异界遗物铭文',
    overworldRainActivityZh: '在鉴定司内封存带有拟态寄生或诅咒波动的危险古董',
    overworldNightActivityZh: '以折射鉴定水晶球校对各城分会呈报的S级魔核纯度光谱',
    dungeonFloors: [4, 6],
    dungeonActivityByFloor: {
      4: { activityId: 'field_relic_appraisal_f4', labelZh: '在四层安全屋架起便携鉴定晶球现场破译古圣器室出土遗物词条', poseId: 'scholar_read_scroll', slotAngle: -2.12 },
      6: { activityId: 'spire_chrono_core_assay_f6', labelZh: '在六层沉没尖塔测定噬时晶核与无魔力十九石怀表之间的精密共振', poseId: 'scholar_read_scroll', slotAngle: -1.18 },
    },
    tradeSpecialtyZh: '真眼遗物词条完全鉴定、诅咒封印解除与高纯魔核溢价兑换',
    interactionOptions: ['dialogue_saga_echo', 'request_true_eye_appraisal', 'exchange_high_grade_cores'],
    greetingOverworldZh: '“凡经迷宫魔素浸染之物，表象往往欺人：看似生锈的铁剑或许藏着古圣银芯，看似华丽的宝箱或许长着满口利齿。放到我的真眼水晶球前吧。”',
    greetingDungeonZh: '“深层遗物一旦离开原生魔素场便容易流失灵韵，本司长特来前线安全屋坐镇，有什么刚出土的奇珍尽管拿来掌眼！”',
    sagaEchoZh: '“活了四百余年，最令我震撼的并非神器，而是星野先生那枚不含一丝魔力、却精准走过三百载春秋的十九石机械怀表！”',
  },
  {
    id: 'npc_lorelei_wandering_diva',
    nameZh: '游吟歌姬罗蕾莱',
    nameEn: 'Lorelei the Wandering Balladeer',
    titleZh: '万象编年史即兴吟游歌姬',
    raceId: 'half_elf',
    subraceId: 'wood_half_elf',
    portraitClassId: 'bard',
    custom3DKitId: 'kit_lorelei_wandering_diva',
    partyId: null,
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    linkedSagaIds: [
      'saga_01_golden_country_chef',
      'saga_02_otherworlder_hoshino_pocketwatch',
      'saga_03_living_armor_old_veteran',
      'saga_04_greysail_mimic_smuggling_case',
      'saga_05_petrified_gorge_cockatrice_mirror',
      'saga_06_dullahan_seventh_general_oath',
      'saga_07_mandrake_midnight_choir_earmuffs',
      'saga_08_almiraj_courier_camel_blizzard_rescue',
      'saga_09_slime_aqueduct_purification_project',
      'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      'saga_11_sky_island_dragon_recipe_griffon_knight',
      'saga_12_four_companions_campfire_hotpot_memories',
    ],
    stature: { heightScale: 1.02, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.0 },
    appearance3D: {
      bodyStyle: 'noble_doublet',
      pauldronStyle: 'mantle',
      primary: 0x546b4d,
      secondary: 0xe8dfc8,
      trim: 0xc49c45,
      cape: 0x7a4838,
      pants: 0x332d28,
      boots: 0x2b2018,
      skin: 0xebd0b8,
      hair: 0xb86b3e,
      restRArmX: -0.74,
      restLArmX: -0.82,
    },
    overworldHomeId: 'anchor_mill_gorge',
    overworldSubZone: '碎石橡木桶酒馆吟游木台',
    overworldOffset: { dx: 15.2, dz: 7.4 },
    overworldDayActivityZh: '在橡木桶酒馆露台轻拨蔷薇木鲁特琴传唱全大陆最新冒险史诗',
    overworldRainActivityZh: '在酒馆壁炉边根据旅人带回的因果传闻即兴填词谱曲',
    overworldNightActivityZh: '在篝火晚会弹唱能振奋士气、驱散噩梦的团圆叙事曲',
    dungeonFloors: [4],
    dungeonActivityByFloor: {
      4: { activityId: 'sing_anti_nightmare_ballad_f4', labelZh: '在四层鸳鸯火锅安全屋弹奏清亮鲁特琴曲抵御回廊外的噬梦夜魔幻音', poseId: 'bard_strum_lute', slotAngle: 0.65 },
    },
    tradeSpecialtyZh: '十二因果史诗即兴驻唱、抗魅惑清心琴音祝福与大陆秘闻线索',
    interactionOptions: ['dialogue_saga_echo', 'request_impromptu_saga_song', 'share_monster_hotpot'],
    greetingOverworldZh: '“拨响琴弦，风里便飘来十二段未完的传奇——旅人呀，你在地底与山海间写下的每一个选择，都会化作我琴弦上最新的一阙诗行！”',
    greetingDungeonZh: '“有热气腾腾的鸳鸯火锅与我这把蔷薇木鲁特琴在，门外那只拨弦魇魔休想用悲伤幻音动摇大家的心神！”',
    sagaEchoZh: '“听呀！从黄金乡飘香的魔物汤锅到星野先生滴答重鸣的银怀表，你们走过的足迹已谱成整片剑湾最动人的长歌！”',
  },
  {
    id: 'npc_greta_mandarin_pot_matron',
    nameZh: '金穗农庄格蕾塔大娘',
    nameEn: 'Matron Greta of Goldensheaf',
    titleZh: '传家双格鸳鸯铸铁锅与冻豆腐巧匠',
    raceId: 'human',
    subraceId: 'heartlands_human',
    portraitClassId: 'farmer',
    custom3DKitId: 'kit_greta_mandarin_pot_matron',
    partyId: null,
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    linkedSagaIds: ['saga_12_four_companions_campfire_hotpot_memories', 'saga_01_golden_country_chef'],
    stature: { heightScale: 0.98, widthScale: 1.06, chestDepthScale: 1.06, headRatio: 1.01 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'linen_rolled',
      primary: 0x7a5c3e,
      secondary: 0xe3d8c1,
      trim: 0xa88450,
      pants: 0x3b332b,
      boots: 0x292018,
      skin: 0xe0b896,
      hair: 0x6b4e38,
      restRArmX: -0.48,
      restLArmX: -0.52,
    },
    overworldHomeId: 'anchor_mill_gorge',
    overworldSubZone: '碎石峡谷早市农产摊与金穗农庄口',
    overworldOffset: { dx: 9.8, dz: -9.4 },
    overworldDayActivityZh: '挎着装满蜂窝冻豆腐与甜红薯粉的竹篮犒劳准备下迷宫的年轻小队',
    overworldRainActivityZh: '在汤棚灶台熬制牛油茱萸红汤与菌菇白汤双味火锅底料砖',
    overworldNightActivityZh: '细心打包委托信使送往迷宫安全屋的御寒食材包裹',
    dungeonFloors: [4],
    dungeonActivityByFloor: {
      4: { activityId: 'serve_reunion_mandarin_hotpot_f4', labelZh: '在四层半沉旅舍厨房往双格铸铁鸳鸯锅里下满吸饱汤汁的农庄冻豆腐', poseId: 'tavern_bonfire_gather', slotAngle: -0.22 },
    },
    tradeSpecialtyZh: '金穗蜂窝冻豆腐、红白鸳鸯火锅底料砖与团圆驱魇热汤增益',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'trade_rare_ingredients'],
    greetingOverworldZh: '“一支队伍里有人嗜辣如命、有人只喝清汤，为口吃的吵散伙可不值当！大娘亡夫生前锻的那口S形隔板鸳鸯铁锅，专治同伴口味不合！”',
    greetingDungeonZh: '“快趁热夹冻豆腐！一口咬下去满嘴滚烫高汤，管它外头是什么噩梦心魔，一家人围着锅子吃得额头冒汗就什么都不怕啦！”',
    sagaEchoZh: '“看到你们在米拉留下的《团圆火锅手记》后头续写上全队的名字，大娘这心里比蜜还甜！”',
  },
  {
    id: 'npc_thorin_unmovable_mason',
    nameZh: '铁砧老石匠索林',
    nameEn: 'Elder Mason-Smith Thorin',
    titleZh: '传世铁锅铆接匠师兼古砖铭文长老',
    raceId: 'dwarf',
    subraceId: 'shield_dwarf',
    portraitClassId: 'blacksmith',
    custom3DKitId: 'kit_thorin_unmovable_mason',
    partyId: null,
    primarySagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    linkedSagaIds: ['saga_10_dungeon_cleaner_unmovable_brick_cipher', 'saga_12_four_companions_campfire_hotpot_memories'],
    stature: { heightScale: 0.90, widthScale: 1.18, chestDepthScale: 1.18, headRatio: 1.04 },
    appearance3D: {
      bodyStyle: 'smith_apron',
      pauldronStyle: 'leather',
      beardStyle: 'dwarf_braided',
      primary: 0x4f443b,
      secondary: 0x687078,
      trim: 0xa6803e,
      pants: 0x2b2927,
      boots: 0x221b15,
      skin: 0xcf9b74,
      hair: 0xb8bcc2,
      restRArmX: -0.46,
      restLArmX: -0.42,
    },
    overworldHomeId: 'settlement_copperanvil_hold',
    overworldSubZone: '铜砧锻炉台地石工坊',
    overworldOffset: { dx: 12.2, dz: 6.6 },
    overworldDayActivityZh: '在铁砧上锻打无缝双格生铁汤锅并拓印初代迷宫筑城师钢印',
    overworldRainActivityZh: '在炉火旁为冒险者免费修补被酸性史莱姆蚀薄的盾牌与行军锅',
    overworldNightActivityZh: '与巴林建筑师痛饮黑麦啤研讨迷宫自愈砖墙的榫卯构造',
    dungeonFloors: [2, 4],
    dungeonActivityByFloor: {
      2: { activityId: 'repair_adventurer_cookware_f2', labelZh: '在二层水车屋替往来探险队铆补铁锅与护甲搭扣', poseId: 'hammer_anvil', slotAngle: 2.05 },
      4: { activityId: 'inspect_heirloom_pot_mark_f4', labelZh: '在四层旅舍厨房抚摸鸳鸯铁锅耳底的老友钢印并添柴旺火', poseId: 'stoke_forge', slotAngle: -0.82 },
    },
    tradeSpecialtyZh: '生铁炊具护甲耐久翻新、矮人耐火隔热手套与古石匠榫卯图鉴',
    interactionOptions: ['dialogue_saga_echo', 'repair_party_gear_and_cookware', 'share_monster_hotpot'],
    greetingOverworldZh: '“好铁打兵刃只救一人性命，好铁打口大汤锅却能救活整支饥寒交迫的探险队！拿来我瞧瞧，谁的锅底烧穿了？”',
    greetingDungeonZh: '“瞧这鸳鸯铁锅耳底的三锤梅花印，正是老夫当年与格蕾塔亡夫合锻的手艺！历经十年地底潮气依旧滴水不漏！”',
    sagaEchoZh: '“先祖筑下的迷宫石砖与今人烧旺的团圆铁锅一脉相承——只要匠心不断，地底深处亦有人间烟火！”',
  },
  {
    id: 'npc_finn_hexagram_surveyor',
    nameZh: '路畔测绘学徒芬恩',
    nameEn: 'Apprentice Surveyor Finn',
    titleZh: '星陨观星台外勤六芒阵测绘员',
    raceId: 'gnome',
    subraceId: 'rock_gnome',
    portraitClassId: 'scholar',
    custom3DKitId: 'kit_finn_hexagram_surveyor',
    partyId: null,
    primarySagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    linkedSagaIds: ['saga_02_otherworlder_hoshino_pocketwatch', 'saga_08_almiraj_courier_camel_blizzard_rescue'],
    stature: { heightScale: 0.81, widthScale: 0.90, chestDepthScale: 0.90, headRatio: 1.14 },
    appearance3D: {
      bodyStyle: 'tunic_belted',
      pauldronStyle: 'leather',
      primary: 0x4b5c6b,
      secondary: 0xdad0bc,
      trim: 0xa6803e,
      pants: 0x2e343a,
      boots: 0x261d16,
      skin: 0xe6bc9c,
      hair: 0x9c6230,
      restRArmX: -0.44,
      restLArmX: -0.48,
    },
    overworldHomeId: 'settlement_starfall_observatory',
    overworldSubZone: '官道六芒阻尼石环基准站',
    overworldOffset: { dx: -9.4, dz: 9.6 },
    overworldDayActivityZh: '架起三脚测绘仪在路畔六芒石环补画被雨水冲淡的粉笔积分边界条件',
    overworldRainActivityZh: '撑开油布伞死死护住石柱内侧的三百年前异界算式刻痕',
    overworldNightActivityZh: '记录夜间地脉微震波并与一角兔急递员交接观测日报',
    dungeonFloors: [1, 6],
    dungeonActivityByFloor: {
      1: { activityId: 'measure_entrance_leyline_f1', labelZh: '在一层前哨安全屋架设铅垂仪测量表层与迷宫第一层的时间流速差', poseId: 'scholar_read_scroll', slotAngle: -1.95 },
      6: { activityId: 'assist_hoshino_spire_f6', labelZh: '在六层沉没尖塔替星野司长抄录阻尼阵收敛后的稳定曲率参数', poseId: 'scholar_read_scroll', slotAngle: 0.58 },
    },
    tradeSpecialtyZh: '迷宫层间精确坐标海图、相位稳定粉笔与便携指南罗盘',
    interactionOptions: ['dialogue_saga_echo', 'calibrate_dungeon_map'],
    greetingOverworldZh: '“千万别挪动路边那些刻满奇怪弯钩符号的六芒石柱！星野先生留下的每一道积分算式，都是替咱们脚下大地铆紧的安全钉！”',
    greetingDungeonZh: '“太神奇了！把1924怀表的摆轮常数代进去之后，第六层整座尖塔的空间曲率误差瞬间归零啦！”',
    sagaEchoZh: '“如今全大陆五十四条道路旁的六芒基准站都已重新点亮，我在测绘日志第一页郑重写下了你的名字！”',
  },
  {
    id: 'npc_mira_vanguard_chronicler',
    nameZh: '先遣队书记官米拉',
    nameEn: 'Vanguard Chronicler Mira',
    titleZh: '初代深层拓荒测绘官兼《团圆火锅手记》作者',
    raceId: 'elf',
    subraceId: 'wood_elf',
    portraitClassId: 'ranger',
    custom3DKitId: 'kit_mira_vanguard_chronicler',
    partyId: null,
    primarySagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    linkedSagaIds: ['saga_12_four_companions_campfire_hotpot_memories', 'saga_03_living_armor_old_veteran', 'saga_06_dullahan_seventh_general_oath'],
    stature: { heightScale: 1.06, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 0.98 },
    appearance3D: {
      bodyStyle: 'leather_brigandine',
      pauldronStyle: 'mantle',
      quiver: true,
      primary: 0x465945,
      secondary: 0xd6ccb6,
      trim: 0xa6803e,
      cape: 0x364535,
      pants: 0x2c332b,
      boots: 0x241c15,
      skin: 0xe8c7a4,
      hair: 0x4a3524,
      restRArmX: -0.46,
      restLArmX: -0.44,
    },
    overworldHomeId: 'settlement_emerald_grove',
    overworldSubZone: '翠环圣林与碎石驿悬赏木牌坊',
    overworldOffset: { dx: -8.8, dz: 10.6 },
    overworldDayActivityZh: '在公会悬赏牌坊旁向后辈冒险队分发手绘安全屋水源与避险图',
    overworldRainActivityZh: '在林间树屋用荧光孢子墨水修订一至六层生态安全屋名录',
    overworldNightActivityZh: '在营火旁擦亮老队友留下的徽章并添制辟邪百草红汤料包',
    dungeonFloors: [3, 4, 5],
    dungeonActivityByFloor: {
      3: { activityId: 'chart_canal_safehouse_f3', labelZh: '在三层运河桥安全屋标定暗河水位涨落时刻表供同行队伍参阅', poseId: 'scholar_read_scroll', slotAngle: 2.38 },
      4: { activityId: 'tend_reunion_diary_f4', labelZh: '在四层半沉旅舍厨房续写《团圆火锅手记》并往青瓷坛补满辟魇香料', poseId: 'tavern_bonfire_gather', slotAngle: 1.08 },
      5: { activityId: 'link_golden_country_trail_f5', labelZh: '在五层黄金乡安全屋绘制连接地表农庄与地下桃源的隐秘补给路线', poseId: 'scholar_read_scroll', slotAngle: 2.02 },
    },
    tradeSpecialtyZh: '全层安全屋暗道手绘详图、百草辟魇红汤料包与荧光孢子路标粉',
    interactionOptions: ['dialogue_saga_echo', 'share_monster_hotpot', 'unlock_safehouse_atlas'],
    greetingOverworldZh: '“先遣队能在深层活下来，靠的不只是利剑，更是每一层安全屋里前人留给后人的一捆干柴、一坛底料与半页诚实的手记。”',
    greetingDungeonZh: '“推开这扇安全屋木门，外头的风雪与厮杀便暂告段落。尝一口前辈与后辈接力续熬的百草高汤，在手记上签下你们的名字吧！”',
    sagaEchoZh: '“看到《团圆火锅手记》被一代代冒险者写满平安归来的签名，当年我们先遣队在黑暗中点亮第一簇篝火的心愿，终于圆满实现了。”',
  },
];

function _materializeRecurringCastNpcRecord(def, index) {
  const morphKey = def.subraceId && CANONICAL_RACE_MORPHS[def.subraceId] ? def.subraceId : def.raceId;
  const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;
  const appearanceSpec = Object.freeze({
    archetype: def.portraitClassId,
    roleId: def.id,
    custom3DKitId: def.custom3DKitId,
    raceId: def.raceId,
    subraceId: def.subraceId || null,
    stature: Object.freeze({ ...def.stature }),
    voxelMorph: Object.freeze({
      ...baseMorph,
      raceId: def.raceId,
      subraceId: def.subraceId || null,
      ...def.stature,
      skinHex: def.appearance3D.skin,
      hairHex: def.appearance3D.hair,
      beardType: def.appearance3D.beardStyle || baseMorph.beardType || 'none',
    }),
    ...def.appearance3D,
    headgear: 'none',
    rightHand: 'none',
    leftHand: 'none',
    seed: `v18_recurring_cast::${def.id}`,
  });

  const homeWorld = resolveSettlementWorldPos(def.overworldHomeId) || { x: 0, y: 6.0, z: 0, nameZh: '碎石水车峡谷驿' };
  const wx = Number((Number(homeWorld.x || 0) + Number(def.overworldOffset?.dx || 0)).toFixed(2));
  const wz = Number((Number(homeWorld.z || 0) + Number(def.overworldOffset?.dz || 0)).toFixed(2));
  const wy = Number((Number(homeWorld.y || 6.0)).toFixed(2));

  return Object.freeze({
    ...def,
    index,
    npcId: def.id,
    name: def.nameZh,
    title: def.titleZh,
    fullDisplayTitle: `${def.titleZh} ${def.nameZh}`,
    classId: def.portraitClassId,
    archetype: def.portraitClassId,
    isIsekaiRecurringCast: true,
    isHostile: false,
    appearanceSpec,
    overworldHomeNameZh: homeWorld.nameZh || def.overworldHomeId,
    defaultOverworldPos: Object.freeze({ x: wx, y: wy, z: wz }),
    worldPos: { x: wx, y: wy, z: wz },
    position: { x: wx, y: wy, z: wz },
    capsuleRadius: resolveActorCapsuleRadius(def.id, def.stature),
    radius: resolveActorCapsuleRadius(def.id, def.stature),
    linkedSagaIds: Object.freeze([...def.linkedSagaIds]),
    dungeonFloors: Object.freeze([...def.dungeonFloors]),
    interactionOptions: Object.freeze([...def.interactionOptions]),
  });
}

const _builtRecurringCastArray = [];
const _recurringCastByIdObj = {};
let _recurringCastInitialized = false;
function _ensureRecurringCastBuilt() {
  if (_recurringCastInitialized) return;
  _recurringCastInitialized = true;
  for (let idx = 0; idx < RAW_ISEKAI_RECURRING_CAST_DEFS.length; idx++) {
    const rec = _materializeRecurringCastNpcRecord(RAW_ISEKAI_RECURRING_CAST_DEFS[idx], idx);
    _builtRecurringCastArray.push(rec);
    _recurringCastByIdObj[rec.id] = rec;
    Object.defineProperty(_builtRecurringCastArray, rec.id, {
      value: rec,
      enumerable: false,
      configurable: true,
      writable: false,
    });
  }
  Object.defineProperty(_builtRecurringCastArray, 'byId', {
    value: _recurringCastByIdObj,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(_builtRecurringCastArray, 'get', {
    value: (id) => _recurringCastByIdObj[String(id || '').trim()] || null,
    enumerable: false,
    configurable: true,
  });
}

export const ISEKAI_RECURRING_CAST_NPC_BY_ID = new Proxy(_recurringCastByIdObj, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol') _ensureRecurringCastBuilt();
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    _ensureRecurringCastBuilt();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureRecurringCastBuilt();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    if (typeof prop !== 'symbol') _ensureRecurringCastBuilt();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export const ISEKAI_RECURRING_CAST_NPCS = new Proxy(_builtRecurringCastArray, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol' || prop === Symbol.iterator) _ensureRecurringCastBuilt();
    const val = Reflect.get(target, prop, receiver);
    return typeof val === 'function' ? val.bind(target) : val;
  },
  has(target, prop) {
    _ensureRecurringCastBuilt();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureRecurringCastBuilt();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    _ensureRecurringCastBuilt();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

/* ---- 4 Named Isekai Rival / Peer Adventurer Parties (`RIVAL_ADVENTURER_PARTIES`) ---- */

function _buildNamedPartySpecialistMember(def) {
  const morphKey = def.subraceId && CANONICAL_RACE_MORPHS[def.subraceId] ? def.subraceId : def.raceId;
  const baseMorph = CANONICAL_RACE_MORPHS[morphKey] || CANONICAL_RACE_MORPHS.human;
  const stature = def.stature || ANATOMICAL_STATURE_PROFILES[morphKey] || ANATOMICAL_STATURE_PROFILES[def.raceId] || ANATOMICAL_STATURE_PROFILES.human;
  const appearanceSpec = Object.freeze({
    archetype: def.archetype,
    roleId: def.id,
    custom3DKitId: def.custom3DKitId || null,
    raceId: def.raceId,
    subraceId: def.subraceId || null,
    stature: Object.freeze({ ...stature }),
    voxelMorph: Object.freeze({
      ...baseMorph,
      raceId: def.raceId,
      subraceId: def.subraceId || null,
      ...stature,
      skinHex: def.skin,
      hairHex: def.hair,
    }),
    bodyStyle: def.bodyStyle || 'plate_tabard',
    pauldronStyle: def.pauldronStyle || 'layered_plate',
    metalTorso: Boolean(def.metalTorso),
    primary: def.primary,
    secondary: def.secondary,
    trim: def.trim,
    cape: def.cape,
    pants: def.pants || 0x2c3238,
    boots: def.boots || 0x221b15,
    skin: def.skin,
    hair: def.hair,
    headgear: 'none',
    rightHand: 'none',
    leftHand: 'none',
    seed: `v18_party_member::${def.id}`,
  });
  return Object.freeze({
    ...def,
    memberId: def.id,
    name: def.nameZh,
    title: def.titleZh,
    isRivalPartyMember: true,
    isHostile: false,
    stature: Object.freeze({ ...stature }),
    appearanceSpec,
    capsuleRadius: resolveActorCapsuleRadius(def.id, stature),
    radius: resolveActorCapsuleRadius(def.id, stature),
  });
}

const _rawRivalPartyMemberById = {};

const RAW_RIVAL_ADVENTURER_PARTY_DEFS = [
  {
    id: 'party_dungeon_gourmet_survey',
    partyId: 'party_dungeon_gourmet_survey',
    nameZh: '迷宫生态美食调查队',
    nameEn: 'Dungeon Ecological Gastronomy Survey Party',
    guildRank: 'B',
    demeanor: 'friendly_culinary_peers',
    mottoZh: '吃饱睡好、留根护林，用铁锅与菜刀丈量地下百态！',
    leaderId: 'npc_laios_ironpot',
    linkedSagaIds: ['saga_01_golden_country_chef', 'saga_12_four_companions_campfire_hotpot_memories', 'saga_04_greysail_mimic_smuggling_case'],
    overworldHubId: 'anchor_mill_gorge',
    overworldOffset: { dx: 12.0, dz: 5.5 },
    activeDungeonFloors: [1, 2, 3, 5],
    sharedTableBuff: Object.freeze({
      buffId: 'buff_senshi_balanced_monster_hotpot',
      nameZh: '森西均衡魔物浓汤大餐',
      maxHpBonusPct: 15,
      staminaRegenBonusPct: 25,
      coldAndMiasmaResistPct: 20,
      durationMinutes: 45,
    }),
    recurringMemberIds: [
      'npc_laios_ironpot',
      'npc_senshi_rockhearth',
      'npc_marcil_starleaf',
      'npc_chil_copperlock',
    ],
    extraSpecialists: [],
  },
  {
    id: 'party_azure_white_wings',
    partyId: 'party_azure_white_wings',
    nameZh: '苍穹白翼小队',
    nameEn: 'Azure White-Wings Vanguard Party',
    guildRank: 'A',
    demeanor: 'proud_mithril_vanguard_rivals',
    mottoZh: '秘银双翼掠过之处，一切魔物暴走皆归平息！',
    leaderId: 'npc_elena_mithril_blade',
    linkedSagaIds: ['saga_11_sky_island_dragon_recipe_griffon_knight', 'saga_05_petrified_gorge_cockatrice_mirror'],
    overworldHubId: 'anchor_high_town',
    overworldOffset: { dx: -8.0, dz: 7.0 },
    activeDungeonFloors: [3, 4, 6],
    sharedTableBuff: Object.freeze({
      buffId: 'buff_white_wings_vanguard_tactics',
      nameZh: '苍穹白翼破绽推演加持',
      critChanceBonusPct: 10,
      bossTelegraphWindowBonusMs: 280,
      durationMinutes: 35,
    }),
    recurringMemberIds: ['npc_elena_mithril_blade'],
    extraSpecialists: [
      {
        id: 'rival_wing_paladin_roland',
        nameZh: '罗兰·圣盾',
        titleZh: '苍穹白翼重装圣武士',
        tacticalSlot: 'vanguard_tank',
        raceId: 'human',
        subraceId: 'cormyr_noble_human',
        archetype: 'paladin',
        custom3DKitId: 'kit_rival_wing_paladin',
        metalTorso: true,
        primary: 0xc8d2dc,
        secondary: 0x456682,
        trim: 0xd9ba68,
        cape: 0xe6ebf0,
        skin: 0xe6c2a3,
        hair: 0x8c683e,
      },
      {
        id: 'rival_wing_cleric_seraphina',
        nameZh: '塞拉菲娜·白羽',
        titleZh: '苍穹白翼高精灵光耀司祭',
        tacticalSlot: 'divine_support',
        raceId: 'elf',
        subraceId: 'high_elf',
        archetype: 'cleric',
        custom3DKitId: 'kit_rival_wing_cleric',
        bodyStyle: 'layered_robe',
        primary: 0xe6dfd0,
        secondary: 0x456682,
        trim: 0xd9ba68,
        cape: 0xf0ece1,
        skin: 0xebd4be,
        hair: 0xe8e2d0,
      },
      {
        id: 'rival_wing_archer_zephyr',
        nameZh: '泽菲尔·追风',
        titleZh: '苍穹白翼木精灵鹰眼游侠',
        tacticalSlot: 'backline_dps',
        raceId: 'elf',
        subraceId: 'wood_elf',
        archetype: 'ranger',
        custom3DKitId: 'kit_rival_wing_archer',
        bodyStyle: 'leather_brigandine',
        primary: 0x456682,
        secondary: 0xc8d2dc,
        trim: 0xb89348,
        cape: 0x365066,
        skin: 0xe6c4a2,
        hair: 0x4a3828,
      },
    ],
  },
  {
    id: 'party_copper_gear_delvers',
    partyId: 'party_copper_gear_delvers',
    nameZh: '铜齿发条探窟团',
    nameEn: 'Copper-Gear Clockwork Delvers',
    guildRank: 'B',
    demeanor: 'eccentric_artificer_salvagers',
    mottoZh: '没有拆不开的古代水闸，只有没上足发条的扳手！',
    leaderId: 'rival_gear_captain_bram',
    linkedSagaIds: ['saga_10_dungeon_cleaner_unmovable_brick_cipher', 'saga_09_slime_aqueduct_purification_project'],
    overworldHubId: 'settlement_copperanvil_hold',
    overworldOffset: { dx: -9.5, dz: -8.0 },
    activeDungeonFloors: [2, 3, 4],
    sharedTableBuff: Object.freeze({
      buffId: 'buff_copper_gear_trap_sense',
      nameZh: '铜齿发条机关预判校准',
      trapDisarmBonus: 4,
      constructDamageBonusPct: 18,
      durationMinutes: 40,
    }),
    recurringMemberIds: [],
    extraSpecialists: [
      {
        id: 'rival_gear_captain_bram',
        nameZh: '布拉姆·铜齿',
        titleZh: '铜齿发条探窟团长',
        tacticalSlot: 'backline_dps',
        raceId: 'gnome',
        subraceId: 'rock_gnome',
        archetype: 'scholar',
        custom3DKitId: 'kit_rival_gear_musketeer',
        bodyStyle: 'noble_doublet',
        primary: 0x634934,
        secondary: 0x455463,
        trim: 0xb89047,
        cape: 0x4a3828,
        skin: 0xe5b899,
        hair: 0x8c5828,
      },
      {
        id: 'rival_gear_vanguard_ulric',
        nameZh: '乌尔里克·铁铆',
        titleZh: '铜齿探窟团重锤破障卫',
        tacticalSlot: 'vanguard_tank',
        raceId: 'dwarf',
        subraceId: 'shield_dwarf',
        archetype: 'blacksmith',
        custom3DKitId: 'kit_balin_keystone_architect',
        metalTorso: true,
        primary: 0x5c4f42,
        secondary: 0x788088,
        trim: 0xb89047,
        cape: 0x42382f,
        skin: 0xd19f76,
        hair: 0x6b3e20,
      },
      {
        id: 'rival_gear_alchemist_lyra',
        nameZh: '莱拉·翠瓶',
        titleZh: '铜齿探窟团凝胶炼金师',
        tacticalSlot: 'divine_support',
        raceId: 'half_elf',
        subraceId: 'wood_half_elf',
        archetype: 'apothecary',
        custom3DKitId: 'kit_rival_gear_alchemist',
        bodyStyle: 'tunic_belted',
        primary: 0x4b6352,
        secondary: 0xdad0bc,
        trim: 0xa6803e,
        cape: 0x394d3f,
        skin: 0xebd0b8,
        hair: 0x7a4a2c,
      },
      {
        id: 'rival_gear_scout_pip',
        nameZh: '皮普·轻簧',
        titleZh: '铜齿探窟团机巧斥候',
        tacticalSlot: 'flanker',
        raceId: 'halfling',
        subraceId: 'lightfoot_halfling',
        archetype: 'rogue',
        custom3DKitId: 'kit_chil_copperlock',
        bodyStyle: 'leather_brigandine',
        primary: 0x52463a,
        secondary: 0x7a6248,
        trim: 0xa6803e,
        cape: 0x3d342b,
        skin: 0xe5b894,
        hair: 0x4a3322,
      },
    ],
  },
  {
    id: 'party_crimson_lotus_hounds',
    partyId: 'party_crimson_lotus_hounds',
    nameZh: '绯莲猎犬讨伐团',
    nameEn: 'Crimson-Lotus Bounty Hounds',
    guildRank: 'C',
    demeanor: 'boisterous_bounty_competitors',
    mottoZh: '悬赏榜上的硬骨头归我们啃，篝火旁的烤肉串敬好汉一串！',
    leaderId: 'rival_lotus_captain_garon',
    linkedSagaIds: ['saga_03_living_armor_old_veteran', 'saga_06_dullahan_seventh_general_oath'],
    overworldHubId: 'dungeon_ironthorn_tollgate',
    overworldOffset: { dx: 9.0, dz: -8.5 },
    activeDungeonFloors: [1, 2, 3],
    sharedTableBuff: Object.freeze({
      buffId: 'buff_crimson_lotus_charred_skewer',
      nameZh: '绯莲猛火炙肉豪气激励',
      meleeAttackBonusPct: 12,
      poiseBonus: 15,
      durationMinutes: 30,
    }),
    recurringMemberIds: [],
    extraSpecialists: [
      {
        id: 'rival_lotus_captain_garon',
        nameZh: '加隆·断刃',
        titleZh: '绯莲猎犬重剑团长',
        tacticalSlot: 'vanguard_tank',
        raceId: 'half_orc',
        subraceId: null,
        archetype: 'fighter',
        custom3DKitId: 'kit_rival_lotus_greatsword',
        metalTorso: true,
        primary: 0x6e3a34,
        secondary: 0x585e66,
        trim: 0xa88446,
        cape: 0x542c28,
        skin: 0x8ea180,
        hair: 0x221f1d,
      },
      {
        id: 'rival_lotus_mage_irene',
        nameZh: '伊琳·焦岩',
        titleZh: '绯莲猎犬熔岩术士',
        tacticalSlot: 'backline_dps',
        raceId: 'human',
        subraceId: 'heartlands_human',
        archetype: 'wizard',
        custom3DKitId: 'kit_marcil_starleaf',
        bodyStyle: 'layered_robe',
        primary: 0x784238,
        secondary: 0xd8ceb8,
        trim: 0xb38b46,
        cape: 0x593029,
        skin: 0xe6c09e,
        hair: 0x422820,
      },
      {
        id: 'rival_lotus_rogue_vex',
        nameZh: '维克斯·影牙',
        titleZh: '绯莲猎犬双刃夜斥候',
        tacticalSlot: 'flanker',
        raceId: 'elf',
        subraceId: 'drow',
        archetype: 'rogue',
        custom3DKitId: 'kit_mira_vanguard_chronicler',
        bodyStyle: 'leather_brigandine',
        primary: 0x3b3845,
        secondary: 0x6e3a34,
        trim: 0x9c8454,
        cape: 0x2b2933,
        skin: 0x7d788c,
        hair: 0xe0e2e8,
      },
      {
        id: 'rival_lotus_priest_cedric',
        nameZh: '塞德里克·灰锤',
        titleZh: '绯莲猎犬随军战牧',
        tacticalSlot: 'divine_support',
        raceId: 'human',
        subraceId: 'heartlands_human',
        archetype: 'cleric',
        custom3DKitId: 'kit_jeanne_sword_abbess',
        metalTorso: true,
        primary: 0x635b52,
        secondary: 0xd8d0be,
        trim: 0xa6803e,
        cape: 0x54352f,
        skin: 0xdcb492,
        hair: 0x5c4632,
      },
    ],
  },
];

const _builtRivalPartiesArray = [];
const _rivalPartyByIdObj = {};
let _rivalPartiesInitialized = false;
function _ensureRivalPartiesBuilt() {
  if (_rivalPartiesInitialized) return;
  _rivalPartiesInitialized = true;
  _ensureRecurringCastBuilt();
  for (let idx = 0; idx < RAW_RIVAL_ADVENTURER_PARTY_DEFS.length; idx++) {
    const pDef = RAW_RIVAL_ADVENTURER_PARTY_DEFS[idx];
    const members = [];
    for (const rId of pDef.recurringMemberIds) {
      const rec = _recurringCastByIdObj[rId];
      if (rec) members.push(rec);
    }
    for (const sDef of pDef.extraSpecialists) {
      const builtM = _buildNamedPartySpecialistMember({ ...sDef, partyId: pDef.id, guildRank: pDef.guildRank });
      _rawRivalPartyMemberById[builtM.id] = builtM;
      members.push(builtM);
    }
    const hubPos = resolveSettlementWorldPos(pDef.overworldHubId) || { x: 0, y: 6.0, z: 0, nameZh: '碎石水车峡谷驿' };
    const p = Object.freeze({
      ...pDef,
      index: idx,
      memberCount: members.length,
      members: Object.freeze(members),
      overworldHubNameZh: hubPos.nameZh || pDef.overworldHubId,
      defaultOverworldPos: Object.freeze({
        x: Number((Number(hubPos.x || 0) + Number(pDef.overworldOffset?.dx || 0)).toFixed(2)),
        y: Number((Number(hubPos.y || 6.0)).toFixed(2)),
        z: Number((Number(hubPos.z || 0) + Number(pDef.overworldOffset?.dz || 0)).toFixed(2)),
      }),
      activeDungeonFloors: Object.freeze([...pDef.activeDungeonFloors]),
      linkedSagaIds: Object.freeze([...pDef.linkedSagaIds]),
    });
    _builtRivalPartiesArray.push(p);
    _rivalPartyByIdObj[p.id] = p;
    Object.defineProperty(_builtRivalPartiesArray, p.id, {
      value: p,
      enumerable: false,
      configurable: true,
      writable: false,
    });
  }
  Object.defineProperty(_builtRivalPartiesArray, 'byId', {
    value: _rivalPartyByIdObj,
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(_builtRivalPartiesArray, 'get', {
    value: (id) => _rivalPartyByIdObj[String(id || '').trim()] || null,
    enumerable: false,
    configurable: true,
  });
}

export const RIVAL_ADVENTURER_PARTY_MEMBER_BY_ID = new Proxy(_rawRivalPartyMemberById, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol') _ensureRivalPartiesBuilt();
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    _ensureRivalPartiesBuilt();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureRivalPartiesBuilt();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    if (typeof prop !== 'symbol') _ensureRivalPartiesBuilt();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export const RIVAL_ADVENTURER_PARTY_BY_ID = new Proxy(_rivalPartyByIdObj, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol') _ensureRivalPartiesBuilt();
    return Reflect.get(target, prop, receiver);
  },
  has(target, prop) {
    _ensureRivalPartiesBuilt();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureRivalPartiesBuilt();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    if (typeof prop !== 'symbol') _ensureRivalPartiesBuilt();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

export const RIVAL_ADVENTURER_PARTIES = new Proxy(_builtRivalPartiesArray, {
  get(target, prop, receiver) {
    if (typeof prop !== 'symbol' || prop === Symbol.iterator) _ensureRivalPartiesBuilt();
    const val = Reflect.get(target, prop, receiver);
    return typeof val === 'function' ? val.bind(target) : val;
  },
  has(target, prop) {
    _ensureRivalPartiesBuilt();
    return Reflect.has(target, prop);
  },
  ownKeys(target) {
    _ensureRivalPartiesBuilt();
    return Reflect.ownKeys(target);
  },
  getOwnPropertyDescriptor(target, prop) {
    _ensureRivalPartiesBuilt();
    return Reflect.getOwnPropertyDescriptor(target, prop);
  },
});

/* ---- Dynamic Impromptu Ballad Composer for Wandering Diva Lorelei (`saga_01 ~ saga_12`) ---- */

const LORELEI_SAGA_STANZA_BANK = Object.freeze({
  saga_01_golden_country_chef: '金杓曾辞王廷宴，水车磨坊沸白汤；留得三分菌根在，地脉金穗万年香。',
  saga_02_otherworlder_hoshino_pocketwatch: '十九石表停故樱，三百春秋粉笔痕；莫道异客无神剑，六芒算尽护苍生。',
  saga_03_living_armor_old_veteran: '四十立冬红线密，北门灯火照归途；古铠非魔乃老卒，独臂犹撑落石孤。',
  saga_04_greysail_mimic_smuggling_case: '樟木箱中藏细喘，听音铜锁辨真伪；灰帆暗账今朝雪，四海通商免税归。',
  saga_05_petrified_gorge_cockatrice_mirror: '盲匠指端磨秋水，凹面银光破灰眸；十年石甲重鸣剑，翠谷春风拂旧愁。',
  saga_06_dullahan_seventh_general_oath: '冷雨不摧白百合，无头黑骑守残垣；圣水涤尽深渊瘴，银马刺归圣剑前。',
  saga_07_mandrake_midnight_choir_earmuffs: '蜂蜡羊绒封双耳，不惧子夜百草鸣；水脉调匀怨音散，苦根入汤化甘宁。',
  saga_08_almiraj_courier_camel_blizzard_rescue: '金角雪兔引磁针，双峰铜铃破白风；冰井救回远行客，盐粮万里一线通。',
  saga_09_slime_aqueduct_purification_project: '莫欺碧玉软无骨，四十石池涤浊泥；今日王都清泉涌，环保诏书护翠衣。',
  saga_10_dungeon_cleaner_unmovable_brick_cipher: '蛮火难摧承重壁，三长两短叩拱心；石匠密语通幽径，魔像提灯引客行。',
  saga_11_sky_island_dragon_recipe_griffon_knight: '坠云石板镌龙语，果木慢熏天火香；老翼重振冲霄汉，白银骑士沐朝阳。',
  saga_12_four_companions_campfire_hotpot_memories: '一锅红白分浓淡，冻豆吸汤暖肺肠；纵有夜魔拨怨曲，同锅挚友意堂堂！',
});

export function composeLoreleiDynamicSagaBallad(completedSagasOrFlags = []) {
  const rawList = Array.isArray(completedSagasOrFlags)
    ? completedSagasOrFlags
    : completedSagasOrFlags instanceof Set
      ? Array.from(completedSagasOrFlags)
      : completedSagasOrFlags && typeof completedSagasOrFlags === 'object'
        ? Object.keys(completedSagasOrFlags).filter((k) => Boolean(completedSagasOrFlags[k]))
        : [];
  const joined = rawList.map((x) => String(x || '').toLowerCase()).join(' | ');
  const matchedSagas = [];
  const verses = [];

  const allSagaKeys = Object.keys(LORELEI_SAGA_STANZA_BANK);
  for (let i = 0; i < allSagaKeys.length; i++) {
    const fullKey = allSagaKeys[i];
    const shortPrefix = fullKey.slice(0, 7);
    if (joined.includes(fullKey) || joined.includes(shortPrefix)) {
      matchedSagas.push(fullKey);
      verses.push(LORELEI_SAGA_STANZA_BANK[fullKey]);
    }
  }

  if (verses.length === 0) {
    return {
      matchedSagaIds: [],
      stanzaCount: 1,
      titleZh: '《剑湾迷宫晨星序曲》',
      fullLyricsZh: '“铁锅架起新柴火，六芒石环映星河；且饮一杯麦芽酒，待君归来续新歌！”',
    };
  }

  return {
    matchedSagaIds: matchedSagas,
    stanzaCount: verses.length,
    titleZh: `《万象因果长歌（已谱${verses.length}章）》`,
    fullLyricsZh: `“${verses.join(' ')}”`,
  };
}

/* ---- Dual-Domain Overworld <-> Subterranean Labyrinth Safe-House Migration State Machine ---- */

function _parseNormalizedDungeonFloor(currentDungeonFloor) {
  if (currentDungeonFloor === null || currentDungeonFloor === undefined || currentDungeonFloor === false) {
    return { inDungeon: false, rawFloor: 0, stratumFloor: 0 };
  }
  if (typeof currentDungeonFloor === 'string') {
    const cleaned = currentDungeonFloor.trim().toUpperCase().replace(/^F|^B|F$/g, '');
    const n = Number(cleaned);
    if (!Number.isFinite(n) || n <= 0) return { inDungeon: false, rawFloor: 0, stratumFloor: 0 };
    const rawF = Math.floor(n);
    return { inDungeon: true, rawFloor: rawF, stratumFloor: ((rawF - 1) % 6) + 1 };
  }
  const num = Number(currentDungeonFloor);
  if (!Number.isFinite(num) || num <= 0) {
    return { inDungeon: false, rawFloor: 0, stratumFloor: 0 };
  }
  const rawF = Math.floor(num);
  return { inDungeon: true, rawFloor: rawF, stratumFloor: ((rawF - 1) % 6) + 1 };
}

function _hasAnySagaProgress(npcRecord, options = {}) {
  const list = options.completedSagas || options.unlockedFlags || [];
  const arr = Array.isArray(list) ? list : list instanceof Set ? Array.from(list) : [];
  if (arr.length === 0) return false;
  const joined = arr.map((s) => String(s || '').toLowerCase()).join('|');
  for (const sid of npcRecord.linkedSagaIds) {
    if (joined.includes(sid) || joined.includes(sid.slice(0, 7))) return true;
  }
  return false;
}

export function resolveRecurringNpcLocationAndActivity(
  npcId,
  hourOfDay = 12.0,
  weatherId = 'clear',
  currentDungeonFloor = 0,
  options = {}
) {
  const key = typeof npcId === 'object' && npcId !== null ? String(npcId.id || npcId.npcId || '') : String(npcId || '').trim();
  const npc = ISEKAI_RECURRING_CAST_NPC_BY_ID[key];
  if (!npc) {
    throw new Error(`[resolveRecurringNpcLocationAndActivity] Unknown recurring cast npcId: "${key}"`);
  }

  const hour = normalizeNpcScheduleHour(hourOfDay);
  const weather = normalizeNpcWeatherState(weatherId);
  const periodId = _resolveSchedulePeriodId(hour);
  const periodMeta = NPC_DAILY_SCHEDULE_PERIODS[periodId];
  const floorState = _parseNormalizedDungeonFloor(currentDungeonFloor);
  const sagaProgressed = _hasAnySagaProgress(npc, options);
  const loreleiBallad =
    npc.id === 'npc_lorelei_wandering_diva'
      ? composeLoreleiDynamicSagaBallad(options.completedSagas || options.unlockedFlags || [])
      : null;

  if (floorState.inDungeon) {
    const f = floorState.stratumFloor;
    const floorPlan = npc.dungeonActivityByFloor[f] || null;
    const isPresentOnThisFloor = Boolean(floorPlan);

    const activeFloor = isPresentOnThisFloor ? f : npc.dungeonFloors[0];
    const activePlan = floorPlan || npc.dungeonActivityByFloor[activeFloor];
    const activeSafeHouse = DUNGEON_SAFEHOUSE_ANCHOR_CATALOG[activeFloor];
    const origin = options.safeHouseOrigin || { x: 0, y: 0, z: 0 };
    const ringRadiusM = 2.35;
    const ang = Number(activePlan?.slotAngle ?? 0);
    const localDx = Number((Math.cos(ang) * ringRadiusM).toFixed(3));
    const localDz = Number((Math.sin(ang) * ringRadiusM).toFixed(3));
    const wx = Number((Number(origin.x || 0) + localDx).toFixed(3));
    const wy = Number((Number(origin.y || 0)).toFixed(3));
    const wz = Number((Number(origin.z || 0) + localDz).toFixed(3));
    const yawToFire = Number(Math.atan2(-localDx, -localDz).toFixed(4));
    const poseId = activePlan?.poseId || 'tavern_bonfire_gather';
    const poseAngles = NPC_SCHEDULE_POSE_PRESETS[poseId] || NPC_SCHEDULE_POSE_PRESETS.tavern_bonfire_gather;

    const baseDialogue = loreleiBallad && loreleiBallad.matchedSagaIds.length > 0
      ? `${npc.greetingDungeonZh} 听我为你新谱的${loreleiBallad.titleZh}：${loreleiBallad.fullLyricsZh}`
      : sagaProgressed
        ? npc.sagaEchoZh
        : npc.greetingDungeonZh;

    return {
      npcId: npc.id,
      nameZh: npc.nameZh,
      titleZh: npc.titleZh,
      partyId: npc.partyId || null,
      primarySagaId: npc.primarySagaId,
      linkedSagaIds: npc.linkedSagaIds,
      domain: 'dungeon_safehouse',
      isPresentInCurrentDomain: isPresentOnThisFloor,
      requestedDungeonFloor: floorState.rawFloor,
      activeDungeonFloor: activeFloor,
      scheduledDungeonFloors: npc.dungeonFloors,
      locationId: activeSafeHouse.safeHouseId,
      locationNameZh: activeSafeHouse.nameZh,
      campfirePropId: activeSafeHouse.campfirePropId,
      periodId,
      periodLabelZh: periodMeta.labelZh,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      isPrecipitation: false,
      isTakingShelter: false,
      isIndoorsRest: false,
      lanternLit: true,
      lanternColorHex: 0xf0b565,
      activityId: activePlan.activityId,
      activityLabelZh: activePlan.labelZh,
      poseId,
      poseAngles,
      speedMultiplier: 0.0,
      roamRadiusMultiplier: 0.2,
      isStationaryWork: true,
      targetAnchorType: 'dungeon_safehouse_campfire',
      targetOffset: { dx: localDx, dz: localDz },
      safeHouseOffset: { dx: localDx, dy: 0, dz: localDz },
      worldPos: { x: wx, y: wy, z: wz },
      yaw: yawToFire,
      tradeSpecialtyZh: npc.tradeSpecialtyZh,
      interactionOptions: npc.interactionOptions,
      dialogueLineZh: baseDialogue,
      impromptuBallad: loreleiBallad,
    };
  }

  const isNocturnalPeddler = npc.id === 'npc_cid_nightowl_peddler';
  const isNight = periodId === 'deep_night';
  const isDusk = periodId === 'dusk';
  const isTakingShelter = Boolean(weather.isPrecipitation && npc.id !== 'npc_jeanne_sword_abbess' && npc.id !== 'npc_baturu_camel_master');

  let activityId = 'overworld_day_specialty';
  let activityLabelZh = npc.overworldDayActivityZh;
  let poseId = npc.id === 'npc_lorelei_wandering_diva' ? 'bard_strum_lute' : 'merchant_hawk';

  if (weather.isPrecipitation) {
    activityId = 'overworld_weather_reactive';
    activityLabelZh = npc.overworldRainActivityZh;
    poseId = isTakingShelter ? 'shelter_under_eaves' : 'lantern_night_watch';
  } else if (isNight || isDusk) {
    activityId = 'overworld_evening_hearth';
    activityLabelZh = npc.overworldNightActivityZh;
    poseId = npc.id === 'npc_lorelei_wandering_diva'
      ? 'bard_strum_lute'
      : isNocturnalPeddler
        ? 'merchant_hawk'
        : 'tavern_bonfire_gather';
  }

  const basePos = npc.defaultOverworldPos;
  const shiftM = isTakingShelter || isNight ? -1.4 : periodId === 'dawn' ? 0.8 : 0.0;
  const wx = Number((basePos.x + shiftM * 0.6).toFixed(2));
  const wz = Number((basePos.z + shiftM * 0.6).toFixed(2));
  const walkYFn = typeof options.getWalkableY === 'function' ? options.getWalkableY : null;
  const wy = Number((walkYFn ? walkYFn(wx, wz) : basePos.y).toFixed(2));

  const overworldDialogue = loreleiBallad && loreleiBallad.matchedSagaIds.length > 0
    ? `${npc.greetingOverworldZh} 听，这是为你谱写的${loreleiBallad.titleZh}：${loreleiBallad.fullLyricsZh}`
    : sagaProgressed
      ? npc.sagaEchoZh
      : npc.greetingOverworldZh;

  return {
    npcId: npc.id,
    nameZh: npc.nameZh,
    titleZh: npc.titleZh,
    partyId: npc.partyId || null,
    primarySagaId: npc.primarySagaId,
    linkedSagaIds: npc.linkedSagaIds,
    domain: 'overworld',
    isPresentInCurrentDomain: isNocturnalPeddler ? Boolean(isNight || isDusk || weather.isPrecipitation || weather.weatherId === 'fog') : true,
    requestedDungeonFloor: 0,
    activeDungeonFloor: 0,
    scheduledDungeonFloors: npc.dungeonFloors,
    locationId: npc.overworldHomeId,
    locationNameZh: `${npc.overworldHomeNameZh}（${npc.overworldSubZone}）`,
    campfirePropId: 'guild_bounty_pinboard_arch',
    periodId,
    periodLabelZh: periodMeta.labelZh,
    hourOfDay: hour,
    weatherId: weather.weatherId,
    isPrecipitation: weather.isPrecipitation,
    isTakingShelter,
    isIndoorsRest: Boolean(isNight && !isNocturnalPeddler && npc.id !== 'npc_margaret_border_widow'),
    lanternLit: Boolean(isDusk || isNight || weather.isPrecipitation),
    lanternColorHex: isNocturnalPeddler ? 0x78d4cf : 0xf0b565,
    activityId,
    activityLabelZh,
    poseId,
    poseAngles: NPC_SCHEDULE_POSE_PRESETS[poseId] || NPC_SCHEDULE_POSE_PRESETS.day_stroll,
    speedMultiplier: isTakingShelter || isNight ? 0.25 : 0.85,
    roamRadiusMultiplier: isTakingShelter || isNight ? 0.35 : 1.0,
    isStationaryWork: Boolean(isTakingShelter || isNight || npc.id === 'npc_lorelei_wandering_diva'),
    targetAnchorType: isTakingShelter ? 'tavern_or_guild_eaves' : 'guild_or_roadside_hub',
    targetOffset: { dx: Number((shiftM * 0.6).toFixed(2)), dz: Number((shiftM * 0.6).toFixed(2)) },
    worldPos: { x: wx, y: wy, z: wz },
    yaw: Number(Math.atan2(-wx, -wz).toFixed(4)),
    tradeSpecialtyZh: npc.tradeSpecialtyZh,
    interactionOptions: npc.interactionOptions,
    dialogueLineZh: overworldDialogue,
    impromptuBallad: loreleiBallad,
  };
}

export function resolveRivalAdventurerPartyLocationAndActivity(
  partyId,
  hourOfDay = 12.0,
  weatherId = 'clear',
  currentDungeonFloor = 0,
  options = {}
) {
  const key = typeof partyId === 'object' && partyId !== null ? String(partyId.id || partyId.partyId || '') : String(partyId || '').trim();
  const party = RIVAL_ADVENTURER_PARTY_BY_ID[key];
  if (!party) {
    throw new Error(`[resolveRivalAdventurerPartyLocationAndActivity] Unknown rival partyId: "${key}"`);
  }

  const hour = normalizeNpcScheduleHour(hourOfDay);
  const weather = normalizeNpcWeatherState(weatherId);
  const periodId = _resolveSchedulePeriodId(hour);
  const floorState = _parseNormalizedDungeonFloor(currentDungeonFloor);

  if (floorState.inDungeon) {
    const f = floorState.stratumFloor;
    const isPresent = party.activeDungeonFloors.includes(f);
    const activeFloor = isPresent ? f : party.activeDungeonFloors[0];
    const safeHouse = DUNGEON_SAFEHOUSE_ANCHOR_CATALOG[activeFloor];
    const origin = options.safeHouseOrigin || { x: 0, y: 0, z: 0 };
    const baseAngle = party.index * 1.57 + 0.4;

    const memberStates = party.members.map((m, mIdx) => {
      const ang = baseAngle + mIdx * 0.34;
      const rad = 3.45 + (mIdx % 2) * 0.65;
      const dx = Number((Math.cos(ang) * rad).toFixed(3));
      const dz = Number((Math.sin(ang) * rad).toFixed(3));
      return {
        memberId: m.id,
        nameZh: m.nameZh,
        titleZh: m.titleZh,
        worldPos: {
          x: Number((Number(origin.x || 0) + dx).toFixed(3)),
          y: Number((Number(origin.y || 0)).toFixed(3)),
          z: Number((Number(origin.z || 0) + dz).toFixed(3)),
        },
        yaw: Number(Math.atan2(-dx, -dz).toFixed(4)),
        poseId: 'tavern_bonfire_gather',
      };
    });

    return {
      partyId: party.id,
      nameZh: party.nameZh,
      guildRank: party.guildRank,
      demeanor: party.demeanor,
      domain: 'dungeon_safehouse',
      isPresentInCurrentDomain: isPresent,
      requestedDungeonFloor: floorState.rawFloor,
      activeDungeonFloor: activeFloor,
      locationId: safeHouse.safeHouseId,
      locationNameZh: safeHouse.nameZh,
      periodId,
      hourOfDay: hour,
      weatherId: weather.weatherId,
      activityLabelZh: `全队在${safeHouse.nameZh}篝火铁锅旁休整补给，可上前拼桌共餐或交换深层讨伐情报`,
      sharedTableBuff: party.sharedTableBuff,
      memberStates,
    };
  }

  const base = party.defaultOverworldPos;
  const memberStates = party.members.map((m, mIdx) => {
    const ang = (mIdx / Math.max(1, party.members.length)) * Math.PI * 2 + 0.35;
    const dx = Number((Math.cos(ang) * 1.65).toFixed(2));
    const dz = Number((Math.sin(ang) * 1.65).toFixed(2));
    return {
      memberId: m.id,
      nameZh: m.nameZh,
      titleZh: m.titleZh,
      worldPos: {
        x: Number((base.x + dx).toFixed(2)),
        y: base.y,
        z: Number((base.z + dz).toFixed(2)),
      },
      yaw: Number(Math.atan2(-dx, -dz).toFixed(4)),
      poseId: weather.isPrecipitation ? 'shelter_under_eaves' : periodId === 'deep_night' ? 'tavern_bonfire_gather' : 'guard_column_march',
    };
  });

  return {
    partyId: party.id,
    nameZh: party.nameZh,
    guildRank: party.guildRank,
    demeanor: party.demeanor,
    domain: 'overworld',
    isPresentInCurrentDomain: true,
    requestedDungeonFloor: 0,
    activeDungeonFloor: 0,
    locationId: party.overworldHubId,
    locationNameZh: party.overworldHubNameZh,
    periodId,
    hourOfDay: hour,
    weatherId: weather.weatherId,
    activityLabelZh: weather.isPrecipitation
      ? `${party.nameZh}在${party.overworldHubNameZh}公会廊下避雨擦拭兵刃`
      : periodId === 'deep_night'
        ? `${party.nameZh}在${party.overworldHubNameZh}酒馆围炉复盘迷宫路线`
        : `${party.nameZh}在${party.overworldHubNameZh}整备补给并巡查周边魔物异动`,
    sharedTableBuff: party.sharedTableBuff,
    memberStates,
  };
}

export function getActiveDungeonSafeHouseCastAndParties(
  currentDungeonFloor = 1,
  hourOfDay = 12.0,
  weatherId = 'clear',
  options = {}
) {
  const floorState = _parseNormalizedDungeonFloor(currentDungeonFloor);
  const targetFloor = floorState.inDungeon ? floorState.stratumFloor : 1;
  const safeHouse = DUNGEON_SAFEHOUSE_ANCHOR_CATALOG[targetFloor];

  const activeNpcs = [];
  for (let i = 0; i < ISEKAI_RECURRING_CAST_NPCS.length; i++) {
    const npc = ISEKAI_RECURRING_CAST_NPCS[i];
    const state = resolveRecurringNpcLocationAndActivity(npc.id, hourOfDay, weatherId, targetFloor, options);
    if (state.isPresentInCurrentDomain) {
      activeNpcs.push({ npc, state });
    }
  }

  const activeParties = [];
  for (let i = 0; i < RIVAL_ADVENTURER_PARTIES.length; i++) {
    const party = RIVAL_ADVENTURER_PARTIES[i];
    const state = resolveRivalAdventurerPartyLocationAndActivity(party.id, hourOfDay, weatherId, targetFloor, options);
    if (state.isPresentInCurrentDomain) {
      activeParties.push({ party, state });
    }
  }

  return {
    floor: targetFloor,
    rawFloor: floorState.rawFloor || targetFloor,
    safeHouse,
    activeNpcs,
    activeParties,
  };
}

export function spawnDungeonSafeHouseCastAndParties3D(
  currentDungeonFloor = 1,
  safeHouseOrigin = { x: 0, y: 0, z: 0 },
  options = {}
) {
  const hourOfDay = options.hourOfDay ?? 12.0;
  const weatherId = options.weatherId ?? options.weatherState ?? 'clear';
  const query = getActiveDungeonSafeHouseCastAndParties(currentDungeonFloor, hourOfDay, weatherId, {
    ...options,
    safeHouseOrigin,
  });

  const rootGroup = new THREE.Group();
  rootGroup.name = `DungeonSafeHouseCast_F${query.floor}`;
  const spawnedIds = new Set();
  const actorGroups = [];
  const actorDescriptors = [];

  for (let i = 0; i < query.activeNpcs.length; i++) {
    const { npc, state } = query.activeNpcs[i];
    spawnedIds.add(npc.id);
    const actorSpec = {
      ...npc,
      worldPos: state.worldPos,
      position: state.worldPos,
      yaw: state.yaw,
      currentDungeonFloor: query.floor,
    };
    const meshGroup = instantiateCorrelatedActor3D(actorSpec, options.sculptor || null);
    applyNpcSchedulePoseAndLighting3D(meshGroup, state, 0.0);
    meshGroup.userData.safeHouseState = state;
    rootGroup.add(meshGroup);
    actorGroups.push(meshGroup);
    actorDescriptors.push({ id: npc.id, kind: 'recurring_npc', nameZh: npc.nameZh, state, meshGroup });
  }

  for (let p = 0; p < query.activeParties.length; p++) {
    const { party, state } = query.activeParties[p];
    for (let m = 0; m < party.members.length; m++) {
      const member = party.members[m];
      if (spawnedIds.has(member.id)) continue;
      spawnedIds.add(member.id);
      const mState = state.memberStates[m];
      const memberSpec = {
        ...member,
        worldPos: mState.worldPos,
        position: mState.worldPos,
        yaw: mState.yaw,
      };
      const meshGroup = instantiateCorrelatedActor3D(memberSpec, options.sculptor || null);
      meshGroup.userData.partyId = party.id;
      meshGroup.userData.partyNameZh = party.nameZh;
      rootGroup.add(meshGroup);
      actorGroups.push(meshGroup);
      actorDescriptors.push({ id: member.id, kind: 'rival_party_member', partyId: party.id, nameZh: member.nameZh, state: mState, meshGroup });
    }
  }

  return {
    floor: query.floor,
    safeHouse: query.safeHouse,
    group: rootGroup,
    actorGroups,
    actorDescriptors,
    activeNpcCount: query.activeNpcs.length,
    activePartyCount: query.activeParties.length,
  };
}

export function generateOverworldIsekaiCastAndRivalParties(options = {}) {
  const seed = String(options.seed || 'cinder_crown_v18_isekai_cast');
  const macroGraph = options.macroGraph || getOrCreateCachedMacroGraph(seed);
  const getWalkableY = typeof options.getWalkableY === 'function' ? options.getWalkableY : null;
  const hourOfDay = options.hourOfDay ?? 12.0;
  const weatherState = options.weatherState ?? 'clear';
  const currentDungeonFloor = options.currentDungeonFloor ?? 0;
  const placed = Array.isArray(options.existingActors) ? [...options.existingActors] : [];
  const extraObstacles = Array.isArray(options.extraObstacles) ? options.extraObstacles : null;

  const recurringCastNpcs = [];
  const spawnedById = Object.create(null);

  for (let i = 0; i < ISEKAI_RECURRING_CAST_NPCS.length; i++) {
    const baseNpc = ISEKAI_RECURRING_CAST_NPCS[i];
    const sched = resolveRecurringNpcLocationAndActivity(baseNpc.id, hourOfDay, weatherState, currentDungeonFloor, {
      completedSagas: options.completedSagas,
      unlockedFlags: options.unlockedFlags,
      getWalkableY,
    });
    const safePos = resolveSafeActorSpawnPosition(sched.worldPos.x, sched.worldPos.z, {
      macroGraph,
      getWalkableY,
      extraObstacles,
      radius: baseNpc.capsuleRadius,
      existingActors: placed,
      enforceAboveSeaLevel: true,
      seed: `${seed}::cast::${baseNpc.id}`,
    });
    const liveRecord = {
      ...baseNpc,
      worldPos: { x: safePos.x, y: safePos.y, z: safePos.z },
      position: { x: safePos.x, y: safePos.y, z: safePos.z },
      yaw: sched.yaw,
      scheduleState: sched,
      greeting: sched.dialogueLineZh,
      greetingZh: sched.dialogueLineZh,
    };
    placed.push(liveRecord);
    recurringCastNpcs.push(liveRecord);
    spawnedById[liveRecord.id] = liveRecord;
  }

  const rivalParties = RIVAL_ADVENTURER_PARTIES.map((party) => {
    const pSched = resolveRivalAdventurerPartyLocationAndActivity(party.id, hourOfDay, weatherState, currentDungeonFloor);
    const liveMembers = party.members.map((m, mIdx) => {
      if (spawnedById[m.id]) return spawnedById[m.id];
      const ms = pSched.memberStates[mIdx];
      const safePos = resolveSafeActorSpawnPosition(ms.worldPos.x, ms.worldPos.z, {
        macroGraph,
        getWalkableY,
        extraObstacles,
        radius: m.capsuleRadius,
        existingActors: placed,
        enforceAboveSeaLevel: true,
        seed: `${seed}::party::${party.id}::${m.id}`,
      });
      const liveM = {
        ...m,
        worldPos: { x: safePos.x, y: safePos.y, z: safePos.z },
        position: { x: safePos.x, y: safePos.y, z: safePos.z },
        yaw: ms.yaw,
      };
      placed.push(liveM);
      spawnedById[liveM.id] = liveM;
      return liveM;
    });
    return {
      ...party,
      scheduleState: pSched,
      members: liveMembers,
    };
  });

  return {
    recurringCastNpcs,
    rivalParties,
  };
}


/* ============================================================================
 * 9-V19. Living NPC Home/Work/Leisure/Shelter Bindings, Gritty Socioeconomic
 *        Attire Differentiation (Patched Hemp / Straw Hat / Scorched & Flour Aprons /
 *        Inner-City Silk Trim), and On-Site Interactive NPC Spatial Index (R3-07)
 * ========================================================================== */

export const NPC_ATTIRE_CONDITION_TIERS_V19 = Object.freeze({
  ragged_patched_rustic: Object.freeze({
    id: 'ragged_patched_rustic',
    labelZh: '粗麻打补丁褐衣与草编斗笠草鞋',
    maxSaturation: 0.26,
    hasPatchedHemp: true,
    hasStrawConicalHat: true,
    hasRolledTrouserStrawSandals: true,
    features: Object.freeze(['patched_coarse_hemp_tunic', 'woven_straw_conical_hat', 'rolled_trousers_straw_sandals']),
  }),
  scorched_smith_apron: Object.freeze({
    id: 'scorched_smith_apron',
    labelZh: '焦痕厚牛皮铁匠围裙与炭灰护腕',
    maxSaturation: 0.30,
    hasScorchedApron: true,
    features: Object.freeze(['ember_scorched_oxhide_apron', 'soot_iron_wrist_guards']),
  }),
  flour_linen_apron: Object.freeze({
    id: 'flour_linen_apron',
    labelZh: '沾面粉本白粗亚麻围裙',
    maxSaturation: 0.26,
    hasFlourApron: true,
    features: Object.freeze(['flour_dusted_linen_apron', 'rolled_baker_sleeves']),
  }),
  utilitarian_merchant_garb: Object.freeze({
    id: 'utilitarian_merchant_garb',
    labelZh: '整洁市井棉麻掌柜短褐与账袋',
    maxSaturation: 0.32,
    hasTidyMerchantVest: true,
    features: Object.freeze(['tidy_wool_linen_vest', 'brass_abacus_ledger_pouch']),
  }),
  garrison_watch_kit: Object.freeze({
    id: 'garrison_watch_kit',
    labelZh: '城防巡卫罩袍与防风巡夜挂扣',
    maxSaturation: 0.34,
    hasWatchTabard: true,
    features: Object.freeze(['weathered_watch_tabard', 'belt_lantern_hook']),
  }),
  silk_trimmed_patrician_robe: Object.freeze({
    id: 'silk_trimmed_patrician_robe',
    labelZh: '内城矿物低饱和绸缎镶边长袍',
    maxSaturation: 0.34,
    hasSilkBrocadeTrim: true,
    features: Object.freeze(['mineral_dyed_silk_brocade_collar', 'antique_gold_hem_embroidery']),
  }),
});

export function resolveNpcSocioeconomicAttireProfile(
  occupationId = 'farmer',
  developmentTier = 'semi_organic',
  settlementScale = 'village',
  settlementId = ''
) {
  const occ = String(occupationId || 'farmer').toLowerCase();
  const sid = String(settlementId || '').toLowerCase();
  const isPoorOrUnderdark =
    developmentTier === 'underdeveloped' ||
    settlementScale === 'village' ||
    sid.includes('underdark') ||
    sid.includes('myconid') ||
    sid.includes('ruin') ||
    sid.includes('frontier');
  const isInnerCapital =
    (developmentTier === 'high_planned' && settlementScale === 'grand_city') ||
    sid === 'anchor_high_town' ||
    sid.includes('royal_capital');

  if (occ === 'blacksmith' || occ === 'miner' || occ === 'mithril_clockwork_artificer') {
    return {
      attireTier: 'scorched_smith_apron',
      voxelOverlayId: 'v19_overlay_scorched_smith_apron',
      ...NPC_ATTIRE_CONDITION_TIERS_V19.scorched_smith_apron,
    };
  }
  if (occ === 'baker' || occ === 'tavern_chef' || occ === 'innkeeper') {
    return {
      attireTier: 'flour_linen_apron',
      voxelOverlayId: 'v19_overlay_flour_linen_apron',
      ...NPC_ATTIRE_CONDITION_TIERS_V19.flour_linen_apron,
    };
  }
  if (
    occ === 'burlap_straw_farmer' ||
    occ === 'underdark_river_scavenger' ||
    occ === 'windworn_refugee' ||
    occ === 'firewood_woodcutter' ||
    occ === 'village_woodcutter' ||
    occ === 'village_shepherd' ||
    occ === 'market_pole_farmer' ||
    occ === 'fisher' ||
    (occ === 'farmer' && isPoorOrUnderdark) ||
    (occ === 'wooden_spear_militia' && isPoorOrUnderdark)
  ) {
    return {
      attireTier: 'ragged_patched_rustic',
      voxelOverlayId: 'v19_overlay_ragged_patched_rustic',
      ...NPC_ATTIRE_CONDITION_TIERS_V19.ragged_patched_rustic,
    };
  }
  // Strictly reserve silk-trimmed long robes ONLY for inner-city grand merchants & nobles!
  if (
    isInnerCapital &&
    (occ === 'noble_magnate' ||
      occ === 'velvet_noble_gentleman' ||
      occ === 'promenade_noble' ||
      occ === 'greysail_freeport_magnate')
  ) {
    return {
      attireTier: 'silk_trimmed_patrician_robe',
      voxelOverlayId: 'v19_overlay_silk_trimmed_patrician_robe',
      ...NPC_ATTIRE_CONDITION_TIERS_V19.silk_trimmed_patrician_robe,
    };
  }
  if (occ.includes('guard') || occ.includes('patrol') || occ === 'inquisitor_justiciar') {
    return {
      attireTier: 'garrison_watch_kit',
      voxelOverlayId: null,
      ...NPC_ATTIRE_CONDITION_TIERS_V19.garrison_watch_kit,
    };
  }
  return {
    attireTier: 'utilitarian_merchant_garb',
    voxelOverlayId: 'v19_overlay_utilitarian_merchant_garb',
    ...NPC_ATTIRE_CONDITION_TIERS_V19.utilitarian_merchant_garb,
  };
}

function _attachSocioeconomicAttireVoxelOverlay3D(group, entitySpec = {}, appearanceSpec = {}) {
  const rig = group?.userData?.rig;
  if (!rig || entitySpec.isHostile) return;
  const overlayId =
    appearanceSpec.attireVoxelOverlayId ||
    resolveNpcSocioeconomicAttireProfile(
      entitySpec.occupationId || appearanceSpec.archetype,
      entitySpec.developmentTier,
      entitySpec.settlementScale,
      entitySpec.settlementId
    ).voxelOverlayId;
  if (!overlayId) return;

  const mats = _getV16SharedVoxelMaterials(rig);
  const vs = 0.032;

  if (overlayId === 'v19_overlay_ragged_patched_rustic') {
    // 1) Stepped Woven Straw Conical Hat (草编斗笠)
    if (rig.headPivot) {
      const strawHat = _buildCachedKitPartMesh(
        'v19_rustic_straw_conical_hat',
        vs,
        { x: -10 * vs, y: 0.14, z: -10 * vs },
        mats,
        () => {
          const { vol, box } = _createVoxelPen(21, 9, 21);
          const strawBase = harmonizeMedievalAttireHex(0xa89263, 0.26);
          const strawRim = harmonizeMedievalAttireHex(0x8c774e, 0.26);
          box(1, 0, 1, 19, 1, 19, strawRim);
          box(3, 1, 3, 17, 3, 17, strawBase);
          box(5, 3, 5, 15, 5, 15, strawRim);
          box(7, 5, 7, 13, 7, 13, strawBase);
          box(9, 7, 9, 11, 8, 11, strawRim);
          return vol;
        }
      );
      rig.headPivot.add(strawHat);
    }
    // 2) Coarse Hemp Brown Tunic with Stitched Burlap Patches (粗麻打补丁褐衣)
    if (rig.torsoMesh) {
      const patchedTunic = _buildCachedKitPartMesh(
        'v19_rustic_patched_hemp_overlay',
        vs,
        { x: -7 * vs, y: 0.02, z: -5 * vs },
        mats,
        () => {
          const { vol, box } = _createVoxelPen(15, 14, 11);
          const patchAsh = harmonizeMedievalAttireHex(0x787062, 0.20);
          const patchUmber = harmonizeMedievalAttireHex(0x4f3f2f, 0.24);
          const hempCord = harmonizeMedievalAttireHex(0x9c8b6e, 0.22);
          box(2, 7, 9, 6, 11, 10, patchAsh);
          box(9, 3, 9, 12, 6, 10, patchUmber);
          box(3, 5, 0, 8, 10, 1, patchAsh);
          box(1, 2, 1, 13, 3, 9, hempCord);
          return vol;
        }
      );
      rig.torsoMesh.add(patchedTunic);
    }
    // 3) Rolled-up Trouser Cuffs & Woven Straw Sandals (卷裤腿草鞋)
    for (const [legKey, legPivot] of [['L', rig.leftLegPivot], ['R', rig.rightLegPivot]]) {
      if (!legPivot) continue;
      const sandalCuff = _buildCachedKitPartMesh(
        `v19_rustic_rolled_cuff_straw_sandal_${legKey}`,
        vs,
        { x: -3 * vs, y: -0.44, z: -4 * vs },
        mats,
        () => {
          const { vol, box } = _createVoxelPen(7, 11, 9);
          const rolledCloth = harmonizeMedievalAttireHex(0x827766, 0.20);
          const strawSole = harmonizeMedievalAttireHex(0x9e8758, 0.25);
          box(1, 7, 1, 5, 9, 6, rolledCloth);
          box(1, 0, 0, 5, 2, 8, strawSole);
          box(2, 2, 3, 4, 3, 6, rolledCloth);
          return vol;
        }
      );
      legPivot.add(sandalCuff);
    }
  } else if (overlayId === 'v19_overlay_scorched_smith_apron' && rig.torsoMesh) {
    const smithApron = _buildCachedKitPartMesh(
      'v19_scorched_oxhide_smith_apron',
      vs,
      { x: -7 * vs, y: -0.08, z: -5 * vs },
      mats,
      () => {
        const { vol, box } = _createVoxelPen(15, 17, 11);
        const oxhide = harmonizeMedievalAttireHex(0x593822, 0.28);
        const charScorch = 0x241f1c;
        box(2, 0, 9, 12, 14, 10, oxhide);
        box(2, 0, 9, 6, 4, 10, charScorch);
        box(8, 0, 9, 12, 3, 10, charScorch);
        box(5, 8, 9, 7, 10, 10, charScorch);
        box(1, 6, 1, 13, 7, 9, _DARK_IRON, MAT_METAL);
        return vol;
      }
    );
    rig.torsoMesh.add(smithApron);
  } else if (overlayId === 'v19_overlay_flour_linen_apron' && rig.torsoMesh) {
    const flourApron = _buildCachedKitPartMesh(
      'v19_flour_dusted_baker_apron',
      vs,
      { x: -7 * vs, y: -0.08, z: -5 * vs },
      mats,
      () => {
        const { vol, box } = _createVoxelPen(15, 16, 11);
        const unbleachedLinen = harmonizeMedievalAttireHex(0xc8beaa, 0.20);
        const wheatFlourDust = harmonizeMedievalAttireHex(0xdfd8c8, 0.16);
        box(2, 0, 9, 12, 13, 10, unbleachedLinen);
        box(3, 4, 9, 7, 8, 10, wheatFlourDust);
        box(8, 2, 9, 11, 5, 10, wheatFlourDust);
        box(1, 7, 1, 13, 8, 9, unbleachedLinen);
        return vol;
      }
    );
    rig.torsoMesh.add(flourApron);
  } else if (overlayId === 'v19_overlay_silk_trimmed_patrician_robe' && rig.torsoMesh) {
    const silkTrim = _buildCachedKitPartMesh(
      'v19_inner_city_silk_brocade_trim',
      vs,
      { x: -8 * vs, y: -0.10, z: -6 * vs },
      mats,
      () => {
        const { vol, box } = _createVoxelPen(17, 18, 13);
        const mineralBrocade = harmonizeMedievalAttireHex(0x5e3430, 0.32);
        const mutedGoldTrim = harmonizeMedievalAttireHex(0xad8947, 0.34);
        box(2, 13, 2, 14, 16, 11, mineralBrocade);
        box(5, 1, 11, 6, 15, 12, mutedGoldTrim, MAT_METAL);
        box(10, 1, 11, 11, 15, 12, mutedGoldTrim, MAT_METAL);
        box(2, 0, 2, 14, 2, 11, mutedGoldTrim, MAT_METAL);
        return vol;
      }
    );
    rig.torsoMesh.add(silkTrim);
  }
}

export function resolveV19ActionStateForSchedule(scheduleState = {}, actorRef = {}) {
  const rPose = String(scheduleState.routinePoseId || scheduleState.poseId || '').toLowerCase();
  const actId = String(scheduleState.routineStateId || scheduleState.activityId || '').toLowerCase();
  const occ = String(actorRef.occupationId || '').toLowerCase();

  if (scheduleState.isIndoorsRest || rPose.includes('sleep') || actId.includes('sleep')) {
    return 'sleep_in_bed';
  }
  if (rPose === 'holding_head_shelter_jog' || actId.includes('shelter_jog')) {
    return 'rain_shield_head_jog';
  }
  if (scheduleState.isTakingShelter || rPose.includes('shelter') || rPose.includes('eaves')) {
    return occ.includes('bard') || occ.includes('minstrel') ? 'play_lute_strum' : 'warm_hands_by_fire';
  }
  if (CHARACTER_ACTION_STATES_V19[rPose]) {
    return rPose;
  }
  if (rPose.includes('water_crops') || actId.includes('florist_water') || actId.includes('well_draw_water')) {
    return 'work_water_crops';
  }
  if (rPose.includes('pet_and_feed') || actId.includes('walk_puppy') || actId.includes('pet_shop')) {
    return 'crouch_pet_and_feed_animal';
  }
  if (rPose.includes('eat_bowl') || actId.includes('banquet_dine')) {
    return 'eat_bowl_with_spoon';
  }
  if (rPose.includes('carry_heavy_crate') || actId.includes('material_yard')) {
    return 'carry_heavy_crate';
  }
  if (actId.includes('convers') || actId.includes('chat') || rPose.includes('chat')) {
    return 'social_chat_gesture';
  }
  if (rPose.includes('lantern') || actId.includes('night_streets') || actId.includes('torch_perimeter')) {
    return 'hold_lantern_patrol';
  }
  if (rPose.includes('lute') || actId.includes('bard_lute') || actId.includes('luthier')) {
    return 'play_lute_strum';
  }
  if (rPose.includes('mug_toast') || actId.includes('tavern_bonfire') || actId.includes('tavern_or_campfire') || actId.includes('banquet')) {
    return occ === 'innkeeper' || occ === 'hireable_shop_hand' ? 'shop_wipe_table_counter' : 'drink_mug_toast';
  }
  if (
    actId.includes('commut') ||
    actId.includes('returning_home') ||
    actId === 'strolling_in_group_to_tavern' ||
    actId === 'walking_to_tavern_hearth'
  ) {
    return 'walk_natural_stride';
  }
  if (rPose.includes('hammer_anvil') || rPose.includes('stoke_forge') || occ === 'blacksmith') {
    return 'work_hammer_anvil';
  }
  if (occ === 'baker' || occ === 'tavern_chef') {
    return 'work_stir_iron_pot';
  }
  if (occ === 'hireable_shop_hand') {
    return 'shop_sweep_floor';
  }
  if (occ === 'fisher') {
    return 'work_cast_fishing_rod';
  }
  if (occ === 'harbor_dockmaster') {
    return 'carry_heavy_crate';
  }
  if (occ === 'firewood_woodcutter' || occ === 'village_woodcutter') {
    return 'work_chop_firewood';
  }
  if (occ === 'farmer' || occ === 'burlap_straw_farmer') {
    return 'work_hoe_soil';
  }
  if (
    occ === 'merchant' ||
    occ === 'apothecary' ||
    occ === 'premises_property_steward' ||
    occ === 'guild_receptionist' ||
    occ === 'underdark_river_scavenger' ||
    occ === 'underdark_myconid_barter_envoy' ||
    rPose.includes('merchant_hawk')
  ) {
    return 'tend_shop_abacus';
  }
  if (rPose.includes('scholar') || occ.includes('scholar') || occ.includes('astrologer')) {
    return 'read_journal_book';
  }
  if (rPose.includes('stealth')) {
    return 'sneak_crouch_prowl';
  }
  return CHARACTER_ACTION_STATES_V19[rPose] ? rPose : 'walk_natural_stride';
}

const _OCCUPATION_TO_LIFE_AI_ROLE = Object.freeze({
  blacksmith: 'blacksmith',
  miner: 'blacksmith',
  baker: 'baker',
  tavern_chef: 'tavern_landlady',
  innkeeper: 'tavern_landlady',
  merchant: 'general_shopkeeper',
  noble_magnate: 'general_shopkeeper',
  greysail_freeport_magnate: 'general_shopkeeper',
  apothecary: 'herbalist_apothecary',
  marsh_beakmask_apothecary: 'herbalist_apothecary',
  fisher: 'fisher',
  ferryman: 'harbor_boatman',
  harbor_dockmaster: 'harbor_boatman',
  premises_property_steward: 'general_shopkeeper',
  pack_donkey_peddler: 'wandering_peddler',
  caravan_trader: 'wandering_peddler',
  highland_camel_caravaneer: 'wandering_peddler',
  farmer: 'farmer',
  burlap_straw_farmer: 'farmer',
  market_pole_farmer: 'farmer',
  village_shepherd: 'shepherd',
  firewood_woodcutter: 'woodcutter',
  village_woodcutter: 'woodcutter',
  royal_minstrel: 'wandering_lute_minstrel',
  court_lute_minstrel: 'wandering_lute_minstrel',
  monastic_scholar: 'town_scribe',
  royal_academy_scholar: 'town_scribe',
  garrison_guard: 'city_patrol_guard',
  silver_royal_guard: 'city_patrol_guard',
  elite_garrison_patrol: 'city_patrol_guard',
  wooden_spear_militia: 'night_watchman',
  underdark_river_scavenger: 'subterranean_mushroom_farmer',
  underdark_myconid_barter_envoy: 'subterranean_mushroom_farmer',
  spore_keeper: 'subterranean_mushroom_farmer',
  hireable_shop_hand: 'errand_apprentice',
});

const _OCCUPATION_TO_WORKSTATION_SPEC = Object.freeze({
  blacksmith: { stationType: 'blacksmith_anvil_forge', labelZh: '铁匠铺红炉铁砧工位' },
  baker: { stationType: 'bakery_brick_oven', labelZh: '麦坊砖砌烘炉揉面案' },
  tavern_chef: { stationType: 'tavern_hearth_cauldron', labelZh: '酒馆双灶铁锅后厨' },
  innkeeper: { stationType: 'tavern_oak_bar_counter', labelZh: '临河酒馆橡木吧台' },
  merchant: { stationType: 'general_store_counter', labelZh: '街面杂货铺算盘木柜台' },
  apothecary: { stationType: 'apothecary_herb_counter', labelZh: '百草药铺药斗蒸馏柜台' },
  harbor_dockmaster: { stationType: 'harbor_dockmaster_pier', labelZh: '海港船坞栈桥港务泊位台' },
  fisher: { stationType: 'harbor_dockmaster_pier', labelZh: '海港木栈桥晒网垂钓桩' },
  ferryman: { stationType: 'harbor_dockmaster_pier', labelZh: '渡口缆桩系舟码头' },
  premises_property_steward: { stationType: 'leasable_premises_signboard', labelZh: '待租铺面招租木牌门前' },
  pack_donkey_peddler: { stationType: 'highway_peddler_circuit', labelZh: '四级官道野茶棚行脚巡回路线' },
  caravan_trader: { stationType: 'waystation_caravan_yard', labelZh: '商栈驿站卸鞍货场' },
  farmer: { stationType: 'farmland_furrow_plot', labelZh: '村口垄沟菜畦耕作田' },
  burlap_straw_farmer: { stationType: 'farmland_furrow_plot', labelZh: '边村碎石旱田垄沟' },
  village_shepherd: { stationType: 'hillside_sheep_pen', labelZh: '村外草坡木栅羊圈' },
  firewood_woodcutter: { stationType: 'woodpile_chopping_block', labelZh: '柴棚树墩劈柴场' },
  village_woodcutter: { stationType: 'woodpile_chopping_block', labelZh: '林缘柴垛劈木桩' },
  underdark_river_scavenger: { stationType: 'underdark_river_bazaar_stall', labelZh: '地下二层暗河石桥拾荒摊' },
  underdark_myconid_barter_envoy: { stationType: 'underdark_myconid_spore_ring', labelZh: '地下二层荧光蕈环易物台' },
  spore_keeper: { stationType: 'underdark_myconid_spore_ring', labelZh: '地下荧光孢田苗床' },
  guild_receptionist: { stationType: 'adventurer_guild_counter', labelZh: '冒险者公会委托登记总柜台' },
  hireable_shop_hand: { stationType: 'market_hireling_bench', labelZh: '坊市牙行待雇短工长凳' },
});

const _OCCUPATION_TO_INTERACTION_MAPPING = Object.freeze({
  merchant: { role: 'general_merchant', merchantArch: 'town_general_storekeeper' },
  noble_magnate: { role: 'general_merchant', merchantArch: 'cross_polity_caravan_leader' },
  greysail_freeport_magnate: { role: 'general_merchant', merchantArch: 'cross_polity_caravan_leader' },
  baker: { role: 'general_merchant', merchantArch: 'town_general_storekeeper' },
  apothecary: { role: 'apothecary_merchant', merchantArch: 'apothecary_alchemist' },
  marsh_beakmask_apothecary: { role: 'apothecary_merchant', merchantArch: 'apothecary_alchemist' },
  blacksmith: { role: 'blacksmith_repair_and_forge', merchantArch: 'smithy_hearth_blacksmith' },
  innkeeper: { role: 'tavern_food_and_lodging', merchantArch: 'riverside_tavern_keeper' },
  tavern_chef: { role: 'tavern_food_and_lodging', merchantArch: 'riverside_tavern_keeper' },
  harbor_dockmaster: { role: 'harbor_dockmaster_charter', merchantArch: 'harbor_fishmonger_shipwright' },
  fisher: { role: 'harbor_fishmonger', merchantArch: 'harbor_fishmonger_shipwright' },
  ferryman: { role: 'harbor_dockmaster_charter', merchantArch: 'harbor_fishmonger_shipwright' },
  premises_property_steward: { role: 'premises_lease_steward', merchantArch: null },
  pack_donkey_peddler: { role: 'roving_peddler', merchantArch: 'highway_donkey_peddler' },
  caravan_trader: { role: 'caravan_wholesale_leader', merchantArch: 'cross_polity_caravan_leader' },
  highland_camel_caravaneer: { role: 'caravan_wholesale_leader', merchantArch: 'cross_polity_caravan_leader' },
  farmer: { role: 'rural_farm_produce_seller', merchantArch: 'rural_farmer_shepherd' },
  burlap_straw_farmer: { role: 'rural_farm_produce_seller', merchantArch: 'rural_farmer_shepherd' },
  market_pole_farmer: { role: 'rural_farm_produce_seller', merchantArch: 'rural_farmer_shepherd' },
  village_shepherd: { role: 'rural_farm_produce_seller', merchantArch: 'rural_farmer_shepherd' },
  underdark_river_scavenger: { role: 'underdark_bazaar_trader', merchantArch: 'underdark_scavenger_myconid_envoy' },
  underdark_myconid_barter_envoy: { role: 'underdark_myconid_barter', merchantArch: 'underdark_scavenger_myconid_envoy' },
  spore_keeper: { role: 'underdark_myconid_barter', merchantArch: 'underdark_scavenger_myconid_envoy' },
  guild_receptionist: { role: 'guild_commission_clerk', merchantArch: null },
  hireable_shop_hand: { role: 'hireable_npc_worker', merchantArch: null },
});


/* ============================================================================
 * 9B-V19 (R7-06). 6 Socioeconomic Strata x 9 Cultural Polities Authentic 7-Slot
 *                 Wardrobe Loadout Resolver (Strictly 0 Silk/Velvet Luxury in
 *                 Impoverished Villages) & 12 Specialized Civic/Commercial
 *                 Building Multi-Shichen Life Trajectory Binder
 * ========================================================================== */

export const NPC_SOCIOECONOMIC_WEALTH_TIERS_6 = Object.freeze({
  destitute_frontier_peasant: Object.freeze({
    id: 'destitute_frontier_peasant',
    rankIndex: 0,
    labelZh: '偏远寒村与棚户赤贫农工阶层',
    allowsSilkOrVelvetLuxury: false,
  }),
  hardworking_guild_artisan: Object.freeze({
    id: 'hardworking_guild_artisan',
    rankIndex: 1,
    labelZh: '炉前铁匠木石百工匠人阶层',
    allowsSilkOrVelvetLuxury: false,
  }),
  maritime_seafarer_fisher: Object.freeze({
    id: 'maritime_seafarer_fisher',
    rankIndex: 2,
    labelZh: '远洋海港水手船夫渔民阶层',
    allowsSilkOrVelvetLuxury: false,
  }),
  urban_shopkeeper_townsfolk: Object.freeze({
    id: 'urban_shopkeeper_townsfolk',
    rankIndex: 3,
    labelZh: '集镇实体掌柜行商市民阶层',
    allowsSilkOrVelvetLuxury: false,
  }),
  garrison_scholar_specialist: Object.freeze({
    id: 'garrison_scholar_specialist',
    rankIndex: 4,
    labelZh: '城防甲士学园学徒草原骑手与琴师阶层',
    allowsSilkOrVelvetLuxury: false,
  }),
  capital_patrician_aristocrat: Object.freeze({
    id: 'capital_patrician_aristocrat',
    rankIndex: 5,
    labelZh: '富庶王都内城巨贾与世袭显贵阶层',
    allowsSilkOrVelvetLuxury: true,
  }),
});

const _POLITY_9_CANONICAL_DYE_THEMES = Object.freeze({
  kingdom_morningstar: Object.freeze({
    rusticDyes: [
      ['dye_raw_flax_oat', 'dye_oak_bark_tan'],
      ['dye_oak_bark_tan', 'dye_slate_ash_charcoal'],
    ],
    townDyes: [
      ['dye_woad_indigo', 'dye_bone_porcelain_ivory'],
      ['dye_hydrangea_mist_blue', 'dye_oak_bark_tan'],
    ],
    patricianDyes: [
      ['dye_lapis_royal_blue', 'dye_turmeric_dark_gold'],
      ['dye_pomegranate_ruby', 'dye_bone_porcelain_ivory'],
    ],
  }),
  commonwealth_copperanvil: Object.freeze({
    rusticDyes: [
      ['dye_walnut_deep_brown', 'dye_raw_flax_oat'],
      ['dye_slate_ash_charcoal', 'dye_oak_bark_tan'],
    ],
    townDyes: [
      ['dye_walnut_deep_brown', 'dye_amber_beeswax'],
      ['dye_ochre_terracotta', 'dye_chestnut_umber'],
    ],
    patricianDyes: [
      ['dye_pomegranate_ruby', 'dye_amber_beeswax'],
      ['dye_walnut_deep_brown', 'dye_turmeric_dark_gold'],
    ],
  }),
  concord_emerald_bough: Object.freeze({
    rusticDyes: [
      ['dye_mugwort_sage', 'dye_raw_flax_oat'],
      ['dye_moss_olive', 'dye_oak_bark_tan'],
    ],
    townDyes: [
      ['dye_pine_needle_forest', 'dye_bamboo_celadon'],
      ['dye_malachite_emerald', 'dye_bone_porcelain_ivory'],
    ],
    patricianDyes: [
      ['dye_malachite_emerald', 'dye_turmeric_dark_gold'],
      ['dye_bamboo_celadon', 'dye_bone_porcelain_ivory'],
    ],
  }),
  marches_ironthorn: Object.freeze({
    rusticDyes: [
      ['dye_chestnut_umber', 'dye_slate_ash_charcoal'],
      ['dye_oak_bark_tan', 'dye_raw_flax_oat'],
    ],
    townDyes: [
      ['dye_madder_crimson', 'dye_slate_ash_charcoal'],
      ['dye_autumn_maple_rust', 'dye_oak_bark_tan'],
    ],
    patricianDyes: [
      ['dye_pomegranate_ruby', 'dye_turmeric_dark_gold'],
      ['dye_obsidian_pitch_black', 'dye_madder_crimson'],
    ],
  }),
  neutral_steppe_nomad_khanate: Object.freeze({
    rusticDyes: [
      ['dye_oak_bark_tan', 'dye_raw_flax_oat'],
      ['dye_chestnut_umber', 'dye_walnut_deep_brown'],
    ],
    townDyes: [
      ['dye_ochre_terracotta', 'dye_walnut_deep_brown'],
      ['dye_gentian_sky_azure', 'dye_bone_porcelain_ivory'],
    ],
    patricianDyes: [
      ['dye_ochre_terracotta', 'dye_turmeric_dark_gold'],
      ['dye_gentian_sky_azure', 'dye_marigold_warm_yellow'],
    ],
  }),
  kingdom_greyharbor_south: Object.freeze({
    rusticDyes: [
      ['dye_slate_ash_charcoal', 'dye_raw_flax_oat'],
      ['dye_raw_flax_oat', 'dye_woad_indigo'],
    ],
    townDyes: [
      ['dye_bone_porcelain_ivory', 'dye_woad_indigo'],
      ['dye_deep_sea_navy', 'dye_bone_porcelain_ivory'],
    ],
    patricianDyes: [
      ['dye_deep_sea_navy', 'dye_turmeric_dark_gold'],
      ['dye_lapis_royal_blue', 'dye_bone_porcelain_ivory'],
    ],
  }),
  neutral_astral_monastic_order: Object.freeze({
    rusticDyes: [
      ['dye_slate_ash_charcoal', 'dye_raw_flax_oat'],
      ['dye_raw_flax_oat', 'dye_pearl_silver_grey'],
    ],
    townDyes: [
      ['dye_woad_indigo', 'dye_pearl_silver_grey'],
      ['dye_iris_twilight', 'dye_lavender_lilac'],
    ],
    patricianDyes: [
      ['dye_iris_twilight', 'dye_pearl_silver_grey'],
      ['dye_woad_indigo', 'dye_turmeric_dark_gold'],
    ],
  }),
  neutral_mistfen_apothecary_coven: Object.freeze({
    rusticDyes: [
      ['dye_mugwort_sage', 'dye_oak_bark_tan'],
      ['dye_moss_olive', 'dye_raw_flax_oat'],
    ],
    townDyes: [
      ['dye_mugwort_sage', 'dye_mulberry_plum'],
      ['dye_moss_olive', 'dye_bamboo_celadon'],
    ],
    patricianDyes: [
      ['dye_mulberry_plum', 'dye_turmeric_dark_gold'],
      ['dye_malachite_emerald', 'dye_lavender_lilac'],
    ],
  }),
  neutral_clockwork_relic_expedition: Object.freeze({
    rusticDyes: [
      ['dye_slate_ash_charcoal', 'dye_oak_bark_tan'],
      ['dye_walnut_deep_brown', 'dye_raw_flax_oat'],
    ],
    townDyes: [
      ['dye_slate_ash_charcoal', 'dye_amber_beeswax'],
      ['dye_walnut_deep_brown', 'dye_glacier_ice_cyan'],
    ],
    patricianDyes: [
      ['dye_obsidian_pitch_black', 'dye_turmeric_dark_gold'],
      ['dye_lapis_royal_blue', 'dye_pearl_silver_grey'],
    ],
  }),
});

function _normalizeNinePolityId(rawPolityOrFaction = '', settlementId = '') {
  const p = String(rawPolityOrFaction || '').trim().toLowerCase();
  const s = String(settlementId || '').trim().toLowerCase();
  if (POLITY_STYLE_IDS.includes(p)) return p;
  if (p.includes('emerald') || p.includes('sylvan') || p.includes('druid') || s.includes('oak') || s.includes('emerald')) {
    return 'concord_emerald_bough';
  }
  if (p.includes('copper') || p.includes('dwarf') || s.includes('copper') || s.includes('anvil')) {
    return 'commonwealth_copperanvil';
  }
  if (p.includes('ironthorn') || p.includes('march') || s.includes('keep') || s.includes('thorn')) {
    return 'marches_ironthorn';
  }
  if (p.includes('nomad') || p.includes('steppe') || p.includes('chile') || p.includes('khanate')) {
    return 'neutral_steppe_nomad_khanate';
  }
  if (p.includes('greyharbor') || p.includes('greyhaven') || p.includes('maritime') || p.includes('freeport') || s.includes('port') || s.includes('harbor')) {
    return 'kingdom_greyharbor_south';
  }
  if (p.includes('astral') || p.includes('starfall') || p.includes('monastic') || p.includes('cloudpeak') || s.includes('starfall') || s.includes('abbey')) {
    return 'neutral_astral_monastic_order';
  }
  if (p.includes('mistfen') || p.includes('marsh') || p.includes('apothecary') || p.includes('coven')) {
    return 'neutral_mistfen_apothecary_coven';
  }
  if (p.includes('clockwork') || p.includes('mithril') || p.includes('relic') || p.includes('expedition')) {
    return 'neutral_clockwork_relic_expedition';
  }
  return 'kingdom_morningstar';
}

export function isSilkOrVelvetLuxuryGarment(garmentOrId) {
  if (!garmentOrId) return false;
  const bp = typeof garmentOrId === 'string' ? getFashionGarmentById(garmentOrId) : garmentOrId;
  const gid = String(bp?.id || garmentOrId || '').toLowerCase();
  const nameZh = String(bp?.nameZh || '');
  const coll = String(bp?.collectionId || '').toLowerCase();
  if (coll === 'sunspire_royal_court' || coll === 'troubadour_troupe') return true;
  if (bp?.rarity === 'epic') return true;
  if (
    gid.includes('velvet') ||
    gid.includes('silk') ||
    gid.includes('tailcoat') ||
    gid.includes('monocle') ||
    gid.includes('coronet') ||
    gid.includes('sunspire') ||
    gid.includes('troupe')
  ) {
    return true;
  }
  if (
    nameZh.includes('丝绒') ||
    nameZh.includes('丝绸') ||
    nameZh.includes('绸缎') ||
    nameZh.includes('燕尾') ||
    nameZh.includes('金丝') ||
    nameZh.includes('鎏金') ||
    nameZh.includes('宫廷') ||
    nameZh.includes('贵族') ||
    nameZh.includes('王廷')
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves a complete, culturally and socioeconomically grounded 7-slot V19 wardrobe loadout
 * across 6 wealth strata x 9 cultural polities from WardrobeFashionAndDyeSystem3D (140 garments).
 * Enforces an iron zero-incongruity invariant: impoverished remote villages & slums strictly have
 * 0 silk/velvet/royal luxury garments (100% patched coarse hemp, rope-tied rolled hemp pants,
 * green bamboo rain kasa / patched linen hood, and woven straw sandals / patched canvas shoes).
 */
export function resolveNpcAuthenticV19WardrobeLoadout(npcOrContext = {}, options = {}) {
  if (
    npcOrContext?.wardrobeLoadoutV19 &&
    !options.forceRecompute &&
    npcOrContext.wardrobeLoadoutV19.slots
  ) {
    return npcOrContext.wardrobeLoadoutV19;
  }

  const occId = String(
    options.occupationId ||
      npcOrContext.occupationId ||
      npcOrContext.roleId ||
      npcOrContext.roleHint ||
      'farmer'
  )
    .trim()
    .toLowerCase();
  const settlementId = String(options.settlementId || npcOrContext.settlementId || '').trim();
  const sidLower = settlementId.toLowerCase();
  const settlementScale = String(
    options.settlementScale || npcOrContext.settlementScale || 'village'
  )
    .trim()
    .toLowerCase();
  const developmentTier = String(
    options.developmentTier || npcOrContext.developmentTier || (settlementScale === 'village' ? 'underdeveloped' : 'semi_organic')
  )
    .trim()
    .toLowerCase();
  const urbanScale = normalizeUrbanSettlementScale(
    developmentTier === 'underdeveloped' ? 'village' : (settlementScale || 'village')
  );
  const polityStyleId = _normalizeNinePolityId(
    options.polityId || npcOrContext.polityId || npcOrContext.enclaveFactionId || npcOrContext.factionId,
    settlementId
  );
  const dyeTheme = _POLITY_9_CANONICAL_DYE_THEMES[polityStyleId] || _POLITY_9_CANONICAL_DYE_THEMES.kingdom_morningstar;

  const seedHash = hashStringFNV1a(
    `${npcOrContext.id || options.crowdIndex || 0}::${occId}::${polityStyleId}::${settlementScale}::${developmentTier}`
  );
  const pickDet = (arr, shift = 0) => arr[(seedHash >>> shift) % arr.length];

  // Iron Rule: Impoverished frontier village / rustic hamlet / underdeveloped slum / underdark scavenger -> 100% coarse patched hemp & straw!
  const isImpoverishedSettlement =
    developmentTier === 'underdeveloped' ||
    settlementScale === 'village' ||
    urbanScale === NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET ||
    sidLower.includes('hamlet') ||
    sidLower.includes('village') ||
    sidLower.includes('slum') ||
    sidLower.includes('frontier') ||
    sidLower.includes('myconid') ||
    sidLower.includes('underdark');

  const isInnerRoyalCapital =
    !isImpoverishedSettlement &&
    (settlementScale === 'grand_city' || urbanScale === NORMALIZED_URBAN_SCALES.CAPITAL_CITADEL) &&
    developmentTier !== 'underdeveloped';

  let wealthTierId = 'urban_shopkeeper_townsfolk';
  if (
    isImpoverishedSettlement ||
    occId === 'burlap_straw_farmer' ||
    occId === 'windworn_refugee' ||
    occId === 'underdark_river_scavenger' ||
    occId === 'firewood_woodcutter' ||
    occId === 'village_woodcutter' ||
    occId === 'village_shepherd' ||
    occId === 'market_pole_farmer'
  ) {
    wealthTierId = 'destitute_frontier_peasant';
  } else if (
    isInnerRoyalCapital &&
    (occId === 'noble_magnate' ||
      occId === 'velvet_noble_gentleman' ||
      occId === 'promenade_noble' ||
      occId === 'greysail_freeport_magnate' ||
      occId === 'auction_connoisseur_noble')
  ) {
    wealthTierId = 'capital_patrician_aristocrat';
  } else if (
    occId === 'blacksmith' ||
    occId === 'miner' ||
    occId === 'mithril_clockwork_artificer' ||
    occId === 'carpenter_cooper' ||
    occId === 'stone_mason_yardman' ||
    occId === 'guild_master_artisan' ||
    occId === 'baker' ||
    occId === 'tavern_chef'
  ) {
    wealthTierId = 'hardworking_guild_artisan';
  } else if (
    occId === 'fisher' ||
    occId === 'ferryman' ||
    occId === 'harbor_dockmaster' ||
    occId === 'harbor_stevedore' ||
    occId === 'old_net_mender' ||
    occId.includes('sailor') ||
    occId.includes('mariner') ||
    (polityStyleId === 'kingdom_greyharbor_south' && (occId === 'caravan_trader' || occId === 'hireable_shop_hand'))
  ) {
    wealthTierId = 'maritime_seafarer_fisher';
  } else if (
    occId.includes('guard') ||
    occId.includes('patrol') ||
    occId.includes('justiciar') ||
    occId.includes('scholar') ||
    occId.includes('arcanist') ||
    occId.includes('astrologer') ||
    occId.includes('minstrel') ||
    occId.includes('luthier') ||
    occId.includes('nomad') ||
    occId.includes('ranger') ||
    occId.includes('druid') ||
    polityStyleId === 'neutral_steppe_nomad_khanate' ||
    polityStyleId === 'neutral_astral_monastic_order'
  ) {
    wealthTierId = 'garrison_scholar_specialist';
  } else {
    wealthTierId = 'urban_shopkeeper_townsfolk';
  }

  let rawSlotIds = {};
  let chosenDyePair = pickDet(dyeTheme.townDyes, 2);

  if (wealthTierId === 'destitute_frontier_peasant') {
    chosenDyePair = pickDet(dyeTheme.rusticDyes, 2);
    rawSlotIds = {
      headwear_hat: pickDet(['hat_common_bamboo_rain_kasa', 'hat_common_patched_linen_hood'], 1),
      face_accessory: (seedHash & 3) === 0 ? 'face_common_linen_dust_kerchief' : null,
      upper_outfit: pickDet(['upper_common_patchwork_hemp_smock', 'upper_common_weathered_ronin_tunic'], 3),
      lower_outfit: pickDet(['lower_common_patched_rolled_hemp_pants', 'lower_common_mudstained_wayfarer_pants'], 4),
      footwear_shoes: pickDet(['shoe_common_straw_wayfarer_sandals', 'shoe_common_patched_canvas_shoes'], 5),
      cloak_backpiece: pickDet(
        [
          'cloak_common_patchwork_rain_poncho',
          'cloak_common_herbalist_bamboo_creel',
          'cloak_common_shepherd_fleece_greatcape',
        ],
        6
      ),
      waist_ornament: pickDet(['waist_common_mugwort_mosquito_sachet', 'waist_common_wayfarer_tin_water_flask'], 7),
    };
  } else if (wealthTierId === 'hardworking_guild_artisan') {
    const isBakerChef = occId === 'baker' || occId === 'tavern_chef';
    const isCarpenterMason = occId === 'carpenter_cooper' || occId === 'stone_mason_yardman';
    rawSlotIds = isBakerChef
      ? {
          headwear_hat: 'hat_common_baker_flat_cap',
          face_accessory: null,
          upper_outfit: 'upper_common_tavern_bartender_vest',
          lower_outfit: 'lower_common_carpenter_kneepad_pants',
          footwear_shoes: 'shoe_common_patched_canvas_shoes',
          cloak_backpiece: 'cloak_common_wayfarer_short_cloak',
          waist_ornament: 'waist_common_brass_buckle_leather_belt',
        }
      : {
          headwear_hat: isCarpenterMason ? 'hat_common_baker_flat_cap' : 'hat_dwarf_runebrass_guild_cap',
          face_accessory: 'face_dwarf_furnace_brass_goggles',
          upper_outfit: 'upper_dwarf_master_smith_apron',
          lower_outfit: isCarpenterMason ? 'lower_common_carpenter_kneepad_pants' : 'lower_dwarf_forge_kneepad_trousers',
          footwear_shoes: isCarpenterMason ? 'shoe_common_mason_hobnail_boots' : 'shoe_dwarf_steeltoe_riveted_boots',
          cloak_backpiece: 'cloak_dwarf_prospector_ore_basket',
          waist_ornament: isCarpenterMason ? 'waist_common_carpenter_plier_holster' : 'waist_dwarf_master_tool_holster',
        };
  } else if (wealthTierId === 'maritime_seafarer_fisher') {
    const isHarborOfficer = occId === 'harbor_dockmaster' && isInnerRoyalCapital;
    rawSlotIds = {
      headwear_hat: isHarborOfficer
        ? 'hat_maritime_admiral_tricorn'
        : pickDet(['hat_maritime_storm_bosun_tricorn', 'hat_maritime_sailor_striped_cap'], 1),
      face_accessory: pickDet(['face_maritime_squall_salt_goggles', 'face_common_copper_hoop_earring'], 2),
      upper_outfit: isHarborOfficer
        ? 'upper_maritime_captain_tailcoat'
        : pickDet(['upper_maritime_sailor_striped_shirt', 'upper_maritime_squall_capelet_reefer'], 3),
      lower_outfit: pickDet(['lower_maritime_sailor_wide_pants', 'lower_maritime_dockwright_kneepad_pants'], 4),
      footwear_shoes: pickDet(['shoe_maritime_deckhand_rope_sandals', 'shoe_maritime_harbor_riveted_waders'], 5),
      cloak_backpiece: 'cloak_maritime_watch_short_oilcape',
      waist_ornament: pickDet(['waist_maritime_anchor_buckle_belt', 'waist_maritime_rum_hip_flask'], 6),
    };
  } else if (wealthTierId === 'garrison_scholar_specialist') {
    const isSteppeNomad = polityStyleId === 'neutral_steppe_nomad_khanate' || occId.includes('nomad');
    const isScholar =
      polityStyleId === 'neutral_astral_monastic_order' ||
      occId.includes('scholar') ||
      occId.includes('arcanist') ||
      occId.includes('astrologer');
    const isBard = occId.includes('minstrel') || occId.includes('luthier');
    const isSylvan = polityStyleId === 'concord_emerald_bough' || occId.includes('druid') || occId.includes('ranger');

    if (isSteppeNomad) {
      rawSlotIds = {
        headwear_hat: pickDet(['hat_nomad_sable_ushanka', 'hat_nomad_snowfox_winter_cap'], 1),
        face_accessory: pickDet(['face_nomad_falconer_turquoise_earring', 'face_nomad_sandstorm_veil'], 2),
        upper_outfit: 'upper_nomad_sable_collar_deel',
        lower_outfit: 'lower_nomad_suede_riding_chaps',
        footwear_shoes: 'shoe_nomad_felt_lined_riding_boots',
        cloak_backpiece: pickDet(['cloak_nomad_horseman_short_mantle', 'cloak_nomad_wolffur_blizzard_greatcape'], 5),
        waist_ornament: 'waist_nomad_kumis_silver_flask',
      };
    } else if (isScholar) {
      rawSlotIds = {
        headwear_hat: pickDet(['hat_academy_astrolabe_spire_hat', 'hat_academy_novice_cowl'], 1),
        face_accessory: 'face_academy_silver_round_glasses',
        upper_outfit: 'upper_academy_star_uniform_tunic',
        lower_outfit: pickDet(['lower_academy_scholar_tailored_slacks', 'lower_academy_pleated_uniform_skirt'], 3),
        footwear_shoes: 'shoe_academy_silver_buckle_loafers',
        cloak_backpiece: pickDet(['cloak_academy_stargazer_swallowtail', 'cloak_academy_prefect_short_cape'], 5),
        waist_ornament: 'waist_academy_astrolabe_scroll_belt',
      };
    } else if (isBard) {
      rawSlotIds = {
        headwear_hat: 'hat_common_baker_flat_cap',
        face_accessory: null,
        upper_outfit: isInnerRoyalCapital ? 'upper_elven_leafvein_embroidered_tunic' : 'upper_common_ranger_leather_capelet',
        lower_outfit: 'lower_elven_strider_breeches',
        footwear_shoes: 'shoe_common_deerskin_walker_boots',
        cloak_backpiece: 'cloak_common_street_busker_lute_wrap',
        waist_ornament: 'waist_elven_fragrant_herb_sachet',
      };
    } else if (isSylvan) {
      rawSlotIds = {
        headwear_hat: 'hat_elven_canopy_stalker_hood',
        face_accessory: 'face_elven_dewdrop_leaf_earring',
        upper_outfit: 'upper_elven_warden_capelet_coat',
        lower_outfit: 'lower_elven_strider_breeches',
        footwear_shoes: 'shoe_elven_deerskin_leaf_boots',
        cloak_backpiece: 'cloak_elven_leaf_mantle_short_cloak',
        waist_ornament: 'waist_elven_celadon_jade_pendant',
      };
    } else {
      rawSlotIds = {
        headwear_hat: polityStyleId === 'kingdom_greyharbor_south' ? 'hat_maritime_storm_bosun_tricorn' : 'hat_dwarf_runebrass_guild_cap',
        face_accessory: null,
        upper_outfit: 'upper_common_ranger_leather_capelet',
        lower_outfit: 'lower_dwarf_forge_kneepad_trousers',
        footwear_shoes: 'shoe_dwarf_steeltoe_riveted_boots',
        cloak_backpiece: 'cloak_common_wayfarer_short_cloak',
        waist_ornament: 'waist_common_brass_buckle_leather_belt',
      };
    }
  } else if (wealthTierId === 'capital_patrician_aristocrat') {
    chosenDyePair = pickDet(dyeTheme.patricianDyes, 2);
    rawSlotIds = {
      headwear_hat: pickDet(
        ['hat_sunspire_velvet_cavalier', 'hat_sunspire_auric_laurel_coronet', 'hat_sunspire_chamberlain_beret'],
        1
      ),
      face_accessory: 'face_sunspire_noble_gold_monocle',
      upper_outfit: pickDet(['upper_sunspire_velvet_tailcoat', 'upper_sunspire_duelist_doublet'], 3),
      lower_outfit: pickDet(['lower_sunspire_court_riding_breeches', 'lower_sunspire_velvet_pleated_skirt'], 4),
      footwear_shoes: pickDet(['shoe_sunspire_court_buckle_brogues', 'shoe_sunspire_cavalier_riding_boots'], 5),
      cloak_backpiece: pickDet(['cloak_sunspire_heraldic_swallowtail', 'cloak_sunspire_ermine_winter_greatcape'], 6),
      waist_ornament: pickDet(['waist_sunspire_royal_jade_tassel', 'waist_dwarf_gold_abacus_ledger_belt'], 7),
    };
  } else {
    // Tier 3: urban_shopkeeper_townsfolk — matched across all 9 Cultural Polities
    if (polityStyleId === 'concord_emerald_bough') {
      rawSlotIds = {
        headwear_hat: 'hat_elven_reed_mist_kasa',
        face_accessory: 'face_common_tortoiseshell_glasses',
        upper_outfit: 'upper_elven_warden_capelet_coat',
        lower_outfit: 'lower_elven_lily_wrap_culottes',
        footwear_shoes: 'shoe_elven_deerskin_leaf_boots',
        cloak_backpiece: 'cloak_elven_apothecary_herb_basket',
        waist_ornament: 'waist_elven_fragrant_herb_sachet',
      };
    } else if (polityStyleId === 'kingdom_greyharbor_south') {
      rawSlotIds = {
        headwear_hat: 'hat_maritime_sailor_striped_cap',
        face_accessory: 'face_common_tortoiseshell_glasses',
        upper_outfit: 'upper_maritime_sailor_striped_shirt',
        lower_outfit: 'lower_maritime_sailor_wide_pants',
        footwear_shoes: 'shoe_common_merchant_clean_brogues',
        cloak_backpiece: 'cloak_maritime_watch_short_oilcape',
        waist_ornament: 'waist_common_shopkeeper_abacus_pendant',
      };
    } else if (polityStyleId === 'neutral_mistfen_apothecary_coven' || occId.includes('apothecary') || occId === 'florist_dyer') {
      rawSlotIds = {
        headwear_hat: 'hat_elven_reed_mist_kasa',
        face_accessory: 'face_academy_alchemist_fume_goggles',
        upper_outfit: 'upper_academy_herbology_capelet_smock',
        lower_outfit: 'lower_common_country_linen_skirt',
        footwear_shoes: 'shoe_common_deerskin_walker_boots',
        cloak_backpiece: 'cloak_elven_apothecary_herb_basket',
        waist_ornament: 'waist_academy_alchemist_vial_holster',
      };
    } else if (polityStyleId === 'neutral_clockwork_relic_expedition') {
      rawSlotIds = {
        headwear_hat: 'hat_dwarf_runebrass_guild_cap',
        face_accessory: 'face_dwarf_appraiser_loupe_monocle',
        upper_outfit: 'upper_common_ranger_leather_capelet',
        lower_outfit: 'lower_dwarf_forge_kneepad_trousers',
        footwear_shoes: 'shoe_academy_field_expedition_boots',
        cloak_backpiece: 'cloak_dwarf_prospector_ore_basket',
        waist_ornament: 'waist_common_shopkeeper_abacus_pendant',
      };
    } else {
      rawSlotIds = {
        headwear_hat: 'hat_common_baker_flat_cap',
        face_accessory: (seedHash & 1) === 0 ? 'face_common_tortoiseshell_glasses' : null,
        upper_outfit: pickDet(['upper_common_tavern_bartender_vest', 'upper_common_ranger_leather_capelet'], 3),
        lower_outfit: pickDet(['lower_common_carpenter_kneepad_pants', 'lower_common_country_linen_skirt'], 4),
        footwear_shoes: 'shoe_common_merchant_clean_brogues',
        cloak_backpiece: 'cloak_common_wayfarer_short_cloak',
        waist_ornament: 'waist_common_shopkeeper_abacus_pendant',
      };
    }
  }

  // Final Iron Sanitizer: if impoverished settlement, forcibly scrub ANY luxury garment to coarse hemp/straw!
  const RUSTIC_FALLBACK_BY_SLOT = {
    headwear_hat: 'hat_common_bamboo_rain_kasa',
    face_accessory: null,
    upper_outfit: 'upper_common_patchwork_hemp_smock',
    lower_outfit: 'lower_common_patched_rolled_hemp_pants',
    footwear_shoes: 'shoe_common_straw_wayfarer_sandals',
    cloak_backpiece: 'cloak_common_patchwork_rain_poncho',
    waist_ornament: 'waist_common_mugwort_mosquito_sachet',
  };

  const slots = {};
  const equippedGarmentIds = [];
  let containsSilkOrVelvetLuxury = false;

  for (const slotId of FASHION_SLOT_IDS) {
    let gid = rawSlotIds[slotId] || null;
    if (isImpoverishedSettlement && gid && isSilkOrVelvetLuxuryGarment(gid)) {
      gid = RUSTIC_FALLBACK_BY_SLOT[slotId];
    }
    if (!gid) {
      slots[slotId] = null;
      continue;
    }
    const bp = getFashionGarmentById(gid);
    if (!bp) {
      slots[slotId] = null;
      continue;
    }
    const isLux = isSilkOrVelvetLuxuryGarment(bp);
    if (isLux) containsSilkOrVelvetLuxury = true;

    const primaryDyeId = chosenDyePair?.[0] || bp.defaultPrimaryDye;
    const accentDyeId = chosenDyePair?.[1] || bp.defaultAccentDye;
    slots[slotId] = Object.freeze({
      slot: slotId,
      garmentId: bp.id,
      nameZh: bp.nameZh,
      collectionId: bp.collectionId,
      rarity: bp.rarity,
      primaryDyeId,
      accentDyeId,
      isSilkOrVelvetLuxury: isLux,
    });
    equippedGarmentIds.push(bp.id);
  }

  const loadout = Object.freeze({
    wealthTierId,
    wealthTierLabelZh: NPC_SOCIOECONOMIC_WEALTH_TIERS_6[wealthTierId].labelZh,
    polityStyleId,
    urbanScale,
    isImpoverishedSettlement,
    containsSilkOrVelvetLuxury,
    equippedSlotCount: equippedGarmentIds.length,
    equippedGarmentIds: Object.freeze(equippedGarmentIds),
    slots: Object.freeze(slots),
  });

  if (npcOrContext && typeof npcOrContext === 'object') {
    npcOrContext.wardrobeLoadoutV19 = loadout;
    npcOrContext.wealthTierId = wealthTierId;
    if (npcOrContext.appearanceSpec && typeof npcOrContext.appearanceSpec === 'object') {
      npcOrContext.appearanceSpec.wardrobeLoadoutV19 = loadout;
    }
  }
  return loadout;
}

const _V19_CACHED_FASHION_GEOM_MAP = new Map();

function _mountCachedV19WardrobeOnHeroicRig3D(group, entitySpec = {}, appearanceSpec = {}) {
  if (!group || !group.isObject3D || entitySpec?.isHostile || entitySpec?.disableV19WardrobeMount) {
    return null;
  }
  const loadout =
    entitySpec?.wardrobeLoadoutV19 ||
    appearanceSpec?.wardrobeLoadoutV19 ||
    resolveNpcAuthenticV19WardrobeLoadout(entitySpec);
  if (!loadout || !loadout.slots) return null;

  const rig = group.userData?.rig || group;
  const findNamed = (name) => {
    if (rig?.[name]?.isObject3D) return rig[name];
    if (group[name]?.isObject3D) return group[name];
    return group.getObjectByName?.(name) || null;
  };
  const torsoMesh = findNamed('torsoMesh') || group;
  const headPivot = findNamed('headPivot') || group;
  const leftArmPivot = findNamed('leftArmPivot') || torsoMesh;
  const rightArmPivot = findNamed('rightArmPivot') || torsoMesh;
  const leftLegPivot = findNamed('leftLegPivot') || group;
  const rightLegPivot = findNamed('rightLegPivot') || group;

  let capePivot = findNamed('capePivot');
  if (!capePivot) {
    capePivot = new THREE.Group();
    capePivot.name = 'capePivot';
    capePivot.position.set(0, 14 * HEROIC_RIG_VOXEL_M, -3.8 * HEROIC_RIG_VOXEL_M);
    capePivot.rotation.x = 0.08;
    torsoMesh.add(capePivot);
  }
  const pivotLookup = {
    headPivot,
    torsoMesh,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    capePivot,
  };

  const stale = [];
  group.traverse((obj) => {
    if (obj.userData?.isMountedFashionPart) stale.push(obj);
  });
  for (const oldNode of stale) {
    oldNode.parent?.remove(oldNode);
  }

  const sharedMat = getSharedFashionVoxelMaterial();
  const mountedBySlot = {};

  for (const slotId of FASHION_SLOT_IDS) {
    const slotEntry = loadout.slots[slotId];
    if (!slotEntry || !slotEntry.garmentId) continue;
    const cacheKey = `${slotEntry.garmentId}::${slotEntry.primaryDyeId}::${slotEntry.accentDyeId}`;
    let cachedParts = _V19_CACHED_FASHION_GEOM_MAP.get(cacheKey);
    if (!cachedParts) {
      const compiledGroup = compileFashionGarmentMesh3D(slotEntry.garmentId, {
        primaryDyeId: slotEntry.primaryDyeId,
        accentDyeId: slotEntry.accentDyeId,
      });
      cachedParts = (compiledGroup.userData.partMeshes || []).map((pm) => ({
        name: pm.name,
        geometry: pm.geometry,
        targetPivot: pm.userData.targetPivot,
        garmentId: slotEntry.garmentId,
        slot: slotId,
      }));
      _V19_CACHED_FASHION_GEOM_MAP.set(cacheKey, cachedParts);
    }

    const partMeshes = [];
    for (const cp of cachedParts) {
      const mesh = new THREE.Mesh(cp.geometry, sharedMat);
      mesh.name = cp.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.isFashionGarmentPart = true;
      mesh.userData.isMountedFashionPart = true;
      mesh.userData.garmentId = cp.garmentId;
      mesh.userData.slot = cp.slot;
      mesh.userData.targetPivot = cp.targetPivot;
      const targetPivot = pivotLookup[cp.targetPivot] || torsoMesh;
      targetPivot.add(mesh);
      partMeshes.push(mesh);
    }

    mountedBySlot[slotId] = {
      garmentId: slotEntry.garmentId,
      primaryDyeId: slotEntry.primaryDyeId,
      accentDyeId: slotEntry.accentDyeId,
      partMeshes,
    };
  }

  group.userData.mountedFashionBySlot = mountedBySlot;
  group.userData.wardrobeLoadoutV19 = loadout;
  return mountedBySlot;
}

const _SETTLEMENT_SPECIALIZED_BUILDING_PLAN_CACHE = new Map();

function _getOrPlanSettlementSpecializedBuildings(settlementContext = {}) {
  if (settlementContext?.specializedBuildingPlan?.placements) {
    return settlementContext.specializedBuildingPlan;
  }
  const settlementId = String(settlementContext.settlementId || 'settlement_default');
  const rawScaleStr =
    String(settlementContext.developmentTier || '').toLowerCase() === 'underdeveloped'
      ? 'village'
      : String(settlementContext.settlementScale || settlementContext.scaleTier || 'market_town');
  const urbanScale = normalizeUrbanSettlementScale(rawScaleStr);
  const polityId = _normalizeNinePolityId(settlementContext.polityId, settlementId);
  const cx = Number(settlementContext.centerPos?.x ?? settlementContext.x ?? 0);
  const cy = Number(settlementContext.centerPos?.y ?? settlementContext.y ?? 6);
  const cz = Number(settlementContext.centerPos?.z ?? settlementContext.z ?? 0);
  const cacheKey = `${settlementId}::${urbanScale}::${polityId}::${cx.toFixed(1)}::${cz.toFixed(1)}`;

  let plan = _SETTLEMENT_SPECIALIZED_BUILDING_PLAN_CACHE.get(cacheKey);
  if (!plan) {
    plan = planSettlementSpecializedBuildingsByScaleAndPolity({
      settlementId,
      scaleTier: urbanScale,
      polityId,
      x: cx,
      y: cy,
      z: cz,
    });
    _SETTLEMENT_SPECIALIZED_BUILDING_PLAN_CACHE.set(cacheKey, plan);
  }
  return plan;
}

function _buildBuildingForecourtStop(placement, jitterSeed, activitySpec) {
  const counterPos = placement.serviceCounter?.counterWorldPos || placement.position;
  const ang = ((jitterSeed % 12) / 12) * Math.PI * 2;
  const rad = 0.65 + (jitterSeed % 3) * 0.45;
  const targetPos = Object.freeze({
    x: Number((Number(counterPos.x) + Math.cos(ang) * rad).toFixed(2)),
    y: Number((Number(counterPos.y ?? placement.position.y ?? 0)).toFixed(2)),
    z: Number((Number(counterPos.z) + Math.sin(ang) * rad).toFixed(2)),
    anchorType: `specialized_${placement.buildingId}`,
    labelZh: `${placement.nameZh}门前与柜台`,
    buildingId: placement.buildingId,
    buildingClassName: placement.className,
    buildingNameZh: placement.nameZh,
  });
  return Object.freeze({
    buildingId: placement.buildingId,
    buildingClassName: placement.className,
    buildingNameZh: placement.nameZh,
    roleInVisit: activitySpec.roleInVisit || 'patron',
    targetPos,
    arrivedRoutineStateId: activitySpec.arrivedRoutineStateId,
    arrivedPoseId: activitySpec.arrivedPoseId,
    transitRoutineStateId: activitySpec.transitRoutineStateId || 'walking_to_specialized_building',
    transitPoseId: activitySpec.transitPoseId || 'walk_natural_stride',
    schedulePosePresetId: activitySpec.schedulePosePresetId || 'day_stroll',
    activityLabelZh: activitySpec.activityLabelZh,
    transitActivityZh: activitySpec.transitActivityZh || `前往${placement.nameZh}`,
    isStationaryWork: activitySpec.isStationaryWork !== false,
    earlyBirdImmediate: Boolean(activitySpec.earlyBirdImmediate),
    startHour: activitySpec.startHour,
  });
}

/**
 * Binds authentic multi-shichen daily life waypoints and activities across all 12 scale-tiered
 * specialized civic and commercial buildings (SpecializedCivicAndCommercialBuildings3D):
 *  - Royal Capital (grand_city): Nobles and magnates stroll at dusk to GrandDomedAuctionHouse3D,
 *    SilkAndBrocadeFashionBoutique3D, and GrandThreeStoryBanquetRestaurant3D; bard apprentices
 *    test lutes daytime at MasterLuthierInstrumentConservatory3D; guards escort pickpockets past
 *    RoyalBastionPrisonDungeon3D; plus all 6 medium-town specialized guild shops.
 *  - Medium Market Town (market_town): Florists water flower barrels with copper cans at dawn outside
 *    BloomingFloristAndHerbGardenShop3D; carpenters plane wood at ArtisanFurnitureCarpentryHall3D;
 *    caravan traders lead pack donkeys into RegionalCoachingPostAndStables3D; pet lovers walk puppies
 *    at CompanionPetAndFeedEmporium3D; smiths and masons work WeaponAndArmoryGuildShop3D and
 *    TimberStoneBuildingMaterialYard3D.
 *  - Impoverished Remote Village (village / underdeveloped): Villagers carry wooden buckets at dawn
 *    to draw water and chat at RusticVillageBarterStallAndWell3D, shoulder hoes into fields in the
 *    afternoon, and return to drafty thatched cottages at dusk to light cooking fires.
 */
export function assignSpecializedBuildingLifeWaypoints(npcRecord, settlementContext = {}) {
  if (!npcRecord || typeof npcRecord !== 'object') return null;
  if (Number(npcRecord.activeFloor ?? npcRecord.floorNumber ?? 0) > 0) {
    return null;
  }
  if (npcRecord.specializedBuildingBinding && !settlementContext.forceReassign) {
    return npcRecord.specializedBuildingBinding;
  }

  const occId = String(npcRecord.occupationId || npcRecord.roleId || 'farmer').trim().toLowerCase();
  const settlementId = String(settlementContext.settlementId || npcRecord.settlementId || 'settlement_default');
  const settlementScale = String(settlementContext.settlementScale || npcRecord.settlementScale || 'village').toLowerCase();
  const developmentTier = String(
    settlementContext.developmentTier || npcRecord.developmentTier || (settlementScale === 'village' ? 'underdeveloped' : 'semi_organic')
  ).toLowerCase();
  const centerPos = settlementContext.centerPos || npcRecord.worldPos || npcRecord.position || { x: 0, y: 6, z: 0 };

  const plan = _getOrPlanSettlementSpecializedBuildings({
    settlementId,
    settlementScale,
    developmentTier,
    polityId: settlementContext.polityId || npcRecord.polityId,
    centerPos,
  });

  const byId = new Map();
  for (const p of plan.placements) {
    byId.set(p.buildingId, p);
  }

  const hSeed = hashStringFNV1a(`${npcRecord.id || occId}::spec_bldg`);
  const slotIdx = Number.isFinite(Number(settlementContext.crowdIndex))
    ? Math.max(0, Math.floor(Number(settlementContext.crowdIndex)))
    : hSeed % 97;

  let dawnStop = null;
  let daytimeStop = null;
  let duskStop = null;
  let nightStop = null;
  let assignedRoleSummary = 'town_resident_patron';

  if (plan.urbanScale === NORMALIZED_URBAN_SCALES.SMALL_RUSTIC_HAMLET) {
    // Impoverished Remote Village: RusticVillageBarterStallAndWell3D + rocky fields + drafty thatched cottage hearth
    const rusticWell = byId.get('rustic_village_barter_stall_and_well') || plan.placements[0];
    if (rusticWell) {
      const isWellKeeper = slotIdx === 0 || occId === 'pack_donkey_peddler' || occId === 'merchant';
      dawnStop = _buildBuildingForecourtStop(rusticWell, slotIdx, {
        roleInVisit: isWellKeeper ? 'stall_keeper' : 'morning_well_drawer',
        arrivedRoutineStateId: 'dawn_rustic_well_draw_water_and_chat',
        arrivedPoseId: (slotIdx & 1) === 0 ? 'work_water_crops' : 'social_chat_gesture',
        schedulePosePresetId: 'push_cart',
        earlyBirdImmediate: true,
        activityLabelZh: isWellKeeper
          ? '清晨在村口破木棚小杂货摊摆开粗盐麻绳招呼打水村邻'
          : '清晨提木水桶到村口古石井摇辘轳打水与邻里闲聊',
      });

      if (isWellKeeper) {
        assignedRoleSummary = 'rustic_barter_stall_keeper';
        daytimeStop = _buildBuildingForecourtStop(rusticWell, slotIdx + 3, {
          roleInVisit: 'stall_keeper',
          arrivedRoutineStateId: 'day_rustic_barter_stall_tending',
          arrivedPoseId: 'tend_shop_abacus',
          schedulePosePresetId: 'merchant_hawk',
          activityLabelZh: '白昼守在村口破木棚小杂货摊以粗盐针线换取农户山货',
        });
      } else {
        assignedRoleSummary = 'impoverished_village_field_toiler';
        const fieldAng = ((slotIdx % 10) / 10) * Math.PI * 2 + 0.35;
        const fieldRad = 14.0 + (slotIdx % 4) * 3.5;
        const isWoodcutter = occId.includes('woodcutter');
        daytimeStop = Object.freeze({
          buildingId: rusticWell.buildingId,
          buildingClassName: rusticWell.className,
          buildingNameZh: '村外旱田垄沟与柴坡',
          roleInVisit: 'field_laborer',
          targetPos: Object.freeze({
            x: Number((Number(centerPos.x) + Math.cos(fieldAng) * fieldRad).toFixed(2)),
            y: Number((Number(centerPos.y ?? 6)).toFixed(2)),
            z: Number((Number(centerPos.z) + Math.sin(fieldAng) * fieldRad).toFixed(2)),
            anchorType: isWoodcutter ? 'woodpile_chopping_block' : 'farmland_furrow_plot',
            labelZh: isWoodcutter ? '村外林缘柴垛劈木桩' : '村外碎石旱田耕作垄沟',
          }),
          arrivedRoutineStateId: isWoodcutter ? 'day_village_chop_firewood' : 'day_village_hoe_stony_field',
          arrivedPoseId: isWoodcutter ? 'work_chop_firewood' : 'work_hoe_soil',
          transitRoutineStateId: 'walking_with_hoe_to_fields',
          transitPoseId: 'walk_natural_stride',
          schedulePosePresetId: 'push_cart',
          activityLabelZh: isWoodcutter
            ? '午后拎铁斧在村外柴坡劈柴捆扎干枝'
            : '午后扛铁锄下村外碎石旱田翻土除草理苗',
          isStationaryWork: true,
        });
      }

      const homeBase = npcRecord.homeAnchor || centerPos;
      duskStop = Object.freeze({
        buildingId: rusticWell.buildingId,
        buildingClassName: rusticWell.className,
        buildingNameZh: '村落漏风茅草屋灶台',
        roleInVisit: 'cottage_hearth_cook',
        startHour: 15.6,
        targetPos: Object.freeze({
          x: Number((Number(homeBase.x) + 0.8).toFixed(2)),
          y: Number((Number(homeBase.y ?? centerPos.y ?? 6)).toFixed(2)),
          z: Number((Number(homeBase.z) + 0.6).toFixed(2)),
          anchorType: 'drafty_thatched_cottage_hearth',
          labelZh: '漏风茅草屋土灶火塘',
        }),
        arrivedRoutineStateId: 'dusk_thatched_cottage_cook_simple_gruel',
        arrivedPoseId: (slotIdx & 1) === 0 ? 'work_stir_iron_pot' : 'warm_hands_by_fire',
        transitRoutineStateId: 'returning_to_thatched_cottage_at_dusk',
        transitPoseId: 'walk_natural_stride',
        schedulePosePresetId: 'tavern_bonfire_gather',
        activityLabelZh: '傍晚荷锄回漏风茅草屋生火添柴熬煮粗粮野菜稀粥',
        isStationaryWork: true,
      });
    }
  } else if (plan.urbanScale === NORMALIZED_URBAN_SCALES.MEDIUM_MARKET_TOWN) {
    // Medium Market Town: 6 Specialized Buildings (Florist, Carpentry, Coaching Post, Pet Shop, Armory, Material Yard)
    const florist = byId.get('blooming_florist_and_herb_garden_shop');
    const carpentry = byId.get('artisan_furniture_carpentry_hall');
    const coaching = byId.get('regional_coaching_post_and_stables');
    const petShop = byId.get('companion_pet_and_feed_emporium');
    const armory = byId.get('weapon_and_armory_guild_shop');
    const materials = byId.get('timber_stone_building_material_yard');

    const staffBucket = slotIdx % 12;
    if (florist && (staffBucket === 0 || occId === 'apothecary' || occId === 'florist_dyer')) {
      assignedRoleSummary = 'florist_shop_keeper';
      dawnStop = _buildBuildingForecourtStop(florist, slotIdx, {
        roleInVisit: 'resident_florist',
        arrivedRoutineStateId: 'dawn_florist_water_flower_barrels',
        arrivedPoseId: 'work_water_crops',
        schedulePosePresetId: 'pitch_awning',
        earlyBirdImmediate: true,
        activityLabelZh: '清晨提黄铜长嘴壶在芬芳鲜花铺门前浇灌缤纷花桶',
      });
      daytimeStop = _buildBuildingForecourtStop(florist, slotIdx + 1, {
        roleInVisit: 'resident_florist',
        arrivedRoutineStateId: 'day_florist_blend_botanical_dyes',
        arrivedPoseId: 'tend_shop_abacus',
        schedulePosePresetId: 'merchant_hawk',
        activityLabelZh: '白昼在芬芳鲜花与花艺染料铺修剪花束调制天然花草染膏',
      });
    } else if (carpentry && (staffBucket === 1 || occId === 'carpenter_cooper' || occId === 'guild_master_artisan')) {
      assignedRoleSummary = 'furniture_carpenter_artisan';
      daytimeStop = _buildBuildingForecourtStop(carpentry, slotIdx, {
        roleInVisit: 'resident_carpenter',
        arrivedRoutineStateId: 'day_carpenter_plane_mortise_furniture',
        arrivedPoseId: 'work_hammer_anvil',
        schedulePosePresetId: 'hammer_anvil',
        activityLabelZh: '白昼在巧匠木器家具行木马架前推刨木料打磨榫卯桌椅',
      });
    } else if (coaching && (staffBucket === 2 || occId === 'caravan_trader' || occId === 'pack_donkey_peddler')) {
      assignedRoleSummary = 'coaching_post_caravaneer';
      dawnStop = _buildBuildingForecourtStop(coaching, slotIdx, {
        roleInVisit: 'caravan_drover',
        arrivedRoutineStateId: 'dawn_coaching_post_water_pack_donkeys',
        arrivedPoseId: 'work_water_crops',
        schedulePosePresetId: 'herd_livestock',
        earlyBirdImmediate: true,
        activityLabelZh: '清晨牵驮驴进四方官道车马大驿站石槽饮水添草料',
      });
      daytimeStop = _buildBuildingForecourtStop(coaching, slotIdx + 2, {
        roleInVisit: 'caravan_drover',
        arrivedRoutineStateId: 'day_coaching_post_unload_caravan_packs',
        arrivedPoseId: 'carry_heavy_crate',
        schedulePosePresetId: 'push_cart',
        activityLabelZh: '白昼在四方官道车马大驿站卸下驮驴货包交验商路路引',
      });
    } else if (petShop && (staffBucket === 3 || occId === 'pet_shop_keeper')) {
      assignedRoleSummary = 'pet_emporium_caretaker';
      daytimeStop = _buildBuildingForecourtStop(petShop, slotIdx, {
        roleInVisit: 'pet_keeper',
        arrivedRoutineStateId: 'day_pet_shop_walk_and_feed_puppies',
        arrivedPoseId: 'crouch_pet_and_feed_animal',
        schedulePosePresetId: 'herd_livestock',
        activityLabelZh: '白昼在百兽萌宠与宠粮铺门前牵着幼犬溜达添喂肉干宠粮',
      });
    } else if (armory && (staffBucket === 4 || occId === 'blacksmith')) {
      assignedRoleSummary = 'armory_guild_smith';
      dawnStop = _buildBuildingForecourtStop(armory, slotIdx, {
        roleInVisit: 'armory_smith',
        arrivedRoutineStateId: 'dawn_armory_ignite_forge_bellows',
        arrivedPoseId: 'work_hammer_anvil',
        schedulePosePresetId: 'stoke_forge',
        earlyBirdImmediate: true,
        activityLabelZh: '清晨在百兵铁匠甲胄行拉动风箱生旺红炉备锻刀剑',
      });
      daytimeStop = _buildBuildingForecourtStop(armory, slotIdx + 1, {
        roleInVisit: 'armory_smith',
        arrivedRoutineStateId: 'day_armory_hammer_and_display_arms',
        arrivedPoseId: 'work_hammer_anvil',
        schedulePosePresetId: 'hammer_anvil',
        activityLabelZh: '白昼在百兵铁匠甲胄行抡锤锻打钢刃擦拭挂架锁子甲',
      });
    } else if (materials && (staffBucket === 5 || occId === 'stone_mason_yardman')) {
      assignedRoleSummary = 'building_material_yard_mason';
      daytimeStop = _buildBuildingForecourtStop(materials, slotIdx, {
        roleInVisit: 'material_mason',
        arrivedRoutineStateId: 'day_material_yard_haul_timber_stone',
        arrivedPoseId: 'carry_heavy_crate',
        schedulePosePresetId: 'push_cart',
        activityLabelZh: '白昼在木石砖瓦建材行搬运青石条砖与松木房梁',
      });
    } else {
      const townBuildings = [petShop, florist, carpentry, coaching, armory, materials].filter(Boolean);
      if (townBuildings.length > 0) {
        const dayChoice = townBuildings[slotIdx % townBuildings.length];
        const duskChoice = townBuildings[(slotIdx + 2) % townBuildings.length];
        if (dayChoice.buildingId === 'companion_pet_and_feed_emporium') {
          daytimeStop = _buildBuildingForecourtStop(dayChoice, slotIdx, {
            roleInVisit: 'pet_loving_citizen',
            arrivedRoutineStateId: 'day_citizen_walk_puppy_at_pet_shop',
            arrivedPoseId: 'crouch_pet_and_feed_animal',
            schedulePosePresetId: 'day_stroll',
            activityLabelZh: '白昼牵着自家小狗到百兽萌宠与宠粮铺门前嬉戏买磨牙饼',
          });
        } else if (dayChoice.buildingId === 'blooming_florist_and_herb_garden_shop') {
          dawnStop = _buildBuildingForecourtStop(dayChoice, slotIdx, {
            roleInVisit: 'morning_flower_buyer',
            arrivedRoutineStateId: 'dawn_citizen_admire_florist_barrels',
            arrivedPoseId: 'social_chat_gesture',
            schedulePosePresetId: 'day_stroll',
            activityLabelZh: '清晨路过芬芳鲜花铺驻足闻花香挑选带露插瓶鲜花',
          });
          daytimeStop = _buildBuildingForecourtStop(duskChoice, slotIdx + 1, {
            roleInVisit: 'town_customer',
            arrivedRoutineStateId: 'day_citizen_browse_town_guild_shop',
            arrivedPoseId: 'tend_shop_abacus',
            schedulePosePresetId: 'merchant_hawk',
            activityLabelZh: `白昼走访${duskChoice.nameZh}选购日常器物与工料`,
          });
        } else {
          daytimeStop = _buildBuildingForecourtStop(dayChoice, slotIdx, {
            roleInVisit: 'town_customer',
            arrivedRoutineStateId: 'day_citizen_browse_town_guild_shop',
            arrivedPoseId: occId.includes('guard') ? 'hold_lantern_patrol' : 'tend_shop_abacus',
            schedulePosePresetId: occId.includes('guard') ? 'guard_column_march' : 'merchant_hawk',
            activityLabelZh: occId.includes('guard')
              ? `白昼巡经${dayChoice.nameZh}查验街面治安与甲械库单`
              : `白昼到${dayChoice.nameZh}议价采买木器建材与行旅补给`,
          });
        }

        if (coaching && slotIdx % 3 === 0) {
          duskStop = _buildBuildingForecourtStop(coaching, slotIdx + 4, {
            roleInVisit: 'evening_post_visitor',
            startHour: 16.5,
            arrivedRoutineStateId: 'dusk_coaching_post_greet_arriving_caravan',
            arrivedPoseId: 'social_chat_gesture',
            schedulePosePresetId: 'tavern_bonfire_gather',
            activityLabelZh: '傍晚在四方官道车马大驿站迎候晚班驿马打听外邦商讯',
          });
        }
      }
    }
  } else {
    // Royal Capital / Major Citadel (CAPITAL_CITADEL): All 11 Capital + Market-Town Specialized Buildings!
    const prison = byId.get('royal_bastion_prison_dungeon');
    const auction = byId.get('grand_domed_auction_house');
    const boutique = byId.get('silk_brocade_fashion_boutique');
    const luthier = byId.get('master_luthier_instrument_conservatory');
    const banquet = byId.get('grand_three_story_banquet_restaurant');
    const armory = byId.get('weapon_and_armory_guild_shop');
    const materials = byId.get('timber_stone_building_material_yard');
    const florist = byId.get('blooming_florist_and_herb_garden_shop');
    const petShop = byId.get('companion_pet_and_feed_emporium');
    const carpentry = byId.get('artisan_furniture_carpentry_hall');
    const coaching = byId.get('regional_coaching_post_and_stables');

    const isGuard = occId.includes('guard') || occId.includes('patrol') || occId.includes('justiciar');
    const isBard = occId.includes('minstrel') || occId.includes('luthier');
    const isNobleOrMagnate =
      occId === 'noble_magnate' ||
      occId === 'velvet_noble_gentleman' ||
      occId === 'promenade_noble' ||
      occId === 'greysail_freeport_magnate' ||
      occId === 'auction_connoisseur_noble';

    // Deterministic coverage across all 11 capital buildings!
    const capBucket = slotIdx % 16;

    if (prison && (capBucket === 0 || (isGuard && capBucket % 2 === 0))) {
      assignedRoleSummary = 'royal_prison_escort_guard';
      daytimeStop = _buildBuildingForecourtStop(prison, slotIdx, {
        roleInVisit: 'prison_escort_guard',
        arrivedRoutineStateId: 'day_guard_escort_pickpocket_past_prison',
        arrivedPoseId: 'walk_natural_stride',
        schedulePosePresetId: 'guard_column_march',
        isStationaryWork: false,
        activityLabelZh: '白昼披甲押送街头扒手经过王城铁栅治安牢狱交接铁锁押票',
      });
      duskStop = armory
        ? _buildBuildingForecourtStop(armory, slotIdx + 2, {
            roleInVisit: 'guard_armory_inspection',
            startHour: 16.8,
            arrivedRoutineStateId: 'dusk_guard_inspect_armory_racks',
            arrivedPoseId: 'hold_lantern_patrol',
            schedulePosePresetId: 'lantern_night_watch',
            activityLabelZh: '黄昏巡经百兵铁匠甲胄行核验城防制式戟刃与夜巡火油',
          })
        : null;
      nightStop = Object.freeze({
        buildingId: prison.buildingId,
        buildingClassName: prison.className,
        activityLabelZh: '深夜提防风暖灯在王城铁栅治安牢狱外墙铁门值守夜巡',
      });
    } else if (luthier && (capBucket === 1 || isBard)) {
      assignedRoleSummary = 'conservatory_luthier_minstrel';
      daytimeStop = _buildBuildingForecourtStop(luthier, slotIdx, {
        roleInVisit: 'bard_apprentice_tester',
        arrivedRoutineStateId: 'day_luthier_conservatory_test_lute',
        arrivedPoseId: 'play_lute_strum',
        schedulePosePresetId: 'bard_strum_lute',
        activityLabelZh: '白昼在天籁珍奇乐器坊雕花窗前试弹雪松鲁特琴校准弦音',
      });
      if (banquet) {
        duskStop = _buildBuildingForecourtStop(banquet, slotIdx + 1, {
          roleInVisit: 'banquet_stage_minstrel',
          startHour: 16.4,
          arrivedRoutineStateId: 'dusk_banquet_restaurant_lute_performance',
          arrivedPoseId: 'play_lute_strum',
          schedulePosePresetId: 'bard_strum_lute',
          activityLabelZh: '黄昏登临三层飞檐迎宾大酒楼曲台为满座宾客弹唱长歌',
        });
      }
    } else if (capBucket === 5 && florist) {
      assignedRoleSummary = 'capital_florist_keeper';
      dawnStop = _buildBuildingForecourtStop(florist, slotIdx, {
        roleInVisit: 'resident_florist',
        arrivedRoutineStateId: 'dawn_florist_water_flower_barrels',
        arrivedPoseId: 'work_water_crops',
        schedulePosePresetId: 'pitch_awning',
        earlyBirdImmediate: true,
        activityLabelZh: '清晨提黄铜水壶在芬芳鲜花与花艺染料铺门前浇灌五彩花桶',
      });
      daytimeStop = _buildBuildingForecourtStop(florist, slotIdx + 1, {
        roleInVisit: 'resident_florist',
        arrivedRoutineStateId: 'day_florist_blend_botanical_dyes',
        arrivedPoseId: 'tend_shop_abacus',
        schedulePosePresetId: 'merchant_hawk',
        activityLabelZh: '白昼在芬芳鲜花与花艺染料铺包扎花束并研磨植物染布色膏',
      });
    } else if (capBucket === 6 && petShop) {
      assignedRoleSummary = 'capital_pet_emporium_keeper';
      daytimeStop = _buildBuildingForecourtStop(petShop, slotIdx, {
        roleInVisit: 'pet_loving_citizen',
        arrivedRoutineStateId: 'day_pet_shop_walk_and_feed_puppies',
        arrivedPoseId: 'crouch_pet_and_feed_animal',
        schedulePosePresetId: 'herd_livestock',
        activityLabelZh: '白昼牵着小狗在百兽萌宠与宠粮铺门前散步喂食鲜肉宠粮',
      });
      if (banquet) {
        duskStop = _buildBuildingForecourtStop(banquet, slotIdx + 2, {
          roleInVisit: 'banquet_diner',
          startHour: 17.0,
          arrivedRoutineStateId: 'dusk_banquet_restaurant_dine_and_listen',
          arrivedPoseId: 'drink_mug_toast',
          schedulePosePresetId: 'tavern_bonfire_gather',
          activityLabelZh: '傍晚收铺后去三层飞檐迎宾大酒楼一楼堂座喝麦酒听曲',
        });
      }
    } else if (capBucket === 7 && carpentry) {
      assignedRoleSummary = 'capital_carpentry_artisan';
      daytimeStop = _buildBuildingForecourtStop(carpentry, slotIdx, {
        roleInVisit: 'resident_carpenter',
        arrivedRoutineStateId: 'day_carpenter_plane_mortise_furniture',
        arrivedPoseId: 'work_hammer_anvil',
        schedulePosePresetId: 'hammer_anvil',
        activityLabelZh: '白昼在巧匠木器家具行推刨铁橡木板精修雕花橱柜',
      });
    } else if (capBucket === 8 && materials) {
      assignedRoleSummary = 'capital_material_yard_mason';
      daytimeStop = _buildBuildingForecourtStop(materials, slotIdx, {
        roleInVisit: 'material_mason',
        arrivedRoutineStateId: 'day_material_yard_haul_timber_stone',
        arrivedPoseId: 'carry_heavy_crate',
        schedulePosePresetId: 'push_cart',
        activityLabelZh: '白昼在木石砖瓦建材行清点王都修缮条石与琉璃脊瓦',
      });
    } else if (capBucket === 9 && armory) {
      assignedRoleSummary = 'capital_armory_master_smith';
      daytimeStop = _buildBuildingForecourtStop(armory, slotIdx, {
        roleInVisit: 'armory_smith',
        arrivedRoutineStateId: 'day_armory_hammer_and_display_arms',
        arrivedPoseId: 'work_hammer_anvil',
        schedulePosePresetId: 'hammer_anvil',
        activityLabelZh: '白昼在百兵铁匠甲胄行锤锻精钢剑坯整备骑士胸甲',
      });
    } else if (capBucket === 10 && coaching) {
      assignedRoleSummary = 'capital_coaching_post_trader';
      daytimeStop = _buildBuildingForecourtStop(coaching, slotIdx, {
        roleInVisit: 'caravan_drover',
        arrivedRoutineStateId: 'day_coaching_post_unload_caravan_packs',
        arrivedPoseId: 'tend_shop_abacus',
        schedulePosePresetId: 'merchant_hawk',
        activityLabelZh: '白昼牵商队驮马进入四方官道车马大驿站饮水卸货换乘车驾',
      });
    } else if (isNobleOrMagnate || capBucket === 2 || capBucket === 3 || capBucket === 4) {
      assignedRoleSummary = 'capital_patrician_connoisseur';
      if (florist && (slotIdx & 1) === 0) {
        dawnStop = _buildBuildingForecourtStop(florist, slotIdx, {
          roleInVisit: 'noble_floral_patron',
          arrivedRoutineStateId: 'dawn_noble_pick_morning_cut_flowers',
          arrivedPoseId: 'social_chat_gesture',
          schedulePosePresetId: 'day_stroll',
          activityLabelZh: '清晨漫步至芬芳鲜花铺预订府邸晨宴瓶插鲜花',
        });
      }
      if (boutique) {
        daytimeStop = _buildBuildingForecourtStop(boutique, slotIdx, {
          roleInVisit: 'fashion_boutique_patron',
          arrivedRoutineStateId: 'day_boutique_select_silk_brocades',
          arrivedPoseId: 'tend_shop_abacus',
          schedulePosePresetId: 'merchant_hawk',
          activityLabelZh: '白昼步入锦绣绸缎成衣庄挑选新到云锦绸缎量身试穿礼服',
        });
      }
      const duskVenueChoices = [auction, banquet, boutique].filter(Boolean);
      const duskVenue = duskVenueChoices[slotIdx % Math.max(1, duskVenueChoices.length)];
      if (duskVenue) {
        if (duskVenue.buildingId === 'grand_domed_auction_house') {
          duskStop = _buildBuildingForecourtStop(duskVenue, slotIdx + 3, {
            roleInVisit: 'auction_vip_bidder',
            startHour: 16.2,
            arrivedRoutineStateId: 'dusk_auction_house_inspect_and_bid',
            arrivedPoseId: 'tend_shop_abacus',
            schedulePosePresetId: 'merchant_hawk',
            activityLabelZh: '黄昏与富商贵族结伴步入皇家八角穹顶大拍卖行看货举牌竞拍',
          });
        } else if (duskVenue.buildingId === 'grand_three_story_banquet_restaurant') {
          duskStop = _buildBuildingForecourtStop(duskVenue, slotIdx + 3, {
            roleInVisit: 'banquet_vip_diner',
            startHour: 16.4,
            arrivedRoutineStateId: 'dusk_banquet_restaurant_dine_and_listen',
            arrivedPoseId: (slotIdx & 1) === 0 ? 'drink_mug_toast' : 'eat_bowl_with_spoon',
            schedulePosePresetId: 'tavern_bonfire_gather',
            activityLabelZh: '黄昏结伴登临三层飞檐迎宾大酒楼包厢宴饮品酒听鲁特琴曲',
          });
        } else {
          duskStop = _buildBuildingForecourtStop(duskVenue, slotIdx + 3, {
            roleInVisit: 'evening_brocade_patron',
            startHour: 16.3,
            arrivedRoutineStateId: 'dusk_boutique_pick_evening_brocade',
            arrivedPoseId: 'social_chat_gesture',
            schedulePosePresetId: 'day_stroll',
            activityLabelZh: '黄昏结伴走进锦绣绸缎成衣庄灯下品鉴夜宴丝绒披风与金线锦缎',
          });
        }
      }
    } else {
      const allCap = plan.placements;
      if (allCap.length > 0) {
        const dayVenue = allCap[slotIdx % allCap.length];
        const evePool = [banquet, auction, boutique, luthier].filter(Boolean);
        const eveVenue = evePool.length > 0 ? evePool[slotIdx % evePool.length] : allCap[(slotIdx + 3) % allCap.length];

        daytimeStop = _buildBuildingForecourtStop(dayVenue, slotIdx, {
          roleInVisit: 'capital_citizen_visitor',
          arrivedRoutineStateId:
            dayVenue.buildingId === 'master_luthier_instrument_conservatory'
              ? 'day_luthier_conservatory_test_lute'
              : dayVenue.buildingId === 'companion_pet_and_feed_emporium'
                ? 'day_pet_shop_walk_and_feed_puppies'
                : 'day_capital_citizen_visit_specialized_venue',
          arrivedPoseId:
            dayVenue.buildingId === 'master_luthier_instrument_conservatory'
              ? 'play_lute_strum'
              : dayVenue.buildingId === 'companion_pet_and_feed_emporium'
                ? 'crouch_pet_and_feed_animal'
                : 'tend_shop_abacus',
          schedulePosePresetId:
            dayVenue.buildingId === 'master_luthier_instrument_conservatory' ? 'bard_strum_lute' : 'day_stroll',
          activityLabelZh: `白昼走访王都${dayVenue.nameZh}选购风物与邻里交谈`,
        });

        if (eveVenue) {
          duskStop = _buildBuildingForecourtStop(eveVenue, slotIdx + 5, {
            roleInVisit: 'capital_evening_patron',
            startHour: 16.6,
            arrivedRoutineStateId:
              eveVenue.buildingId === 'grand_three_story_banquet_restaurant'
                ? 'dusk_banquet_restaurant_dine_and_listen'
                : 'dusk_capital_evening_promenade_visit',
            arrivedPoseId:
              eveVenue.buildingId === 'grand_three_story_banquet_restaurant'
                ? 'drink_mug_toast'
                : 'social_chat_gesture',
            schedulePosePresetId: 'tavern_bonfire_gather',
            activityLabelZh: `黄昏与街坊好友结伴前往${eveVenue.nameZh}夜游消遣`,
          });
        }
      }
    }
  }

  const visitedBuildingIds = [];
  const visitedBuildingClasses = [];
  for (const st of [dawnStop, daytimeStop, duskStop, nightStop]) {
    if (!st) continue;
    if (st.buildingId && !visitedBuildingIds.includes(st.buildingId)) {
      visitedBuildingIds.push(st.buildingId);
    }
    if (st.buildingClassName && !visitedBuildingClasses.includes(st.buildingClassName)) {
      visitedBuildingClasses.push(st.buildingClassName);
    }
  }

  const primaryStop = daytimeStop || duskStop || dawnStop;
  if (daytimeStop?.targetPos && !settlementContext.preserveCustomAnchors) {
    npcRecord.workAnchor = {
      ...daytimeStop.targetPos,
      floorNumber: 0,
      stationType: daytimeStop.targetPos.anchorType,
    };
  }
  if (duskStop?.targetPos && !settlementContext.preserveCustomAnchors) {
    npcRecord.leisureAnchor = {
      ...duskStop.targetPos,
      floorNumber: 0,
    };
  }

  const binding = Object.freeze({
    settlementId,
    urbanScale: plan.urbanScale,
    availableSpecializedBuildingIds: Object.freeze([...plan.buildingIds]),
    assignedRoleSummary,
    primaryBuildingId: primaryStop?.buildingId || null,
    primaryBuildingClass: primaryStop?.buildingClassName || null,
    primaryBuildingNameZh: primaryStop?.buildingNameZh || null,
    dawnStop,
    daytimeStop,
    duskStop,
    nightStop,
    visitedBuildingIds: Object.freeze(visitedBuildingIds),
    visitedBuildingClasses: Object.freeze(visitedBuildingClasses),
  });

  npcRecord.specializedBuildingBinding = binding;

  if (npcRecord.lifePersona) {
    npcRecord.lifePersona.specializedBuildingSchedule = binding;
    npcRecord.lifePersona.visitedSpecializedBuildingIds = [...visitedBuildingIds];
    if (daytimeStop?.targetPos) {
      npcRecord.lifePersona.workPos = Object.freeze({ ...daytimeStop.targetPos });
    }
    if (duskStop?.targetPos) {
      npcRecord.lifePersona.leisurePos = Object.freeze({ ...duskStop.targetPos });
    }
  }

  return binding;
}

export { propagateNeighborhoodWordOfMouth };

export function ensureNpcCausalLifeBindings(npcRecord, options = {}) {
  if (!npcRecord || typeof npcRecord !== 'object') return npcRecord;
  const occId = String(npcRecord.occupationId || npcRecord.roleId || 'farmer').toLowerCase();
  const activeFloor = Number(options.activeFloor ?? npcRecord.activeFloor ?? npcRecord.floorNumber ?? 0);
  npcRecord.activeFloor = activeFloor;
  npcRecord.floorNumber = activeFloor;
  const socioProfile = resolveNpcSocioeconomicAttireProfile(
    occId,
    npcRecord.developmentTier || options.developmentTier || 'semi_organic',
    npcRecord.settlementScale || options.settlementScale || 'village',
    npcRecord.settlementId || options.settlementId || ''
  );
  npcRecord.socioeconomicAttire = socioProfile;
  npcRecord.attireTier = socioProfile.attireTier;
  npcRecord.attireConditionTier = socioProfile.attireTier;

  const basePos = npcRecord.worldPos || npcRecord.position || options.centerPos || { x: 0, y: 6, z: 0 };
  const center = options.centerPos || basePos;
  const hHash = hashStringFNV1a(npcRecord.id || npcRecord.name || occId);
  const ang = ((hHash % 360) * Math.PI) / 180;

  const wsSpec = _OCCUPATION_TO_WORKSTATION_SPEC[occId] || {
    stationType: `workstation_${occId}`,
    labelZh: `${npcRecord.occupationNameZh || '市井'}白昼劳作工位`,
  };

  if (!npcRecord.workAnchor) {
    npcRecord.workAnchor = options.workAnchor
      ? { ...options.workAnchor, floorNumber: activeFloor }
      : {
          x: Number(basePos.x.toFixed(2)),
          y: Number(basePos.y.toFixed(2)),
          z: Number(basePos.z.toFixed(2)),
          floorNumber: activeFloor,
          stationType: wsSpec.stationType,
          anchorType: wsSpec.stationType,
          labelZh: wsSpec.labelZh,
        };
  }

  if (!npcRecord.homeAnchor) {
    const homeDist = 7.5 + (hHash % 5) * 2.1;
    npcRecord.homeAnchor = options.homeAnchor
      ? { ...options.homeAnchor, floorNumber: activeFloor }
      : {
          x: Number((Number(center.x) + Math.cos(ang + 2.2) * homeDist).toFixed(2)),
          y: Number(basePos.y.toFixed(2)),
          z: Number((Number(center.z) + Math.sin(ang + 2.2) * homeDist).toFixed(2)),
          floorNumber: activeFloor,
          anchorType: activeFloor > 0 ? 'subterranean_stone_bunk' : 'dwelling_cottage_bed',
          labelZh: `${npcRecord.name || '居民'}归属民居卧榻`,
        };
  }

  if (!npcRecord.leisureAnchor) {
    npcRecord.leisureAnchor = options.leisureAnchor
      ? { ...options.leisureAnchor, floorNumber: activeFloor }
      : {
          x: Number((Number(center.x) + 4.8 + ((hHash % 3) - 1) * 0.9).toFixed(2)),
          y: Number(basePos.y.toFixed(2)),
          z: Number((Number(center.z) + 3.6 + (((hHash >> 2) % 3) - 1) * 0.9).toFixed(2)),
          floorNumber: activeFloor,
          anchorType: activeFloor > 0 ? 'subterranean_stone_hearth' : 'tavern_or_bonfire_bench',
          labelZh: activeFloor > 0 ? '地下暗河集市地热石灶旁' : '临河酒馆与街心篝火木桌',
        };
  }

  if (!npcRecord.shelterAnchor) {
    const isHarbor = String(npcRecord.settlementId || '').includes('port') || occId.includes('harbor') || occId === 'fisher';
    npcRecord.shelterAnchor = options.shelterAnchor
      ? { ...options.shelterAnchor, floorNumber: activeFloor }
      : {
          x: Number((npcRecord.workAnchor.x + Math.cos(ang + 0.9) * 2.6).toFixed(2)),
          y: Number(basePos.y.toFixed(2)),
          z: Number((npcRecord.workAnchor.z + Math.sin(ang + 0.9) * 2.6).toFixed(2)),
          floorNumber: activeFloor,
          anchorType:
            activeFloor > 0
              ? 'underdark_stone_arch_eaves'
              : isHarbor
                ? 'harbor_boathouse_eaves'
                : 'arcade_or_tea_shed_eaves',
          labelZh:
            activeFloor > 0
              ? '地下石拱廊檐下'
              : isHarbor
                ? '海港船棚宽木檐下'
                : '街口骑楼与茶棚屋檐下',
        };
  }

  // Bind on-site commercial / dockmaster / lease-steward / hireling metadata
  const interactMeta = _OCCUPATION_TO_INTERACTION_MAPPING[occId] || null;
  if (options.onSiteInteractionRole || interactMeta) {
    npcRecord.onSiteInteractionRole = options.onSiteInteractionRole || interactMeta?.role || null;
    npcRecord.physicalMerchantArchetypeId = interactMeta?.merchantArch || null;
    if (
      options.merchantId ||
      (npcRecord.onSiteInteractionRole && npcRecord.onSiteInteractionRole !== 'hireable_npc_worker')
    ) {
      npcRecord.merchantId = String(
        options.merchantId ||
          npcRecord.merchantId ||
          `merchant_${npcRecord.settlementId || 'world'}_${occId}_${npcRecord.id}`
      );
    }
    if (
      occId === 'hireable_shop_hand' ||
      occId === 'baker' ||
      occId === 'tavern_chef' ||
      occId === 'blacksmith' ||
      occId === 'apothecary'
    ) {
      npcRecord.isHireableForLeasedPremises = true;
    }
  }

  // Create linked NpcLifePersona for NpcDailyLifeRoutineDirector
  if (!npcRecord.lifePersona) {
    const mappedLifeOcc = _OCCUPATION_TO_LIFE_AI_ROLE[occId] || (NPC_LIFE_OCCUPATION_CATALOG[occId] ? occId : 'farmer');
    const zoneType =
      activeFloor > 0
        ? 'subterranean'
        : String(npcRecord.settlementId || '').includes('port') || occId.includes('harbor') || occId === 'fisher'
          ? 'harbor'
          : occId === 'pack_donkey_peddler'
            ? 'roadside'
            : 'town';
    npcRecord.lifePersona = new NpcLifePersona({
      npcId: npcRecord.id,
      nameZh: npcRecord.name || npcRecord.nameZh || '街坊居民',
      occupationId: mappedLifeOcc,
      settlementId: npcRecord.settlementId || 'sunbend_haven',
      settlementZoneType: zoneType,
      originPos: { x: Number(center.x || 0), y: Number(basePos.y || 0), z: Number(center.z || 0) },
      homePos: npcRecord.homeAnchor,
      workPos: npcRecord.workAnchor,
      leisurePos: npcRecord.leisureAnchor,
      shelterPos: npcRecord.shelterAnchor,
      patrolWaypoints: npcRecord.patrolWaypoints || undefined,
    });
  }

  // V19 R7-06: Ensure 7-Slot Socioeconomic x 9-Polity Wardrobe Loadout & 12 Specialized Building Life Waypoints
  resolveNpcAuthenticV19WardrobeLoadout(npcRecord, options);
  if (activeFloor === 0) {
    assignSpecializedBuildingLifeWaypoints(npcRecord, {
      ...options,
      centerPos: center,
      preserveCustomAnchors: Boolean(options.workAnchor || options.leisureAnchor),
    });
  }

  return npcRecord;
}

const _LIVE_INTERACTIVE_NPCS_REGISTRY = new Map();

export function registerLiveInteractiveNpc(npcRecord) {
  if (!npcRecord || typeof npcRecord !== 'object' || npcRecord.isHostile) return false;
  if (!npcRecord.onSiteInteractionRole && !npcRecord.merchantId && !npcRecord.isHireableForLeasedPremises) {
    return false;
  }
  const key = String(npcRecord.id || npcRecord.npcId || npcRecord.merchantId || '');
  if (!key) return false;
  _LIVE_INTERACTIVE_NPCS_REGISTRY.set(key, npcRecord);
  return true;
}

export function clearLiveInteractiveNpcRegistry() {
  _LIVE_INTERACTIVE_NPCS_REGISTRY.clear();
}

export function getRegisteredInteractiveLiveNpcs() {
  return Array.from(_LIVE_INTERACTIVE_NPCS_REGISTRY.values());
}

/**
 * Spatial On-Site Interactive NPC Query (`findNearestInteractiveLiveNpc`):
 * Locates the nearest live merchant, roving donkey peddler, blacksmith repairer, harbor dockmaster,
 * leasable-premises property steward, subterranean Myconid/scavenger trader, or hireable worker
 * physically standing/walking within `radiusM` (e.g. `<= 3.8m`) on `activeFloor`!
 */
export function findNearestInteractiveLiveNpc(
  worldX,
  worldZ,
  radiusM = 3.8,
  activeFloor = 0,
  options = {}
) {
  const qx = Number(worldX);
  const qz = Number(worldZ);
  const maxR = Math.max(0.1, Number(radiusM) || 3.8);
  const targetFloor = Math.round(Number(activeFloor ?? 0));
  if (!Number.isFinite(qx) || !Number.isFinite(qz)) return null;

  const pool = Array.isArray(options.candidates)
    ? options.candidates
    : Array.from(_LIVE_INTERACTIVE_NPCS_REGISTRY.values());

  let bestNpc = null;
  let bestDist = Infinity;

  for (let i = 0; i < pool.length; i++) {
    const npc = pool[i];
    if (!npc || npc.isHostile) continue;
    if (!npc.onSiteInteractionRole && !npc.merchantId && !npc.isHireableForLeasedPremises) continue;
    if (options.roleFilter && npc.onSiteInteractionRole !== options.roleFilter) continue;

    const npcFloor = Math.round(Number(npc.activeFloor ?? npc.floorNumber ?? 0));
    if (npcFloor !== targetFloor) continue;

    const pos = npc.worldPos || npc.position || npc;
    const nx = Number(pos.x);
    const nz = Number(pos.z);
    if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;

    const d = Math.hypot(nx - qx, nz - qz);
    if (d <= maxR && d < bestDist) {
      bestDist = d;
      bestNpc = npc;
    }
  }

  if (!bestNpc) return null;
  const bPos = bestNpc.worldPos || bestNpc.position;
  return {
    npcId: bestNpc.id,
    nameZh: bestNpc.name || bestNpc.nameZh,
    titleZh: bestNpc.title || bestNpc.occupationNameZh,
    occupationId: bestNpc.occupationId,
    onSiteInteractionRole: bestNpc.onSiteInteractionRole,
    merchantId: bestNpc.merchantId || null,
    physicalMerchantArchetypeId: bestNpc.physicalMerchantArchetypeId || null,
    isHireableForLeasedPremises: Boolean(bestNpc.isHireableForLeasedPremises),
    attireTier: bestNpc.attireTier || null,
    activeFloor: Math.round(Number(bestNpc.activeFloor ?? bestNpc.floorNumber ?? 0)),
    distanceMeters: Number(bestDist.toFixed(3)),
    distanceM: Number(bestDist.toFixed(3)),
    worldPos: { x: Number(bPos.x), y: Number(bPos.y ?? 0), z: Number(bPos.z) },
    currentRoutineStateId:
      bestNpc.currentRoutineStateId ||
      bestNpc.liveRoutineSnapshot?.routineStateId ||
      bestNpc.scheduleState?.activityId ||
      'working_at_station',
    currentActionPoseId:
      bestNpc.mesh?.userData?.activeV19ActionPoseId ||
      resolveV19ActionStateForSchedule(bestNpc.scheduleState || {}, bestNpc),
    isSleepingIndoors: Boolean(bestNpc.isIndoorsRest || bestNpc.liveRoutineSnapshot?.isAsleepInBed),
    npc: bestNpc,
  };
}

/**
 * Instantiates a complete, live-updating 3D NPC community across any of the 4 canonical environments:
 *   1) `'prosperous_royal_capital'` (富庶王都：绸缎大商贾贵族、街面杂货铺、铁匠炉、面包坊、招租房产管事、巡城卫兵)
 *   2) `'impoverished_frontier_village'` (偏远破败边村：粗麻补丁斗笠草鞋农夫、樵夫、牧羊人、牵驴行脚货郎、木矛更夫)
 *   3) `'coastal_fishing_harbor'` (沿海渔港：港务官、粗麻草帽老渔夫、鱼贩船具商、临海酒馆厨娘)
 *   4) `'underdark_river_bazaar'` (地下二层暗河集市：补丁拾荒商贩、蕈人以物易物使者、孢田看护者、深脉铁匠，`activeFloor: 2`)
 */
export function generateLivingSettlementScene3D(options = {}) {
  const presetKey = String(options.scenePreset || options.preset || 'prosperous_royal_capital').toLowerCase();
  const seed = String(options.seed || `v19_scene_${presetKey}`);
  const instantiateMeshes = options.instantiateMeshes !== false;

  const PRESETS = {
    prosperous_royal_capital: {
      settlementId: 'anchor_high_town',
      settlementNameZh: '鸦冠富庶王都内城',
      settlementScale: 'grand_city',
      developmentTier: 'high_planned',
      activeFloor: 0,
      origin: { x: 168.0, y: 7.0, z: -96.0 },
      roster: [
        { role: 'noble_magnate', wx: 3.5, wz: -3.0, stationType: 'royal_chamber_arcade' },
        { role: 'merchant', wx: -5.5, wz: 4.5, stationType: 'general_store_counter' },
        { role: 'blacksmith', wx: 8.5, wz: 5.0, stationType: 'blacksmith_anvil_forge' },
        { role: 'baker', wx: -8.0, wz: -4.5, stationType: 'bakery_brick_oven' },
        { role: 'premises_property_steward', wx: 5.5, wz: 7.5, stationType: 'leasable_premises_signboard' },
        { role: 'innkeeper', wx: -3.5, wz: 8.5, stationType: 'tavern_oak_bar_counter' },
        { role: 'hireable_shop_hand', wx: -1.5, wz: 5.2, stationType: 'market_hireling_bench' },
        { role: 'silver_royal_guard', wx: 0.0, wz: -9.0, stationType: 'city_gate_patrol' },
      ],
    },
    impoverished_frontier_village: {
      settlementId: 'frontier_ashbrook_hamlet',
      settlementNameZh: '灰溪偏远破败边村',
      settlementScale: 'village',
      developmentTier: 'underdeveloped',
      activeFloor: 0,
      origin: { x: -410.0, y: 6.4, z: 220.0 },
      roster: [
        { role: 'burlap_straw_farmer', wx: -4.5, wz: -3.5, stationType: 'farmland_furrow_plot' },
        { role: 'burlap_straw_farmer', wx: -2.0, wz: -5.0, stationType: 'farmland_furrow_plot' },
        { role: 'firewood_woodcutter', wx: 5.5, wz: -3.0, stationType: 'woodpile_chopping_block' },
        { role: 'village_shepherd', wx: 7.0, wz: 4.0, stationType: 'hillside_sheep_pen' },
        { role: 'pack_donkey_peddler', wx: 1.5, wz: 3.5, stationType: 'highway_peddler_circuit', withPackDonkey: true },
        { role: 'wooden_spear_militia', wx: -6.0, wz: 5.5, stationType: 'village_night_watch_route' },
      ],
    },
    medium_market_town: {
      settlementId: 'sunbend_market_town',
      settlementNameZh: '晴湾繁华中型集镇',
      settlementScale: 'market_town',
      developmentTier: 'semi_organic',
      activeFloor: 0,
      origin: { x: 42.0, y: 6.5, z: 64.0 },
      roster: [
        { role: 'apothecary', wx: -4.5, wz: 3.5, stationType: 'apothecary_herb_counter' },
        { role: 'blacksmith', wx: 6.0, wz: 4.5, stationType: 'blacksmith_anvil_forge' },
        { role: 'caravan_trader', wx: -7.5, wz: -3.5, stationType: 'waystation_caravan_yard', withPackDonkey: true },
        { role: 'merchant', wx: 3.5, wz: -4.5, stationType: 'general_store_counter' },
        { role: 'innkeeper', wx: -1.5, wz: 6.5, stationType: 'tavern_oak_bar_counter' },
        { role: 'garrison_guard', wx: 0.0, wz: -7.5, stationType: 'city_gate_patrol' },
      ],
    },
    coastal_fishing_harbor: {
      settlementId: 'settlement_greyhaven_port',
      settlementNameZh: '灰港沿海渔港码头',
      settlementScale: 'market_town',
      developmentTier: 'semi_organic',
      activeFloor: 0,
      origin: { x: -52.0, y: 3.5, z: 256.0 },
      roster: [
        { role: 'harbor_dockmaster', wx: 0.0, wz: 4.0, stationType: 'harbor_dockmaster_pier' },
        { role: 'fisher', wx: -4.5, wz: 5.5, stationType: 'harbor_dockmaster_pier' },
        { role: 'fisher', wx: 4.2, wz: 5.8, stationType: 'harbor_dockmaster_pier' },
        { role: 'merchant', wx: -6.0, wz: -2.5, stationType: 'harbor_fishmonger_stall', onSiteInteractionRole: 'harbor_fishmonger' },
        { role: 'tavern_chef', wx: 5.5, wz: -3.5, stationType: 'tavern_hearth_cauldron' },
        { role: 'premises_property_steward', wx: -2.5, wz: -5.5, stationType: 'leasable_premises_signboard' },
      ],
    },
    underdark_river_bazaar: {
      settlementId: 'settlement_myconid_grotto',
      settlementNameZh: '地下二层暗河荧光集市',
      settlementScale: 'village',
      developmentTier: 'underdeveloped',
      activeFloor: 2,
      origin: { x: 1840.0, y: -92.0, z: 1820.0 },
      roster: [
        { role: 'underdark_river_scavenger', wx: -3.5, wz: -2.5, stationType: 'underdark_river_bazaar_stall' },
        { role: 'underdark_myconid_barter_envoy', wx: 2.5, wz: 2.0, stationType: 'underdark_myconid_spore_ring' },
        { role: 'spore_keeper', wx: 5.5, wz: -2.0, stationType: 'underdark_myconid_spore_ring' },
        { role: 'blacksmith', wx: -6.0, wz: 4.0, stationType: 'blacksmith_anvil_forge' },
        { role: 'apothecary', wx: 0.5, wz: -5.5, stationType: 'apothecary_herb_counter' },
      ],
    },
  };

  const cfg = PRESETS[presetKey] || PRESETS.prosperous_royal_capital;
  const origin = options.originPos || cfg.origin;
  const activeFloor = Number(options.activeFloor ?? cfg.activeFloor ?? 0);
  const sceneGroup = new THREE.Group();
  sceneGroup.name = `LivingCommunity_${cfg.settlementId}_F${activeFloor}`;

  const npcs = [];
  const companionAnimals = [];
  const placedActors = [];

  const _toSafeAnchor = (rawPos) => {
    if (activeFloor > 0) return rawPos;
    const safe = resolveSafeActorSpawnPosition(rawPos.x, rawPos.z, {
      radius: HUMANOID_CAPSULE_RADIUS_M,
      seed: `${seed}::anchor`,
    });
    return {
      ...rawPos,
      x: Number(safe.x.toFixed(2)),
      y: Number(safe.y.toFixed(2)),
      z: Number(safe.z.toFixed(2)),
    };
  };

  for (let i = 0; i < cfg.roster.length; i++) {
    const slot = cfg.roster[i];
    const workPos = _toSafeAnchor({
      x: Number((origin.x + slot.wx).toFixed(2)),
      y: Number(origin.y),
      z: Number((origin.z + slot.wz).toFixed(2)),
      floorNumber: activeFloor,
      stationType: slot.stationType,
      anchorType: slot.stationType,
      labelZh: `${slot.stationType}_工位`,
    });
    const homePos = _toSafeAnchor({
      x: Number((origin.x + slot.wx * 1.35 + (i % 2 === 0 ? 3.8 : -3.8)).toFixed(2)),
      y: Number(origin.y),
      z: Number((origin.z + slot.wz * 1.35 + (i < 3 ? -4.2 : 4.2)).toFixed(2)),
      floorNumber: activeFloor,
      anchorType: activeFloor > 0 ? 'subterranean_stone_bunk' : 'dwelling_cottage_bed',
      labelZh: `${cfg.settlementNameZh}民居床铺_${i + 1}`,
    });
    const leisurePos = _toSafeAnchor({
      x: Number((origin.x + 2.2 + ((i % 3) - 1) * 1.65).toFixed(2)),
      y: Number(origin.y),
      z: Number((origin.z + 2.2 + (Math.floor(i / 3) - 1) * 1.65).toFixed(2)),
      floorNumber: activeFloor,
      anchorType: activeFloor > 0 ? 'subterranean_stone_hearth' : 'tavern_or_bonfire_bench',
      labelZh: activeFloor > 0 ? '暗河地热石灶聚会点' : '酒馆篝火夜聚木桌',
    });
    const shelterPos = _toSafeAnchor({
      x: Number((origin.x + (i % 2 === 0 ? 3.4 : -3.4) + Math.floor(i / 6) * 1.6).toFixed(2)),
      y: Number(origin.y),
      z: Number((origin.z - 1.2 + (i % 4) * 1.6).toFixed(2)),
      floorNumber: activeFloor,
      anchorType: activeFloor > 0 ? 'underdark_stone_arch_eaves' : 'arcade_or_tea_shed_eaves',
      labelZh: activeFloor > 0 ? '地下石拱避潮檐' : '廊柱与茶棚宽屋檐',
    });

    const peddlerWaypoints = slot.role === 'pack_donkey_peddler'
      ? [
          { x: workPos.x, y: origin.y, z: workPos.z },
          { x: workPos.x + 6.0, y: origin.y, z: workPos.z + 2.0 },
          { x: workPos.x + 6.0, y: origin.y, z: workPos.z - 4.0 },
          { x: workPos.x - 2.0, y: origin.y, z: workPos.z - 3.0 },
        ]
      : null;

    const npc = generateCorrelatedNpc({
      actorId: `${cfg.settlementId}_v19_npc_${i + 1}_${slot.role}`,
      settlementId: cfg.settlementId,
      settlementNameZh: cfg.settlementNameZh,
      settlementScale: cfg.settlementScale,
      developmentTier: cfg.developmentTier,
      roleHint: slot.role,
      activeFloor,
      worldPos: workPos,
      homeAnchor: homePos,
      workAnchor: workPos,
      leisureAnchor: leisurePos,
      shelterAnchor: shelterPos,
      patrolWaypoints: peddlerWaypoints,
      onSiteInteractionRole: slot.onSiteInteractionRole,
      seed,
      index: i,
      existingActors: placedActors,
    });

    const focusRef = options.focusPos || options.playerPos || options.cameraPos || origin;
    const activeRadiusM = Math.max(8.0, Number(options.activeRadiusM ?? options.streamLoadRadiusM ?? 96.0));
    const withinActiveRadius =
      Math.hypot(npc.worldPos.x - Number(focusRef.x || 0), npc.worldPos.z - Number(focusRef.z || 0)) <= activeRadiusM;

    if (instantiateMeshes && withinActiveRadius) {
      const mesh = instantiateCorrelatedActor3D(npc);
      npc.mesh = mesh;
      sceneGroup.add(mesh);
    } else {
      npc.mesh = null;
    }

    placedActors.push(npc);
    npcs.push(npc);

    if (slot.withPackDonkey) {
      const donkeySpec = {
        id: `${npc.id}_companion_donkey`,
        name: `${npc.name}的驮货灰毛驴`,
        settlementId: cfg.settlementId,
        archetype: 'pack_donkey',
        occupationId: 'pack_donkey',
        isPackDonkey: true,
        activeFloor,
        formationLeaderId: npc.id,
        formationBackM: -1.65,
        patrolWaypoints: peddlerWaypoints,
        worldPos: { x: npc.worldPos.x - 1.4, y: npc.worldPos.y, z: npc.worldPos.z - 0.8 },
        position: { x: npc.worldPos.x - 1.4, y: npc.worldPos.y, z: npc.worldPos.z - 0.8 },
        mesh: null,
      };
      if (instantiateMeshes && withinActiveRadius) {
        const dMesh = instantiateCorrelatedActor3D(donkeySpec);
        donkeySpec.mesh = dMesh;
        sceneGroup.add(dMesh);
      }
      npc.companionDonkeyId = donkeySpec.id;
      companionAnimals.push(donkeySpec);
      placedActors.push(donkeySpec);
    }
  }

  // Link immediate next-door neighbors inside the community so passing <3.2m micro-chats trigger naturally without stalling tavern gatherings
  for (let i = 0; i < npcs.length; i++) {
    const j = (i + 1) % npcs.length;
    if (i === j) continue;
    const pA = npcs[i].lifePersona;
    const pB = npcs[j].lifePersona;
    if (pA && pB) {
      if (!pA.neighborNpcIds.includes(pB.npcId)) pA.neighborNpcIds.push(pB.npcId);
      if (!pB.neighborNpcIds.includes(pA.npcId)) pB.neighborNpcIds.push(pA.npcId);
    }
  }

  const solver = new NpcAndCaravanPatrolSolver3D({
    seed: `${seed}::solver`,
    activeFloor,
    focusPos: options.focusPos || options.playerPos || options.cameraPos || origin,
    disableDistanceLod: Boolean(options.disableDistanceLod),
    disableGroundCache: Boolean(options.disableGroundCache),
    strictDuplicateTick: Boolean(options.strictDuplicateTick),
    hourOfDay: options.hourOfDay ?? 10.5,
    weatherState: options.weatherState ?? 'clear',
    meshStreamGroup: instantiateMeshes ? sceneGroup : null,
    streamLoadRadiusM: Number(options.activeRadiusM ?? options.streamLoadRadiusM ?? 96.0),
    actors: placedActors,
  });

  return {
    presetKey,
    settlementId: cfg.settlementId,
    settlementNameZh: cfg.settlementNameZh,
    developmentTier: cfg.developmentTier,
    activeFloor,
    origin: { ...origin },
    sceneGroup,
    npcs,
    companionAnimals,
    allActors: placedActors,
    patrolSolver: solver,
    lifeRoutineDirector: solver.lifeRoutineDirector,
    update(dtSeconds = 0.25, envContext = null) {
      return solver.update(dtSeconds, envContext);
    },
    setWorldClockAndWeather(hourOfDay, weatherState) {
      return solver.setWorldClockAndWeather(hourOfDay, weatherState);
    },
    findNearestInteractiveNpc(wx, wz, radiusM = 3.8) {
      return findNearestInteractiveLiveNpc(wx, wz, radiusM, activeFloor, { candidates: npcs });
    },
  };
}

export default {
  ISEKAI_RECURRING_CAST_NPCS,
  ISEKAI_RECURRING_CAST_NPC_BY_ID,
  DUNGEON_SAFEHOUSE_ANCHOR_CATALOG,
  RIVAL_ADVENTURER_PARTIES,
  RIVAL_ADVENTURER_PARTY_BY_ID,
  RIVAL_ADVENTURER_PARTY_MEMBER_BY_ID,
  composeLoreleiDynamicSagaBallad,
  resolveRecurringNpcLocationAndActivity,
  resolveRivalAdventurerPartyLocationAndActivity,
  getActiveDungeonSafeHouseCastAndParties,
  spawnDungeonSafeHouseCastAndParties3D,
  generateOverworldIsekaiCastAndRivalParties,
  SETTLEMENT_DEMOGRAPHIC_PROFILES,
  OCCUPATION_APPEARANCE_TEMPLATES,
  POLITY_CULTURAL_ATTIRE_PALETTES,
  CANONICAL_SETTLEMENT_POLITY_SCALE_MAP,
  normalizeSettlementScaleTier,
  resolvePolityCulturalPalette,
  resolveSettlementPolityAndScale,
  SETTLEMENT_SCALE_CROWD_BLUEPRINTS,
  HOSTILE_UNIT_ARCHETYPE_CATALOG,
  HOSTILE_HUMANOID_CATALOG,
  HOSTILE_FACTION_UNIT_ROSTERS,
  NEUTRAL_ENCLAVE_INHABITANT_CATALOG,
  NEUTRAL_ENCLAVE_FACTION_PROFILES,
  MEDIEVAL_HARMONIOUS_ATTIRE_PALETTE,
  SETTLEMENT_DEVELOPMENT_CROWD_PROFILES,
  ROAD_TIER_WAYFARER_PROFILES,
  GUILD_RANK_HERALDRY,
  PACK_DONKEY_CAPSULE_RADIUS_M,
  POST_STEED_CAPSULE_RADIUS_M,
  HUMANOID_CAPSULE_RADIUS_M,
  LARGE_HUMANOID_CAPSULE_RADIUS_M,
  CARAVAN_CAMEL_CAPSULE_RADIUS_M,
  CARAVAN_WAGON_CAPSULE_RADIUS_M,
  SUNBEND_HOMESTEAD_EXCLUSION_ZONE,
  HARD_ARCHITECTURAL_EXCLUSION_ZONES,
  createCausalRng,
  registerCollisionObstacle,
  clearDynamicCollisionObstacles,
  getRegisteredCollisionObstacles,
  isInsideSunbendHomesteadZone,
  resolveActorCapsuleRadius,
  resolveSafeActorSpawnPosition,
  NpcAndCaravanPatrolSolver3D,
  updateNpcAndCaravanPatrols,
  extractSettlementWalkCorridors,
  generateCorrelatedNpc,
  resolveGuildHallAnchorSpec,
  generateGuildHallEnsemble,
  generateAdaptiveSettlementCrowd,
  streamSettlementPopulationAt,
  generateRivalAdventurerSquad,
  resolveSettlementDevelopmentTier,
  normalizeHostileFactionRosterId,
  generateHostileFactionPatrolSquad,
  harmonizeMedievalAttireHex,
  NPC_DAILY_SCHEDULE_PERIODS,
  ROYAL_KINGDOM_ROAD_PATROL_PROFILES,
  NEUTRAL_ALLIANCE_ESCORT_PROFILES,
  normalizeNpcScheduleHour,
  normalizeNpcWeatherState,
  evaluateNpcDailySchedule,
  applyNpcSchedulePoseAndLighting3D,
  generateRoyalAndNeutralRoadPatrols,
  assistFriendlyPatrolSkirmish,
  generateHostileDomainFrontierPatrols,
  generateNeutralEnclaveInhabitants,
  generateRoadNetworkWayfarers,
  generateCorrelatedEnemyEncounter,
  populateContinentNpcsAndEnemies,
  instantiateCorrelatedActor3D,
  NPC_ATTIRE_CONDITION_TIERS_V19,
  NPC_SOCIOECONOMIC_WEALTH_TIERS_6,
  isSilkOrVelvetLuxuryGarment,
  resolveNpcSocioeconomicAttireProfile,
  resolveNpcAuthenticV19WardrobeLoadout,
  assignSpecializedBuildingLifeWaypoints,
  propagateNeighborhoodWordOfMouth,
  resolveV19ActionStateForSchedule,
  ensureNpcCausalLifeBindings,
  registerLiveInteractiveNpc,
  clearLiveInteractiveNpcRegistry,
  getRegisteredInteractiveLiveNpcs,
  findNearestInteractiveLiveNpc,
  generateLivingSettlementScene3D,
  NPC_SIMULATION_LOD_TIERS,
  GroundHeightAndSlopeSpatialCache,
  invalidateGroundCache,
  getSimulationTelemetry,
  resetSimulationTelemetry,
};
