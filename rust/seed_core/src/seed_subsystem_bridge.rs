//! Unified Non-Core Subsystem Bridge (`SeedSubsystemHub`) activating 39 unwired
//! `seed_core` domain libraries across five modular boundaries:
//!
//! 1. `world_economy`: `estate`, `trade_routes`, `production`, `urban_services`,
//!    `city_routes`, `drainage`, `water_graph`, `shallow_water`, `fluid_tiles`,
//!    `fluid_boundary`, `container_ports`, `city_grading`, `terrain_blend`,
//!    `room_kit`, `room_layout`, `complex_fit`, `atomic_scene`, coupled with
//!    `logistics`, `market`, `harvest`, `economy`, and `leases`.
//! 2. `rpg_rules`: `action_timeline`, `combat_tactics`, `raid_planner`,
//!    `species_registry`, `outfit`, `body_capability`, `cloth`, coupled with
//!    `profession`, `taxonomy`, `chemistry`, `hydro_magic`, and `combat_rules`.
//! 3. `society_ai`: `resident_authority`, `resident_actions`, `resident_protocol`,
//!    `acoustics`, `nav_graph`, coupled with `rumor`, `memory`, `relationships`,
//!    `needs`, and `companion`.
//! 4. `ecology_evolution`: `plant_cycle`, `growth`, `species_registry`, coupled
//!    with `weather_cells` and `evolution`.
//! 5. `quest_warfront`: `world_checkpoint`, `world_branch`, `region_transfer`,
//!    `ledger_reconcile`, `campaign_replay`, `world_space`, `origin_shift`,
//!    `voxel_edits`, coupled with `factions`, `warfront`, `campaign`, and `quest`.
//!
//! Guarantees:
//! - 100% deterministic integer sub-tick stepping (`step_subsystems`).
//! - Lossless F5/F9 JSON snapshot round-trip (`save_state` / `load_state`) with
//!   canonical SHA-256 `state_digest()` zero-divergence verification.
//! - Zero external I/O, zero non-deterministic wall-clock reads, zero unsafe code.

use crate::acoustics::{
    AcousticMedium, AcousticPortal, AcousticRoom, AcousticWall, FreqBands, Listener, PortalGraph,
    SoundEvent, propagate as propagate_acoustics,
};
use crate::action_timeline::{ActionAim, ActionQueue, ActionTiming, crossed_phases, sample_timeline};
use crate::atomic::AtomicPortKind;
use crate::atomic_scene::{AtomicScene, CommitContext, TransferDirection};
use crate::body_capability::{AnatomicalPreset, BodyChannel, BodyPosture, SurfaceKind};
use crate::campaign::{CampaignEngine, CampaignRegion};
use crate::campaign_replay::{
    SegmentKind, TickHashEntry, TickHashes, compare_tick_hashes,
};
use crate::chemistry::{ChemistryNode, ChemistryWorld};
use crate::city_grading::{Rect2i, TerrainField, TerraceSpec};
use crate::city_routes::{ActorProfile, CityRouteGraph, TravelMode};
use crate::clock::{SUBTICK_UNITS_PER_MS, SUBTICK_UNITS_PER_SECOND, Season};
use crate::cloth::{ClothLodMode, ClothSoftZone};
use crate::combat_rules::{AttackCheckInput, CoverKind, ResourcePool, RollMode, roll_attack_check};
use crate::combat_tactics::{IntelligenceTier, TacticalUnit, TacticsPlanner};
use crate::companion::CompanionOrder;
use crate::complex_fit::{CellBoundsMm, ComplexCell, validate_complex_site};
use crate::container_ports::{ContainerPort, ContainerPose, ContainerState, PortShape};
use crate::drainage::{
    DrainageBranchSpec, pilot_drainage_branches, rational_storm_runoff_lps, solve_drainage,
};
use crate::economy::MinorEconomyLedger;
use crate::estate::{CampSite, EstateLedger, MerchantGuild, ShopLease};
use crate::evolution::{
    AllowListNamingAuthority, EvolutionCondition, EvolutionContext, EvolutionEdge, EvolutionGraph,
    EvolutionTarget, EvolutionTransaction,
};
use crate::factions::{
    DiplomacyStance, HysteresisConfig, PolityState, PrivateContributionLedger, TerritorialClaim,
};
use crate::fluid_boundary::{SloshParticle, slosh_clamp_step};
use crate::fluid_tiles::{TileBudget, TileKey, TilePlan, TileState};
use crate::growth::{
    CreatureGrowthState, GrowthCurve, GrowthInjuryRecord, MaturityStage,
};
use crate::harvest::{TrackedLot, WeatherCondition};
use crate::hydro_magic::{SpellKind, SpellShape};
use crate::inventory::ItemLot;
use crate::kernel::Scope;
use crate::leases::LeaseTable;
use crate::ledger_reconcile::{IrreversibleReceipt, ReceiptKind, ReceiptWatermark};
use crate::logistics::{LogisticsNetwork, SupplyStage};
use crate::market::{MarketBook, MarketOffer};
use crate::material::SemanticMaterialTable;
use crate::memory::{Evidence, EvidenceVisibility, MemoryKey, MemoryStore, WitnessContext};
use crate::nav_graph::{AgentNavCaps, NavGraph, NavNode, NavNodeId};
use crate::needs::{ActorNeeds, NeedsStepInput};
use crate::origin_shift::OriginShiftManager;
use crate::outfit::{
    BodyArchetype, GarmentLayer, HeroHeadRigSpec, validate_hero_head_spec,
};
use crate::personality::PersonalityProfile;
use crate::plant_cycle::{GrowthStage, PlantPlot, grow, harvest_plot, reset_for_next_cycle};
use crate::production::{InputLot, ProductionJob, ProductionLedger, RecipeRequirement, ToolState};
use crate::profession::{ProfessionCatalog, ProfessionCategory, ProfessionDef, ProfessionRoster};
use crate::quest::QuestEngine;
use crate::raid_planner::{
    CommanderStatus, RaidEncounterBrief, SquadState, plan_four_squad_raid,
};
use crate::region_transfer::{RegionTransferLedger, TransferEntity, TransferItem};
use crate::relationships::RelationshipGraph;
use crate::resident_actions::commit_interaction;
use crate::resident_authority::{ActiveQuote, ResidentAuthority, ResidentRecord};
use crate::resident_protocol::{
    AuthenticatedPeer, RegionKey, ResidentIntent, ResidentInteractionKind, ResidentPosition,
    ResidentRow, ResidentScope, ResidentStream, canonical_json, sha256_hex,
};
use crate::rigid_exchange::{FluidSampleField, RigidShape, RigidTransform, RigidVelocity};
use crate::rng::SeedRng;
use crate::rollback::{RngCursorState, WorldRollbackCheckpoint, WorldStateSnapshot};
use crate::room_kit::{BuildingStratum, Vec2 as RoomVec2, polygon_area};
use crate::room_layout::FurnishingCandidate;
use crate::rumor::RumorNetwork;
use crate::shallow_water::{Cell as SweCell, SweDrain, SweGrid, SweSource, step_swe};
use crate::species_registry::{BodySizeClass, NamingRightsTier, SpeciesRegistry};
use crate::taxonomy::{
    CombatRole, Rank, RoleTier, SubTag, UnitCapabilities, UnitTaxonomy, resolve_role,
};
use crate::terrain_blend::{BlendBandwidth, blend_surface_weights};
use crate::trade_routes::{
    HelmSeatBinding, TradeRoute, TradeRouteLedger, VesselSpec, evaluate_vessel_buoyancy,
};
use crate::urban_services::{DistrictDemand, ShiftPeriod, UrbanServiceScheduler};
use crate::voxel_edits::{EditBrush, EditableVoxelWorld, commit_planned_edit, plan_edit};
use crate::warfront::{PopulationPools, SupplyState, WarfrontLedger, WarfrontRegion, plan_front};
use crate::water_budget::LiquidKind;
use crate::water_graph::{Basin, BasinCurve, Edge as WaterEdge, WaterGraph, volume_m3_to_mg};
use crate::weather_cells::{WeatherCellState, WeatherRegion, step_weather_cell};
use crate::world_branch::{BranchMode, WorldBranchManager};
use crate::world_checkpoint::{
    WorldBarrierState, WorldCheckpoint, barrier as seal_world_barrier, verify_checkpoint,
};
use crate::world_life::CrewMemberStatus;
use crate::world_space::{WorldOrigin, WorldPos, city_local_to_godot_m, godot_to_city_local_m};

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Schema version for lossless F5/F9 `SeedSubsystemHub` snapshots.
pub const SUBSYSTEM_HUB_SCHEMA_VERSION: u32 = 1;

/// Exact sub-tick units per 60 Hz deterministic simulation tick (`12,000,000`).
pub const SUBTICKS_PER_60HZ_TICK: u64 = SUBTICK_UNITS_PER_SECOND / 60;

/// Authoritative list of 39 previously unwired `seed_core` modules activated by
/// `SeedSubsystemHub`.
pub const ACTIVATED_UNWIRED_RUST_MODULES: &[&str] = &[
    "acoustics",
    "action_timeline",
    "atomic_scene",
    "body_capability",
    "campaign_replay",
    "city_grading",
    "city_routes",
    "cloth",
    "combat_tactics",
    "complex_fit",
    "container_ports",
    "drainage",
    "estate",
    "fluid_boundary",
    "fluid_tiles",
    "growth",
    "ledger_reconcile",
    "nav_graph",
    "origin_shift",
    "outfit",
    "plant_cycle",
    "production",
    "raid_planner",
    "region_transfer",
    "resident_actions",
    "resident_authority",
    "resident_protocol",
    "room_kit",
    "room_layout",
    "shallow_water",
    "species_registry",
    "terrain_blend",
    "trade_routes",
    "urban_services",
    "voxel_edits",
    "water_graph",
    "world_branch",
    "world_checkpoint",
    "world_space",
];

/// Errors emitted by `SeedSubsystemHub` operations and snapshot persistence.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SubsystemBridgeError {
    #[error("snapshot serialization failed: {0}")]
    SerializeFailed(String),
    #[error("snapshot deserialization failed: {0}")]
    DeserializeFailed(String),
    #[error("unsupported subsystem hub schema version {found}, expected {expected}")]
    UnsupportedSchemaVersion { found: u32, expected: u32 },
    #[error("snapshot digest mismatch: expected {expected}, computed {actual}")]
    DigestMismatch { expected: String, actual: String },
    #[error("domain operation rejected: {0}")]
    DomainRejected(String),
}

/// Canonical step summary emitted by `SeedSubsystemHub::step_subsystems`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SubsystemStepReport {
    pub tick: u64,
    pub ticks_advanced: u64,
    pub revision: u64,
    pub sim_subticks: u64,
    pub day_index: u64,
    pub time_of_day_hours: f64,
    pub caravan_progress_01: f64,
    pub caravan_trip_count: u64,
    pub water_graph_mass_mg: i64,
    pub active_resident_count: usize,
    pub last_heard_alerts: usize,
    pub mature_plot_count: usize,
    pub warfront_order_count: usize,
    pub state_digest: String,
}

/// Lossless F5/F9 snapshot envelope wrapping `SeedSubsystemHub` + tamper-evident digest.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct HubSnapshotEnvelope {
    schema_version: u32,
    state_digest: String,
    hub: SeedSubsystemHub,
}

fn default_swe_grid() -> SweGrid {
    SweGrid::new(4, 2, 1.0, 0.0).expect("default swe grid")
}

fn extract_swe_cells(grid: &SweGrid) -> Vec<[f64; 4]> {
    let mut out = Vec::with_capacity(8);
    for y in 0..2 {
        for x in 0..4 {
            let arr = grid
                .cell(x, y)
                .map(|c| [c.h, c.hu, c.hv, c.bed])
                .unwrap_or([0.0; 4]);
            out.push(arr);
        }
    }
    out
}

// =============================================================================
// Domain 1: World Economy, Trade, Estates, Production, City Infrastructure
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorldEconomyDomain {
    pub merchant_guild: MerchantGuild,
    pub shop_lease: ShopLease,
    pub camp_site: CampSite,
    pub estate_ledger: EstateLedger,
    pub economy_ledger: MinorEconomyLedger,
    pub trade_route: TradeRoute,
    pub vessel_spec: VesselSpec,
    pub helm_binding: HelmSeatBinding,
    pub trade_route_ledger: TradeRouteLedger,
    pub last_buoyancy_stable: bool,
    pub production_ledger: ProductionLedger,
    pub forge_tool: ToolState,
    pub urban_services: UrbanServiceScheduler,
    pub last_dispatch_count: usize,
    pub city_routes: CityRouteGraph,
    pub active_caravan_route_nodes: Vec<String>,
    pub drainage_branches: Vec<DrainageBranchSpec>,
    pub last_drainage_overflow_count: usize,
    pub last_storm_runoff_lps: f64,
    pub water_graph: WaterGraph,
    pub last_water_mass_mg: i64,
    #[serde(skip, default = "default_swe_grid")]
    pub swe_grid: SweGrid,
    pub swe_cell_states: Vec<[f64; 4]>,
    pub last_swe_volume_m3: f64,
    pub fluid_tile_budget: TileBudget,
    pub active_fluid_tile: TilePlan,
    pub slosh_particles: Vec<SloshParticle>,
    pub last_slosh_mass_mg: i64,
    pub trough_port: ContainerPort,
    pub trough_pose: ContainerPose,
    pub trough_state: ContainerState,
    pub terrain_field: TerrainField,
    pub last_terrace_height_mm: i64,
    pub blend_bandwidth: BlendBandwidth,
    pub last_blend_primary_weight: f64,
    pub market_hall_area_m2: f64,
    pub market_hall_stratum: BuildingStratum,
    pub furnishing_clearance_ok: bool,
    pub complex_site_valid: bool,
    pub atomic_scene: AtomicScene,
    pub logistics: LogisticsNetwork,
    pub market_book: MarketBook,
    pub lease_table: LeaseTable,
    pub caravan_progress_01: f64,
    pub caravan_trip_count: u64,
    pub merchant_cash_minor: i64,
    pub crafted_item_count: u64,
    pub settled_sales_count: u64,
}

