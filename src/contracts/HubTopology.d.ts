/**
 * @file src/contracts/HubTopology.d.ts
 * Grand Luxurious Fixed Core Hub topology contract governing the Four Grand
 * Capital Plazas and Greysail Cove Freeport (Wave 8 A-P03, contractVersion = 1).
 *
 * Three-layer world topology:
 * - L0_fixed_core:       Handcrafted, versioned multi-district core hubs with
 *                        explicit craftsmanship budgets, service sockets,
 *                        arrival sockets, road/harbor ports, and exhibit sockets.
 * - L1_constrained_urban: Seed-constrained surrounding wards, streets, and shops.
 * - L2_procedural_outer:  High-randomness wilderness, villages, ruins, and secrets.
 *
 * Quality mandate:
 * - Fixed core hubs MUST meet grand multi-district architectural craftsmanship
 *   budgets and NEVER degrade into bare minimal placeholder squares.
 * - Procedural outer buildings MUST respect protectedZones and cameraSafeZones.
 */

import type { InteractionSocket } from './Interaction.js';
import type {
  AabbBounds,
  Collider,
  Mat4Tuple,
  Portal,
  RoomVolume,
  SurfaceSpan,
  Vec3,
} from './Spatial.js';

export type CanonicalFixedHubId =
  | 'capital_morningstar_dawncrest'
  | 'capital_emeraldbough_whitebirch'
  | 'capital_copperanvil_ironvein'
  | 'capital_ironthorn_frostgate'
  | 'enclave_caravan_greysail_cove_port';

export type HubTier = 'grand_freeport' | 'grand_capital_plaza';

export type HubTopologyLayer =
  | 'L0_fixed_core'
  | 'L1_constrained_urban'
  | 'L2_procedural_outer';

export type HubDistrictRole =
  | 'ceremonial_plaza'
  | 'grand_guild_hall'
  | 'auction_exchange'
  | 'deepwell_gatehouse'
  | 'harbor_quays'
  | 'artisan_promenade'
  | 'tavern_terrace'
  | 'royal_citadel'
  | 'embassy_court'
  | 'caravan_concourse';

export type HubServiceKind =
  | 'guild_reception'
  | 'auction_house'
  | 'deepwell_main_entry'
  | 'estate_visit_gate'
  | 'banking_escrow'
  | 'inn_lodging'
  | 'blacksmith_atelier'
  | 'tailor_salon'
  | 'harbor_master'
  | 'caravan_dispatch'
  | 'party_recruitment_board'
  | 'provenance_appraiser';

export type HubArrivalKind =
  | 'host_return'
  | 'friend_join'
  | 'party_rally'
  | 'homeland_gateway'
  | 'harbor_disembark'
  | 'deepwell_ascent';

export type HubConnectionPortKind =
  | 'imperial_road'
  | 'regional_road'
  | 'harbor_channel'
  | 'coastal_seam'
  | 'deepwell_tunnel'
  | 'airship_mooring';

export type HubExhibitKind =
  | 'garment_mannequin'
  | 'relic_pedestal'
  | 'weapon_rack'
  | 'estate_showcase_plaque'
  | 'trophy_arch'
  | 'shop_signboard'
  | 'companion_paddock';

/**
 * Handcrafted scale, architectural density, and performance budget enforcing
 * grand multi-district plazas and freeports rather than bare placeholders.
 */
export interface HubCraftsmanshipBudget {
  tier: HubTier;
  minFootprintSpanMeters: number;
  minDistrictCount: number;
  minLandmarkCount: number;
  minInteractiveServiceSockets: number;
  minExhibitDisplaySockets: number;
  minAmbientPropDensityPer100Sqm: number;
  requiresMultiStoryInteriors: boolean;
  requiresPromenadeLightingAndSignage: boolean;
  requiresHandcraftedSilhouettes: true;
  disallowBarePlaceholderGeometry: true;
  maxActiveDrawCallsPerDistrict: number;
  voxelStyleVerified: true;
}

/**
 * Distinct functional quarter within a Grand Fixed Core Hub.
 */
export interface HubDistrictSpec {
  districtId: string;
  nameKey: string;
  role: HubDistrictRole;
  localBounds: AabbBounds;
  elevationStories: number;
  landmarkAssetIds: string[];
  serviceSocketIds: string[];
  exhibitSocketIds: string[];
  cameraSafeZones: AabbBounds[];
}

export interface ServiceSocket {
  socketId: string;
  serviceKind: HubServiceKind;
  districtId: string;
  localTransform?: Mat4Tuple;
  localPosition: Vec3;
  facingYawRad: number;
  floorId: number;
  interactionRadiusM: number;
  requiredClearanceM: number;
  interactionSocket?: InteractionSocket;
}

export interface ArrivalSocket {
  socketId: string;
  arrivalKind: HubArrivalKind;
  districtId: string;
  localPosition: Vec3;
  facingYawRad: number;
  floorId: number;
  safeRadiusM: number;
  maxSimultaneousActors: number;
}

export interface ConnectionPort {
  portId: string;
  portKind: HubConnectionPortKind;
  localPosition: Vec3;
  outwardDirection: Vec3;
  widthMeters: number;
  floorId: number;
  blendCorridorLengthM: number;
  targetDomainId: number;
}

export interface ExhibitDisplaySocket {
  exhibitId: string;
  districtId: string;
  displayKind: HubExhibitKind;
  localPosition: Vec3;
  facingYawRad: number;
  floorId: number;
  bounds: AabbBounds;
  supportsProvenancePlaque: boolean;
  supportsVisitorInspection: boolean;
}

export interface HubPolygon2D {
  id: string;
  label: string;
  vertices: Array<{ x: number; z: number }>;
  minY?: number;
  maxY?: number;
  protectionKind:
    | 'no_procedural_overlap'
    | 'camera_safe_corridor'
    | 'nav_promenade'
    | 'ceremonial_plaza'
    | 'harbor_basin';
}

/**
 * Canonical L0 fixed core anchor reserved prior to procedural road and urban
 * expansion inside MacroWorldGraph.
 */
export interface HubAnchor {
  hubId: CanonicalFixedHubId | string;
  hubTier: HubTier;
  polityId: string;
  topologyVersion: number;
  layer: 'L0_fixed_core';
  localBounds: AabbBounds;
  districts: HubDistrictSpec[];
  craftsmanshipBudget: HubCraftsmanshipBudget;
  serviceSockets: ServiceSocket[];
  arrivalSockets: ArrivalSocket[];
  roadPorts: ConnectionPort[];
  harborPorts: ConnectionPort[];
  exhibitDisplaySockets: ExhibitDisplaySocket[];
  protectedZones: HubPolygon2D[];
  cameraSafeZones: AabbBounds[];
  walkableFloors?: SurfaceSpan[];
  colliders?: Collider[];
  portals?: Portal[];
  rooms?: RoomVolume[];
}

export interface HubPlacementResult {
  hubId: CanonicalFixedHubId | string;
  topologyVersion: number;
  worldOrigin: Vec3;
  worldYawRad: number;
  connectedRoadIds: string[];
  connectedSeaLaneIds: string[];
  verifiedClearOfProceduralOverlap: boolean;
}
