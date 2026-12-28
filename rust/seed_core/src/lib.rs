//! Core deterministic simulation, voxel, fluid ledger, hydro, chemistry, ecology,
//! combat, economy, protocol, kernel registry, and golden replay engine for
//! Chronicles of the Cinder Crown.

pub mod action_vocab;
pub mod asset_id;
pub mod atlas_mesher;
pub mod atomic;
pub mod causal_trace;
pub mod chemistry;
pub mod clock;
pub mod combat;
pub mod combat_tactics;
pub mod crafting_and_enchanting;
pub mod cvox;
pub mod dormant_region;
pub mod ecology_ai;
pub mod ecology_bands;
pub mod ecosystem_migration;
pub mod economy;
pub mod entity;
pub mod event_bus;
pub mod evolution;
pub mod faction_economy_contracts;
pub mod fluid_container;
pub mod golden_replay;
pub mod horizon_refinement;
pub mod hydro;
pub mod kernel;
pub mod material;
pub mod micro_landscape;
pub mod character_v2;
pub mod motion_v2;
pub mod npc_social_group;
pub mod outfit;
pub mod party;
pub mod personality;
pub mod profession;
pub mod prop_placement;
pub mod quest;
pub mod relief;
pub mod resident_protocol;
pub mod rng;
pub mod seasonal_weather_and_hazards;
pub mod seed_session;
pub mod seed_subsystem_bridge;
pub mod settlements;
pub mod species_registry;
pub mod status;
pub mod taxonomy;
pub mod trophy;
pub mod urban_grammar;
pub mod vessel_wind_hydro;
pub mod voxel_field;
pub mod world_assets;
pub mod world_delta;
pub mod world_event_scheduler;
pub mod world_gen;
pub mod world_quests_and_delves;

pub use serde_json;