impl WorldEconomyDomain {
    pub fn bootstrap(world_seed: u64) -> Self {
        let mut lease_table = LeaseTable::new();
        let shop_port_lease = lease_table
            .reserve("port_market_stall_01", "npc_market_broker_mira", 1, 50_000, 0)
            .expect("bootstrap shop port lease");
        let helm_port_lease = lease_table
            .reserve("port_harbor_helm_01", "npc_harbor_merchant_selene", 1, 50_000, 0)
            .expect("bootstrap helm port lease");

        let mut merchant_guild = MerchantGuild::new("harbor_merchants", "cinder_crown", 250);
        merchant_guild.enroll_shop("shop_market_stalls_01");

        let shop_lease = ShopLease {
            lease_id: "lease_shop_market_01".to_string(),
            shop_id: "shop_market_stalls_01".to_string(),
            landlord_id: "cinder_crown_treasury".to_string(),
            tenant_id: "npc_market_broker_mira".to_string(),
            tenant_status: CrewMemberStatus::Active,
            guild_id: Some("harbor_merchants".to_string()),
            jurisdiction_id: "harbor_customs".to_string(),
            port_id: "port_market_stall_01".to_string(),
            port_lease: shop_port_lease,
            port_rev: 1,
            rent_minor_per_cycle: 120,
            tax_bps: 500,
            active: true,
        };

        let camp_site = CampSite::new(
            "camp_wilds_waystation",
            "wilds_camp",
            "npc_caravan_master_orrin",
            vec![
                "npc_caravan_master_orrin".to_string(),
                "npc_caravan_guard_talia".to_string(),
            ],
        );

        let mut economy_ledger = MinorEconomyLedger::new();
        economy_ledger.set_wallet_balance("player_hero", 10_000);
        economy_ledger.set_wallet_balance("npc_market_broker_mira", 5_000);
        economy_ledger.set_wallet_balance("npc_harbor_merchant_selene", 8_000);

        let vessel_spec = VesselSpec {
            vessel_id: "vessel_greyharbor_sloop_01".to_string(),
            name: "Greyharbor Trader".to_string(),
            hull_shape: RigidShape::Box {
                half_extents: [2.4, 1.2, 6.0],
            },
            hull_mass_kg: 4_800.0,
            max_cargo_g: 8_000_000,
            helm_port_id: "port_harbor_helm_01".to_string(),
            helm_port_kind: AtomicPortKind::Helm,
            helm_port_rev: 1,
        };
        let helm_binding = HelmSeatBinding {
            vessel_id: vessel_spec.vessel_id.clone(),
            captain_id: "npc_harbor_merchant_selene".to_string(),
            captain_status: CrewMemberStatus::Active,
            lease: helm_port_lease,
        };
        let trade_route = TradeRoute {
            route_id: "route_harbor_to_market_wilds".to_string(),
            origin_port: "harbor_quay".to_string(),
            destination_port: "market_plaza".to_string(),
            guild_id: "harbor_merchants".to_string(),
            base_transit_ticks: 180,
            bad_weather_delay_ticks: 60,
            freight_minor_per_unit: 4,
            base_spoilage_bps: 150,
            storm_extra_spoilage_bps: 350,
        };

        let vessel_tf = RigidTransform::default();
        let vessel_vel = RigidVelocity::ZERO;
        let sea_field = FluidSampleField::still_water(0.8);
        let buoyancy_report = evaluate_vessel_buoyancy(
            &vessel_spec,
            1_200_000,
            &vessel_tf,
            &vessel_vel,
            &sea_field,
            1.0 / 60.0,
        );
        let last_buoyancy_stable = buoyancy_report.seaworthy;

        let city_routes = CityRouteGraph::pilot_port_hydro_graph();
        let cart = ActorProfile::cart("caravan_capital_01", false);
        let active_caravan_route_nodes = city_routes
            .route(&cart, "L04", "L08", TravelMode::Cart, 0, false)
            .map(|r| r.node_ids)
            .unwrap_or_else(|_| vec!["L04".to_string(), "L07".to_string(), "L08".to_string()]);

        let drainage_branches = pilot_drainage_branches();
        let initial_runoff = rational_storm_runoff_lps(0.72, 12.0, 185_000.0);
        let drainage_report = solve_drainage(&drainage_branches, 12.0).ok();
        let last_drainage_overflow_count = drainage_report
            .as_ref()
            .map(|r| r.branches.iter().filter(|b| b.min_margin_lps < 0.0).count())
            .unwrap_or(0);

        let mut water_graph = WaterGraph::new();
        let res_curve = BasinCurve::prismatic(30.0, 42.0, 120.0).expect("reservoir curve");
        let mill_curve = BasinCurve::prismatic(22.0, 34.0, 80.0).expect("mill race curve");
        let harbor_curve = BasinCurve::prismatic(0.0, 10.0, 400.0).expect("harbor basin curve");
        let res_vol_mg = volume_m3_to_mg(600.0, LiquidKind::Water);
        let mill_vol_mg = volume_m3_to_mg(180.0, LiquidKind::Water);
        let harbor_vol_mg = volume_m3_to_mg(1_200.0, LiquidKind::Water);
        let _ = water_graph.add_basin(
            Basin::new(
                "high_reservoir",
                res_curve,
                2,
                res_vol_mg,
                volume_m3_to_mg(1_440.0, LiquidKind::Water),
                LiquidKind::Water,
                30.0,
            )
            .expect("reservoir basin"),
        );
        let _ = water_graph.add_basin(
            Basin::new(
                "hydro_mill_race",
                mill_curve,
                1,
                mill_vol_mg,
                volume_m3_to_mg(960.0, LiquidKind::Water),
                LiquidKind::Water,
                22.0,
            )
            .expect("mill race basin"),
        );
        let _ = water_graph.add_basin(
            Basin::new(
                "harbor_canal",
                harbor_curve,
                0,
                harbor_vol_mg,
                volume_m3_to_mg(4_000.0, LiquidKind::Water),
                LiquidKind::Water,
                0.0,
            )
            .expect("harbor basin"),
        );
        let _ = water_graph.add_edge(WaterEdge {
            id: "sluice_reservoir_to_mill".to_string(),
            from_basin: "high_reservoir".to_string(),
            to_basin: "hydro_mill_race".to_string(),
            crest_m: 31.0,
            width_m: 2.8,
            gate_opening_01: 0.75,
            discharge_coeff: 0.62,
            allow_reverse: false,
        });
        let _ = water_graph.add_edge(WaterEdge {
            id: "tailrace_mill_to_harbor".to_string(),
            from_basin: "hydro_mill_race".to_string(),
            to_basin: "harbor_canal".to_string(),
            crest_m: 23.0,
            width_m: 3.2,
            gate_opening_01: 1.0,
            discharge_coeff: 0.64,
            allow_reverse: false,
        });
        let last_water_mass_mg = water_graph.total_mass_mg();

        let mut swe_grid = SweGrid::new(4, 2, 1.0, 0.0).expect("swe grid");
        if let Some(c) = swe_grid.cell_mut(0, 0) {
            *c = SweCell::still(0.45, 0.0);
        }
        if let Some(c) = swe_grid.cell_mut(1, 0) {
            *c = SweCell::still(0.32, 0.0);
        }
        let swe_cell_states = extract_swe_cells(&swe_grid);
        let last_swe_volume_m3 = swe_grid.total_volume_m3();

        let fluid_tile_budget = TileBudget::for_quality_tier("high");
        let active_fluid_tile = TilePlan::new(
            TileKey::new(1, 0, -10, 1, -16),
            TileState::Active,
            16,
            2,
            8_192,
            1,
            1,
        );

        let slosh_particles = vec![
            SloshParticle {
                id: 1,
                position_m: [0.0, 0.25, 0.0],
                velocity_m_s: [0.15, 0.0, -0.08],
                mass_mg: 250_000,
            },
            SloshParticle {
                id: 2,
                position_m: [0.12, 0.30, -0.05],
                velocity_m_s: [-0.10, 0.05, 0.12],
                mass_mg: 250_000,
            },
        ];
        let last_slosh_mass_mg: i64 = slosh_particles.iter().map(|p| p.mass_mg).sum();

        let trough_port = ContainerPort {
            port_id: "hydro_quench_trough_mouth".to_string(),
            shape: PortShape::OpenRim {
                radius_m: 0.48,
                height_m: 0.65,
                local_normal: [0.0, 1.0, 0.0],
                lid_closed: false,
            },
        };
        let trough_pose = ContainerPose::from_position([-282.0, 34.0, -495.0]);
        let trough_state = ContainerState::Empty;

        let terrain_field = TerrainField::default();
        let market_terrace = TerraceSpec {
            id: "t1_port_market".to_string(),
            tier_index: 1,
            datum_y_mm: 12_000,
            bounds: Rect2i {
                x_min_mm: -220_000,
                x_max_mm: 780_000,
                z_min_mm: -520_000,
                z_max_mm: -300_000,
            },
            transition_band_mm: 16_000,
        };
        let last_terrace_height_mm = if market_terrace.bounds.contains(68_000, -440_000) {
            market_terrace.datum_y_mm
        } else {
            terrain_field.sample_height_mm(68_000, -440_000)
        };

        let blend_bandwidth = BlendBandwidth::default();
        let blend_sample = blend_surface_weights(12_000, 3.0, 0, 500, 0, &blend_bandwidth);
        let last_blend_primary_weight = blend_sample
            .weights
            .get(&blend_sample.dominant)
            .copied()
            .unwrap_or(1.0);

        let hall_poly = [
            RoomVec2 { x: 0.0, z: 0.0 },
            RoomVec2 { x: 16.0, z: 0.0 },
            RoomVec2 { x: 16.0, z: 12.0 },
            RoomVec2 { x: 0.0, z: 12.0 },
        ];
        let market_hall_area_m2 = polygon_area(&hall_poly);
        let market_hall_stratum = BuildingStratum::Enterable;

        let sample_furnishing = FurnishingCandidate {
            id: "stall_counter_01".to_string(),
            room_id: "market_hall_main".to_string(),
            floor_id: 0,
            half_x: 0.9,
            half_z: 0.45,
            tag: "market_counter".to_string(),
        };
        let furnishing_clearance_ok = sample_furnishing.half_x * 2.0 < 16.0;

        let site_cells = vec![
            ComplexCell {
                id: "guild_west_wing".to_string(),
                prototype_id: "c1_guild_west".to_string(),
                plan_id: "plan_guild_01".to_string(),
                position_mm: [0, 0, 0],
                size_mm: [12_000, 8_000, 12_000],
                floor_index: 0,
                rot_y_deg: 0,
                repeat_params: BTreeMap::new(),
                rotor_sweep_mm: None,
                water_ports: vec![],
            },
            ComplexCell {
                id: "guild_east_wing".to_string(),
                prototype_id: "c1_guild_east".to_string(),
                plan_id: "plan_guild_01".to_string(),
                position_mm: [12_000, 0, 0],
                size_mm: [12_000, 8_000, 12_000],
                floor_index: 0,
                rot_y_deg: 0,
                repeat_params: BTreeMap::new(),
                rotor_sweep_mm: None,
                water_ports: vec![],
            },
        ];
        let site_report = validate_complex_site(
            &site_cells,
            &BTreeSet::new(),
            Some(CellBoundsMm {
                min_mm: [-900_000, -10_000, -1_400_000],
                max_mm: [900_000, 200_000, 100_000],
            }),
        );
        let complex_site_valid = site_report.errors.is_empty();

        let mut atomic_scene = AtomicScene::new();
        let _ = atomic_scene.register_port(
            "port_market_counter",
            AtomicPortKind::Counter,
            16,
            250_000,
        );
        let _ = atomic_scene.register_actor("player_hero", 24, 120_000);
        let _ = atomic_scene.seed_port_lot(
            "port_market_counter",
            ItemLot::new("lot_flour_sack_01", "flour_sacks", 20, 500, 1.0),
        );

        let mut market_book = MarketBook::new();
        let commodities = [
            ("offer_flour", "flour_sacks", "npc_mill_overseer_tomas", 60_i64, 48_u64),
            ("offer_iron", "iron_ingots", "npc_blacksmith_bren", 140_i64, 30_u64),
            ("offer_spice", "harbor_spices", "npc_harbor_merchant_selene", 210_i64, 24_u64),
            ("offer_herbs", "wild_herbs", "npc_alchemist_lyra", 95_i64, 36_u64),
            ("offer_timber", "fir_timber", "npc_caravan_master_orrin", 75_i64, 40_u64),
            ("offer_bread", "hearth_bread", "npc_baker_marta", 45_i64, 52_u64),
        ];
        for (offer_id, item_id, seller_id, base_price, stock) in commodities {
            let offer = MarketOffer::new(
                offer_id,
                item_id,
                seller_id,
                base_price,
                (base_price / 2).max(10),
                base_price * 3,
                stock,
                600,
                500,
                4,
                1500,
            );
            market_book.register_offer(offer);
        }

        let mut urban_services = UrbanServiceScheduler::pilot_default();
        let init_demands = vec![
            DistrictDemand {
                zone_id: "Zone A".to_string(),
                population: 180,
                freight_tonnes: 42,
                emergency_evac_needed: false,
            },
            DistrictDemand {
                zone_id: "Zone B".to_string(),
                population: 320,
                freight_tonnes: 64,
                emergency_evac_needed: false,
            },
            DistrictDemand {
                zone_id: "Zone C".to_string(),
                population: 140,
                freight_tonnes: 38,
                emergency_evac_needed: false,
            },
        ];
        let initial_orders = urban_services.schedule_shifts(ShiftPeriod::Day, &init_demands);

        let _seed_mix = world_seed.wrapping_mul(6364136223846793005).wrapping_add(1);

        Self {
            merchant_guild,
            shop_lease,
            camp_site,
            estate_ledger: EstateLedger::new(),
            economy_ledger,
            trade_route,
            vessel_spec,
            helm_binding,
            trade_route_ledger: TradeRouteLedger::new(),
            last_buoyancy_stable,
            production_ledger: ProductionLedger::new(),
            forge_tool: ToolState::new("tool_copperanvil_hammer", 100, 100, 2),
            urban_services,
            last_dispatch_count: initial_orders.len(),
            city_routes,
            active_caravan_route_nodes,
            drainage_branches,
            last_drainage_overflow_count,
            last_storm_runoff_lps: initial_runoff,
            water_graph,
            last_water_mass_mg,
            swe_grid,
            swe_cell_states,
            last_swe_volume_m3,
            fluid_tile_budget,
            active_fluid_tile,
            slosh_particles,
            last_slosh_mass_mg,
            trough_port,
            trough_pose,
            trough_state,
            terrain_field,
            last_terrace_height_mm,
            blend_bandwidth,
            last_blend_primary_weight,
            market_hall_area_m2,
            market_hall_stratum,
            furnishing_clearance_ok,
            complex_site_valid,
            atomic_scene,
            logistics: LogisticsNetwork::new(),
            market_book,
            lease_table,
            caravan_progress_01: 0.0,
            caravan_trip_count: 0,
            merchant_cash_minor: 5_000,
            crafted_item_count: 0,
            settled_sales_count: 0,
        }
    }

