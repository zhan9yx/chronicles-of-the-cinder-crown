/**
 * @file src/contracts/AssetPackContract.d.ts
 * Frozen contract governing Track C isolated polymorphic asset packs under
 * src/content/packs/<domain>/.
 *
 * Hard isolation & quality gates:
 * - Track C writes ONLY to src/content/packs/<domain>/** and inherits read-only
 *   from the 26 concrete polymorphic base classes in src/registry/PolymorphicBaseClasses.js.
 * - Every pack MUST support dynamic import() lazy loading and explicit disposal.
 * - Every 3D asset entry MUST declare meters, +Y up, +Z forward, feet/bottom-center
 *   pivot at y = 0, explicit bounds, colliders, VoxelBuildBudget, and IconRecipe.
 * - Strict hygiene: ZERO Unicode emoji, ZERO spaced middle-dot strings, and ZERO
 *   smooth geometry primitives (100% stepped greedy/instanced micro-voxel geometry).
 */

import type {
  AabbBounds,
  Collider,
  Portal,
  RoomVolume,
  SurfaceSpan,
} from './Spatial.js';
import type { BodyProfile } from './Character.js';
import type {
  BodyRegionId,
  CanonicalBoneId,
  GarmentShellLayer,
  SocketTransform,
} from './Rig.js';
import type { InteractionSocket } from './Interaction.js';
import type { ResourceScope } from './Assets.js';
import type { EncounterRarityTier, RewardCategory } from './Rewards.js';
import type { HubAnchor, HubCraftsmanshipBudget, HubTier } from './HubTopology.js';

export type AssetPackDomain =
  | 'biomes'
  | 'flora'
  | 'subterranean'
  | 'buildings_rural'
  | 'buildings_civic'
  | 'labyrinth_structures'
  | 'furnishings'
  | 'premises'
  | 'settlement_layouts'
  | 'weather_curtains'
  | 'races_classes'
  | 'monsters'
  | 'fauna'
  | 'pets'
  | 'wardrobe'
  | 'weapons_tools'
  | 'culinary_tableware'
  | 'relics_artifacts'
  | 'maritime'
  | 'quests_factions'
  | 'cultures';

/**
 * Exact set of 26 concrete polymorphic base classes exported by
 * src/registry/PolymorphicBaseClasses.js (all inheriting from PolymorphicEntityBase).
 */
export type PolymorphicBaseClassName =
  | 'RaceAndSubraceBase'
  | 'ClassAndSubclassBase'
  | 'BiomeAndLandformBase'
  | 'ArchitecturalComplexBase'
  | 'ArticulatedCreatureSculptBase'
  | 'FactionTerritoryBase'
  | 'QuestChainGraphBase'
  | 'PolityNationArchetype'
  | 'SettlementLayoutPlannerBase'
  | 'ArchitecturalBuildingBase'
  | 'IsekaiMonsterEcologyArchetypeBase'
  | 'SubterraneanStratumBiomeBase'
  | 'LabyrinthInhabitedStructureBase'
  | 'MonsterCulinaryIngredientAndDishBase'
  | 'IsekaiRelicAndGuildArtifactBase'
  | 'InterconnectedSagaThreadNodeBase'
  | 'VolumetricWeatherCurtainProfileBase'
  | 'ArchitecturalMassingAndDecayBase'
  | 'NaturalFaunaSizeTierArchetypeBase'
  | 'TameablePetArchetypeBase'
  | 'LeasablePremisesArchetypeBase'
  | 'PlaceableInteriorFurnishingBase'
  | 'HiredNpcStaffContractBase'
  | 'SeafaringVesselArchetypeBase'
  | 'OffshoreIslandAndSeaEncounterBase'
  | 'SubterraneanSparseEnclaveBase';

export type AssetCategory =
  | 'flora'
  | 'prop'
  | 'furnishing'
  | 'garment'
  | 'weapon_tool'
  | 'dish_tableware'
  | 'relic'
  | 'creature'
  | 'fauna'
  | 'pet'
  | 'building'
  | 'complex'
  | 'vessel'
  | 'biome_wonder'
  | 'weather_curtain'
  | 'narrative';

export type VoxelGeometryMode =
  | 'greedy_micro_voxel'
  | 'instanced_micro_voxel'
  | 'procedural_data_only';

export type FashionSlotId =
  | 'headwear_hat'
  | 'face_accessory'
  | 'upper_outfit'
  | 'lower_outfit'
  | 'footwear_shoes'
  | 'cloak_backpiece'
  | 'waist_ornament';

