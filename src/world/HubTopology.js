/**
 * @file src/world/HubTopology.js
 * Deterministic L0 Fixed Core Hub Topology Engine ("四城一港") for Chronicles of the Cinder Crown.
 *
 * Bridges the authoritative L0 specification in `src/core/GrandHubTopologySpec.js` with the
 * runtime contract schema validated by `validateHubAnchor` in `src/contracts/validators.js`
 * (`src/contracts/HubTopology.d.ts`).
 *
 * Responsibilities:
 * - Resolves all 5 fixed L0 hubs (`hub_grand_freeport` + 4 Royal Capital Core Plazas) and
 *   seamless legacy aliases (`enclave_caravan_greysail_cove_port` <-> `hub_grand_freeport`).
 * - Normalizes every L0 hub into a unified descriptor passing BOTH `validateHubAnchor` and
 *   `validateGrandHubAnchor` (`zeroBareWalls: true`, full multi-district craftsmanship budgets).
 * - Provides exact right-handed (+Y up, +Z forward) `localToWorld` / `worldToLocal` coordinate,
 *   yaw, polygon, and AABB transforms.
 * - Executes 2D polygon + `proceduralBuildingExclusionMarginM` exclusion/collision tests so L1
 *   constrained urban wards and L2 procedural outer features never intrude into fixed plazas,
 *   sightline corridors, or arrival/service sockets.
 * - Exposes world-space queries for `serviceSockets`, `arrivalSockets`, `exhibitSockets`,
 *   `roadPorts`, `harborPorts`, and the world-unified Hundred-Floor Deepwell (`deepwellId`).
 */

import {
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  GRAND_HUB_ANCHORS,
  GRAND_HUB_ANCHOR_LIST,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  validateGrandHubAnchor,
  validateAllGrandHubs,
} from '../core/GrandHubTopologySpec.js';
import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import { validateHubAnchor } from '../contracts/validators.js';

export {
  GRAND_HUB_TOPOLOGY_VERSION,
  LEGACY_HUB_ANCHOR_ALIASES,
  OFFICIAL_STANDARD_WORLD_PRESETS,
  resolveCanonicalHubId,
  resolveHubAnchorByLegacyId,
  getOfficialWorldPreset,
  listOfficialWorldPresets,
  validateGrandHubAnchor,
  validateAllGrandHubs,
  validateHubAnchor,
};

export const HUB_TOPOLOGY_LAYERS = Object.freeze({
  L0_FIXED_CORE: 'L0_fixed_core',
  L1_CONSTRAINED_URBAN: 'L1_constrained_urban',
  L2_PROCEDURAL_OUTER: 'L2_procedural_outer',
});

export const CANONICAL_L0_HUB_IDS = Object.freeze([
  'hub_grand_freeport',
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
]);

const DISTRICT_ROLE_BY_ID = Object.freeze({
  freeport_lighthouse_sky_pier: 'harbor_quays',
  freeport_royal_auction_promenade: 'auction_exchange',
  freeport_grand_adventurers_guild: 'grand_guild_hall',
  freeport_deepwell_monument_plaza: 'deepwell_gatehouse',
  freeport_estate_embarkation_quay: 'harbor_quays',
  freeport_artisan_masterwork_row: 'artisan_promenade',
  freeport_hearth_tavern_amphitheater: 'tavern_terrace',
  freeport_hall_of_provenance: 'embassy_court',
  freeport_harbor_garden_walk: 'ceremonial_plaza',

  dawncrest_sunlit_crown_plaza: 'ceremonial_plaza',
  dawncrest_knights_concord_court: 'royal_citadel',
  dawncrest_grand_grain_exchange: 'auction_exchange',
  dawncrest_chancery_rotunda: 'embassy_court',
  dawncrest_belltower_atelier_lane: 'artisan_promenade',
  dawncrest_rivergate_landing: 'harbor_quays',

  whitebirch_silvermirror_terrace: 'harbor_quays',
  whitebirch_canopy_concord_spire: 'royal_citadel',
  whitebirch_botanical_apothecary_ring: 'artisan_promenade',
  whitebirch_silk_loom_cloister: 'artisan_promenade',
  whitebirch_lyric_amphitheater: 'ceremonial_plaza',
  whitebirch_pilgrim_bough_gate: 'caravan_concourse',

  ironvein_great_furnace_plaza: 'ceremonial_plaza',
  ironvein_clockwork_guild_arcade: 'artisan_promenade',
  ironvein_veinsilver_assay_vault: 'royal_citadel',
  ironvein_alehall_stone_gallery: 'tavern_terrace',
  ironvein_master_armory_court: 'grand_guild_hall',
  ironvein_granite_causeway_gate: 'caravan_concourse',

  frostgate_beacon_parade_court: 'royal_citadel',
  frostgate_apex_hunters_lodge: 'grand_guild_hall',
  frostgate_frostmane_stables_yard: 'caravan_concourse',
  frostgate_expedition_quartermaster: 'auction_exchange',
  frostgate_warmhearth_garrison_inn: 'tavern_terrace',
});

const SERVICE_KIND_MAP = Object.freeze({
  traveler_customs: 'harbor_master',
  airship_mooring: 'harbor_master',
  auction_house: 'auction_house',
  caravan_exchange: 'banking_escrow',
  bounty_board: 'guild_reception',
  party_board: 'party_recruitment_board',
  hunt_briefing: 'guild_reception',
  deepwell_main_entrance: 'deepwell_main_entry',
  expedition_vault: 'caravan_dispatch',
  friend_estate_visit: 'estate_visit_gate',
  blueprint_showcase: 'provenance_appraiser',
  land_registry: 'banking_escrow',
  master_smithy: 'blacksmith_atelier',
  alchemy_conservatory: 'blacksmith_atelier',
  tailor_dye_studio: 'tailor_salon',
  instrument_luthier: 'blacksmith_atelier',
  grand_tavern: 'inn_lodging',
  culinary_stage: 'inn_lodging',
  bard_amphitheater: 'inn_lodging',
  provenance_curator: 'provenance_appraiser',
  fishing_breakwater: 'harbor_master',

  royal_chancery: 'provenance_appraiser',
  knight_trainer: 'guild_reception',
  agricultural_exchange: 'banking_escrow',
  tailor_atelier: 'tailor_salon',
  river_barge_ferry: 'harbor_master',

  sylvan_council: 'provenance_appraiser',
  botanical_alchemy: 'blacksmith_atelier',
  master_tailor: 'tailor_salon',
  bard_recital_stage: 'inn_lodging',
  lakeside_ferry: 'harbor_master',

  master_anvil: 'blacksmith_atelier',
  clockwork_artisan: 'blacksmith_atelier',
  ore_assay: 'banking_escrow',
  mountain_brewery: 'inn_lodging',
  apex_material_forging: 'blacksmith_atelier',

  frontier_command: 'guild_reception',
  apex_hunt_board: 'party_recruitment_board',
  mount_breeder: 'caravan_dispatch',
  expedition_quartermaster: 'caravan_dispatch',
  frontier_tavern: 'inn_lodging',
});

const ARRIVAL_KIND_MAP = Object.freeze({
  guest_join_arrival: 'friend_join',
  host_hub_arrival: 'host_return',
  airship_arrival: 'harbor_disembark',
  estate_return_arrival: 'host_return',
  deepwell_return_arrival: 'deepwell_ascent',
  capital_arrival: 'homeland_gateway',
});