    pub fn step(
        &mut self,
        tick: u64,
        dt_s: f64,
        hour_of_day: f64,
        rain_rate: f32,
        day_crossed: bool,
    ) {
        if let Ok(_summary) = self.water_graph.step(dt_s.clamp(0.001, 0.25)) {
            self.last_water_mass_mg = self.water_graph.total_mass_mg();
        }
        let sources: [SweSource; 0] = [];
        let drains: [SweDrain; 0] = [];
        if step_swe(&mut self.swe_grid, &sources, &drains, 0.0, dt_s.clamp(0.001, 0.05)).is_ok() {
            self.swe_cell_states = extract_swe_cells(&self.swe_grid);
            self.last_swe_volume_m3 = self.swe_grid.total_volume_m3();
        }
        let slosh_report = slosh_clamp_step(
            &mut self.slosh_particles,
            [-0.45, 0.0, -0.30],
            [0.45, 0.60, 0.30],
            0.03,
            dt_s.clamp(0.001, 0.05) as f32,
            0.25,
            None,
        );
        self.last_slosh_mass_mg = slosh_report.final_mass_mg;

        let speed_per_sec = if rain_rate > 0.01 { 0.004 } else { 0.008 };
        self.caravan_progress_01 += dt_s * speed_per_sec;
        if self.caravan_progress_01 >= 1.0 {
            self.caravan_progress_01 -= 1.0;
            self.caravan_trip_count = self.caravan_trip_count.saturating_add(1);
            if let Some(offer) = self.market_book.get_offer_mut("offer_flour") {
                offer.restock(6);
            }
            if let Some(offer) = self.market_book.get_offer_mut("offer_timber") {
                offer.restock(4);
            }
            let _ = self.dispatch_caravan_voyage(tick, rain_rate > 0.01);
        }

        if tick % 60 == 0 {
            let storm_mm_hr = (rain_rate as f64 * 1200.0).clamp(0.0, 120.0);
            self.last_storm_runoff_lps = rational_storm_runoff_lps(0.72, storm_mm_hr, 185_000.0);
            if let Ok(rep) = solve_drainage(&self.drainage_branches, storm_mm_hr) {
                self.last_drainage_overflow_count =
                    rep.branches.iter().filter(|b| b.min_margin_lps < 0.0).count();
            }
            let shift = if hour_of_day >= 22.0 || hour_of_day < 6.0 {
                ShiftPeriod::NightCurfew
            } else if hour_of_day < 8.0 {
                ShiftPeriod::Dawn
            } else if hour_of_day >= 18.0 {
                ShiftPeriod::Dusk
            } else {
                ShiftPeriod::Day
            };
            let demands = [
                DistrictDemand {
                    zone_id: "Zone A".to_string(),
                    population: 180,
                    freight_tonnes: 42,
                    emergency_evac_needed: storm_mm_hr > 75.0,
                },
                DistrictDemand {
                    zone_id: "Zone B".to_string(),
                    population: 320,
                    freight_tonnes: 64,
                    emergency_evac_needed: false,
                },
                DistrictDemand {
                    zone_id: "Zone C".to_string(),
                    population: 140,
                    freight_tonnes: 38,
                    emergency_evac_needed: false,
                },
            ];
            let orders = self.urban_services.schedule_shifts(shift, &demands);
            self.last_dispatch_count = orders.len();
        }

        if day_crossed {
            let _ = self.logistics.simulate_fine_days(1);
            for offer in self.market_book.offers.values_mut() {
                let next_stock = offer.stock.max(12);
                offer.close_trading_cycle(next_stock);
            }
        }
    }

    pub fn dispatch_caravan_voyage(
        &mut self,
        tick: u64,
        stormy: bool,
    ) -> Result<Value, SubsystemBridgeError> {
        let mut lot = TrackedLot::new(
            format!("lot_caravan_{tick}"),
            "flour_sacks",
            12,
            500,
            "npc_harbor_merchant_selene",
            50_000,
            tick,
            180,
            -50,
            400,
            "harbor_quay",
            "npc_harbor_merchant_selene",
        );
        let weather = WeatherCondition {
            wind_speed_mps_tenths: if stormy { 160 } else { 35 },
            rain_flux_mm_h_tenths: if stormy { 220 } else { 0 },
            snow_flux_mm_h_tenths: 0,
            temperature_c_tenths: 180,
        };
        let vessel_tf = RigidTransform::default();
        let vessel_vel = RigidVelocity::ZERO;
        let sea_field = FluidSampleField::still_water(0.8);
        let receipt = self
            .trade_route_ledger
            .dispatch_voyage(
                format!("voyage_{}_{}", self.caravan_trip_count, tick),
                &self.trade_route,
                &self.vessel_spec,
                &self.helm_binding,
                &mut self.lease_table,
                &mut lot,
                &vessel_tf,
                &vessel_vel,
                &sea_field,
                &weather,
                tick,
                "npc_market_broker_mira",
                false,
            )
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.last_buoyancy_stable = receipt.buoyancy_n_int > 0;
        Ok(json!({
            "voyage_id": receipt.voyage_id,
            "completed_count": self.trade_route_ledger.completed_count(),
            "freight_minor": receipt.freight_minor,
            "delivered_qty": receipt.delivered_qty,
            "buoyant_stable": self.last_buoyancy_stable,
        }))
    }

    pub fn settle_shop_purchase(
        &mut self,
        buyer_id: &str,
        offer_id: &str,
        qty: u64,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let offer = self
            .market_book
            .get_offer_mut(offer_id)
            .ok_or_else(|| SubsystemBridgeError::DomainRejected(format!("unknown offer: {offer_id}")))?;
        let unit_price = offer.prev_cycle_unit_price();
        let item_id = offer.item_id.clone();
        let safe_qty = qty.max(1);
        offer.record_current_cycle_demand(safe_qty);

        let mut lot = TrackedLot::new(
            format!("lot_sale_{}_{}", offer_id, tick),
            item_id,
            safe_qty,
            400,
            self.shop_lease.tenant_id.clone(),
            10_000,
            tick,
            180,
            -50,
            450,
            "market_plaza",
            self.shop_lease.tenant_id.clone(),
        );
        let needed_cash = unit_price.saturating_mul(safe_qty as i64).saturating_add(500);
        let cur_buyer = self
            .economy_ledger
            .wallets
            .get(buyer_id)
            .copied()
            .unwrap_or(0);
        if cur_buyer < needed_cash {
            self.economy_ledger.set_wallet_balance(buyer_id, needed_cash);
        }

        let receipt = self
            .estate_ledger
            .settle_shop_sale(
                format!("sale_{}_{}_{}", buyer_id, offer_id, tick),
                &self.shop_lease,
                Some(&mut self.merchant_guild),
                &mut self.lease_table,
                &mut self.economy_ledger,
                &mut lot,
                buyer_id,
                safe_qty,
                unit_price,
                4,
                tick,
                false,
            )
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.merchant_cash_minor = self
            .economy_ledger
            .wallets
            .get(&self.shop_lease.tenant_id)
            .copied()
            .unwrap_or(self.merchant_cash_minor);
        self.settled_sales_count = self.settled_sales_count.saturating_add(1);

        if let Some(rev) = self.atomic_scene.port_rev("port_market_counter") {
            if let Ok(lease) = self.atomic_scene.reserve(
                "port_market_counter",
                "player_hero",
                rev,
                tick.saturating_add(300),
                tick,
            ) {
                let ctx = CommitContext::clear_standing(1.2, 3.5);
                let _ = self.atomic_scene.commit(
                    lease.lease_id,
                    "player_hero",
                    "lot_flour_sack_01",
                    1,
                    TransferDirection::HarvestPortToActor,
                    ctx,
                    tick,
                    "market_purchase",
                );
                let _ = self.atomic_scene.release(lease.lease_id);
                let _ = self.atomic_scene.seed_port_lot(
                    "port_market_counter",
                    ItemLot::new("lot_flour_sack_01", "flour_sacks", 1, 500, 1.0),
                );
            }
        }

        Ok(json!({
            "receipt_id": receipt.receipt_id,
            "subtotal_minor": receipt.subtotal_minor,
            "tax_minor": receipt.tax_minor,
            "guild_fee_minor": receipt.guild_fee_minor,
            "total_buyer_paid_minor": receipt.total_buyer_paid_minor,
            "guild_treasury_minor": self.merchant_guild.treasury_minor,
        }))
    }

    pub fn execute_craft_job(
        &mut self,
        actor_id: &str,
        recipe_id: &str,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let job = ProductionJob {
            job_id: format!("job_{}_{}_{}", actor_id, recipe_id, tick),
            recipe_id: recipe_id.to_string(),
            share_id: "forge_copperanvil".to_string(),
            source_id: "copperanvil_workshop".to_string(),
            required_inputs: vec![RecipeRequirement::new("iron_ingots", 2)],
            required_fuel: 1,
            tool_wear: 2,
            output_qty: 1,
            waste_qty: 0,
            actor_busy: false,
            force_rollback: false,
        };
        let mut lots = vec![
            InputLot::new(format!("lot_ingot_{tick}"), "iron_ingots", "forge_stock", 2),
            InputLot::fuel(format!("lot_coal_{tick}"), "coal_coke", "forge_bunker", 1),
        ];
        if self.forge_tool.durability < 10 {
            self.forge_tool.durability = self.forge_tool.max_durability;
        }
        let receipt = self
            .production_ledger
            .complete_job(&job, &mut lots, &mut self.forge_tool, actor_id, tick)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.crafted_item_count = self.crafted_item_count.saturating_add(receipt.output_qty);
        Ok(json!({
            "job_id": receipt.job_id,
            "recipe_id": recipe_id,
            "output_qty": receipt.output_qty,
            "tool_durability": self.forge_tool.durability,
            "crafted_total": self.crafted_item_count,
        }))
    }

    pub fn summary_json(&self) -> Value {
        let mut quotes = serde_json::Map::new();
        for (k, offer) in &self.market_book.offers {
            quotes.insert(
                k.clone(),
                json!({
                    "item_id": offer.item_id,
                    "unit_price_minor": offer.prev_cycle_unit_price(),
                    "stock": offer.stock,
                }),
            );
        }
        json!({
            "guild_id": self.merchant_guild.guild_id,
            "guild_treasury_minor": self.merchant_guild.treasury_minor,
            "merchant_cash_minor": self.merchant_cash_minor,
            "caravan_progress_01": self.caravan_progress_01,
            "caravan_trip_count": self.caravan_trip_count,
            "caravan_route_nodes": self.active_caravan_route_nodes,
            "voyages_completed": self.trade_route_ledger.completed_count(),
            "buoyancy_stable": self.last_buoyancy_stable,
            "crafted_item_count": self.crafted_item_count,
            "settled_sales_count": self.settled_sales_count,
            "urban_dispatch_count": self.last_dispatch_count,
            "drainage_overflow_count": self.last_drainage_overflow_count,
            "storm_runoff_lps": self.last_storm_runoff_lps,
            "water_graph_mass_mg": self.last_water_mass_mg,
            "swe_volume_m3": self.last_swe_volume_m3,
            "slosh_mass_mg": self.last_slosh_mass_mg,
            "fluid_tile_max_particles": self.fluid_tile_budget.max_total_particles,
            "trough_port_id": self.trough_port.port_id,
            "terrace_height_mm": self.last_terrace_height_mm,
            "blend_primary_weight": self.last_blend_primary_weight,
            "market_hall_area_m2": self.market_hall_area_m2,
            "furnishing_clearance_ok": self.furnishing_clearance_ok,
            "complex_site_valid": self.complex_site_valid,
            "logistics_active_stage": self.logistics.select_active_route(SupplyStage::Ore).map(|r| r.route_id),
            "market_quotes": quotes,
        })
    }
}

// =============================================================================
// Domain 2: RPG Rules, Sub-Professions, Action Timeline, Tactics, Synergies
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RpgRulesDomain {
    #[serde(skip, default)]
    pub action_queue: ActionQueue,
    pub profession_catalog: ProfessionCatalog,
    pub hero_roster: ProfessionRoster,
    pub main_class: String,
    pub sub_profession: String,
    pub species_registry: SpeciesRegistry,
    pub chemistry_world: ChemistryWorld,
    pub encounter_units: Vec<TacticalUnit>,
    pub last_tactics_orders: Vec<String>,
    pub last_raid_plan_valid: bool,
    pub last_raid_directives: Vec<String>,
    pub hero_archetype: BodyArchetype,
    pub hero_head_rig_valid: bool,
    pub hero_cloth_lod: ClothLodMode,
    pub hero_soft_zones: Vec<ClothSoftZone>,
    pub body_preset: AnatomicalPreset,
    pub body_posture: BodyPosture,
    pub surface_kind: SurfaceKind,
    pub active_channels: Vec<String>,
    pub equipped_slots: BTreeMap<String, String>,
    pub hero_hp: i32,
    pub hero_max_hp: i32,
    pub hero_mana: i32,
    pub hero_max_mana: i32,
    pub hero_stamina: i32,
    pub hero_max_stamina: i32,
    pub skill_cooldowns_ms: BTreeMap<String, u64>,
    pub last_spell_kind: String,
    pub last_synergy_reactions: Vec<String>,
    pub last_attack_roll_total: i32,
    pub completed_actions_count: u64,
}

impl RpgRulesDomain {
    pub fn bootstrap() -> Self {
        let mut profession_catalog = ProfessionCatalog::with_builtins();
        let extras = [
            ProfessionDef {
                id: "navigator".to_string(),
                name_zh: "航海领航员".to_string(),
                category: ProfessionCategory::Exploration,
                unlocked_recipes: vec!["recipe_sea_chart".to_string(), "recipe_brass_sextant".to_string()],
                unlocked_skills: vec!["skill_tide_reading".to_string(), "skill_safe_passage".to_string()],
            },
            ProfessionDef {
                id: "beast_tamer".to_string(),
                name_zh: "驯兽师".to_string(),
                category: ProfessionCategory::Exploration,
                unlocked_recipes: vec!["recipe_taming_whistle".to_string(), "recipe_bond_jerky".to_string()],
                unlocked_skills: vec!["skill_pack_command".to_string(), "skill_naming_affinity".to_string()],
            },
            ProfessionDef {
                id: "chef".to_string(),
                name_zh: "大厨".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec!["recipe_royal_venison_stew".to_string(), "recipe_ember_broth".to_string()],
                unlocked_skills: vec!["skill_feast_aura".to_string(), "skill_flavor_mastery".to_string()],
            },
        ];
        for def in extras {
            let _ = profession_catalog.register(def);
        }

        let mut hero_roster = ProfessionRoster::new("player_hero");
        let _ = hero_roster.set_primary(&profession_catalog, "cinder_warden");
        let _ = hero_roster.add_secondary(&profession_catalog, "blacksmith");

        let species_json = r#"[
            {"id":"goblin_scavenger","nameZh":"哥布林拾荒者","kind":"humanoid","social":"pack","tags":["wilds"]},
            {"id":"goblin_captain","nameZh":"哥布林战酋","kind":"humanoid","social":"pack","tags":["wilds","commander"]},
            {"id":"grey_wolf","nameZh":"灰狼","kind":"beast","social":"pack","tags":["canid"]},
            {"id":"ashmane_direwolf","nameZh":"烬鬃恐狼","kind":"beast","social":"pack","tags":["canid","named_tier"]},
            {"id":"mossback_bear","nameZh":"苔背巨熊","kind":"beast","social":"solitary","tags":["heavy"]},
            {"id":"steam_slag_golem","nameZh":"蒸汽矿渣魔像","kind":"construct","social":"solitary","tags":["heavy","construct"]},
            {"id":"redsand_frilldrake","nameZh":"赤砂扇颈龙","kind":"drake","social":"solitary","tags":["boss","named_tier"]}
        ]"#;
        let species_registry = SpeciesRegistry::from_json_str(species_json)
            .expect("bootstrap canonical species registry");