/**
 * Mandatory offline-baked orthographic atlas icon recipe exported by every asset
 * entry so Track B can bake true 1:1 icons with zero runtime rasterization.
 */
export interface IconRecipe {
  recipeId: string;
  assetId: string;
  track: 'atlas';
  projection: 'orthographic';
  geometryId: string;
  azimuthDeg?: number;
  elevationDeg?: number;
  bakeResolutionPx: number;
  outputSizePx: 96 | 128;
  cameraFramingRatio?: number;
  safePaddingRatio?: number;
  tintChannels?: Array<'primary' | 'secondary' | 'fixed'>;
  primaryMaterialIds?: string[];
  secondaryMaterialIds?: string[];
  fixedMaterialIds?: string[];
  canonicalBodyProfile?: string;
  rotationOverrideDeg?: [number, number, number];
}

/**
 * Mandatory geometry, primitive, draw-call, and shared-material budget declaration.
 * Smooth Three.js primitives are strictly forbidden (usesSmoothPrimitives must be false).
 */
export interface VoxelBuildBudget {
  category: AssetCategory;
  geometryMode: VoxelGeometryMode;
  maxPrimitives: number;
  declaredPrimitives: number;
  maxVertices?: number;
  declaredVertices?: number;
  maxDrawCalls?: number;
  declaredDrawCalls?: number;
  sharedMaterialKeys: string[];
  instanced: boolean;
  voxelSizeMeters: number;
  usesSmoothPrimitives: false;
  geometryPrimitives?: string[];
}

/**
 * Required anti-clipping, layered shell, dye-channel, and icon metadata for
 * wardrobe garment assets.
 */
export interface GarmentAssetMeta {
  slot: FashionSlotId;
  shellLayer: Exclude<GarmentShellLayer, 0>;
  shellOffsetMeters: number;
  bodyMask: BodyRegionId[];
  preserveMask?: BodyRegionId[];
  requiredBones: CanonicalBoneId[];
  clearanceByRegion: Partial<Record<BodyRegionId, number>>;
  incompatibleTags: string[];
  dyeChannels: {
    primary: boolean;
    secondary: boolean;
    hardwareFixed: boolean;
  };
  defaultPrimaryDyeId: string;
  defaultSecondaryDyeId: string;
  collectionId: string;
  acquisitionChannels: string[];
  iconRecipe: IconRecipe;
}

export type FurnishingSlotType =
  | 'counter'
  | 'display_shelf'
  | 'workbench_anvil'
  | 'cooking_hearth'
  | 'bed_rest'
  | 'storage_chest'
  | 'dining_table'
  | 'lighting'
  | 'pet_bed'
  | 'decor';

/**
 * Required grid footprint, physical collider, and interaction socket metadata for
 * placeable interior furnishings (aligned with PlaceableInteriorFurnishingBase).
 */
export interface FurnishingAssetMeta {
  functionalSlotType: FurnishingSlotType;
  footprintW: number;
  footprintD: number;
  heightM: number;
  requiresFrontAccessClearance: boolean;
  colliders: Collider[];
  interactionSockets: InteractionSocket[];
  contributionSpec: {
    comfortScoreDelta: number;
    displaySlotCapacity: number;
    storageSlotCapacity: number;
    customerSeatCapacity: number;
    lightRadiusM: number;
  };
  iconRecipe: IconRecipe;
}

/**
 * Required multi-story structural physics, doorway clearance, and zero-floating-voxel
 * verification metadata for architectural buildings and complexes.
 */
export interface BuildingAssetMeta {
  buildingRole: string;
  polityId: string;
  stories: number;
  prosperityStatesSupported: Array<'ruined' | 'weathered' | 'flourishing' | 'prosperous'>;
  doorClearWidthM: number;
  doorClearHeightM: number;
  floors: SurfaceSpan[];
  colliders: Collider[];
  portals: Portal[];
  rooms?: RoomVolume[];
  zeroFloatingVoxelsVerified: boolean;
}

export type CreatureSizeTier =
  | 'tiny_critter'
  | 'small_fauna'
  | 'medium_herd_predator'
  | 'large_beast'
  | 'colossal_megafauna'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'huge'
  | 'colossal';

/**
 * Required skeletal rig, hitbox, plain-naming, and animation metadata for monsters,
 * natural fauna, and companion pets.
 */
export interface CreatureAssetMeta {
  rigCategory: 'biped' | 'quadruped' | 'arachnid' | 'floating' | 'colossus' | 'avian' | 'aquatic';
  sizeTier: CreatureSizeTier;
  voxelSizeMeters: number;
  bodyProfile?: BodyProfile;
  sockets?: SocketTransform[];
  colliders: Collider[];
  plainNamingVerified: boolean;
  animateStates: string[];
}