const ROAD_PORT_KIND_MAP = Object.freeze({
  imperial_highway: 'imperial_road',
  mountain_highway: 'imperial_road',
  snow_pass_highway: 'imperial_road',
  forest_highway: 'imperial_road',
  caravan_road: 'regional_road',
  coastal_trade_road: 'regional_road',
  trade_road: 'regional_road',
  hill_trail: 'regional_road',
  sylvan_road: 'regional_road',
  alpine_pass: 'regional_road',
  hunter_trail: 'regional_road',
});

const HARBOR_PORT_KIND_MAP = Object.freeze({
  deepwater_merchant_slip: 'harbor_channel',
  guest_ferry_slip: 'harbor_channel',
  estate_charter_slip: 'coastal_seam',
  river_barge_quay: 'harbor_channel',
  lakeside_skiff_dock: 'coastal_seam',
});

const EXHIBIT_KIND_MAP = Object.freeze({
  provenance_weapon_pedestal: 'weapon_rack',
  provenance_garment_mannequin: 'garment_mannequin',
  provenance_companion_alcove: 'companion_paddock',
  estate_blueprint_table: 'estate_showcase_plaque',
  apex_hunt_trophy_plinth: 'trophy_arch',
  life_masterwork_stall: 'relic_pedestal',
});

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function normalizeAngleRad(rad) {
  let a = Number(rad) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a <= -Math.PI) a += Math.PI * 2;
  return +a.toFixed(6);
}

function outwardDirectionFromEdgeOrYaw(edge, yawRad) {
  if (edge === 'north') return { x: 0, y: 0, z: -1 };
  if (edge === 'south') return { x: 0, y: 0, z: 1 };
  if (edge === 'east') return { x: 1, y: 0, z: 0 };
  if (edge === 'west') return { x: -1, y: 0, z: 0 };
  const y = Number(yawRad) || 0;
  return {
    x: +Math.sin(y).toFixed(6),
    y: 0,
    z: +Math.cos(y).toFixed(6),
  };
}

/**
 * Derives the deterministic world-scoped Hundred-Floor Deepwell identifier (`deepwellId`).
 * Every entrance in the same world (the Grand Freeport main elevator + outer side shafts)
 * shares this exact `deepwellId`.
 *
 * @param {string | { worldSeed?: string, seed?: string, presetId?: string }} seedOrPreset
 * @returns {string}
 */
export function deriveWorldDeepwellId(seedOrPreset = 'CINDER-7042-GORGE') {
  let resolvedSeed = 'CINDER-7042-GORGE';
  if (typeof seedOrPreset === 'string' && seedOrPreset.trim().length > 0) {
    const preset = getOfficialWorldPreset(seedOrPreset.trim());
    resolvedSeed = preset ? preset.worldSeed : seedOrPreset.trim();
  } else if (seedOrPreset && typeof seedOrPreset === 'object') {
    if (typeof seedOrPreset.presetId === 'string') {
      const preset = getOfficialWorldPreset(seedOrPreset.presetId);
      if (preset) resolvedSeed = preset.worldSeed;
    } else {
      const candidate = seedOrPreset.worldSeed ?? seedOrPreset.seed ?? seedOrPreset.seedString;
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        resolvedSeed = candidate.trim();
      }
    }
  }
  const digest = computeDeterministicHash128(`cinder:world_deepwell:v1:${resolvedSeed}`);
  return `deepwell_${digest.slice(0, 16)}`;
}

/**
 * Normalizes a `GrandHubTopologySpec` anchor into a unified `HubAnchor` descriptor that
 * satisfies BOTH `validateHubAnchor` (`src/contracts/validators.js`) and
 * `validateGrandHubAnchor` (`src/core/GrandHubTopologySpec.js`).
 *
 * @param {object} specAnchor
 * @returns {Readonly<object>}
 */