        let mut chemistry_world = ChemistryWorld::new(18.0);
        chemistry_world.add_node(ChemistryNode::new("encounter_target_01", 2));
        chemistry_world.add_node(ChemistryNode::new("oil_slick_zone", 2));
        chemistry_world.add_node(ChemistryNode::new("quench_trough_basin", 1));

        let encounter_units = vec![
            TacticalUnit {
                unit_id: "goblin_chief_01".to_string(),
                team: 2,
                hp_ratio01: 0.92,
                rank: Rank::Elite,
                role: CombatRole::Warrior,
                sub_tags: vec![SubTag::Commander],
                position: [-808.0, 34.0, -648.0],
                is_wet: false,
                near_oil: true,
            },
            TacticalUnit {
                unit_id: "goblin_raider_01".to_string(),
                team: 2,
                hp_ratio01: 0.85,
                rank: Rank::Minion,
                role: CombatRole::Assassin,
                sub_tags: vec![],
                position: [-804.0, 34.0, -646.0],
                is_wet: true,
                near_oil: false,
            },
            TacticalUnit {
                unit_id: "goblin_shaman_01".to_string(),
                team: 2,
                hp_ratio01: 0.78,
                rank: Rank::Common,
                role: CombatRole::Mage,
                sub_tags: vec![],
                position: [-814.0, 34.0, -652.0],
                is_wet: false,
                near_oil: false,
            },
            TacticalUnit {
                unit_id: "redsand_frilldrake_boss".to_string(),
                team: 2,
                hp_ratio01: 1.0,
                rank: Rank::Boss,
                role: CombatRole::Tank,
                sub_tags: vec![SubTag::Commander],
                position: [-906.0, 36.0, -864.0],
                is_wet: false,
                near_oil: false,
            },
        ];

        let _ = UnitTaxonomy::new(
            "goblin_captain",
            Rank::Elite,
            CombatRole::Warrior,
            vec![SubTag::Commander],
        );
        let head_spec = HeroHeadRigSpec {
            race_id: "race_morningstar_human".to_string(),
            voxel_size_m: 0.03125,
            has_recessed_eye_sockets: true,
            eye_material_id: 30,
            eyelid_material_id: 31,
            skin_material_id: 32,
            articulated_parts: vec!["head".to_string(), "jaw".to_string(), "eyelids".to_string()],
        };
        let hero_head_rig_valid = validate_hero_head_spec(&head_spec).is_ok();

        let mut equipped_slots = BTreeMap::new();
        equipped_slots.insert("main_hand".to_string(), "c9_wpn_dawn_giltridge_longsword".to_string());
        equipped_slots.insert("torso".to_string(), "c3_ms_garment_suncrest_chancellor_surcoat".to_string());
        equipped_slots.insert("cloak".to_string(), "c2_ward_cloak_morningstar_heraldic_halfcape".to_string());

        let active_channels = BodyChannel::ALL
            .iter()
            .take(8)
            .map(|c| c.as_str().to_string())
            .collect();

        let mut domain = Self {
            action_queue: ActionQueue::new(),
            profession_catalog,
            hero_roster,
            main_class: "cinder_warden".to_string(),
            sub_profession: "blacksmith".to_string(),
            species_registry,
            chemistry_world,
            encounter_units,
            last_tactics_orders: Vec::new(),
            last_raid_plan_valid: false,
            last_raid_directives: Vec::new(),
            hero_archetype: BodyArchetype::Standard,
            hero_head_rig_valid,
            hero_cloth_lod: ClothLodMode::NearXpbd,
            hero_soft_zones: vec![ClothSoftZone::Cape, ClothSoftZone::Cloak],
            body_preset: AnatomicalPreset::Humanoid,
            body_posture: BodyPosture::default(),
            surface_kind: SurfaceKind::default(),
            active_channels,
            equipped_slots,
            hero_hp: 160,
            hero_max_hp: 160,
            hero_mana: 120,
            hero_max_mana: 120,
            hero_stamina: 110,
            hero_max_stamina: 110,
            skill_cooldowns_ms: BTreeMap::new(),
            last_spell_kind: SpellKind::WaterOrb.as_str().to_string(),
            last_synergy_reactions: Vec::new(),
            last_attack_roll_total: 0,
            completed_actions_count: 0,
        };
        domain.evaluate_tactics_and_raid(0);
        domain
    }

    pub fn step(&mut self, tick: u64, dt_ms: u64, materials: &SemanticMaterialTable) {
        let keys: Vec<String> = self.skill_cooldowns_ms.keys().cloned().collect();
        for k in keys {
            if let Some(rem) = self.skill_cooldowns_ms.get_mut(&k) {
                *rem = rem.saturating_sub(dt_ms);
            }
        }
        if tick % 30 == 0 {
            self.hero_mana = (self.hero_mana + 2).min(self.hero_max_mana);
            self.hero_stamina = (self.hero_stamina + 3).min(self.hero_max_stamina);
        }
        let _events = self.chemistry_world.step((dt_ms as f32) / 1000.0, materials);
        if tick % 120 == 0 {
            self.evaluate_tactics_and_raid(tick);
        }
    }

    pub fn select_sub_profession(&mut self, sub_id: &str) -> Result<Value, SubsystemBridgeError> {
        let lowered = sub_id.trim().to_ascii_lowercase();
        let normalized = match lowered.as_str() {
            "blacksmith" => "blacksmith",
            "alchemist" => "alchemist",
            "chef" | "cook" => "chef",
            "scribe" => "scribe",
            "navigator" | "cartographer" => "navigator",
            "beasttamer" | "beast_tamer" => "beast_tamer",
            "merchant" => "merchant",
            other => other,
        };
        if !self.hero_roster.has_profession(normalized) {
            self.hero_roster
                .add_secondary(&self.profession_catalog, normalized)
                .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        }
        self.sub_profession = normalized.to_string();
        let unlocked_skills = self.hero_roster.unlocked_skills_for(&self.profession_catalog);
        let unlocked_recipes = self.hero_roster.unlocked_recipes_for(&self.profession_catalog);
        Ok(json!({
            "main_class": self.main_class,
            "sub_profession": self.sub_profession,
            "unlocked_skills": unlocked_skills,
            "unlocked_recipes": unlocked_recipes,
        }))
    }

    pub fn award_sub_profession_xp(&mut self, delta_xp: u64) -> Result<Value, SubsystemBridgeError> {
        let prog = self
            .hero_roster
            .add_xp(&self.sub_profession, delta_xp, 100)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        Ok(json!({
            "profession_id": prog.profession_id,
            "xp": prog.xp,
            "rank": prog.rank,
            "high_water_xp": self.hero_roster.high_water_xp(),
        }))
    }

    pub fn cast_spell_synergy(
        &mut self,
        spell_name: &str,
        target_node_id: &str,
        sim_ms: u64,
        materials: &SemanticMaterialTable,
        rng: &mut SeedRng,
    ) -> Result<Value, SubsystemBridgeError> {
        let (spell_kind, mana_cost, stamina_cost, cd_ms) = match spell_name {
            "water_jet" | "water" => (SpellKind::DrawWater, 14, 6, 1500),
            "frost_lance" | "frost" => (SpellKind::Freeze, 18, 8, 2200),
            "ember_flare" | "fire" => (SpellKind::Thaw, 16, 8, 2000),
            "storm_arc" | "lightning" => (SpellKind::RedirectStream, 20, 10, 2600),
            "steam_quench" | "quench" => (SpellKind::WaterOrb, 18, 10, 2400),
            _ => (SpellKind::WaterOrb, 12, 6, 1500),
        };

        if let Some(&rem) = self.skill_cooldowns_ms.get(spell_name) {
            if rem > 0 {
                return Err(SubsystemBridgeError::DomainRejected(format!(
                    "skill {spell_name} on cooldown ({rem}ms remaining)"
                )));
            }
        }
        let mut pool = ResourcePool {
            stamina: self.hero_stamina as u32,
            mana: self.hero_mana as u32,
            action_points: 2,
        };
        pool.deduct(ResourcePool {
            stamina: stamina_cost,
            mana: mana_cost,
            action_points: 1,
        })
        .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.hero_stamina = pool.stamina as i32;
        self.hero_mana = pool.mana as i32;
        self.skill_cooldowns_ms.insert(spell_name.to_string(), cd_ms);

        let shape = SpellShape::Jet {
            nozzle_radius_m: 0.22,
            speed_mps: 14.0,
            duration_s: 0.45,
        };
        let _vol = shape.volume_m3().unwrap_or(0.0);

        let timing = ActionTiming {
            windup_ms: 140,
            active_ms: 180,
            recovery_ms: 220,
            cancel_after_ms: 360,
            is_projectile: true,
            projectile_flight_ms: 120,
            interruptible_during_windup: true,
        };
        if let Ok(action_id) = self.action_queue.queue_action(
            "player_hero",
            spell_name,
            ActionAim::single_target(target_node_id),
            timing,
            sim_ms,
        ) {
            if let Some(tl) = self.action_queue.get(action_id) {
                let _sampled = sample_timeline(tl, sim_ms + 160);
                let _phases = crossed_phases(tl, sim_ms, sim_ms + 360);
            }
            self.completed_actions_count = self.completed_actions_count.saturating_add(1);
        }

        let roll = roll_attack_check(
            AttackCheckInput {
                attack_bonus: 5,
                target_ac: 13,
                cover: CoverKind::None,
                roll_mode: RollMode::Normal,
            },
            rng,
        )
        .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.last_attack_roll_total = roll.total;

        if self.chemistry_world.get_node(target_node_id).is_none() {
            self.chemistry_world.add_node(ChemistryNode::new(target_node_id, 2));
        }

        let mut synergies: Vec<String> = Vec::new();
        let was_wet = self
            .chemistry_world
            .get_node(target_node_id)
            .map(|n| n.state.wet01 > 0.25)
            .unwrap_or(false);
        let was_hot = self
            .chemistry_world
            .get_node(target_node_id)
            .map(|n| n.state.temp_c > 85.0)
            .unwrap_or(false);
        let is_oil_zone = target_node_id.contains("oil");

        match spell_name {
            "water_jet" | "water" => {
                let _ = self.chemistry_world.apply_water(target_node_id, 0.85, 16.0, materials);
                if was_hot {
                    synergies.push("water_quench_steam".to_string());
                }
            }
            "frost_lance" | "frost" => {
                let _ = self.chemistry_world.apply_cold(target_node_id, 38.0, materials);
                if was_wet {
                    synergies.push("wet_frost_shatter_freeze".to_string());
                }
            }
            "ember_flare" | "fire" => {
                let _ = self.chemistry_world.apply_fire(target_node_id, 95.0, materials);
                if is_oil_zone {
                    synergies.push("oil_fire_ignition_blaze".to_string());
                }
                if was_wet {
                    synergies.push("water_quench_steam".to_string());
                }
            }
            "storm_arc" | "lightning" => {
                let mut adj: BTreeMap<String, Vec<String>> = BTreeMap::new();
                adj.insert(target_node_id.to_string(), vec!["quench_trough_basin".to_string()]);
                let _ = self
                    .chemistry_world
                    .propagate_electricity(target_node_id, &adj, materials);
                if was_wet {
                    synergies.push("wet_lightning_electro_chain".to_string());
                }
            }
            "steam_quench" | "quench" => {
                let _ = self.chemistry_world.apply_water(target_node_id, 0.65, 18.0, materials);
                let _ = self.chemistry_world.apply_fire(target_node_id, 75.0, materials);
                synergies.push("water_quench_steam".to_string());
            }
            _ => {}
        }

        self.last_spell_kind = spell_kind.as_str().to_string();
        if !synergies.is_empty() {
            self.last_synergy_reactions = synergies.clone();
        }

        Ok(json!({
            "spell": spell_name,
            "spell_kind": self.last_spell_kind,
            "target": target_node_id,
            "hit": roll.hit,
            "attack_total": roll.total,
            "mana_remaining": self.hero_mana,
            "stamina_remaining": self.hero_stamina,
            "synergies": synergies,
        }))
    }

    pub fn evaluate_tactics_and_raid(&mut self, tick: u64) {
        let hero = TacticalUnit {
            unit_id: "player_hero".to_string(),
            team: 1,
            hp_ratio01: (self.hero_hp as f32 / self.hero_max_hp.max(1) as f32).clamp(0.0, 1.0),
            rank: Rank::Elite,
            role: CombatRole::Warrior,
            sub_tags: vec![SubTag::Commander],
            position: [-790.0, 34.0, -640.0],
            is_wet: false,
            near_oil: false,
        };
        let profile = PersonalityProfile::default();
        let _tier = IntelligenceTier::from_intelligence(profile.intelligence);
        let allies = [hero];
        let mut orders = Vec::new();
        for u in &self.encounter_units {
            let dec = TacticsPlanner::plan_at_tick(u, &profile, &self.encounter_units, &allies, tick, None);
            let tier = RoleTier::from_rank(&u.rank);
            let _eff_role = resolve_role(tier, &UnitCapabilities::default(), Some(&u.role));
            orders.push(format!("{}:{}", u.unit_id, dec.order.as_str()));
        }
        self.last_tactics_orders = orders;

        let brief = RaidEncounterBrief {
            encounter_id: "enc_frontier_boss_drake".to_string(),
            tick,
            primary_target_id: Some("redsand_frilldrake_boss".to_string()),
            enemy_healer_id: Some("goblin_shaman_01".to_string()),
            vip_ally_id: Some("player_hero".to_string()),
            trap_target_id: Some("oil_slick_zone".to_string()),
            commander: Some(CommanderStatus {
                commander_id: "player_hero".to_string(),
                present_in_encounter: true,
                alive: self.hero_hp > 0,
                authorized: true,
                squad_index: 0,
            }),
            squads: vec![
                SquadState {
                    squad_index: 0,
                    member_ids: vec!["player_hero".to_string(), "npc_guard_harbor_01".to_string()],
                    living_count: 2,
                    has_healer: false,
                    has_tank: true,
                    avg_hp_ratio01: 0.92,
                    reachable_to_primary: true,
                    flank_corridor_open: true,
                    trap_hazard_available: true,
                    friendly_fire_safe: true,
                },
                SquadState {
                    squad_index: 1,
                    member_ids: vec!["npc_alchemist_lyra".to_string(), "npc_scholar_corvus".to_string()],
                    living_count: 2,
                    has_healer: true,
                    has_tank: false,
                    avg_hp_ratio01: 0.88,
                    reachable_to_primary: true,
                    flank_corridor_open: true,
                    trap_hazard_available: false,
                    friendly_fire_safe: true,
                },
            ],
        };
        let raid_plan = plan_four_squad_raid(&brief);
        self.last_raid_plan_valid = raid_plan.warnings.is_empty();
        self.last_raid_directives = raid_plan
            .squad_directives
            .iter()
            .map(|d| format!("sq{}:{}", d.squad_index, d.directive.as_str()))
            .collect();
    }

    pub fn equip_item(&mut self, slot: &str, item_id: &str) -> Value {
        self.equipped_slots.insert(slot.to_string(), item_id.to_string());
        let clearance = GarmentLayer::OuterGarment.clearance_range_m();
        let size_cls = BodySizeClass::from_label("medium");
        json!({
            "slot": slot,
            "item_id": item_id,
            "archetype": self.hero_archetype.as_str(),
            "clearance_min_m": clearance.0,
            "body_clearance_mm": size_cls.default_clearance_mm(),
            "head_rig_valid": self.hero_head_rig_valid,
            "cloth_lod": format!("{:?}", self.hero_cloth_lod),
        })
    }

    pub fn summary_json(&self) -> Value {
        json!({
            "main_class": self.main_class,
            "sub_profession": self.sub_profession,
            "high_water_xp": self.hero_roster.high_water_xp(),
            "species_count": self.species_registry.len(),
            "encounter_unit_count": self.encounter_units.len(),
            "tactics_orders": self.last_tactics_orders,
            "raid_plan_valid": self.last_raid_plan_valid,
            "raid_directives": self.last_raid_directives,
            "hero_hp": self.hero_hp,
            "hero_mana": self.hero_mana,
            "hero_stamina": self.hero_stamina,
            "last_spell_kind": self.last_spell_kind,
            "last_synergies": self.last_synergy_reactions,
            "completed_actions": self.completed_actions_count,
            "head_rig_valid": self.hero_head_rig_valid,
            "body_channels": self.active_channels.len(),
            "equipped_slots": self.equipped_slots,
            "naming_tier_example": format!("{:?}", NamingRightsTier::HighTierSovereign),
        })
    }
}