export interface AssetBuildContext {
  scope: ResourceScope;
  variantSeed?: number;
  polityId?: string;
  prosperityState?: 'ruined' | 'weathered' | 'flourishing' | 'prosperous';
  sharedMaterials?: Record<string, unknown>;
}

export interface BuiltAssetHandle {
  readonly assetId: string;
  readonly object3D: unknown;
  dispose(): void;
}

/**
 * Optional discovery, biome/culture tagging, and reward suggestion metadata
 * attached by Track C C8/C9 packs (Wave 8 A-P08, contractVersion = 1).
 *
 * Permission boundary:
 * - Track C may declare appearance signatures, biome/climate/culture tags,
 *   suggested rarityTier, and interaction hints.
 * - Drop probabilities, world-unique eligibility, combat stats, provenance
 *   stamps, and trade certification remain exclusively adjudicated by Track A/B.
 */
export interface AssetDiscoveryMeta {
  schemaVersion: 1;
  rarityTier?: EncounterRarityTier;
  provenanceEligible?: boolean;
  rewardCategory?: RewardCategory;
  familyId?: string;
  variantId?: string;
  appearanceSignature?: string;
  biomeTags?: string[];
  climateTags?: string[];
  cultureTags?: string[];
  sourceEventTags?: string[];
  hubAnchorTag?: string;
  interactionPurpose?: string;
  blueprintEligible?: boolean;
  companionEligible?: boolean;
  hybridProfileId?: string;
  i18nKey?: string;
  i18nLoreKey?: string;
}

/**
 * Optional grand fixed-hub suite metadata exported by C8 Capital Core Plaza
 * and Greysail Freeport asset entries.
 */
export interface HubPlazaAssetMeta {
  schemaVersion: 1;
  hubId: string;
  hubTier: HubTier;
  topologyVersion: number;
  districtCount: number;
  craftsmanshipBudget: HubCraftsmanshipBudget;
  anchorSpec?: HubAnchor;
  serviceSocketIds: string[];
  arrivalSocketIds: string[];
  connectionPortIds: string[];
  exhibitDisplaySocketIds: string[];
  cameraSafeZonesVerified: boolean;
}

/**
 * Lightweight pre-indexed asset record allowing logical world generation to
 * query biome tags and suggested rarity without dynamically importing packs.
 */
export interface AssetIndexEntry {
  assetId: string;
  packId: string;
  familyId: string;
  tags: string[];
  rarityTier?: EncounterRarityTier;
  visualHash: string;
}

/**
 * Canonical descriptor exported for every individual asset entry inside a Track C pack.
 */
export interface AssetEntryDescriptor {
  id: string;
  name: string;
  nameEn: string;
  lore: string;
  category: AssetCategory;
  domain: AssetPackDomain;
  baseClass: PolymorphicBaseClassName;
  tags: string[];
  units: 'meter';
  upAxis: '+Y';
  forwardAxis: '+Z';
  pivotOrigin?: 'feet_bottom_center';
  pivot: { x: number; y: 0; z: number };
  allowSubmergedBelowZero?: boolean;
  bounds: AabbBounds;
  colliders: Collider[];
  interactionSockets?: InteractionSocket[];
  budget: VoxelBuildBudget;
  iconRecipe: IconRecipe;
  garmentMeta?: GarmentAssetMeta;
  furnishingMeta?: FurnishingAssetMeta;
  buildingMeta?: BuildingAssetMeta;
  creatureMeta?: CreatureAssetMeta;
  discoveryMeta?: AssetDiscoveryMeta;
  hubPlazaMeta?: HubPlazaAssetMeta;
  createInstance?(): unknown;
  buildVisual?(ctx: AssetBuildContext): BuiltAssetHandle;
}

export interface LoadedAssetPack {
  readonly packId: string;
  readonly entries: readonly AssetEntryDescriptor[];
  readonly instances: readonly unknown[];
  dispose(): void;
}

/**
 * Module-level contract exported by every lazy-loadable asset pack in
 * src/content/packs/<domain>/.
 */
export interface LazyAssetPack {
  readonly contractVersion: 1;
  readonly packId: string;
  readonly packVersion: string;
  readonly domain: AssetPackDomain;
  readonly polityIds?: readonly string[];
  readonly baseClassesUsed: readonly PolymorphicBaseClassName[];
  readonly lazyLoadable: true;
  readonly entries: readonly AssetEntryDescriptor[];
  load?(scope: ResourceScope): Promise<LoadedAssetPack>;
  registerInto?(registry: unknown): number;
  dispose?(): void;
}