export function normalizeGrandHubToContractAnchor(specAnchor) {
  if (!specAnchor || typeof specAnchor !== 'object') {
    throw new TypeError('specAnchor must be a valid GrandHubTopologySpec object');
  }

  const isFreeport = specAnchor.hubId === 'hub_grand_freeport';
  const hubTier = isFreeport ? 'grand_freeport' : 'grand_capital_plaza';
  const lb = specAnchor.localBounds;
  const localBounds = {
    min: { x: lb.minX, y: lb.minY, z: lb.minZ },
    max: { x: lb.maxX, y: lb.maxY, z: lb.maxZ },
    minX: lb.minX,
    maxX: lb.maxX,
    minY: lb.minY,
    maxY: lb.maxY,
    minZ: lb.minZ,
    maxZ: lb.maxZ,
  };

  const serviceSocketIdsByDistrict = new Map();
  const exhibitSocketIdsByDistrict = new Map();

  const serviceSockets = specAnchor.serviceSockets.map((s) => {
    const serviceKind = SERVICE_KIND_MAP[s.kind] || 'guild_reception';
    if (!serviceSocketIdsByDistrict.has(s.districtId)) {
      serviceSocketIdsByDistrict.set(s.districtId, []);
    }
    serviceSocketIdsByDistrict.get(s.districtId).push(s.socketId);
    return {
      socketId: s.socketId,
      kind: s.kind,
      rawKind: s.kind,
      serviceKind,
      districtId: s.districtId,
      position: { x: s.position.x, y: s.position.y, z: s.position.z },
      localPosition: { x: s.position.x, y: s.position.y, z: s.position.z },
      yawRad: s.yawRad,
      facingYawRad: s.yawRad,
      floorId: Number.isInteger(s.floorId) ? s.floorId : 0,
      interactionRadiusM: Number(s.interactionRadiusM) > 0 ? Number(s.interactionRadiusM) : 3.2,
      requiredClearanceM: Number(s.requiredClearanceM) > 0 ? Number(s.requiredClearanceM) : 2.4,
      labelKey: s.labelKey,
      labelZh: s.labelZh,
    };
  });

  const arrivalSockets = specAnchor.arrivalSockets.map((a) => {
    const arrivalKind = ARRIVAL_KIND_MAP[a.kind] || 'party_rally';
    return {
      socketId: a.socketId,
      kind: a.kind,
      rawKind: a.kind,
      arrivalKind,
      districtId: a.districtId,
      position: { x: a.position.x, y: a.position.y, z: a.position.z },
      localPosition: { x: a.position.x, y: a.position.y, z: a.position.z },
      yawRad: a.yawRad,
      facingYawRad: a.yawRad,
      floorId: Number.isInteger(a.floorId) ? a.floorId : 0,
      safeRadiusM: Number(a.safeRadiusM) > 0 ? Number(a.safeRadiusM) : 4.5,
      maxSimultaneousActors: Number.isInteger(a.maxSimultaneousActors) ? a.maxSimultaneousActors : 8,
      labelKey: a.labelKey,
      labelZh: a.labelZh,
    };
  });

  const exhibitDisplaySockets = specAnchor.exhibitSockets.map((ex) => {
    const displayKind = EXHIBIT_KIND_MAP[ex.exhibitKind] || 'relic_pedestal';
    const halfSpan = Math.max(1.0, Number(ex.maxDisplayScaleM || 2.4) * 0.5);
    if (!exhibitSocketIdsByDistrict.has(ex.districtId)) {
      exhibitSocketIdsByDistrict.set(ex.districtId, []);
    }
    exhibitSocketIdsByDistrict.get(ex.districtId).push(ex.exhibitId);
    return {
      exhibitId: ex.exhibitId,
      exhibitKind: ex.exhibitKind,
      displayKind,
      districtId: ex.districtId,
      position: { x: ex.position.x, y: ex.position.y, z: ex.position.z },
      localPosition: { x: ex.position.x, y: ex.position.y, z: ex.position.z },
      yawRad: ex.yawRad,
      facingYawRad: ex.yawRad,
      floorId: Number.isInteger(ex.floorId) ? ex.floorId : 0,
      bounds: {
        min: {
          x: +(ex.position.x - halfSpan).toFixed(2),
          y: +ex.position.y.toFixed(2),
          z: +(ex.position.z - halfSpan).toFixed(2),
        },
        max: {
          x: +(ex.position.x + halfSpan).toFixed(2),
          y: +(ex.position.y + halfSpan * 2).toFixed(2),
          z: +(ex.position.z + halfSpan).toFixed(2),
        },
      },
      supportsProvenanceStamp: true,
      supportsProvenancePlaque: true,
      supportsVisitorInspection: true,
      maxDisplayScaleM: ex.maxDisplayScaleM,
      labelZh: ex.labelZh,
    };
  });

  const districts = specAnchor.districts.map((d) => {
    const role = DISTRICT_ROLE_BY_ID[d.districtId] || 'ceremonial_plaza';
    const baseElev = Number(d.elevationY) || 0;
    const stories = Math.max(1, Number(d.stories) || 1);
    const dBounds = {
      min: { x: d.bounds.minX, y: baseElev, z: d.bounds.minZ },
      max: { x: d.bounds.maxX, y: +(baseElev + stories * 4.2).toFixed(2), z: d.bounds.maxZ },
    };
    const safeZone = {
      min: { x: d.bounds.minX + 1.5, y: baseElev, z: d.bounds.minZ + 1.5 },
      max: {
        x: Math.max(d.bounds.minX + 2.5, d.bounds.maxX - 1.5),
        y: +(baseElev + stories * 4.2 + 8.0).toFixed(2),
        z: Math.max(d.bounds.minZ + 2.5, d.bounds.maxZ - 1.5),
      },
    };
    return {
      districtId: d.districtId,
      nameKey: d.nameKey,
      nameZh: d.nameZh,
      nameEn: d.nameEn,
      role,
      terraceLevel: d.terraceLevel,
      elevationY: baseElev,
      bounds: { ...d.bounds },
      localBounds: dBounds,
      stories,
      elevationStories: stories,
      signatureLandmarks: d.signatureLandmarks.slice(),
      landmarkAssetIds: d.signatureLandmarks.slice(),
      serviceKinds: d.serviceKinds.slice(),
      serviceSocketIds: (serviceSocketIdsByDistrict.get(d.districtId) || []).slice(),
      exhibitSocketIds: (exhibitSocketIdsByDistrict.get(d.districtId) || []).slice(),
      cameraSafeZones: [safeZone],
      visualSignatureZh: d.visualSignatureZh,
    };
  });

  const roadPorts = specAnchor.roadPorts.map((p, idx) => ({
    portId: p.portId,
    kind: p.kind,
    portKind: ROAD_PORT_KIND_MAP[p.kind] || 'regional_road',
    edge: p.edge,
    position: { x: p.position.x, y: p.position.y, z: p.position.z },
    localPosition: { x: p.position.x, y: p.position.y, z: p.position.z },
    outwardYawRad: p.outwardYawRad,
    outwardDirection: outwardDirectionFromEdgeOrYaw(p.edge, p.outwardYawRad),
    widthM: p.widthM,
    widthMeters: Math.max(2, Number(p.widthM) || 8),
    floorId: 0,
    blendCorridorLengthM: isFreeport ? 28 : 22,
    targetDomainId: idx + 1,
    connectsTo: p.connectsTo,
    labelZh: p.labelZh,
  }));

  const harborPorts = specAnchor.harborPorts.map((p, idx) => ({
    portId: p.portId,
    kind: p.kind,
    portKind: HARBOR_PORT_KIND_MAP[p.kind] || 'harbor_channel',
    edge: p.edge,
    position: { x: p.position.x, y: p.position.y, z: p.position.z },
    localPosition: { x: p.position.x, y: p.position.y, z: p.position.z },
    outwardYawRad: p.outwardYawRad,
    outwardDirection: outwardDirectionFromEdgeOrYaw(p.edge, p.outwardYawRad),
    widthM: p.widthM,
    widthMeters: Math.max(2, Number(p.widthM) || 12),
    floorId: 0,
    blendCorridorLengthM: 32,
    targetDomainId: 100 + idx + 1,
    connectsTo: p.connectsTo,
    labelZh: p.labelZh,
  }));

  const protectedZones = specAnchor.protectedZones.map((z) => {
    let protectionKind = 'no_procedural_overlap';
    if (z.purpose.includes('sightline')) {
      protectionKind = 'camera_safe_corridor';
    } else if (z.purpose.includes('deepwell') || z.purpose.includes('plaza')) {
      protectionKind = 'ceremonial_plaza';
    }
    const verts = z.polygon.map((pt) => ({ x: pt.x, z: pt.z }));
    return {
      id: z.zoneId,
      zoneId: z.zoneId,
      label: z.purpose,
      purpose: z.purpose,
      protectionKind,
      minY: lb.minY,
      maxY: lb.maxY,
      vertices: verts,
      polygon: verts,
    };
  });

  const corridors = specAnchor.craftsmanshipBudget?.cameraSightlineCorridors || [];
  const cameraSafeZones =
    corridors.length > 0
      ? corridors.map((c) => ({
          min: {
            x: Math.min(c.from.x, c.to.x) - 12,
            y: Math.min(c.from.y, c.to.y) - 1,
            z: Math.min(c.from.z, c.to.z) - 8,
          },
          max: {
            x: Math.max(c.from.x, c.to.x) + 12,
            y: Math.max(c.from.y, c.to.y) + 14,
            z: Math.max(c.from.z, c.to.z) + 8,
          },
        }))
      : [
          {
            min: { x: -24, y: 0, z: -24 },
            max: { x: 24, y: 24, z: 24 },
          },
        ];

  const uniqueLandmarkCount = new Set(districts.flatMap((d) => d.landmarkAssetIds)).size;
  const minSpanM = Math.min(
    specAnchor.protectedCoreFootprintM.width,
    specAnchor.protectedCoreFootprintM.depth
  );
  const specBudget = specAnchor.craftsmanshipBudget;

  const craftsmanshipBudget = {
    tier: hubTier,
    specTier: specBudget.tier,
    minFootprintSpanMeters: minSpanM,
    minDistrictCount: districts.length,
    minLandmarkCount: Math.min(uniqueLandmarkCount, specBudget.minHandcraftedLandmarks),
    minInteractiveServiceSockets: serviceSockets.length,
    minExhibitDisplaySockets: exhibitDisplaySockets.length,
    minAmbientPropDensityPer100Sqm: isFreeport ? 3.6 : 2.8,
    requiresMultiStoryInteriors: true,
    requiresPromenadeLightingAndSignage: true,
    requiresHandcraftedSilhouettes: true,
    disallowBarePlaceholderGeometry: true,
    maxActiveDrawCallsPerDistrict: 12,
    voxelStyleVerified: true,
    minLandmarkDensityPer1000Sqm: specBudget.minLandmarkDensityPer1000Sqm,
    minHandcraftedLandmarks: specBudget.minHandcraftedLandmarks,
    minMultiStoryFacadeRatio: specBudget.minMultiStoryFacadeRatio,
    maxBareWallSpanM: specBudget.maxBareWallSpanM,
    minElevationTerraces: specBudget.minElevationTerraces,
    minLightingFixtures: specBudget.minLightingFixtures,
    minLushVegetationClusters: specBudget.minLushVegetationClusters,
    minPublicSeatingAndVignettes: specBudget.minPublicSeatingAndVignettes,
    zeroBareWalls: specBudget.zeroBareWalls,
    cameraSightlineCorridors: corridors.map((c) => ({
      corridorId: c.corridorId,
      from: { ...c.from },
      to: { ...c.to },
      descriptionZh: c.descriptionZh,
    })),
  };

  return deepFreeze({
    hubId: specAnchor.hubId,
    hubTier,
    hubKind: specAnchor.hubKind,
    layer: HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE,
    topologyVersion: specAnchor.topologyVersion,
    polityId: specAnchor.polityId,
    kingdomId: specAnchor.kingdomId,
    lexiconKey: specAnchor.lexiconKey,
    nameKey: specAnchor.nameKey,
    nameZh: specAnchor.nameZh,
    nameEn: specAnchor.nameEn,
    subtitleZh: specAnchor.subtitleZh,
    legacyIds: (specAnchor.legacyIds || []).slice(),
    fixedLocalSceneDomain: Boolean(specAnchor.fixedLocalSceneDomain),
    proceduralBuildingExclusionMarginM: Number(specAnchor.proceduralBuildingExclusionMarginM) || 14,
    protectedCoreFootprintM: { ...specAnchor.protectedCoreFootprintM },
    localBounds,
    elevationTerraces: (specAnchor.elevationTerraces || []).map((t) => ({
      ...t,
      zRange: t.zRange.slice(),
    })),
    districts,
    craftsmanshipBudget,
    serviceSockets,
    arrivalSockets,
    roadPorts,
    harborPorts,
    exhibitSockets: exhibitDisplaySockets,
    exhibitDisplaySockets,
    protectedZones,
    cameraSafeZones,
  });
}