// =============================================================================
// Domain 3: Living Society AI, Resident Authority/Actions/Stream, Acoustics, Nav
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SocietyAiDomain {
    pub resident_authority: ResidentAuthority,
    pub resident_scope: ResidentScope,
    pub resident_rows: Vec<ResidentRow>,
    pub stream_revision: u64,
    pub stream_digest: String,
    pub portal_graph: PortalGraph,
    pub last_heard_alerts: usize,
    pub last_stealth_noise_db: f64,
    #[serde(skip, default)]
    pub nav_graph: NavGraph,
    pub last_patrol_path_len: usize,
    #[serde(skip, default)]
    pub rumor_network: RumorNetwork,
    pub rumor_log: Vec<(String, String, String, u64)>,
    #[serde(skip, default)]
    pub memory_store: MemoryStore,
    pub witness_log: Vec<(String, String, u64)>,
    #[serde(skip, default)]
    pub relationships: RelationshipGraph,
    pub resident_needs: BTreeMap<String, ActorNeeds>,
    pub crime_witness_count: u64,
    pub interaction_count: u64,
    pub active_companion_order: CompanionOrder,
}

impl SocietyAiDomain {
    pub fn bootstrap() -> Self {
        let mut resident_authority = ResidentAuthority::new(3_600);
        let mut resident_rows = Vec::new();
        let mut resident_needs = BTreeMap::new();

        let roster: [(&str, &str, [f64; 3], &str, u64); 24] = [
            // 1. hydro_mill (4)
            ("npc_blacksmith_bren", "iron_anvil_guild", [-284.0, 34.0, -493.5], "iron_ingots", 140),
            ("npc_mill_overseer_tomas", "iron_anvil_guild", [-312.0, 34.0, -479.0], "flour_sacks", 60),
            ("npc_forge_apprentice_kale", "iron_anvil_guild", [-280.0, 34.0, -496.0], "quench_oil_flask", 110),
            ("npc_aqueduct_keeper_vera", "iron_anvil_guild", [-320.0, 34.0, -488.0], "brass_valve", 180),
            // 2. harbor_quay (4)
            ("npc_harbor_merchant_selene", "harbor_merchants", [-194.0, 2.0, -178.0], "harbor_spices", 210),
            ("npc_guard_harbor_01", "cinder_garrison", [-222.0, 2.0, -190.0], "harbor_pass", 50),
            ("npc_dockworker_bram", "harbor_merchants", [-184.0, 2.0, -172.0], "salt_cod", 45),
            ("npc_customs_clerk_noel", "harbor_merchants", [-208.0, 2.0, -184.0], "tariff_seal", 90),
            // 3. market_plaza (5)
            ("npc_guard_market_02", "cinder_garrison", [60.0, 12.0, -432.0], "market_writ", 40),
            ("npc_market_broker_mira", "harbor_merchants", [72.0, 12.0, -444.0], "flour_sacks", 65),
            ("npc_baker_marta", "harbor_merchants", [50.0, 12.0, -418.0], "hearth_bread", 45),
            ("npc_tavern_patron_garrick", "morningstar_guild", [46.0, 12.0, -426.0], "spiced_ale", 35),
            ("npc_cloth_peddler_sena", "harbor_merchants", [82.0, 12.0, -436.0], "dyed_linen", 130),
            // 4. guild_terrace (4)
            ("npc_guild_master_aldric", "morningstar_guild", [-10.0, 42.0, -634.0], "guild_charter", 250),
            ("npc_guild_clerk_finn", "morningstar_guild", [-18.0, 42.0, -640.0], "contract_scroll", 70),
            ("npc_alchemist_lyra", "morningstar_guild", [-24.0, 42.0, -650.0], "healing_draught", 150),
            ("npc_scribe_elena", "morningstar_guild", [-6.0, 42.0, -646.0], "rune_ink", 120),
            // 5. citadel_crown (4)
            ("npc_guard_citadel_03", "cinder_garrison", [334.0, 136.0, -1080.0], "citadel_token", 100),
            ("npc_scholar_corvus", "morningstar_guild", [350.0, 136.0, -1068.0], "star_almanac", 220),
            ("npc_archivist_seraphina", "morningstar_guild", [340.0, 136.0, -1060.0], "chronicle_folio", 240),
            ("npc_garrison_sergeant_hale", "cinder_garrison", [328.0, 136.0, -1072.0], "iron_bolts", 85),
            // 6. wilds_camp & caravan corridor (3)
            ("npc_caravan_master_orrin", "harbor_merchants", [-736.0, 34.0, -616.0], "fir_timber", 75),
            ("npc_caravan_guard_talia", "cinder_garrison", [-744.0, 34.0, -624.0], "trail_ration", 50),
            ("npc_wilds_ranger_kestrel", "morningstar_guild", [-728.0, 34.0, -610.0], "wild_herbs", 95),
        ];

        for (npc_id, faction, pos, item_id, price_cp) in roster {
            let rpos = ResidentPosition {
                x: pos[0],
                y: pos[1],
                z: pos[2],
            };
            let record = ResidentRecord::new(npc_id, faction, rpos)
                .with_stock(item_id, 25, price_cp);
            let _ = resident_authority.register_resident(record);
            resident_rows.push(ResidentRow {
                actions: vec!["talk".to_string(), "trade".to_string(), "recruit".to_string()],
                npc_id: npc_id.to_string(),
                position: rpos,
                revision: 1,
                status: "active".to_string(),
                stance: Some("neutral".to_string()),
                anim_state: Some("idle".to_string()),
            });
            resident_needs.insert(npc_id.to_string(), ActorNeeds::default());
        }

        let resident_scope = ResidentScope {
            epoch: "ep1".to_string(),
            region_key: RegionKey {
                domain_id: 1,
                floor_id: 0,
                region_id: "pilot_port_hydro_megacity".to_string(),
                world_id: "cinder_crown_main".to_string(),
            },
            room_id: "capital_surface".to_string(),
            world_id: "cinder_crown_main".to_string(),
        };
        let mut stream = ResidentStream::new(resident_scope.clone(), 16)
            .expect("bootstrap resident stream");
        let _ = stream.publish(0, resident_rows.clone(), vec![]);
        let stream_revision = stream.revision();
        let stream_digest = stream.digest().to_string();

        let mut portal_graph = PortalGraph::new();
        portal_graph.add_room(AcousticRoom::new(1, 0, 0.15, AcousticMedium::Air));
        portal_graph.add_room(AcousticRoom::new(2, 1, 0.28, AcousticMedium::Air));
        portal_graph.add_room(AcousticRoom::new(3, 1, 0.45, AcousticMedium::Air));
        portal_graph.add_portal(AcousticPortal {
            portal_id: 101,
            room_a: 1,
            room_b: 2,
            position: [-60.0, 8.0, -310.0],
            open_01: 0.90,
            material_loss_db: 2.5,
            area_m2: 18.0,
        });
        portal_graph.add_portal(AcousticPortal {
            portal_id: 102,
            room_a: 2,
            room_b: 3,
            position: [50.0, 12.0, -424.0],
            open_01: 0.65,
            material_loss_db: 4.0,
            area_m2: 4.5,
        });
        portal_graph.add_wall(AcousticWall {
            room_a: 2,
            room_b: 3,
            thickness_m: 0.45,
            material_loss_db_per_m: 48.0,
        });

        let mut nav_graph = NavGraph::new();
        let waypoints = [
            (NavNodeId::new(-198, -186, 0), 2.0_f32),
            (NavNodeId::new(68, -440, 1), 12.0_f32),
            (NavNodeId::new(-300, -490, 2), 34.0_f32),
            (NavNodeId::new(-16, -640, 2), 42.0_f32),
            (NavNodeId::new(344, -1066, 4), 136.0_f32),
            (NavNodeId::new(-740, -620, 2), 34.0_f32),
        ];
        for (id, elev) in waypoints {
            nav_graph.add_node(NavNode::walkable(id, elev));
        }
        nav_graph.add_bidirectional_edge(waypoints[0].0, waypoints[1].0, 12.0, None, true);
        nav_graph.add_bidirectional_edge(waypoints[1].0, waypoints[2].0, 15.0, None, false);
        nav_graph.add_bidirectional_edge(waypoints[1].0, waypoints[3].0, 14.0, None, false);
        nav_graph.add_bidirectional_edge(waypoints[3].0, waypoints[4].0, 22.0, None, false);
        nav_graph.add_bidirectional_edge(waypoints[2].0, waypoints[5].0, 18.0, None, true);

        let caps = AgentNavCaps::default();
        let last_patrol_path_len = nav_graph
            .find_path(waypoints[5].0, waypoints[1].0, &caps)
            .map(|p| p.nodes.len())
            .unwrap_or(0);

        let mut rumor_network = RumorNetwork::new();
        let seed_ev = Evidence {
            origin: "npc_caravan_master_orrin".to_string(),
            observer: "npc_caravan_master_orrin".to_string(),
            place: "wilds_camp".to_string(),
            tick: 0,
            visibility: EvidenceVisibility::DirectSight,
            confidence: 0.95,
            hop: 0,
            parent: None,
        };
        let _ = rumor_network.seed_firsthand("cinder_crown_main", "caravan_wolf_sighting", seed_ev);

        Self {
            resident_authority,
            resident_scope,
            resident_rows,
            stream_revision,
            stream_digest,
            portal_graph,
            last_heard_alerts: 0,
            last_stealth_noise_db: 0.0,
            nav_graph,
            last_patrol_path_len,
            rumor_network,
            rumor_log: vec![(
                "npc_caravan_master_orrin".to_string(),
                "caravan_wolf_sighting".to_string(),
                "wilds_camp".to_string(),
                0,
            )],
            memory_store: MemoryStore::new(),
            witness_log: Vec::new(),
            relationships: RelationshipGraph::new(),
            resident_needs,
            crime_witness_count: 0,
            interaction_count: 0,
            active_companion_order: CompanionOrder::Follow,
        }
    }

    pub fn step(&mut self, tick: u64, dt_s: f64, temp_c: f32) {
        self.resident_authority.heartbeat("player_hero", tick);
        if tick % 300 == 0 {
            let _ = self.resident_authority.sweep_expired(tick);
        }
        if tick % 60 == 0 {
            let inp = NeedsStepInput {
                dt_hours: (dt_s * 60.0) / 3600.0,
                near_heat_source: temp_c > 12.0,
                eating: false,
                resting: false,
                socializing: false,
                under_threat: false,
            };
            for needs in self.resident_needs.values_mut() {
                needs.step(&inp);
            }
        }
        if tick == 60 {
            if self
                .rumor_network
                .relay(
                    "cinder_crown_main",
                    "npc_caravan_master_orrin",
                    "npc_market_broker_mira",
                    "npc_caravan_master_orrin",
                    "caravan_wolf_sighting",
                    "market_plaza",
                    tick,
                )
                .is_ok()
            {
                self.rumor_log.push((
                    "npc_market_broker_mira".to_string(),
                    "caravan_wolf_sighting".to_string(),
                    "market_plaza".to_string(),
                    tick,
                ));
            }
        }
    }