pub use action_vocab::{
    ActionChannel, ActionCue, ActionRejectReason, ActionTransitionSpec, ActionVocabulary,
    CheckedActionResolution, EMERGENT_PRIMITIVES, EXTENDED_EMERGENT_PRIMITIVES, EyeMood, EyeState,
    PupilShape,
};
pub use atlas_mesher::{
    AtlasChunkMesh, RenderBucket, build_chunk_atlas_mesh, classify_render_bucket,
    material_pbr_rgba, pack_rgb, unpack_rgb,
};
pub use atomic::{
    AtomicError, AtomicHost, AtomicPort, AtomicPortKind, AtomicWorld, ItemInstance, PortLease,
    PortLeaseTable,
};
pub use causal_trace::{
    CausalEntry, CausalTrace, CausalTraceError, DEFAULT_CAUSAL_TRACE_CAPACITY, ExplainRecord,
};
pub use chemistry::{
    ChemistryEvent, ChemistryNode, ChemistryWorld, ElementState, StatusEffect, StatusKind,
};
pub use clock::{
    COMBAT_ROUND_MS, COMBAT_ROUND_SECONDS, CalendarDate, ClockError, CombatClock, CombatClockMode,
    CombatClockStep, DAYS_PER_SEASON, DEFAULT_BASE_AMBIENT_TEMP_C, DEFAULT_BASE_RATE,
    DEFAULT_CALENDAR_ID, DEFAULT_FIXED_HZ, DayPhase, IMPERIAL_DAYS_PER_SEASON, LONG_REST_SECONDS,
    RationalClock, SECONDS_PER_DAY, SECONDS_PER_HOUR, SECONDS_PER_MINUTE, SHORT_REST_SECONDS,
    STANDARD_DAYS_PER_SEASON, SUBTICK_UNITS_PER_MS, SUBTICK_UNITS_PER_SECOND, SUBTICK_UNITS_PER_US,
    Season, Step, Tick, WorldClock, count_crossed_daily_threshold, count_crossed_days,
    count_crossed_hours, count_crossed_minutes, count_crossed_periodic_interval,
    days_per_season_for_calendar, derive_calendar_date,
};
pub use combat::{
    CombatEngine, CombatError, CombatMode, CombatantState, EncounterSummary, SkillDef,
    SkillOutcome, SwingPhase, WeaponSwingArchetype, actor_entity_id, actor_target_ref,
};
pub use combat_tactics::{
    IntelligenceTier, TacticalUnit, TacticsDecision, TacticsOrder, TacticsPlanner,
};
pub use cvox::{
    CVOX_HEADER_BYTES, CVOX_MAGIC, CVOX_VERSION_V1, CvoxError, CvoxHeader, CvoxModel,
    CvoxPaletteEntry,
};
pub use dormant_region::{
    DAILY_CAMP_HUNGER_STEP, DAILY_SUPPLY_PRESSURE_STEP, DormantRegionLedger, DormantRegionState,
};
pub use ecology_ai::{EcologyContext, EcologyDecision, EcologyIntent, EcologyPlanner};
pub use ecology_bands::{
    AgrarianBand, AtlasEcologySource, CanopyBand, EcologyBandId, EcologyBands, EcologyCatalogClass,
    EcologyCatalogRow, EcologyChunkPlan, EcologyClassification, EcologyContextSample, EcologyLayer,
    EcologyPlacementSlot, EcologyQualityTier, EcologyRejection, EcologySiteSample, EcologySlotDemand,
    EcologyTerrainSample, EcologyTerrainSource, EcotoneBlend, GroundcoverBand, GroundingMode,
    LithicBand, SyntheticEcologySource, admit_catalog_row, classify_bands, classify_site,
    plan_chunk,
};
pub use economy::{
    DEFAULT_MARKET_REGION_ID, DEFAULT_RESTOCK_INTERVAL_TICKS, EconomyError, EconomyWorld,
    MarketGoods, RegionMarket, ResidentTradePort, TradeQuote, TradeReceipt,
};
pub use entity::{
    DiningReceipt, DiningReceiptError, DiningReceiptLog, DiningReplayOutcome, EntityId, TargetRef,
};
pub use event_bus::{WorldEvent, WorldEventBus};
pub use evolution::{
    AllowListNamingAuthority, EvolutionCondition, EvolutionContext, EvolutionEdge, EvolutionError,
    EvolutionGraph, EvolutionStepRecord, EvolutionTarget, EvolutionTransaction, NamingAuthority,
    TemporaryForm,
};
pub use fluid_container::{
    ContainerOpening, FillOutcome, FluidContainer, FluidError, FluidKind, FluidLedger,
    FluidLedgerStateSnapshot, FluidSink, FluidSource, OpeningKind, StepOutcome, TransferOutcome,
    VolumeCurvePoint,
};
pub use golden_replay::{
    FluidContainerFixture, FluidContainerSuite, FluidGoldenFile, GoldenFixtureCase,
    GoldenFixtureFile, GoldenFixtureOutcome, GoldenFluidCase, GoldenReplayError,
    GoldenReplayReport, GoldenReplaySummary, ReplayError, load_json_fixture,
    replay_fluid_container_fixture, replay_fluid_container_suite, replay_golden_dir,
    replay_golden_file, verify_fluid_container_fixture,
};
pub use hydro::{HydroBlade, HydroGate, HydroRotor, HydroStepOutput, Vec3};
pub use kernel::{
    ClockTickSystem, Draft, DraftEvent, DraftPatch, EntityKey, Frame, FrameContact, FrameInput,
    RegisterError, Reject, RejectCode, Scope, SeedSystem, SystemRegistry,
};
pub use material::{MaterialError, SemanticMaterial, SemanticMaterialTable};
pub use outfit::{
    ALLOWED_CLOTH_SOCKETS, BodyArchetype, CANONICAL_HUMANOID_BONES, CANONICAL_HUMANOID_SOCKETS,
    ClothPanelSpec, FittedGarmentPlan, GarmentLayer, HeroHeadRigSpec, MAX_HERO_HEAD_VOXEL_M,
    OutfitError, PROTECTED_PRESERVE_REGIONS, SegmentShellSpec, VoxelGarmentAsset,
    VoxelGarmentBundle, fit_segmented_garment, validate_hero_head_spec,
};
pub use party::{
    MAX_RAID_SEATS, MAX_RAID_TEAMS, MAX_SEATS_PER_TEAM, PartyError, RaidRoster, ResidentPartyPort,
    SeatState, SettlementReceipt,
};
pub use personality::{AffinityEntry, AffinityError, AffinityStore, HabitFlags, PersonalityProfile};
pub use profession::{
    ProfessionCatalog, ProfessionCategory, ProfessionDef, ProfessionError, ProfessionProgress,
    ProfessionRoster, ResidentProfessionDirectory, ResidentRole, merge_passports_high_water,
};
pub use quest::{
    QuestEngine, QuestError, QuestLayer, QuestNode, QuestState, QuestTimeoutOutcome,
    QuestTriggerEvent, QuestTriggerKind, VERTICAL_SLICE_QUEST_ID,
};
pub use relief::{
    BoundaryMode, ColumnSpans, ColumnTile, LithologyId, MacroField, MacroSample, MeshPacket, Q,
    ReliefError, ReliefMaterialId, ReliefSitePlan, SolidSpan, SpanFlags, SparseColumnWorld,
    SurfaceHit, SurfaceMaterialSample, SurfaceQuery, TerrainRevision,
};
pub use resident_protocol::{
    ApplyResult, PublishResult, RegionKey, ResidentAuthority, ResidentCursor, ResidentIntent,
    ResidentInteractionKind, ResidentPageRequest, ResidentPosition, ResidentProtocolError,
    ResidentRow, ResidentScope, ResidentStream, ResidentStreamClient, StreamPage,
    compute_stream_state_digest, read_resident_intent, read_resident_page,
};
pub use rng::{
    LegacyStream, LegacyStreamSnapshot, LegacyWorldRngStreams, RngError, SeedRng,
    WORLD_RNG_SCHEMA_VERSION, WORLD_RNG_STREAM_NAMES, compute_deterministic_hash128,
    derive_region_seed, derive_stream_seed,
};
pub use seed_session::{
    EcologyCreatureState, FluidExchangeTelemetry, FluidLedgerSnapshot, LaunchMode,
    LaunchPolicyCheck, LaunchPolicyReport, SEED_SNAPSHOT_SCHEMA_VERSION, SeedSession,
    SeedSessionError, SessionStepReport, WorldInteractable, WorldInteractableKind,
};
pub use species_registry::{SpeciesError, SpeciesRecord, SpeciesRegistry};
pub use status::{
    StackPolicy, StatMod, StatusApplyOutcome, StatusDefinition, StatusError, StatusInstance,
    StatusRegistry, StatusStore, StatusTickOutput, TickEffect, VfxCue, bridge_status_to_chemistry,
};
pub use taxonomy::{CombatRole, Rank, SubTag, TaxonomyError, UnitTaxonomy};
pub use voxel_field::{
    BRICK_SIZE, BRICK_VOLUME, ColliderBox, VoxelBrick, VoxelCell, VoxelField, WatertightReport,
};
pub use world_delta::{
    ContinuityAnchor, DeltaError, RegionDeltaOp, RegionDeltaStore, validate_public_op,
    validate_region_port_world,
};
pub use world_gen::{
    BiomeKind, MAT_ASH_ROCK, MAT_GRASS, MAT_SAND, MAT_STONE, MAT_WATER, PALETTE_ASH_ROCK,
    PALETTE_GRASS, PALETTE_SAND, PALETTE_STONE, PALETTE_WATER, WATER_LEVEL_Y, WorldGen,
};

include!(concat!(env!("OUT_DIR"), "/generated_modules.rs"));
pub mod mill_vertical_slice;
pub use serde;