export const NORMALIZED_GRAND_HUB_ANCHORS = deepFreeze(
  Object.fromEntries(
    GRAND_HUB_ANCHOR_LIST.map((spec) => [spec.hubId, normalizeGrandHubToContractAnchor(spec)])
  )
);

export const NORMALIZED_GRAND_HUB_ANCHOR_LIST = Object.freeze(
  CANONICAL_L0_HUB_IDS.map((id) => NORMALIZED_GRAND_HUB_ANCHORS[id])
);

/**
 * Looks up a normalized L0 fixed hub anchor by canonical hub ID or legacy alias
 * (including `enclave_caravan_greysail_cove_port` -> `hub_grand_freeport`).
 *
 * @param {unknown} idOrAlias
 * @returns {Readonly<object> | null}
 */
export function getHubAnchor(idOrAlias) {
  const canonicalId = resolveCanonicalHubId(idOrAlias);
  return canonicalId ? NORMALIZED_GRAND_HUB_ANCHORS[canonicalId] || null : null;
}

/**
 * Lists all 5 normalized L0 fixed hub anchors ("四城一港").
 *
 * @returns {ReadonlyArray<Readonly<object>>}
 */
export function listHubAnchors() {
  return NORMALIZED_GRAND_HUB_ANCHOR_LIST;
}

/**
 * Checks whether an ID or legacy alias identifies one of the 5 L0 fixed core hubs.
 *
 * @param {unknown} idOrAlias
 * @returns {boolean}
 */
export function isFixedCoreHubId(idOrAlias) {
  return resolveCanonicalHubId(idOrAlias) !== null;
}

/* ============================================================================
 * Right-Handed (+Y Up, +Z Forward) Local <-> World Spatial Transforms
 * ========================================================================== */

function extractOriginAndYaw(placement) {
  const origin = placement?.worldOrigin || placement?.origin || placement?.center || placement || { x: 0, y: 0, z: 0 };
  const ox = Number(origin.x) || 0;
  const oy = Number(origin.y ?? placement?.baseY) || 0;
  const oz = Number(origin.z) || 0;
  const yaw = Number(placement?.worldYawRad ?? placement?.yawRad ?? 0) || 0;
  return { ox, oy, oz, yaw, cos: Math.cos(yaw), sin: Math.sin(yaw) };
}

/**
 * Transforms a hub-local 3D position `{ x, y, z }` into world space.
 *
 * @param {object} placement `{ worldOrigin: {x,y,z}, worldYawRad?: number }`
 * @param {{ x: number, y?: number, z: number }} localPos
 * @returns {{ x: number, y: number, z: number }}
 */
export function localToWorld(placement, localPos) {
  const { ox, oy, oz, cos, sin } = extractOriginAndYaw(placement);
  const lx = Number(localPos?.x) || 0;
  const ly = Number(localPos?.y) || 0;
  const lz = Number(localPos?.z) || 0;
  return {
    x: +(ox + lx * cos + lz * sin).toFixed(4),
    y: +(oy + ly).toFixed(4),
    z: +(oz - lx * sin + lz * cos).toFixed(4),
  };
}

/**
 * Transforms a world-space 3D position `{ x, y, z }` into hub-local coordinates.
 *
 * @param {object} placement `{ worldOrigin: {x,y,z}, worldYawRad?: number }`
 * @param {{ x: number, y?: number, z: number }} worldPos
 * @returns {{ x: number, y: number, z: number }}
 */
export function worldToLocal(placement, worldPos) {
  const { ox, oy, oz, cos, sin } = extractOriginAndYaw(placement);
  const dx = (Number(worldPos?.x) || 0) - ox;
  const dy = (Number(worldPos?.y) || 0) - oy;
  const dz = (Number(worldPos?.z) || 0) - oz;
  return {
    x: +(dx * cos - dz * sin).toFixed(4),
    y: +dy.toFixed(4),
    z: +(dx * sin + dz * cos).toFixed(4),
  };
}

export function localYawToWorld(placement, localYawRad = 0) {
  const { yaw } = extractOriginAndYaw(placement);
  return normalizeAngleRad((Number(localYawRad) || 0) + yaw);
}

export function worldYawToLocal(placement, worldYawRad = 0) {
  const { yaw } = extractOriginAndYaw(placement);
  return normalizeAngleRad((Number(worldYawRad) || 0) - yaw);
}

export function transformLocalPolygonToWorld(placement, vertices) {
  return (vertices || []).map((v) => {
    const w = localToWorld(placement, { x: v.x, y: 0, z: v.z });
    return { x: w.x, z: w.z };
  });
}

export function transformLocalAabbToWorld(placement, aabb) {
  const min = aabb.min || { x: aabb.minX, y: aabb.minY ?? 0, z: aabb.minZ };
  const max = aabb.max || { x: aabb.maxX, y: aabb.maxY ?? 0, z: aabb.maxZ };
  const corners = [
    localToWorld(placement, { x: min.x, y: min.y, z: min.z }),
    localToWorld(placement, { x: max.x, y: min.y, z: min.z }),
    localToWorld(placement, { x: max.x, y: min.y, z: max.z }),
    localToWorld(placement, { x: min.x, y: min.y, z: max.z }),
    localToWorld(placement, { x: min.x, y: max.y, z: min.z }),
    localToWorld(placement, { x: max.x, y: max.y, z: min.z }),
    localToWorld(placement, { x: max.x, y: max.y, z: max.z }),
    localToWorld(placement, { x: min.x, y: max.y, z: max.z }),
  ];
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < corners.length; i++) {
    const c = corners[i];
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.z < minZ) minZ = c.z;
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
    if (c.z > maxZ) maxZ = c.z;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