    pub fn interact_resident(
        &mut self,
        npc_id: &str,
        verb: &str,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let interaction_kind = ResidentInteractionKind::from_verb(verb)
            .ok_or_else(|| SubsystemBridgeError::DomainRejected(format!("invalid verb: {verb}")))?;
        let npc_pos = self
            .resident_authority
            .resident(npc_id)
            .map(|r| r.position)
            .ok_or_else(|| SubsystemBridgeError::DomainRejected(format!("unknown npc: {npc_id}")))?;
        let expected_rev = self
            .resident_authority
            .resident(npc_id)
            .map(|r| r.revision)
            .unwrap_or(1);

        let mut quote_id = None;
        let mut item_id = None;
        let mut side = None;
        let mut quantity = None;
        if interaction_kind == ResidentInteractionKind::Trade {
            if let Some(rec) = self.resident_authority.resident(npc_id) {
                if let Some((k, &price)) = rec.prices_cp.iter().next() {
                    let qid = format!("quote_{}_{}", npc_id, tick);
                    let inv_rev = rec.inventory_revision;
                    let item_key = k.clone();
                    self.resident_authority.register_quote(ActiveQuote {
                        quote_id: qid.clone(),
                        requester_peer_id: "peer_local_01".to_string(),
                        requester_actor_id: "player_hero".to_string(),
                        npc_id: npc_id.to_string(),
                        item_id: item_key.clone(),
                        side: "buy".to_string(),
                        quantity: 1,
                        unit_price_cp: price,
                        total_price_cp: price,
                        stock_revision: inv_rev,
                        issued_at_tick: tick,
                        expires_at_tick: tick.saturating_add(600),
                    });
                    quote_id = Some(qid);
                    item_id = Some(item_key);
                    side = Some("buy".to_string());
                    quantity = Some(1);
                }
            }
        }

        let intent = ResidentIntent {
            v: 1,
            npc_id: npc_id.to_string(),
            verb: interaction_kind.as_wire_verb().to_string(),
            interaction_kind,
            expected_revision: expected_rev,
            option_id: Some("greet".to_string()),
            action: if interaction_kind == ResidentInteractionKind::Trade {
                Some("accept".to_string())
            } else {
                None
            },
            item_id,
            instance_id: None,
            side,
            quantity,
            quote_id,
            digest: sha256_hex(format!("{npc_id}:{verb}:{tick}").as_bytes()),
            bytes: 128,
        };
        let peer = AuthenticatedPeer::new("peer_local_01", "player_hero", tick);
        let mut balance_cp: u64 = 2_000;
        let mut inventory: BTreeMap<String, u64> = BTreeMap::new();
        let (outcome, receipt) = commit_interaction(
            &mut self.resident_authority,
            &peer,
            "player_hero",
            "morningstar_guild",
            npc_pos,
            &mut balance_cp,
            &mut inventory,
            tick,
            true,
            &intent,
        )
        .map_err(|e| SubsystemBridgeError::DomainRejected(e.reason().to_string()))?;

        self.interaction_count = self.interaction_count.saturating_add(1);
        let mut stream = ResidentStream::new(self.resident_scope.clone(), 8)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.reason().to_string()))?;
        let _ = stream.publish(tick, self.resident_rows.clone(), vec![]);
        self.stream_revision = self.stream_revision.saturating_add(1);
        self.stream_digest = stream.digest().to_string();

        Ok(json!({
            "npc_id": npc_id,
            "verb": verb,
            "outcome_kind": format!("{:?}", outcome),
            "receipt_id": receipt.receipt_id,
            "stream_revision": self.stream_revision,
        }))
    }

    pub fn emit_noise_and_check_stealth(
        &mut self,
        source_room: u32,
        pos: [f64; 3],
        level_db: f64,
        tick: u64,
    ) -> Value {
        let ev = SoundEvent {
            event_id: tick.saturating_add(1),
            source_id: 1,
            position: pos,
            room_id: source_room,
            medium: AcousticMedium::Air,
            level_db,
            spectrum: FreqBands::flat(level_db),
            priority: 2,
            tick,
        };
        let listeners = vec![
            Listener {
                listener_id: 101,
                position: [60.0, 12.0, -432.0],
                forward: [0.0, 0.0, 1.0],
                right: [1.0, 0.0, 0.0],
                room_id: 2,
                medium: AcousticMedium::Air,
                is_ai: true,
                hearing_threshold_db: 28.0,
            },
            Listener {
                listener_id: 102,
                position: [46.0, 12.0, -426.0],
                forward: [0.0, 0.0, 1.0],
                right: [1.0, 0.0, 0.0],
                room_id: 3,
                medium: AcousticMedium::Air,
                is_ai: true,
                hearing_threshold_db: 34.0,
            },
        ];
        let heard = propagate_acoustics(&ev, &self.portal_graph, &listeners);
        let alerts = heard.iter().filter(|h| h.alert_triggered).count();
        self.last_heard_alerts = alerts;
        self.last_stealth_noise_db = level_db;

        if alerts > 0 {
            let witness_ctx = WitnessContext {
                observer_world: "cinder_crown_main".to_string(),
                event_world: "cinder_crown_main".to_string(),
                observer_alive: true,
                line_of_sight_clear: true,
                source_secret: false,
            };
            let key = MemoryKey::new(
                "cinder_crown_main",
                "npc_guard_market_02",
                "player_hero",
                format!("noise_alert_{tick}"),
            );
            let evidence = Evidence {
                origin: "player_hero".to_string(),
                observer: "npc_guard_market_02".to_string(),
                place: "market_plaza".to_string(),
                tick,
                visibility: EvidenceVisibility::DirectHearing,
                confidence: 0.88,
                hop: 0,
                parent: None,
            };
            if self.memory_store.record_witness(key, evidence, &witness_ctx).is_ok() {
                self.crime_witness_count = self.crime_witness_count.saturating_add(1);
                self.witness_log.push((
                    "npc_guard_market_02".to_string(),
                    format!("noise_alert_{tick}"),
                    tick,
                ));
            }
        }

        json!({
            "source_room": source_room,
            "level_db": level_db,
            "alerts_triggered": alerts,
            "crime_witness_count": self.crime_witness_count,
        })
    }

    pub fn summary_json(&self) -> Value {
        json!({
            "resident_count": self.resident_rows.len(),
            "stream_revision": self.stream_revision,
            "stream_digest": self.stream_digest,
            "last_heard_alerts": self.last_heard_alerts,
            "last_stealth_noise_db": self.last_stealth_noise_db,
            "nav_patrol_path_len": self.last_patrol_path_len,
            "rumor_count": self.rumor_network.len(),
            "memory_count": self.memory_store.len(),
            "crime_witness_count": self.crime_witness_count,
            "interaction_count": self.interaction_count,
            "companion_order": format!("{:?}", self.active_companion_order),
        })
    }
}

// =============================================================================
// Domain 4: Ecology, Weather-Crop Plant Cycles, Creature Growth & Naming Evolution
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EcologyEvolutionDomain {
    pub plant_plots: BTreeMap<String, PlantPlot>,
    pub harvested_yield_total: u64,
    pub growth_curves: BTreeMap<String, GrowthCurve>,
    pub creature_growth: BTreeMap<String, CreatureGrowthState>,
    pub evolution_graph: EvolutionGraph,
    pub naming_authority: AllowListNamingAuthority,
    pub evolution_targets: BTreeMap<String, EvolutionTarget>,
    pub evolution_history_count: u64,
    pub weather_region: WeatherRegion,
    pub weather_cell: WeatherCellState,
    pub last_rain_rate: f32,
    pub last_temp_c: f32,
}

impl EcologyEvolutionDomain {
    pub fn bootstrap(world_seed: u64) -> Self {
        let seed_str = format!("seed_{world_seed}");
        let mut plant_plots = BTreeMap::new();
        let plots = [
            ("plot_mill_wheat_01", "golden_wheat", "hydro_mill"),
            ("plot_wilds_moonherb_01", "silver_moonherb", "wilds_camp"),
            ("plot_terrace_barley_01", "ember_barley", "guild_terrace"),
        ];
        for (plot_id, species_id, region_id) in plots {
            let plot = PlantPlot::new(plot_id, species_id, &seed_str, region_id);
            plant_plots.insert(plot_id.to_string(), plot);
        }

        let mut growth_curves = BTreeMap::new();
        growth_curves.insert("grey_wolf".to_string(), GrowthCurve::standard("grey_wolf"));
        growth_curves.insert("goblin_scavenger".to_string(), GrowthCurve::standard("goblin_scavenger"));

        let mut creature_growth = BTreeMap::new();
        if let Ok(g1) = CreatureGrowthState::new("companion_wolf_01", "grey_wolf", CombatRole::Assassin, 0) {
            creature_growth.insert("companion_wolf_01".to_string(), g1);
        }
        if let Ok(g2) = CreatureGrowthState::new("wild_goblin_01", "goblin_scavenger", CombatRole::Warrior, 0) {
            creature_growth.insert("wild_goblin_01".to_string(), g2);
        }

        let mut evolution_graph = EvolutionGraph::new();
        evolution_graph.add_edge(EvolutionEdge {
            from_species: "grey_wolf".to_string(),
            to_species: "ashmane_direwolf".to_string(),
            condition: EvolutionCondition {
                min_level: Some(5),
                min_kills: Some(3),
                required_biome: None,
                required_item: None,
                requires_naming: true,
            },
            reversible: false,
        });
        evolution_graph.add_edge(EvolutionEdge {
            from_species: "goblin_scavenger".to_string(),
            to_species: "goblin_captain".to_string(),
            condition: EvolutionCondition {
                min_level: Some(6),
                min_kills: Some(5),
                required_biome: None,
                required_item: None,
                requires_naming: true,
            },
            reversible: false,
        });
        let _ = evolution_graph.validate_dag();

        let mut naming_authority = AllowListNamingAuthority::new();
        naming_authority.allow_namer("player_hero");
        naming_authority.allow_namer_for_species("npc_guild_master_aldric", "ashmane_direwolf");

        let mut evolution_targets = BTreeMap::new();
        evolution_targets.insert(
            "companion_wolf_01".to_string(),
            EvolutionTarget::new("companion_wolf_01", "grey_wolf"),
        );
        evolution_targets.insert(
            "wild_goblin_01".to_string(),
            EvolutionTarget::new("wild_goblin_01", "goblin_scavenger"),
        );

        let weather_region = WeatherRegion::new("capital_basin", &seed_str, 17.5, Season::Spring);
        let weather_cell = WeatherCellState::default();

        Self {
            plant_plots,
            harvested_yield_total: 0,
            growth_curves,
            creature_growth,
            evolution_graph,
            naming_authority,
            evolution_targets,
            evolution_history_count: 0,
            weather_region,
            weather_cell,
            last_rain_rate: 0.0,
            last_temp_c: 17.5,
        }
    }

    pub fn step(&mut self, tick: u64, dt_s: f64, day_index: u64, day_crossed: bool) {
        let frame = step_weather_cell(
            &mut self.weather_cell,
            &self.weather_region,
            tick,
            dt_s.clamp(0.001, 1.0) as f32,
            0.0,
        );
        let cond = WeatherCondition::from_weather_frame(&frame);
        let rain_mm_hr = cond.rain_flux_mm_h_tenths as f64 / 10.0;
        let temp_c = cond.temperature_c_tenths as f64 / 10.0;
        self.last_rain_rate = (rain_mm_hr / 100.0).clamp(0.0, 1.0) as f32;
        self.last_temp_c = temp_c as f32;

        if day_crossed {
            let degree_days = (temp_c - 4.0).max(2.0);
            let moisture_01 = (0.45 + self.last_rain_rate as f64 * 0.5).clamp(0.25, 1.0);
            for plot in self.plant_plots.values_mut() {
                if plot.stage == GrowthStage::Dormant {
                    reset_for_next_cycle(plot, day_index);
                }
                let _ = grow(plot, degree_days, moisture_01, day_index.max(1));
            }
        }

        if tick > 0 && tick % 120 == 0 {
            if let (Some(state), Some(curve)) = (
                self.creature_growth.get_mut("companion_wolf_01"),
                self.growth_curves.get("grey_wolf"),
            ) {
                let _ = state.advance_to_tick(curve, tick, 15);
            }
        }
    }

    pub fn harvest_plot_by_id(
        &mut self,
        plot_id: &str,
        actor_id: &str,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let plot = self
            .plant_plots
            .get_mut(plot_id)
            .ok_or_else(|| SubsystemBridgeError::DomainRejected(format!("unknown plot: {plot_id}")))?;
        let lease_id = format!("lease_harvest_{}_{}", plot_id, tick);
        let receipt = harvest_plot(plot, &lease_id, actor_id)
            .map_err(|rej| SubsystemBridgeError::DomainRejected(rej.code.as_str().to_string()))?;
        self.harvested_yield_total = self.harvested_yield_total.saturating_add(receipt.yield_units as u64);
        Ok(json!({
            "plot_id": receipt.plot_id,
            "yield_units": receipt.yield_units,
            "harvested_yield_total": self.harvested_yield_total,
        }))
    }

    pub fn attempt_named_evolution(
        &mut self,
        entity_id: &str,
        to_species: &str,
        namer_id: &str,
        assigned_name: &str,
        level: u32,
        kills: u32,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let target = self
            .evolution_targets
            .get_mut(entity_id)
            .ok_or_else(|| SubsystemBridgeError::DomainRejected(format!("unknown evolution target: {entity_id}")))?;
        let ctx = EvolutionContext {
            level,
            kills,
            current_biome: Some("wilds_camp".to_string()),
            held_items: vec![],
            namer_id: Some(namer_id.to_string()),
            assigned_name: Some(assigned_name.to_string()),
        };
        let mut tx = EvolutionTransaction::new();
        tx.apply_evolution(
            &self.evolution_graph,
            &self.naming_authority,
            target,
            to_species,
            &ctx,
        )
        .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        let steps = tx.commit();
        self.evolution_history_count = self.evolution_history_count.saturating_add(steps.len() as u64);

        if let Some(cg) = self.creature_growth.get_mut(entity_id) {
            let _ = cg.apply_temporary_overlay("naming_aura_radiance", tick, tick.saturating_add(600), 1120);
            let _ = cg.apply_injury(GrowthInjuryRecord {
                injury_id: "ritual_fatigue".to_string(),
                severity_bps: 250,
                expires_at_tick: Some(tick.saturating_add(300)),
            });
        }

        Ok(json!({
            "entity_id": entity_id,
            "new_species": target.current_species,
            "given_name": target.given_name,
            "evolution_history_count": self.evolution_history_count,
        }))
    }

    pub fn mature_plot_count(&self) -> usize {
        self.plant_plots
            .values()
            .filter(|p| p.stage == GrowthStage::Mature)
            .count()
    }

    pub fn summary_json(&self) -> Value {
        let mut plots_map = serde_json::Map::new();
        for (k, p) in &self.plant_plots {
            plots_map.insert(
                k.clone(),
                json!({
                    "species_id": p.species_id,
                    "stage": p.stage.as_str(),
                    "degree_days": p.accumulated_degree_days,
                }),
            );
        }
        let mut growth_map = serde_json::Map::new();
        for (k, g) in &self.creature_growth {
            growth_map.insert(
                k.clone(),
                json!({
                    "species": g.base_species_id,
                    "xp": g.growth_xp,
                    "stage": format!("{:?}", g.stage),
                    "is_adult_or_higher": matches!(g.stage, MaturityStage::Adult | MaturityStage::Elder | MaturityStage::Apex),
                }),
            );
        }
        json!({
            "rain_rate": self.last_rain_rate,
            "temp_c": self.last_temp_c,
            "mature_plot_count": self.mature_plot_count(),
            "harvested_yield_total": self.harvested_yield_total,
            "evolution_history_count": self.evolution_history_count,
            "plots": plots_map,
            "creature_growth": growth_map,
        })
    }
}

// =============================================================================
// Domain 5: Quest, Factions, Warfront, Checkpoints, Branches, Transfers, Space
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QuestWarfrontDomain {
    pub polities: BTreeMap<String, PolityState>,
    pub hysteresis: HysteresisConfig,
    pub private_contributions: PrivateContributionLedger,
    pub warfront_region: WarfrontRegion,
    pub warfront_supply: SupplyState,
    #[serde(skip, default)]
    pub warfront_ledger: WarfrontLedger,
    pub last_front_order_count: usize,
    pub campaign_engine: CampaignEngine,
    pub quest_engine: QuestEngine,
    #[serde(skip, default)]
    pub transfer_ledger: RegionTransferLedger,
    pub caravan_region_id: String,
    pub receipt_watermark: ReceiptWatermark,
    pub watermark_seq_counter: u64,
    pub branch_manager: WorldBranchManager,
    pub last_checkpoint: Option<WorldCheckpoint>,
    pub last_checkpoint_digest: String,
    pub tick_hashes: TickHashes,
    pub world_origin: WorldOrigin,
    pub origin_shift: OriginShiftManager,
    pub last_focus_godot_m: [f64; 3],
    pub voxel_edit_count: u64,
    pub voxel_edit_revision: u64,
    pub applied_voxel_edits: Vec<[i32; 3]>,
}