/* ============================================================================
 * 2D Polygon Containment & Exclusion Margin Collision Math
 * ========================================================================== */

export function distancePointToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq <= 1e-9) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * vx + (pz - az) * vz) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return Math.hypot(px - (ax + vx * t), pz - (az + vz * t));
}

/**
 * Ray-casting + boundary-inclusive 2D point-in-polygon check.
 *
 * @param {number} px
 * @param {number} pz
 * @param {ReadonlyArray<{ x: number, z: number }>} vertices
 * @returns {boolean}
 */
export function isPointInPolygon2D(px, pz, vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) return false;
  let inside = false;
  const n = vertices.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = vertices[i].x;
    const zi = vertices[i].z;
    const xj = vertices[j].x;
    const zj = vertices[j].z;
    if (distancePointToSegment2D(px, pz, xi, zi, xj, zj) <= 1e-6) {
      return true;
    }
    const intersect =
      (zi > pz) !== (zj > pz) &&
      px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Computes distance from `(px, pz)` to a 2D polygon (`0` if inside, positive outside).
 *
 * @param {number} px
 * @param {number} pz
 * @param {ReadonlyArray<{ x: number, z: number }>} vertices
 * @returns {number}
 */
export function distancePointToPolygon2D(px, pz, vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) return Infinity;
  if (isPointInPolygon2D(px, pz, vertices)) return 0;
  let minEdgeDist = Infinity;
  const n = vertices.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const d = distancePointToSegment2D(px, pz, vertices[j].x, vertices[j].z, vertices[i].x, vertices[i].z);
    if (d < minEdgeDist) minEdgeDist = d;
  }
  return minEdgeDist;
}

/**
 * Tests whether a circle `(cx, cz, radiusM + extraMarginM)` overlaps a 2D polygon.
 */
export function doesCircleOverlapPolygon2D(cx, cz, radiusM, vertices, extraMarginM = 0) {
  const threshold = Math.max(0, (Number(radiusM) || 0) + (Number(extraMarginM) || 0));
  return distancePointToPolygon2D(cx, cz, vertices) <= threshold + 1e-6;
}

/**
 * Tests whether a candidate procedural node or building at world `(wx, wz)` with
 * `candidateRadiusM` intrudes into any `protectedZones` (plus `proceduralBuildingExclusionMarginM`)
 * of a placed L0 hub.
 */
export function testHubProtectedZoneExclusion(placedHub, wx, wz, candidateRadiusM = 0, options = {}) {
  const anchor = placedHub?.anchor || getHubAnchor(placedHub?.hubId);
  if (!anchor) {
    return {
      blocked: false,
      hubId: null,
      matchedZoneId: null,
      protectionKind: null,
      inProtectedPolygon: false,
      exclusionMarginM: 0,
      minDistanceToPolygonM: Infinity,
      signedClearanceM: Infinity,
    };
  }
  const placement = placedHub.placement || placedHub;
  const localPt = worldToLocal(placement, { x: wx, y: 0, z: wz });
  const includeMargin = options.includeExclusionMargin !== false;
  const marginM = includeMargin
    ? Number(options.overrideExclusionMarginM ?? anchor.proceduralBuildingExclusionMarginM ?? 0)
    : 0;
  const radiusM = Math.max(0, Number(candidateRadiusM) || 0);
  const effectiveMargin = radiusM + Math.max(0, marginM);

  let minPolyDist = Infinity;
  let matchedZone = null;
  let inAnyPoly = false;

  for (let i = 0; i < anchor.protectedZones.length; i++) {
    const z = anchor.protectedZones[i];
    const verts = z.vertices || z.polygon;
    const d = distancePointToPolygon2D(localPt.x, localPt.z, verts);
    if (d === 0) inAnyPoly = true;
    if (d < minPolyDist) {
      minPolyDist = d;
      matchedZone = z;
    }
  }

  const signedClearanceM = +(minPolyDist - effectiveMargin).toFixed(4);
  const blocked = minPolyDist <= effectiveMargin + 1e-6;

  return {
    blocked,
    hubId: anchor.hubId,
    matchedZoneId: blocked && matchedZone ? matchedZone.id : null,
    protectionKind: blocked && matchedZone ? matchedZone.protectionKind : null,
    inProtectedPolygon: inAnyPoly,
    exclusionMarginM: marginM,
    minDistanceToPolygonM: +minPolyDist.toFixed(4),
    signedClearanceM,
  };
}

/**
 * Creates a placed world-space L0 Fixed Core Hub instance with precomputed world-space
 * sockets, ports, protected polygons, and `HubPlacementResult` metadata.
 */
export function createPlacedHubInstance(anchorOrId, placementSpec = {}) {
  const anchor =
    typeof anchorOrId === 'string'
      ? getHubAnchor(anchorOrId)
      : anchorOrId?.layer === HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE
        ? anchorOrId
        : normalizeGrandHubToContractAnchor(anchorOrId);
  if (!anchor) {
    throw new Error(`Unknown fixed core hub: ${String(anchorOrId)}`);
  }

  const worldOrigin = {
    x: +(Number(placementSpec.worldOrigin?.x ?? placementSpec.x) || 0).toFixed(4),
    y: +(Number(placementSpec.worldOrigin?.y ?? placementSpec.y ?? placementSpec.baseY) || 0).toFixed(4),
    z: +(Number(placementSpec.worldOrigin?.z ?? placementSpec.z) || 0).toFixed(4),
  };
  const worldYawRad = normalizeAngleRad(placementSpec.worldYawRad ?? 0);
  const deepwellId = placementSpec.deepwellId || null;

  const placement = {
    hubId: anchor.hubId,
    topologyVersion: anchor.topologyVersion,
    worldOrigin,
    worldYawRad,
    connectedRoadIds: Array.isArray(placementSpec.connectedRoadIds)
      ? placementSpec.connectedRoadIds.slice()
      : [],
    connectedSeaLaneIds: Array.isArray(placementSpec.connectedSeaLaneIds)
      ? placementSpec.connectedSeaLaneIds.slice()
      : [],
    verifiedClearOfProceduralOverlap: placementSpec.verifiedClearOfProceduralOverlap !== false,
  };

  const worldBounds = transformLocalAabbToWorld(placement, anchor.localBounds);
  const exclusionMarginM = anchor.proceduralBuildingExclusionMarginM;
  const worldExclusionBounds = {
    min: {
      x: +(worldBounds.min.x - exclusionMarginM).toFixed(4),
      y: worldBounds.min.y,
      z: +(worldBounds.min.z - exclusionMarginM).toFixed(4),
    },
    max: {
      x: +(worldBounds.max.x + exclusionMarginM).toFixed(4),
      y: worldBounds.max.y,
      z: +(worldBounds.max.z + exclusionMarginM).toFixed(4),
    },
  };

  const worldProtectedZones = anchor.protectedZones.map((z) => ({
    ...z,
    hubId: anchor.hubId,
    worldVertices: transformLocalPolygonToWorld(placement, z.vertices),
  }));

  const worldServiceSockets = anchor.serviceSockets.map((s) => ({
    ...s,
    hubId: anchor.hubId,
    worldPosition: localToWorld(placement, s.localPosition),
    worldYawRad: localYawToWorld(placement, s.facingYawRad),
    deepwellId: s.rawKind === 'deepwell_main_entrance' ? deepwellId : null,
  }));

  const worldArrivalSockets = anchor.arrivalSockets.map((a) => ({
    ...a,
    hubId: anchor.hubId,
    worldPosition: localToWorld(placement, a.localPosition),
    worldYawRad: localYawToWorld(placement, a.facingYawRad),
    deepwellId: a.rawKind === 'deepwell_return_arrival' ? deepwellId : null,
  }));

  const worldExhibitSockets = anchor.exhibitDisplaySockets.map((ex) => ({
    ...ex,
    hubId: anchor.hubId,
    worldPosition: localToWorld(placement, ex.localPosition),
    worldYawRad: localYawToWorld(placement, ex.facingYawRad),
    worldBounds: transformLocalAabbToWorld(placement, ex.bounds),
  }));

  const worldRoadPorts = anchor.roadPorts.map((p) => {
    const wp = localToWorld(placement, p.localPosition);
    const outYaw = localYawToWorld(placement, p.outwardYawRad);
    return {
      ...p,
      hubId: anchor.hubId,
      worldPosition: wp,
      worldOutwardYawRad: outYaw,
      worldOutwardDirection: {
        x: +Math.sin(outYaw).toFixed(6),
        y: 0,
        z: +Math.cos(outYaw).toFixed(6),
      },
      connectedRoadId: null,
    };
  });

  const worldHarborPorts = anchor.harborPorts.map((p) => {
    const wp = localToWorld(placement, p.localPosition);
    const outYaw = localYawToWorld(placement, p.outwardYawRad);
    return {
      ...p,
      hubId: anchor.hubId,
      worldPosition: wp,
      worldOutwardYawRad: outYaw,
      worldOutwardDirection: {
        x: +Math.sin(outYaw).toFixed(6),
        y: 0,
        z: +Math.cos(outYaw).toFixed(6),
      },
      connectedSeaLaneIds: [],
    };
  });

  return {
    hubId: anchor.hubId,
    legacyIds: anchor.legacyIds.slice(),
    hubTier: anchor.hubTier,
    hubKind: anchor.hubKind,
    layer: HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE,
    polityId: anchor.polityId,
    kingdomId: anchor.kingdomId,
    nameZh: anchor.nameZh,
    nameEn: anchor.nameEn,
    anchor,
    placement,
    worldOrigin,
    worldYawRad,
    worldBounds,
    worldExclusionBounds,
    proceduralBuildingExclusionMarginM: exclusionMarginM,
    worldProtectedZones,
    worldServiceSockets,
    worldArrivalSockets,
    worldExhibitSockets,
    worldRoadPorts,
    worldHarborPorts,
    deepwellId: anchor.hubId === 'hub_grand_freeport' ? deepwellId : null,
  };
}

/**
 * World-level registry managing all 5 placed L0 Fixed Core Hubs ("四城一港"),
 * protected-zone exclusion checks, L0/L1/L2 layer classification, socket/port queries,
 * and unified Hundred-Floor Deepwell (`deepwellId`) routing.
 */
export class HubTopologyRegistry {
  constructor({ seed = 'CINDER-7042-GORGE', presetId = null, worldMode = 'free_random', deepwellId = null, placements = [] } = {}) {
    this.seed = String(seed);
    this.presetId = presetId || null;
    this.worldMode = worldMode;
    this.deepwellId = deepwellId || deriveWorldDeepwellId(this.seed);
    this._hubsById = new Map();
    this._aliasMap = new Map();
    this._hubList = [];
    this._sideDeepwellEntrances = [];

    for (let i = 0; i < placements.length; i++) {
      this.registerPlacedHub(placements[i]);
    }
  }

  registerPlacedHub(spec) {
    const inst = spec?.anchor && spec?.worldProtectedZones
      ? spec
      : createPlacedHubInstance(spec.hubId || spec.id, {
          ...spec,
          deepwellId: this.deepwellId,
        });
    this._hubsById.set(inst.hubId, inst);
    this._aliasMap.set(inst.hubId, inst.hubId);
    for (const alias of inst.legacyIds) {
      this._aliasMap.set(alias, inst.hubId);
    }
    for (const [alias, target] of Object.entries(LEGACY_HUB_ANCHOR_ALIASES)) {
      if (target === inst.hubId) {
        this._aliasMap.set(alias, inst.hubId);
      }
    }
    this._hubList = CANONICAL_L0_HUB_IDS
      .map((id) => this._hubsById.get(id))
      .filter(Boolean);
    return inst;
  }

  getHub(idOrAlias) {
    if (typeof idOrAlias !== 'string') return null;
    const key = idOrAlias.trim();
    const canonical = this._aliasMap.get(key) || resolveCanonicalHubId(key);
    return canonical ? this._hubsById.get(canonical) || null : null;
  }

  listHubs() {
    return this._hubList.slice();
  }

  testExclusion(wx, wz, candidateRadiusM = 0, options = {}) {
    const x = Number(wx) || 0;
    const z = Number(wz) || 0;
    const r = Math.max(0, Number(candidateRadiusM) || 0);
    let nearestClearance = Infinity;
    let nearestHubId = null;

    for (let i = 0; i < this._hubList.length; i++) {
      const hub = this._hubList[i];
      if (options.ignoreHubId && resolveCanonicalHubId(options.ignoreHubId) === hub.hubId) {
        continue;
      }
      const eb = hub.worldExclusionBounds;
      if (
        x + r < eb.min.x - 4 ||
        x - r > eb.max.x + 4 ||
        z + r < eb.min.z - 4 ||
        z - r > eb.max.z + 4
      ) {
        continue;
      }
      const res = testHubProtectedZoneExclusion(hub, x, z, r, options);
      if (res.blocked) {
        return res;
      }
      if (res.signedClearanceM < nearestClearance) {
        nearestClearance = res.signedClearanceM;
        nearestHubId = hub.hubId;
      }
    }

    return {
      blocked: false,
      hubId: nearestHubId,
      matchedZoneId: null,
      protectionKind: null,
      inProtectedPolygon: false,
      exclusionMarginM: 0,
      minDistanceToPolygonM: nearestClearance,
      signedClearanceM: nearestClearance,
    };
  }

  isExcludedByProtectedZones(wx, wz, candidateRadiusM = 0, options = {}) {
    return this.testExclusion(wx, wz, candidateRadiusM, options).blocked;
  }

  classifyTopologyLayerAt(wx, wz, l1UrbanNodes = []) {
    const coreRes = this.testExclusion(wx, wz, 0, { includeExclusionMargin: false });
    if (coreRes.blocked) {
      return HUB_TOPOLOGY_LAYERS.L0_FIXED_CORE;
    }
    const marginRes = this.testExclusion(wx, wz, 0, { includeExclusionMargin: true });
    if (marginRes.blocked) {
      return HUB_TOPOLOGY_LAYERS.L1_CONSTRAINED_URBAN;
    }
    for (let i = 0; i < this._hubList.length; i++) {
      const h = this._hubList[i];
      const outerR = h.hubTier === 'grand_freeport' ? 195 : 155;
      if (Math.hypot(wx - h.worldOrigin.x, wz - h.worldOrigin.z) <= outerR) {
        return HUB_TOPOLOGY_LAYERS.L1_CONSTRAINED_URBAN;
      }
    }
    for (let i = 0; i < l1UrbanNodes.length; i++) {
      const n = l1UrbanNodes[i];
      const r = Number(n.blendRadius || n.radius || 48);
      if (Math.hypot(wx - n.x, wz - n.z) <= r) {
        return HUB_TOPOLOGY_LAYERS.L1_CONSTRAINED_URBAN;
      }
    }
    return HUB_TOPOLOGY_LAYERS.L2_PROCEDURAL_OUTER;
  }