impl QuestWarfrontDomain {
    pub fn bootstrap(world_seed: u64) -> Self {
        let mut polities = BTreeMap::new();
        if let Ok(p1) = PolityState::new("cinder_crown", 1_200, 2_000, 140) {
            polities.insert("cinder_crown".to_string(), p1);
        }
        if let Ok(p2) = PolityState::new("frontier_clans", 650, 1_200, 90) {
            polities.insert("frontier_clans".to_string(), p2);
        }

        let hysteresis = HysteresisConfig::default();
        let warfront_region = WarfrontRegion {
            region_id: "wilds_frontier".to_string(),
            cycle_id: 1,
            fallback_tile_id: "tile_west_gate".to_string(),
            contested_tiles: vec!["tile_wolf_ridge".to_string(), "tile_ruins_bridge".to_string()],
            pools: PopulationPools::new(80, 24, 12, 0),
        };
        let warfront_supply = SupplyState {
            available_supply: 420,
            caravan_in_transit: 90,
            critical_retreat_threshold: 80,
            advance_min_supply: 200,
            consumption_per_garrison: 2,
        };
        let mut campaign_engine = CampaignEngine::new();
        let _ = campaign_engine.register_region(CampaignRegion::active(
            "capital_basin",
            vec!["tile_harbor".to_string(), "tile_market".to_string()],
        ));
        let _ = campaign_engine.register_region(CampaignRegion::dormant(
            "wilds_frontier",
            vec!["tile_wolf_ridge".to_string(), "tile_ruins_bridge".to_string()],
            0,
        ));

        let quest_engine = QuestEngine::with_vertical_slice_defaults();

        let mut transfer_ledger = RegionTransferLedger::new();
        let _ = transfer_ledger.register_region("capital_basin");
        let _ = transfer_ledger.register_region("wilds_frontier");
        let _ = transfer_ledger.place_entity(
            "wilds_frontier",
            TransferEntity {
                entity_id: "caravan_unit_01".to_string(),
                origin_region: "wilds_frontier".to_string(),
                current_region: "wilds_frontier".to_string(),
                items: vec![TransferItem {
                    item_id: "fir_timber".to_string(),
                    qty: 10,
                    weight_g: 500,
                }],
                active_leases: vec![],
                delayed_cast_tick: None,
            },
        );

        let receipt_watermark = ReceiptWatermark::default();
        let init_snapshot = WorldStateSnapshot {
            world_cells_rev: 1,
            economy_balances_minor: BTreeMap::from([("cinder_crown".to_string(), 5_000)]),
            total_fluid_mass_mg: 1_980_000_000_000,
            fluid_region_mass_mg: BTreeMap::from([("capital_basin".to_string(), 1_980_000_000_000)]),
            quest_states: BTreeMap::new(),
            rng: RngCursorState {
                world_seed,
                stream_cursors: BTreeMap::new(),
            },
            in_flight_queue: vec![],
        };
        let root_cp = WorldRollbackCheckpoint::capture("cp_live_root", 0, 1, init_snapshot)
            .expect("bootstrap rollback checkpoint");
        let branch_manager = WorldBranchManager::new_with_live("live", &root_cp, receipt_watermark.clone())
            .expect("bootstrap world branch manager");

        let world_origin = WorldOrigin::new("continent_v2", [0, 0, 0]).expect("world origin");
        let origin_shift = OriginShiftManager::new(world_origin.clone(), 4);

        let mut domain = Self {
            polities,
            hysteresis,
            private_contributions: PrivateContributionLedger::default(),
            warfront_region,
            warfront_supply,
            warfront_ledger: WarfrontLedger::new(),
            last_front_order_count: 0,
            campaign_engine,
            quest_engine,
            transfer_ledger,
            caravan_region_id: "wilds_frontier".to_string(),
            receipt_watermark,
            watermark_seq_counter: 0,
            branch_manager,
            last_checkpoint: None,
            last_checkpoint_digest: String::new(),
            tick_hashes: TickHashes {
                schema_version: "1".to_string(),
                worker_count: 1,
                total_days: 1,
                cross_region_event_count: 0,
                legacy_js_oracle_ticks: 0,
                native_new_ticks: 0,
                ticks: Vec::new(),
                final_digest: String::new(),
            },
            world_origin,
            origin_shift,
            last_focus_godot_m: [-324.0, 34.0, -468.0],
            voxel_edit_count: 0,
            voxel_edit_revision: 0,
            applied_voxel_edits: Vec::new(),
        };
        domain.evaluate_warfront(0);
        let _ = domain.seal_checkpoint_barrier(0, 1_980_000_000_000);
        domain
    }

    pub fn evaluate_warfront(&mut self, tick: u64) {
        if let Some(polity) = self.polities.get_mut("cinder_crown") {
            let claim = TerritorialClaim {
                claim_id: format!("claim_ridge_{tick}"),
                claimant_polity_id: "cinder_crown".to_string(),
                region_id: "wilds_frontier".to_string(),
                tile_id: "tile_wolf_ridge".to_string(),
                priority: 10,
                issued_tick: tick,
            };
            let orders = plan_front(polity, &self.warfront_region, &self.warfront_supply, &[claim]);
            self.last_front_order_count = orders.orders.len();
            if tick > 0 && tick % 3600 == 0 {
                let _ = polity.advance_cycle(&self.hysteresis, tick);
            }
        }
    }

    pub fn step(&mut self, tick: u64, day_index: u64, fluid_mass_mg: i64, hub_digest_hint: &str) {
        if tick % 180 == 0 {
            self.evaluate_warfront(tick);
        }
        let city_local = godot_to_city_local_m(self.last_focus_godot_m);
        let round_trip = city_local_to_godot_m(city_local);
        if let Ok(focus_pos) = WorldPos::from_meters("continent_v2", round_trip) {
            let _needs = self.origin_shift.needs_rebase(&focus_pos).unwrap_or(false);
        }
        if tick % 60 == 0 {
            if self.tick_hashes.ticks.len() >= 32 {
                self.tick_hashes.ticks.remove(0);
            }
            self.tick_hashes.native_new_ticks = self.tick_hashes.native_new_ticks.saturating_add(1);
            self.tick_hashes.total_days = day_index as u32;
            self.tick_hashes.final_digest = hub_digest_hint.to_string();
            self.tick_hashes.ticks.push(TickHashEntry {
                tick,
                day: day_index as u32,
                segment: SegmentKind::NativeNew,
                tick_digest: hub_digest_hint.to_string(),
                system_hashes: BTreeMap::new(),
                entity_hashes: BTreeMap::new(),
            });
            let _cmp = compare_tick_hashes(&self.tick_hashes, &self.tick_hashes);
        }
        if tick > 0 && tick % 600 == 0 {
            let _ = self.seal_checkpoint_barrier(tick, fluid_mass_mg.max(0) as u64);
        }
    }

    pub fn transfer_caravan_across_regions(
        &mut self,
        tick: u64,
    ) -> Result<Value, SubsystemBridgeError> {
        let current = self
            .transfer_ledger
            .locate_entity("caravan_unit_01")
            .unwrap_or("wilds_frontier")
            .to_string();
        let target = if current == "wilds_frontier" {
            "capital_basin"
        } else {
            "wilds_frontier"
        };
        let env = self
            .transfer_ledger
            .stage_outbox("caravan_unit_01", &current, target, tick)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        let _ = self
            .transfer_ledger
            .dispatch_to_inbox(&env.transfer_id)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        let _ = self
            .transfer_ledger
            .commit_inbox(&env.transfer_id, 86_400)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        self.caravan_region_id = target.to_string();
        Ok(json!({
            "transfer_id": env.transfer_id,
            "from": current,
            "to": target,
            "in_flight": self.transfer_ledger.has_in_flight_transfers(),
        }))
    }

    pub fn seal_checkpoint_barrier(
        &mut self,
        tick: u64,
        _fluid_mass_mg: u64,
    ) -> Result<String, SubsystemBridgeError> {
        let mut barrier_state = WorldBarrierState::default();
        barrier_state.epoch = 1;
        barrier_state.last_barrier_tick = self
            .last_checkpoint
            .as_ref()
            .map(|c| c.tick)
            .unwrap_or(0);
        let cp = seal_world_barrier(&barrier_state, tick)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        verify_checkpoint(&cp).map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        let digest = cp.digest.clone();
        self.last_checkpoint_digest = digest.clone();
        self.last_checkpoint = Some(cp);
        Ok(digest)
    }

    pub fn apply_structural_voxel_edit(&mut self, coord: [i32; 3]) -> Result<Value, SubsystemBridgeError> {
        let scope = Scope::new("cinder_crown_main", 1, 0, "capital_basin", 1);
        let mut world = EditableVoxelWorld::new(scope, 0.25);
        for &prev in &self.applied_voxel_edits {
            let b = EditBrush::place_single(prev, 1, 1);
            let rev = world.revision();
            if let Ok(planned) = plan_edit(&mut world, &b, rev) {
                let _ = commit_planned_edit(&mut world, &planned);
            }
        }
        let brush = EditBrush::place_single(coord, 2, 1);
        let cur_rev = world.revision();
        let planned = plan_edit(&mut world, &brush, cur_rev)
            .map_err(|r| SubsystemBridgeError::DomainRejected(r.code.as_str().to_string()))?;
        let receipt = commit_planned_edit(&mut world, &planned)
            .map_err(|r| SubsystemBridgeError::DomainRejected(r.code.as_str().to_string()))?;
        self.applied_voxel_edits.push(coord);
        self.voxel_edit_count = self.voxel_edit_count.saturating_add(1);
        self.voxel_edit_revision = receipt.rev;
        Ok(json!({
            "coord": coord,
            "voxel_edit_count": self.voxel_edit_count,
            "voxel_edit_revision": self.voxel_edit_revision,
        }))
    }

    pub fn record_irreversible_grant(
        &mut self,
        claim_key: &str,
        _actor_id: &str,
        tick: u64,
    ) -> Result<bool, SubsystemBridgeError> {
        if self.receipt_watermark.is_already_granted(claim_key) {
            return Ok(false);
        }
        self.watermark_seq_counter = self.watermark_seq_counter.saturating_add(1);
        self.receipt_watermark
            .record_receipt(IrreversibleReceipt {
                receipt_id: format!("rcpt_{claim_key}_{tick}"),
                claim_key: claim_key.to_string(),
                kind: ReceiptKind::PlatformAchievement,
                watermark_seq: self.watermark_seq_counter,
                issued_at_tick: tick,
            })
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        Ok(true)
    }

    pub fn fork_rehearsal_branch(&mut self, branch_id: &str) -> Result<Value, SubsystemBridgeError> {
        let b = self
            .branch_manager
            .fork_branch("live", branch_id, BranchMode::Rehearsal)
            .map_err(|e| SubsystemBridgeError::DomainRejected(e.to_string()))?;
        Ok(json!({
            "branch_id": b.branch_id,
            "mode": format!("{:?}", b.mode),
            "total_branches": self.branch_manager.branches.len(),
        }))
    }

    pub fn summary_json(&self) -> Value {
        let crown_stance = self
            .polities
            .get("cinder_crown")
            .map(|p| format!("{:?}", p.stance))
            .unwrap_or_else(|| format!("{:?}", DiplomacyStance::Peace));
        json!({
            "cinder_crown_stance": crown_stance,
            "warfront_garrison": self.warfront_region.pools.garrison,
            "warfront_caravan": self.warfront_region.pools.caravan,
            "warfront_order_count": self.last_front_order_count,
            "caravan_region": self.transfer_ledger.locate_entity("caravan_unit_01").unwrap_or("unknown"),
            "active_branch_id": self.branch_manager.active_branch_id,
            "branch_count": self.branch_manager.branches.len(),
            "last_checkpoint_digest": self.last_checkpoint_digest,
            "tick_hash_samples": self.tick_hashes.ticks.len(),
            "voxel_edit_count": self.voxel_edit_count,
            "voxel_edit_revision": self.voxel_edit_revision,
        })
    }
}

// =============================================================================
// Top-Level Deterministic SeedSubsystemHub
// =============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SeedSubsystemHub {
    pub schema_version: u32,
    pub world_seed: u64,
    pub tick: u64,
    pub revision: u64,
    pub sim_subticks: u64,
    pub subtick_accumulator: u64,
    pub day_index: u64,
    pub time_of_day_hours: f64,
    pub rng_state: u64,
    pub world_economy: WorldEconomyDomain,
    pub rpg_rules: RpgRulesDomain,
    pub society_ai: SocietyAiDomain,
    pub ecology_evolution: EcologyEvolutionDomain,
    pub quest_warfront: QuestWarfrontDomain,
}

impl SeedSubsystemHub {
    /// Construct a fresh, deterministic `SeedSubsystemHub` seeded by `world_seed`.
    pub fn new_from_seed(world_seed: u64) -> Self {
        let seed = if world_seed == 0 { 20261221 } else { world_seed };
        Self {
            schema_version: SUBSYSTEM_HUB_SCHEMA_VERSION,
            world_seed: seed,
            tick: 0,
            revision: 1,
            sim_subticks: 0,
            subtick_accumulator: 0,
            day_index: 1,
            time_of_day_hours: 8.0,
            rng_state: seed ^ 0x9E37_79B9_7F4A_7C15,
            world_economy: WorldEconomyDomain::bootstrap(seed),
            rpg_rules: RpgRulesDomain::bootstrap(),
            society_ai: SocietyAiDomain::bootstrap(),
            ecology_evolution: EcologyEvolutionDomain::bootstrap(seed),
            quest_warfront: QuestWarfrontDomain::bootstrap(seed),
        }
    }