  queryServiceSockets(filter = {}) {
    const targetHubId = filter.hubId ? resolveCanonicalHubId(filter.hubId) : null;
    let list = [];
    for (let i = 0; i < this._hubList.length; i++) {
      const hub = this._hubList[i];
      if (targetHubId && hub.hubId !== targetHubId) continue;
      list.push(...hub.worldServiceSockets);
    }
    if (filter.serviceKind) {
      list = list.filter((s) => s.serviceKind === filter.serviceKind || s.rawKind === filter.serviceKind);
    }
    if (filter.rawKind) {
      list = list.filter((s) => s.rawKind === filter.rawKind);
    }
    if (filter.districtId) {
      list = list.filter((s) => s.districtId === filter.districtId);
    }
    if (Number.isFinite(filter.x) && Number.isFinite(filter.z)) {
      const maxD = Number.isFinite(filter.maxDistanceM) ? filter.maxDistanceM : Infinity;
      list = list
        .map((s) => ({
          ...s,
          distanceM: +Math.hypot(s.worldPosition.x - filter.x, s.worldPosition.z - filter.z).toFixed(2),
        }))
        .filter((s) => s.distanceM <= maxD)
        .sort((a, b) => a.distanceM - b.distanceM);
    }
    return list;
  }

  queryArrivalSockets(filter = {}) {
    const targetHubId = filter.hubId ? resolveCanonicalHubId(filter.hubId) : null;
    let list = [];
    for (let i = 0; i < this._hubList.length; i++) {
      const hub = this._hubList[i];
      if (targetHubId && hub.hubId !== targetHubId) continue;
      list.push(...hub.worldArrivalSockets);
    }
    if (filter.arrivalKind) {
      list = list.filter((a) => a.arrivalKind === filter.arrivalKind || a.rawKind === filter.arrivalKind);
    }
    if (filter.rawKind) {
      list = list.filter((a) => a.rawKind === filter.rawKind);
    }
    return list;
  }

  queryExhibitSockets(filter = {}) {
    const targetHubId = filter.hubId ? resolveCanonicalHubId(filter.hubId) : null;
    let list = [];
    for (let i = 0; i < this._hubList.length; i++) {
      const hub = this._hubList[i];
      if (targetHubId && hub.hubId !== targetHubId) continue;
      list.push(...hub.worldExhibitSockets);
    }
    if (filter.displayKind) {
      list = list.filter((e) => e.displayKind === filter.displayKind || e.exhibitKind === filter.displayKind);
    }
    if (filter.districtId) {
      list = list.filter((e) => e.districtId === filter.districtId);
    }
    return list;
  }

  queryRoadPorts(hubIdOrAlias = null) {
    if (hubIdOrAlias) {
      return this.getHub(hubIdOrAlias)?.worldRoadPorts.slice() || [];
    }
    return this._hubList.flatMap((h) => h.worldRoadPorts);
  }

  queryHarborPorts(hubIdOrAlias = null) {
    if (hubIdOrAlias) {
      return this.getHub(hubIdOrAlias)?.worldHarborPorts.slice() || [];
    }
    return this._hubList.flatMap((h) => h.worldHarborPorts);
  }

  bindSideDeepwellEntrances(sideEntrances = []) {
    this._sideDeepwellEntrances = sideEntrances.map((ent) => ({
      entranceId: ent.id || ent.surfaceEntranceId,
      nameZh: ent.nameZh,
      deepwellId: this.deepwellId,
      entryRole: 'outer_side_shaft',
      isPrimaryMainEntrance: false,
      isSideShaftShortcut: true,
      targetStratumFloor: ent.targetStratumFloor ?? 1,
      worldPosition: { x: ent.x, y: ent.y ?? ent.rimY ?? 0, z: ent.z },
    }));
  }

  getDeepwellTopology() {
    const freeport = this.getHub('hub_grand_freeport');
    const mainEntranceSocket =
      freeport?.worldServiceSockets.find((s) => s.rawKind === 'deepwell_main_entrance') || null;
    const returnArrivalSocket =
      freeport?.worldArrivalSockets.find((a) => a.rawKind === 'deepwell_return_arrival') || null;
    const expeditionVaultSocket =
      freeport?.worldServiceSockets.find((s) => s.rawKind === 'expedition_vault') || null;

    return {
      deepwellId: this.deepwellId,
      totalFloors: 100,
      mainEntranceHubId: 'hub_grand_freeport',
      mainEntranceDistrictId: 'freeport_deepwell_monument_plaza',
      mainEntranceSocket,
      returnArrivalSocket,
      expeditionVaultSocket,
      freeportCoreSockets: {
        grandAdventurersGuild: this.queryServiceSockets({
          hubId: 'hub_grand_freeport',
          districtId: 'freeport_grand_adventurers_guild',
        }),
        auctionHouse: this.queryServiceSockets({
          hubId: 'hub_grand_freeport',
          districtId: 'freeport_royal_auction_promenade',
        }),
        crossWorldRendezvous: this.queryArrivalSockets({
          hubId: 'hub_grand_freeport',
        }),
        estateVisitStation: this.queryServiceSockets({
          hubId: 'hub_grand_freeport',
          districtId: 'freeport_estate_embarkation_quay',
        }),
      },
      sideEntrances: this._sideDeepwellEntrances.slice(),
    };
  }
}

export default HubTopologyRegistry;

/* ============================================================================
 * W8-B7-01 L0 Fixed Core Hub Exclusion Radius & Fast World-Point Containment
 * ========================================================================== */

const FIXED_L0_HUB_EXCLUSION_RADII_M = Object.freeze({
  hub_grand_freeport: 142,
  capital_morningstar_dawncrest: 104,
  capital_emeraldbough_whitebirch: 104,
  capital_copperanvil_ironvein: 104,
  capital_ironthorn_frostgate: 104,
});

/**
 * Returns the handcrafted masterplan procedural-suppression radius (in meters)
 * for any of the 5 L0 fixed core hubs ("四城一港"), or `0` for non-L0 settlements.
 *
 * - `hub_grand_freeport` (and legacy aliases): `142` (`220m x 180m` core + terrace apron)
 * - 4 Royal Capitals (and legacy aliases): `104`
 * - Non-L0 settlements / unknown IDs: `0`
 *
 * @param {unknown} hubIdOrAlias
 * @returns {number}
 */
export function getFixedHubExclusionRadiusM(hubIdOrAlias) {
  const raw =
    typeof hubIdOrAlias === 'string'
      ? hubIdOrAlias
      : hubIdOrAlias?.hubId ??
        hubIdOrAlias?.canonicalHubId ??
        hubIdOrAlias?.settlementId ??
        hubIdOrAlias?.id ??
        '';
  const canonicalId = resolveCanonicalHubId(raw);
  if (!canonicalId) return 0;
  return FIXED_L0_HUB_EXCLUSION_RADII_M[canonicalId] ?? 0;
}