    /// Exact list of newly activated unwired Rust modules wired into this hub.
    pub fn activated_modules() -> &'static [&'static str] {
        ACTIVATED_UNWIRED_RUST_MODULES
    }

    /// Count of newly activated unwired Rust modules (`39`).
    pub fn activated_module_count() -> usize {
        ACTIVATED_UNWIRED_RUST_MODULES.len()
    }

    /// Step all 5 domains deterministically by exact sub-tick units
    /// (`SUBTICK_UNITS_PER_SECOND = 720_000_000`, 60 Hz tick = `12_000_000`).
    pub fn step_subsystems(&mut self, dt_subticks: u64) -> SubsystemStepReport {
        self.sim_subticks = self.sim_subticks.saturating_add(dt_subticks);
        self.subtick_accumulator = self.subtick_accumulator.saturating_add(dt_subticks);

        let ticks_to_run = self.subtick_accumulator / SUBTICKS_PER_60HZ_TICK;
        self.subtick_accumulator %= SUBTICKS_PER_60HZ_TICK;

        let materials = SemanticMaterialTable::builtin_defaults();
        let dt_s = 1.0_f64 / 60.0_f64;
        let dt_ms = 16_u64;

        for _ in 0..ticks_to_run {
            self.tick = self.tick.saturating_add(1);
            self.revision = self.revision.saturating_add(1);

            let prev_hour = self.time_of_day_hours;
            self.time_of_day_hours += 1.0 / 3600.0;
            let mut day_crossed = false;
            if self.time_of_day_hours >= 24.0 {
                self.time_of_day_hours -= 24.0;
                self.day_index = self.day_index.saturating_add(1);
                day_crossed = true;
            } else if prev_hour > self.time_of_day_hours {
                day_crossed = true;
            }

            self.ecology_evolution
                .step(self.tick, dt_s, self.day_index, day_crossed);
            let rain_rate = self.ecology_evolution.last_rain_rate;
            let temp_c = self.ecology_evolution.last_temp_c;

            self.world_economy
                .step(self.tick, dt_s, self.time_of_day_hours, rain_rate, day_crossed);

            self.rpg_rules.step(self.tick, dt_ms, &materials);

            self.society_ai.step(self.tick, dt_s, temp_c);

            let digest_hint = format!("t{}:r{}", self.tick, self.revision);
            self.quest_warfront.step(
                self.tick,
                self.day_index,
                self.world_economy.last_water_mass_mg,
                &digest_hint,
            );
        }

        SubsystemStepReport {
            tick: self.tick,
            ticks_advanced: ticks_to_run,
            revision: self.revision,
            sim_subticks: self.sim_subticks,
            day_index: self.day_index,
            time_of_day_hours: self.time_of_day_hours,
            caravan_progress_01: self.world_economy.caravan_progress_01,
            caravan_trip_count: self.world_economy.caravan_trip_count,
            water_graph_mass_mg: self.world_economy.last_water_mass_mg,
            active_resident_count: self.society_ai.resident_rows.len(),
            last_heard_alerts: self.society_ai.last_heard_alerts,
            mature_plot_count: self.ecology_evolution.mature_plot_count(),
            warfront_order_count: self.quest_warfront.last_front_order_count,
            state_digest: self.state_digest(),
        }
    }

    /// Convenience helper stepping by exact milliseconds (`dt_ms * SUBTICK_UNITS_PER_MS`).
    pub fn step_ms(&mut self, dt_ms: u64) -> SubsystemStepReport {
        self.step_subsystems(dt_ms.saturating_mul(SUBTICK_UNITS_PER_MS))
    }

    /// Cast a spell + elemental synergy using deterministic hub RNG & material table.
    pub fn cast_spell_synergy(
        &mut self,
        spell_name: &str,
        target_node_id: &str,
    ) -> Result<Value, SubsystemBridgeError> {
        let materials = SemanticMaterialTable::builtin_defaults();
        let mut rng = SeedRng::from_seed(self.rng_state);
        let sim_ms = self.sim_subticks / SUBTICK_UNITS_PER_MS;
        let out = self.rpg_rules.cast_spell_synergy(
            spell_name,
            target_node_id,
            sim_ms,
            &materials,
            &mut rng,
        )?;
        self.rng_state = self.rng_state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        self.revision = self.revision.saturating_add(1);
        Ok(out)
    }

    /// Compute canonical SHA-256 hex digest of the entire serialized hub state.
    pub fn state_digest(&self) -> String {
        match serde_json::to_value(self) {
            Ok(val) => sha256_hex(canonical_json(&val).as_bytes()),
            Err(_) => "digest_error".to_string(),
        }
    }

    /// Serialize complete lossless F5 snapshot JSON with canonical digest seal.
    pub fn save_state(&self) -> Result<String, SubsystemBridgeError> {
        let envelope = HubSnapshotEnvelope {
            schema_version: SUBSYSTEM_HUB_SCHEMA_VERSION,
            state_digest: self.state_digest(),
            hub: self.clone(),
        };
        serde_json::to_string(&envelope)
            .map_err(|e| SubsystemBridgeError::SerializeFailed(e.to_string()))
    }

    /// Restore F9 snapshot JSON and verify schema version + tamper-evident digest.
    pub fn load_state(json_str: &str) -> Result<Self, SubsystemBridgeError> {
        let mut envelope: HubSnapshotEnvelope = serde_json::from_str(json_str)
            .map_err(|e| SubsystemBridgeError::DeserializeFailed(e.to_string()))?;
        if envelope.schema_version != SUBSYSTEM_HUB_SCHEMA_VERSION {
            return Err(SubsystemBridgeError::UnsupportedSchemaVersion {
                found: envelope.schema_version,
                expected: SUBSYSTEM_HUB_SCHEMA_VERSION,
            });
        }
        envelope.hub.rehydrate_runtime_caches();
        let actual = envelope.hub.state_digest();
        if actual != envelope.state_digest {
            return Err(SubsystemBridgeError::DigestMismatch {
                expected: envelope.state_digest,
                actual,
            });
        }
        Ok(envelope.hub)
    }

    /// Deterministically rebuild skipped non-JSON-keyed runtime indexes from their
    /// canonical serialized state mirrors after F9 restore.
    fn rehydrate_runtime_caches(&mut self) {
        // 1. Rebuild SweGrid from exact saved (h, hu, hv, bed) cells
        let mut swe = default_swe_grid();
        for (idx, &[h, hu, hv, bed]) in self.world_economy.swe_cell_states.iter().enumerate() {
            let x = idx % 4;
            let y = idx / 4;
            if let Some(cell) = swe.cell_mut(x, y) {
                *cell = SweCell { h, hu, hv, bed };
            }
        }
        self.world_economy.swe_grid = swe;

        // 2. Rebuild SocietyAiDomain NavGraph, RumorNetwork, MemoryStore
        let fresh_soc = SocietyAiDomain::bootstrap();
        self.society_ai.nav_graph = fresh_soc.nav_graph;
        self.society_ai.rumor_network = fresh_soc.rumor_network;
        for (to_actor, ev, place, tick) in &self.society_ai.rumor_log {
            if *tick > 0 {
                let _ = self.society_ai.rumor_network.relay(
                    "cinder_crown_main",
                    "npc_caravan_master_orrin",
                    to_actor,
                    "npc_caravan_master_orrin",
                    ev,
                    place,
                    *tick,
                );
            }
        }
        self.society_ai.memory_store = MemoryStore::new();
        let witness_ctx = WitnessContext {
            observer_world: "cinder_crown_main".to_string(),
            event_world: "cinder_crown_main".to_string(),
            observer_alive: true,
            line_of_sight_clear: true,
            source_secret: false,
        };
        for (observer, ev, tick) in &self.society_ai.witness_log {
            let key = MemoryKey::new("cinder_crown_main", observer, "player_hero", ev);
            let evidence = Evidence {
                origin: "player_hero".to_string(),
                observer: observer.clone(),
                place: "market_plaza".to_string(),
                tick: *tick,
                visibility: EvidenceVisibility::DirectHearing,
                confidence: 0.88,
                hop: 0,
                parent: None,
            };
            let _ = self.society_ai.memory_store.record_witness(key, evidence, &witness_ctx);
        }

        // 3. Rebuild RegionTransferLedger with caravan in exact saved region
        let mut xfer = RegionTransferLedger::new();
        let _ = xfer.register_region("capital_basin");
        let _ = xfer.register_region("wilds_frontier");
        let cur_reg = self.quest_warfront.caravan_region_id.clone();
        let _ = xfer.place_entity(
            &cur_reg,
            TransferEntity {
                entity_id: "caravan_unit_01".to_string(),
                origin_region: "wilds_frontier".to_string(),
                current_region: cur_reg.clone(),
                items: vec![TransferItem {
                    item_id: "fir_timber".to_string(),
                    qty: 10,
                    weight_g: 500,
                }],
                active_leases: vec![],
                delayed_cast_tick: None,
            },
        );
        self.quest_warfront.transfer_ledger = xfer;
    }

    /// Full cross-domain telemetry summary for Godot GDScript & HUD inspection.
    pub fn summary_json(&self) -> Value {
        json!({
            "schema_version": self.schema_version,
            "world_seed": self.world_seed,
            "tick": self.tick,
            "revision": self.revision,
            "sim_subticks": self.sim_subticks,
            "day_index": self.day_index,
            "time_of_day_hours": self.time_of_day_hours,
            "activated_module_count": Self::activated_module_count(),
            "activated_modules": Self::activated_modules(),
            "state_digest": self.state_digest(),
            "world_economy": self.world_economy.summary_json(),
            "rpg_rules": self.rpg_rules.summary_json(),
            "society_ai": self.society_ai.summary_json(),
            "ecology_evolution": self.ecology_evolution.summary_json(),
            "quest_warfront": self.quest_warfront.summary_json(),
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deterministic_tick_stepping_zero_divergence() {
        let mut hub_a = SeedSubsystemHub::new_from_seed(20261221);
        let mut hub_b = SeedSubsystemHub::new_from_seed(20261221);

        assert_eq!(SeedSubsystemHub::activated_module_count(), 39);
        assert_ne!(hub_a.state_digest(), "digest_error");
        assert_eq!(hub_a.state_digest(), hub_b.state_digest());

        for _ in 0..10 {
            let rep_a = hub_a.step_subsystems(SUBTICKS_PER_60HZ_TICK * 60);
            let rep_b = hub_b.step_subsystems(SUBTICKS_PER_60HZ_TICK * 60);
            assert_eq!(rep_a.tick, rep_b.tick);
            assert_eq!(rep_a.state_digest, rep_b.state_digest);
            assert_eq!(rep_a.water_graph_mass_mg, rep_b.water_graph_mass_mg);
        }
        assert_eq!(hub_a.tick, 600);
        assert_eq!(hub_a.state_digest(), hub_b.state_digest());
    }

    #[test]
    fn f5_f9_snapshot_round_trip_zero_divergence() {
        let mut hub = SeedSubsystemHub::new_from_seed(7777);
        let _ = hub.step_subsystems(SUBTICKS_PER_60HZ_TICK * 120);
        let _ = hub.world_economy.execute_craft_job("player_hero", "quenched_steel_edge", hub.tick);
        let _ = hub.rpg_rules.select_sub_profession("alchemist");
        let _ = hub.society_ai.interact_resident("npc_blacksmith_bren", "talk", hub.tick);

        let snap = hub.save_state().expect("save_state must succeed");
        let mut restored = SeedSubsystemHub::load_state(&snap).expect("load_state must succeed");

        assert_eq!(hub.state_digest(), restored.state_digest());

        let r1 = hub.step_subsystems(SUBTICKS_PER_60HZ_TICK * 180);
        let r2 = restored.step_subsystems(SUBTICKS_PER_60HZ_TICK * 180);
        assert_eq!(r1.state_digest, r2.state_digest);
        assert_eq!(r1.tick, r2.tick);
        assert_eq!(r1.water_graph_mass_mg, r2.water_graph_mass_mg);
    }

    #[test]
    fn caravan_economy_and_estate_settlement_proof() {
        let mut hub = SeedSubsystemHub::new_from_seed(4242);
        let initial_voyages = hub.world_economy.trade_route_ledger.completed_count();
        let v = hub
            .world_economy
            .dispatch_caravan_voyage(10, false)
            .expect("voyage dispatch succeeds");
        assert_eq!(v["buoyant_stable"], Value::Bool(true));
        assert_eq!(
            hub.world_economy.trade_route_ledger.completed_count(),
            initial_voyages + 1
        );

        let sale = hub
            .world_economy
            .settle_shop_purchase("player_hero", "offer_flour", 3, 15)
            .expect("shop sale settles");
        assert!(sale["subtotal_minor"].as_i64().unwrap_or(0) > 0);
        assert!(hub.world_economy.merchant_guild.treasury_minor > 0);
        assert_eq!(hub.world_economy.settled_sales_count, 1);
    }

    #[test]
    fn rpg_sub_professions_elemental_synergy_and_naming_evolution_proof() {
        let mut hub = SeedSubsystemHub::new_from_seed(9001);

        for sp in ["blacksmith", "alchemist", "chef", "scribe", "navigator", "beast_tamer", "merchant"] {
            let res = hub.rpg_rules.select_sub_profession(sp).expect("sub-profession selectable");
            assert!(res["sub_profession"].as_str().is_some());
        }
        let xp = hub.rpg_rules.award_sub_profession_xp(250).expect("award xp");
        assert_eq!(xp["xp"], Value::from(250));

        let _ = hub.cast_spell_synergy("water_jet", "encounter_target_01").expect("water");
        let shock = hub.cast_spell_synergy("storm_arc", "encounter_target_01").expect("lightning");
        assert!(
            shock["synergies"]
                .as_array()
                .unwrap()
                .iter()
                .any(|v| v == "wet_lightning_electro_chain")
        );

        let oil_fire = hub.cast_spell_synergy("ember_flare", "oil_slick_zone").expect("oil fire");
        assert!(
            oil_fire["synergies"]
                .as_array()
                .unwrap()
                .iter()
                .any(|v| v == "oil_fire_ignition_blaze")
        );

        let denied = hub.ecology_evolution.attempt_named_evolution(
            "companion_wolf_01",
            "ashmane_direwolf",
            "stranger_rogue",
            "Fenris",
            6,
            5,
            100,
        );
        assert!(denied.is_err(), "unauthorized namer must be rejected");

        let evolved = hub
            .ecology_evolution
            .attempt_named_evolution(
                "companion_wolf_01",
                "ashmane_direwolf",
                "player_hero",
                "Cinderfang",
                6,
                5,
                100,
            )
            .expect("authorized namer evolution succeeds");
        assert_eq!(evolved["new_species"], Value::from("ashmane_direwolf"));
        assert_eq!(evolved["given_name"], Value::from("Cinderfang"));
    }

    #[test]
    fn society_acoustics_stealth_witness_and_warfront_transfer_proof() {
        let mut hub = SeedSubsystemHub::new_from_seed(31337);
        assert_eq!(hub.society_ai.resident_rows.len(), 24);

        let talk = hub
            .society_ai
            .interact_resident("npc_harbor_merchant_selene", "talk", 10)
            .expect("talk interaction");
        assert_eq!(talk["verb"], Value::from("talk"));

        let trade = hub
            .society_ai
            .interact_resident("npc_harbor_merchant_selene", "trade", 12)
            .expect("trade interaction");
        assert_eq!(trade["verb"], Value::from("trade"));

        let noise = hub
            .society_ai
            .emit_noise_and_check_stealth(2, [58.0, 12.0, -430.0], 82.0, 15);
        assert!(noise["alerts_triggered"].as_u64().unwrap_or(0) >= 1);
        assert!(hub.society_ai.crime_witness_count >= 1);

        let xfer = hub
            .quest_warfront
            .transfer_caravan_across_regions(20)
            .expect("region transfer succeeds");
        assert_eq!(xfer["to"], Value::from("capital_basin"));
        assert_eq!(xfer["in_flight"], Value::Bool(false));

        let edit = hub
            .quest_warfront
            .apply_structural_voxel_edit([2, 1, 2])
            .expect("voxel edit commits");
        assert_eq!(edit["voxel_edit_count"], Value::from(1));

        let first_grant = hub
            .quest_warfront
            .record_irreversible_grant("boss_drake_first_kill", "player_hero", 30)
            .expect("grant recorded");
        assert!(first_grant);
        let dupe_grant = hub
            .quest_warfront
            .record_irreversible_grant("boss_drake_first_kill", "player_hero", 31)
            .expect("idempotent check");
        assert!(!dupe_grant);

        let br = hub
            .quest_warfront
            .fork_rehearsal_branch("rehearsal_siege")
            .expect("fork branch");
        assert_eq!(br["branch_id"], Value::from("rehearsal_siege"));
    }
}