function collectCandidateHubPlacements(hubAnchorsOrPlacements) {
  if (!hubAnchorsOrPlacements) return [];
  if (typeof hubAnchorsOrPlacements.listHubs === 'function') {
    return hubAnchorsOrPlacements.listHubs() || [];
  }
  if (hubAnchorsOrPlacements instanceof Map) {
    return Array.from(hubAnchorsOrPlacements.values());
  }
  if (Array.isArray(hubAnchorsOrPlacements)) {
    return hubAnchorsOrPlacements;
  }
  if (typeof hubAnchorsOrPlacements === 'object') {
    if (typeof hubAnchorsOrPlacements.hubTopology?.listHubs === 'function') {
      const fromRegistry = hubAnchorsOrPlacements.hubTopology.listHubs();
      if (Array.isArray(fromRegistry) && fromRegistry.length > 0) {
        return fromRegistry;
      }
    }
    const aggregated = [];
    if (Array.isArray(hubAnchorsOrPlacements.royalCapitals)) {
      aggregated.push(...hubAnchorsOrPlacements.royalCapitals);
    }
    if (Array.isArray(hubAnchorsOrPlacements.enclaves)) {
      aggregated.push(...hubAnchorsOrPlacements.enclaves);
    }
    if (Array.isArray(hubAnchorsOrPlacements.settlements)) {
      aggregated.push(...hubAnchorsOrPlacements.settlements);
    }
    if (aggregated.length > 0) {
      return aggregated;
    }
    if (
      hubAnchorsOrPlacements.hubId ||
      hubAnchorsOrPlacements.canonicalHubId ||
      hubAnchorsOrPlacements.settlementId ||
      hubAnchorsOrPlacements.id
    ) {
      return [hubAnchorsOrPlacements];
    }
    const out = [];
    for (const [key, val] of Object.entries(hubAnchorsOrPlacements)) {
      if (val && typeof val === 'object') {
        out.push(val.hubId || val.id ? val : { hubId: key, ...val });
      }
    }
    return out;
  }
  return [];
}

function extractPlacementCenterXZ(item, fallbackVerts = null) {
  const src =
    item?.worldOrigin ??
    item?.origin ??
    item?.worldPos ??
    item?.center ??
    item?.position ??
    item?.placement?.worldOrigin ??
    item;
  const hx = Number(src?.x);
  const hz = Number(src?.z);
  if (Number.isFinite(hx) && Number.isFinite(hz)) {
    return { x: hx, z: hz };
  }
  if (Array.isArray(fallbackVerts) && fallbackVerts.length >= 3) {
    let sx = 0;
    let sz = 0;
    let count = 0;
    for (let i = 0; i < fallbackVerts.length; i++) {
      const vx = Number(fallbackVerts[i]?.x);
      const vz = Number(fallbackVerts[i]?.z);
      if (Number.isFinite(vx) && Number.isFinite(vz)) {
        sx += vx;
        sz += vz;
        count++;
      }
    }
    if (count >= 3) {
      return { x: sx / count, z: sz / count };
    }
  }
  return null;
}

/**
 * Checks whether world coordinate `(wx, wz)` falls inside any of the 5 L0 fixed core hubs,
 * supporting both explicit polygon footprints (`vertices` / `polygon` / `worldProtectedZones`)
 * and circular/elliptical core exclusion radii around `(hub.x, hub.z)`.
 *
 * @param {number} wx
 * @param {number} wz
 * @param {unknown} [hubAnchorsOrPlacements=null]
 * @param {number} [extraMarginM=0]
 * @returns {{ inside: boolean, hubId: string | null, distanceM: number, exclusionRadiusM: number }}
 */
export function isPointInsideFixedL0Hub(wx, wz, hubAnchorsOrPlacements = null, extraMarginM = 0) {
  const x = Number(wx);
  const z = Number(wz);
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return { inside: false, hubId: null, distanceM: Infinity, exclusionRadiusM: 0 };
  }

  const marginM = Number.isFinite(Number(extraMarginM)) ? Number(extraMarginM) : 0;
  const candidates = collectCandidateHubPlacements(hubAnchorsOrPlacements);
  if (candidates.length === 0) {
    return { inside: false, hubId: null, distanceM: Infinity, exclusionRadiusM: 0 };
  }

  let bestInside = null;
  let nearestOutside = null;
  const seenHubCenters = new Set();

  for (let i = 0; i < candidates.length; i++) {
    const item = candidates[i];
    if (!item || typeof item !== 'object') continue;
    const canonicalId = resolveCanonicalHubId(
      item.hubId ?? item.canonicalHubId ?? item.settlementId ?? item.id ?? ''
    );
    if (!canonicalId) continue;

    const baseRadiusM = getFixedHubExclusionRadiusM(canonicalId);
    if (baseRadiusM <= 0) continue;
    const effectiveRadiusM = Math.max(0, baseRadiusM + marginM);

    const directVerts =
      Array.isArray(item.vertices) && item.vertices.length >= 3
        ? item.vertices
        : Array.isArray(item.polygon) && item.polygon.length >= 3
          ? item.polygon
          : null;

    const center = extractPlacementCenterXZ(item, directVerts);
    if (!center) continue;

    const dedupeKey = `${canonicalId}:${center.x.toFixed(2)}:${center.z.toFixed(2)}`;
    if (seenHubCenters.has(dedupeKey) && !directVerts && !Array.isArray(item.worldProtectedZones)) {
      continue;
    }
    seenHubCenters.add(dedupeKey);

    const distCenterM = Math.hypot(x - center.x, z - center.z);
    let inside = distCenterM <= effectiveRadiusM + 1e-6;

    const coreRx = Number(item.coreRadiusX ?? item.footprintRx);
    const coreRz = Number(item.coreRadiusZ ?? item.footprintRz);
    if (!inside && Number.isFinite(coreRx) && coreRx > 0 && Number.isFinite(coreRz) && coreRz > 0) {
      const erx = Math.max(1, coreRx + marginM);
      const erz = Math.max(1, coreRz + marginM);
      const nx = (x - center.x) / erx;
      const nz = (z - center.z) / erz;
      if (nx * nx + nz * nz <= 1 + 1e-6) {
        inside = true;
      }
    }

    if (!inside && directVerts) {
      const polyDist = distancePointToPolygon2D(x, z, directVerts);
      if (polyDist <= Math.max(0, marginM) + 1e-6) {
        inside = true;
      }
    }

    if (!inside && Array.isArray(item.worldProtectedZones)) {
      const procMargin = Number(item.proceduralBuildingExclusionMarginM) || 0;
      const polyMargin = Math.max(0, marginM + procMargin);
      for (let zIdx = 0; zIdx < item.worldProtectedZones.length; zIdx++) {
        const zone = item.worldProtectedZones[zIdx];
        const wVerts = zone?.worldVertices || zone?.vertices;
        if (Array.isArray(wVerts) && wVerts.length >= 3) {
          if (distancePointToPolygon2D(x, z, wVerts) <= polyMargin + 1e-6) {
            inside = true;
            break;
          }
        }
      }
    }

    const roundedDist = +distCenterM.toFixed(4);
    const roundedRadius = +effectiveRadiusM.toFixed(4);

    if (inside) {
      if (!bestInside || distCenterM < bestInside.rawDist) {
        bestInside = {
          rawDist: distCenterM,
          result: {
            inside: true,
            hubId: canonicalId,
            distanceM: roundedDist,
            exclusionRadiusM: roundedRadius,
          },
        };
      }
    } else if (!nearestOutside || distCenterM < nearestOutside.rawDist) {
      nearestOutside = {
        rawDist: distCenterM,
        result: {
          inside: false,
          hubId: null,
          distanceM: roundedDist,
          exclusionRadiusM: roundedRadius,
        },
      };
    }
  }

  if (bestInside) return bestInside.result;
  if (nearestOutside) return nearestOutside.result;
  return { inside: false, hubId: null, distanceM: Infinity, exclusionRadiusM: 0 };
}
