//! Top-level authoritative deterministic simulation session aggregating:
//! - Exact unified logical clock & sub-tick accumulator (`clock.rs`)
//! - Live dependency-ordered `SystemRegistry` (`kernel.rs`)
//! - Compiled executable `RulePack` proposal -> arbitration -> atomic commit (`rule_pack.rs`, `registry.rs`)
//! - Chained `SimLog` + `CausalTrace` + `explain()` causal journal (`sim_log.rs`, `causal_trace.rs`)
//! - Single authoritative transaction & write semantics + save guard (`session_tx.rs`)
//! - Complete fluid continuity (`fluid_container.rs`, `water_budget.rs`, `fluid_exchange.rs`, `hydro_magic.rs`)
//! - Coupled waterwheel physics + single-spend `PowerLedger` + worksites (`hydro.rs`, `rigid_exchange.rs`, `world_life.rs`)
//! - Live gameplay domains: chemistry, fire front, fracture, weather/climate, status buffs,
//!   combat, quests, economy, ecology AI, taxonomy, evolution, professions, dormant regions,
//!   interactable doors/chests, and world generation.

use crate::atomic::AtomicWorld;
use crate::causal_trace::{CausalTrace, ExplainRecord};
use crate::character_v2::identity_store::{CharacterIdentityStore, CharacterRecord};
use crate::chemistry::{ChemistryNode, ChemistryWorld};
use crate::clock::{Step, Tick, WorldClock};
use crate::combat::{CombatEngine, CombatMode, CombatantState, SkillDef, WeaponSwingArchetype};
use crate::daily_jobs::{
    INTERRUPT_ANY_EMERGENCY, INTERRUPT_FROST, INTERRUPT_THREAT, InterruptStack, JobOffer,
    SavedJobOrder,
};
use crate::dormant_region::{DormantRegionLedger, DormantRegionState};
use crate::ecology_ai::{EcologyContext, EcologyIntent, EcologyPlanner};
use crate::economy::{DEFAULT_MARKET_REGION_ID, EconomyWorld, MarketGoods};
use crate::entity::{DiningReceipt, DiningReceiptLog, DiningReplayOutcome, EntityId, TargetRef};
use crate::event_bus::{Audience, WorldEvent, WorldEventBus};
use crate::evolution::{
    AllowListNamingAuthority, EvolutionCondition, EvolutionContext, EvolutionEdge,
    EvolutionError, EvolutionGraph, EvolutionTarget, EvolutionTransaction, NamingAuthority,
};
use crate::factions::{FactionRegistry, HysteresisConfig, PolityState};
use crate::fire_front::FireFrontGrid;
use crate::fluid_container::{
    FluidContainer, FluidKind, FluidLedger, FluidLedgerStateSnapshot, FluidSink, FluidSource,
};
use crate::fracture::{FractureConfig, FractureDropGuard, solve_fracture};
use crate::harvest::{TrackedLot, WeatherCondition};
use crate::hydro::HydroGate;
use crate::hydro_magic::{CasterState, SpellInjection};
use crate::kernel::{
    ClockTickSystem, Draft, Frame, RegisterError, Reject, RejectCode, Scope, SeedSystem,
    SystemRegistry,
};
use crate::material::{MaterialRegistry, SemanticMaterialTable};
use crate::memory::{Evidence, EvidenceVisibility, MemoryKey, MemoryStore, WitnessContext};
use crate::needs::{ActorNeeds, NeedsStepInput};
use crate::party::RaidRoster;
use crate::personality::{AffinityStore, HabitFlags, PersonalityProfile};
use crate::profession::{ProfessionCatalog, ProfessionCategory, ProfessionDef, ProfessionRoster};
use crate::quest::{QuestEngine, QuestState, QuestTriggerEvent, QuestTriggerKind};
use crate::registry::compile_registry;
use crate::relationships::RelationshipGraph;
use crate::rigid_exchange::{WaterwheelCoupleState, step_waterwheel_coupling};
use crate::rng::SeedRng;
use crate::rule_pack::{
    ALL_RULE_LAYERS, CompiledRulePlan, DeclarativeRule, FrozenRuleView, PackLimits,
    PackPermissions, RuleArbitrationResult, RuleBundle, RuleEffectOp, RuleLayer, RulePack,
    RulePackError,
};
use crate::rumor::RumorNetwork;
use crate::session_tx::{
    commit_shadow, Command, Prepared, Principal, Receipt, SessionLifecycle, TransactionCommand,
    TxOp,
};
use crate::sim_log::SimLog;
use crate::status::{StatusRegistry, StatusStore};
use crate::structure::MaterialStrengthTable;
use crate::surface_state::{SurfaceCellState, WeatherInput};
use crate::taxonomy::{CombatRole, Rank, SubTag, UnitTaxonomy};
use crate::water_budget::{LiquidKind, WaterBudgetLedger, WaterStore, liters_to_mg};
use crate::weather_cells::{WeatherCellState, WeatherFrame, WeatherRegion, climate, step_weather_cell};
use crate::world_delta::{
    validate_public_op, CatalogContinuity, DeltaPatch, Projection, ProjectionPage, RegionCommit,
    RegionDeltaOp, RegionDeltaStore, WorldDeltaLog,
};
use crate::world_gen::WorldGen;
use crate::world_life::{
    CrewMember, CrewRoster, PowerLedger, WorkOrderReceipt, Worksite, WorksiteKind,
};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Current canonical schema version for `SeedSession` JSON snapshots.
pub const SEED_SNAPSHOT_SCHEMA_VERSION: u32 = 1;

/// Session launch mode used to enforce snapshot and initialization policies.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum LaunchMode {
    New,
    Restore,
    Room,
}

/// Errors produced by snapshot serialization, restoration, and launch policy validation.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SeedSessionError {
    #[error("incompatible snapshot schema_version: expected {expected}, got {actual}")]
    IncompatibleSchemaVersion { expected: u32, actual: u32 },
    #[error("corrupted snapshot digest: expected '{expected}', computed '{actual}'")]
    CorruptedSnapshotDigest { expected: String, actual: String },
    #[error("failed to serialize seed session snapshot: {0}")]
    Serialization(String),
    #[error("failed to deserialize seed session snapshot: {0}")]
    Deserialization(String),
    #[error("failed to restore fluid ledger container: {0}")]
    InvalidFluidState(String),
    #[error("launch policy violation for mode {mode:?}: {reason}")]
    LaunchPolicyViolation { mode: LaunchMode, reason: String },
}

/// Verified metadata produced by [`LaunchPolicyCheck::validate_snapshot_json`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LaunchPolicyReport {
    pub mode: LaunchMode,
    pub schema_version: u32,
    pub digest_crc32: String,
    pub world_seed: u64,
    pub tick: u64,
}

/// Policy guard enforcing schema version compatibility and CRC32 integrity on session launch.
#[derive(Debug, Clone, Copy, Default)]
pub struct LaunchPolicyCheck;

impl LaunchPolicyCheck {
    /// Validate a launch request for `mode`. `Restore` requires a valid snapshot payload;
    /// `New` and `Room` may optionally supply a snapshot (if present, it is verified strictly).
    pub fn check_launch(
        mode: LaunchMode,
        snapshot_json: Option<&str>,
    ) -> Result<Option<LaunchPolicyReport>, SeedSessionError> {
        match (mode, snapshot_json) {
            (LaunchMode::Restore, None) => Err(SeedSessionError::LaunchPolicyViolation {
                mode,
                reason: "restore launch mode requires a non-empty snapshot".to_string(),
            }),
            (_, Some(raw)) => Self::validate_snapshot_json(mode, raw).map(Some),
            (LaunchMode::New | LaunchMode::Room, None) => Ok(None),
        }
    }

    /// Parse and strictly validate a snapshot JSON string against `SEED_SNAPSHOT_SCHEMA_VERSION`
    /// and its CRC32 payload digest.
    pub fn validate_snapshot_json(
        mode: LaunchMode,
        json: &str,
    ) -> Result<LaunchPolicyReport, SeedSessionError> {
        let envelope = parse_and_verify_envelope(json)?;
        Ok(LaunchPolicyReport {
            mode,
            schema_version: envelope.schema_version,
            digest_crc32: envelope.digest_crc32,
            world_seed: envelope.payload.world_seed,
            tick: envelope.payload.clock.tick,
        })
    }
}

/// Serializable DTO for [`FluidLedger`], preserving all registered containers, active/inactive
/// sources, sinks, port bindings, and exact cumulative mass-conservation totals.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FluidLedgerSnapshot {
    pub containers: Vec<FluidContainer>,
    #[serde(default)]
    pub sources: Vec<FluidSource>,
    #[serde(default)]
    pub sinks: Vec<FluidSink>,
    #[serde(default)]
    pub port_bindings: BTreeMap<String, String>,
    pub total_injected_liters: f64,
    pub overflow_liters: f64,
    pub drained_liters: f64,
    pub evaporated_liters: f64,
}

impl FluidLedgerSnapshot {
    fn from_ledger(ledger: &FluidLedger) -> Self {
        let snap = ledger.to_state_snapshot();
        Self {
            containers: snap.containers,
            sources: snap.sources,
            sinks: snap.sinks,
            port_bindings: snap.port_bindings,
            total_injected_liters: snap.total_injected_liters,
            overflow_liters: snap.overflow_liters,
            drained_liters: snap.drained_liters,
            evaporated_liters: snap.evaporated_liters,
        }
    }

    fn into_ledger(self) -> Result<FluidLedger, SeedSessionError> {
        let snap = FluidLedgerStateSnapshot {
            containers: self.containers,
            sources: self.sources,
            sinks: self.sinks,
            port_bindings: self.port_bindings,
            total_injected_liters: self.total_injected_liters,
            overflow_liters: self.overflow_liters,
            drained_liters: self.drained_liters,
            evaporated_liters: self.evaporated_liters,
        };
        FluidLedger::from_state_snapshot(snap)
            .map_err(|err| SeedSessionError::InvalidFluidState(err.to_string()))
    }
}

fn default_one_f32() -> f32 {
    1.0
}

fn default_one_u32() -> u32 {
    1
}

/// Live ecology creature record governed by `SeedSession`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EcologyCreatureState {
    pub actor_id: String,
    pub display_name: String,
    pub taxonomy: UnitTaxonomy,
    pub personality: PersonalityProfile,
    pub habits: HabitFlags,
    pub position: [f32; 3],
    pub hunger01: f32,
    pub thirst01: f32,
    pub last_intent: EcologyIntent,
    #[serde(default = "default_one_f32")]
    pub hp01: f32,
    #[serde(default)]
    pub home_pos: [f32; 3],
    #[serde(default)]
    pub given_name: Option<String>,
    #[serde(default = "default_one_u32")]
    pub level: u32,
    #[serde(default)]
    pub kills: u32,
}

/// Authoritative living-world town NPC record governed by schedules, needs,
/// daily-job interrupt stacks, episodic memories, affinity, and rumors.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NpcLivingState {
    pub npc_id: String,
    pub display_name: String,
    pub role: String,
    pub faction_id: String,
    pub district: String,
    pub home_pos: [f32; 3],
    pub current_schedule: String,
    pub current_activity: String,
    pub needs: ActorNeeds,
    pub interrupt_stack: InterruptStack,
    pub last_interaction_tick: u64,
    pub quest_memory_count: u32,
    pub trade_count: u32,
    pub gift_count: u32,
}

/// Interactable world object category (doors, chests, sluice levers, workbenches).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WorldInteractableKind {
    Door,
    Chest,
    SluiceValve,
    Workstation,
}

/// Authoritative world interactable object tracked inside `SeedSession`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldInteractable {
    pub object_id: String,
    pub kind: WorldInteractableKind,
    pub open: bool,
    pub locked: bool,
    pub looted: bool,
    #[serde(default)]
    pub linked_gate_id: Option<String>,
    #[serde(default)]
    pub loot_coins: u64,
    #[serde(default)]
    pub loot_items: BTreeMap<String, u64>,
}

/// Cumulative telemetry for fluid-rigid / SWE-MPM exchange boundary coupling.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct FluidExchangeTelemetry {
    pub cpu_reference_steps: u64,
    pub cumulative_hydraulic_energy_j: f64,
    pub cumulative_load_work_j: f64,
    pub last_wheel_omega_rad_s: f64,
}

/// Summary returned by `try_step` / `try_step_fixed_60hz` / `try_step_f64_ms`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SessionStepReport {
    pub ticks_advanced: u64,
    pub tick: u64,
    pub revision: u64,
    pub sim_time_s: f64,
    pub executed_systems: Vec<String>,
    pub accepted_rule_count: usize,
    pub rejected_rule_count: usize,
    pub emitted_events: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct DedupRecord {
    actor_id: String,
    digest: String,
    receipt: Receipt,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    origin_scope: Option<Scope>,
}

fn default_running_lifecycle() -> SessionLifecycle {
    SessionLifecycle::Running
}

fn default_semantic_materials() -> SemanticMaterialTable {
    SemanticMaterialTable::builtin_defaults()
}

fn default_material_registry() -> MaterialRegistry {
    MaterialRegistry::builtin_32()
}

fn default_session_status_registry() -> StatusRegistry {
    StatusRegistry::with_builtin_rules()
}

fn default_session_profession_catalog() -> ProfessionCatalog {
    let mut catalog = ProfessionCatalog::with_builtins();
    let _ = catalog.register(ProfessionDef {
        id: "hydro_engineering".to_string(),
        name_zh: "水力工程".to_string(),
        category: ProfessionCategory::Production,
        unlocked_recipes: vec![
            "recipe_brass_gear".to_string(),
            "recipe_sluice_valve".to_string(),
            "recipe_waterwheel_vane".to_string(),
            "ember_lantern".to_string(),
        ],
        unlocked_skills: vec!["skill_hydro_calibration".to_string()],
    });
    catalog
}

fn default_faction_registry() -> FactionRegistry {
    FactionRegistry::new(HysteresisConfig::default()).expect("default hysteresis config is valid")
}

fn default_hydro_caster() -> CasterState {
    CasterState {
        caster_id: 1,
        position: [0.0, 1.0, 0.0],
        aim_dir: [0.0, 0.0, 1.0],
        mana: 100.0,
        cooldown_remaining_s: 0.0,
        active_cast_seq: 0,
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct SeedSessionSnapshotPayload {
    world_seed: u64,
    clock: WorldClock,
    rng: SeedRng,
    status_registry: StatusRegistry,
    status_store: StatusStore,
    dining_receipts: DiningReceiptLog,
    event_bus: WorldEventBus,
    atomic_world: AtomicWorld,
    causal_trace: CausalTrace,
    region_deltas: RegionDeltaStore,
    fluid_ledger: FluidLedgerSnapshot,
    quest_engine: QuestEngine,
    economy: EconomyWorld,
    dormant_regions: DormantRegionLedger,
    world_gen: WorldGen,
    #[serde(default, with = "json_safe_serde")]
    affinity_store: AffinityStore,
    combat: CombatEngine,
    raid_roster: RaidRoster,
    professions: ProfessionRoster,
    #[serde(default)]
    scope: Scope,
    #[serde(default)]
    revision: u64,
    #[serde(default = "default_running_lifecycle")]
    lifecycle: SessionLifecycle,
    #[serde(default)]
    world_deltas: WorldDeltaLog,
    #[serde(default)]
    tx_dedup: BTreeMap<String, DedupRecord>,
    #[serde(default)]
    next_auto_cmd_seq: u64,
    #[serde(default)]
    sim_log: SimLog,
    #[serde(default)]
    water_budget: WaterBudgetLedger,
    #[serde(default)]
    hydro_rotors: BTreeMap<String, WaterwheelCoupleState>,
    #[serde(default)]
    hydro_gates: BTreeMap<String, HydroGate>,
    #[serde(default)]
    wheel_gate_links: BTreeMap<String, String>,
    #[serde(default)]
    gate_source_links: BTreeMap<String, String>,
    #[serde(default)]
    power_ledger: PowerLedger,
    #[serde(default)]
    worksites: BTreeMap<String, Worksite>,
    #[serde(default)]
    worksite_crews: BTreeMap<String, CrewRoster>,
    #[serde(default)]
    worksite_lots: BTreeMap<String, TrackedLot>,
    #[serde(default)]
    worksite_receipts: Vec<WorkOrderReceipt>,
    #[serde(default)]
    mill_output_count: u64,
    #[serde(default = "default_hydro_caster")]
    hydro_caster: CasterState,
    #[serde(default)]
    seen_spell_casts: BTreeSet<u64>,
    #[serde(default)]
    active_spells: Vec<SpellInjection>,
    #[serde(default)]
    fluid_exchange: FluidExchangeTelemetry,
    #[serde(default)]
    chemistry_world: ChemistryWorld,
    #[serde(default = "default_semantic_materials")]
    semantic_materials: SemanticMaterialTable,
    #[serde(default)]
    fire_front: FireFrontGrid,
    #[serde(default = "default_material_registry")]
    material_registry: MaterialRegistry,
    #[serde(default)]
    fracture_guard: FractureDropGuard,
    #[serde(default)]
    fracture_config: FractureConfig,
    #[serde(default)]
    fracture_salvage: BTreeMap<u16, u32>,
    #[serde(default)]
    weather_region: WeatherRegion,
    #[serde(default)]
    weather_cell: WeatherCellState,
    #[serde(default)]
    weather_override: Option<String>,
    #[serde(default)]
    last_weather: Option<WeatherFrame>,
    #[serde(default)]
    ecology_creatures: BTreeMap<String, EcologyCreatureState>,
    #[serde(default)]
    evolution_graph: EvolutionGraph,
    #[serde(default)]
    player_coins: u64,
    #[serde(default)]
    player_inventory: BTreeMap<String, u64>,
    #[serde(default)]
    world_objects: BTreeMap<String, WorldInteractable>,
    #[serde(default)]
    claimed_quest_rewards: BTreeSet<String>,
    #[serde(default)]
    world_metrics: BTreeMap<String, f64>,
    #[serde(default)]
    world_tags: BTreeMap<String, String>,
    #[serde(default)]
    rule_bundle: Option<RuleBundle>,
    #[serde(default)]
    npc_roster: BTreeMap<String, NpcLivingState>,
    #[serde(default, with = "json_safe_serde")]
    npc_memories: MemoryStore,
    #[serde(default, with = "json_safe_serde")]
    rumor_network: RumorNetwork,
    #[serde(default)]
    rumor_roots: BTreeSet<(String, String)>,
    #[serde(default, with = "json_safe_serde")]
    relationships: RelationshipGraph,
    #[serde(default = "default_faction_registry", with = "json_safe_serde")]
    factions: FactionRegistry,
    #[serde(default = "default_session_profession_catalog")]
    profession_catalog: ProfessionCatalog,
    #[serde(default)]
    naming_authority: AllowListNamingAuthority,
    #[serde(default)]
    evolution_targets: BTreeMap<String, EvolutionTarget>,
    #[serde(default)]
    fire_cell_ids: BTreeSet<u64>,
    #[serde(default)]
    fire_causal_seq: u64,
    #[serde(default)]
    steam_cloud_count: u64,
    #[serde(default)]
    playable_bootstrapped: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    catalog: Option<CatalogContinuity>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    character_identity: Option<CharacterIdentityStore>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct SeedSessionSnapshotEnvelope {
    schema_version: u32,
    digest_crc32: String,
    payload: SeedSessionSnapshotPayload,
}

/// Built-in deterministic domain phase barrier registered in `SeedSession`'s `SystemRegistry`.
struct CoreDomainBarrierSystem {
    name: &'static str,
    phase: u32,
    ticket: &'static str,
    deps: &'static [&'static str],
    inputs: &'static [&'static str],
    outputs: &'static [&'static str],
}

impl SeedSystem for CoreDomainBarrierSystem {
    fn name(&self) -> &'static str {
        self.name
    }

    fn phase(&self) -> u32 {
        self.phase
    }

    fn ticket(&self) -> &'static str {
        self.ticket
    }

    fn dependencies(&self) -> &'static [&'static str] {
        self.deps
    }

    fn inputs(&self) -> &'static [&'static str] {
        self.inputs
    }

    fn outputs(&self) -> &'static [&'static str] {
        self.outputs
    }

    fn step(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject> {
        if frame.scope != draft.scope {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                self.name,
                frame.scope.epoch,
                false,
            ));
        }
        if let Some(&out_domain) = self.outputs.first() {
            draft.push_patch(
                self.name,
                out_domain,
                "tick",
                frame.tick.value().to_string(),
            );
        }
        Ok(())
    }
}

fn default_session_system_registry() -> SystemRegistry {
    let mut reg = SystemRegistry::new();
    let _ = reg.register(Box::new(ClockTickSystem));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "weather_climate",
        phase: 10,
        ticket: "212B",
        deps: &["clock_tick"],
        inputs: &["clock"],
        outputs: &["weather"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "fluid_and_hydro",
        phase: 20,
        ticket: "205A",
        deps: &["weather_climate"],
        inputs: &["weather", "fluid"],
        outputs: &["fluid_hydro"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "chemistry_and_fire",
        phase: 30,
        ticket: "212A",
        deps: &["fluid_and_hydro"],
        inputs: &["weather", "fluid_hydro"],
        outputs: &["chemistry"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "power_and_worklife",
        phase: 40,
        ticket: "307B",
        deps: &["fluid_and_hydro"],
        inputs: &["fluid_hydro", "weather"],
        outputs: &["worklife"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "status_and_combat",
        phase: 50,
        ticket: "204A",
        deps: &["chemistry_and_fire"],
        inputs: &["chemistry"],
        outputs: &["status_combat"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "ecology_and_quests",
        phase: 60,
        ticket: "304B",
        deps: &["weather_climate", "status_and_combat"],
        inputs: &["weather", "status_combat"],
        outputs: &["ecology_quests"],
    }));
    let _ = reg.register(Box::new(CoreDomainBarrierSystem {
        name: "rule_pack_arbitration",
        phase: 70,
        ticket: "301B",
        deps: &["power_and_worklife", "ecology_and_quests"],
        inputs: &["worklife", "ecology_quests", "fluid_hydro"],
        outputs: &["rule_pack"],
    }));
    reg
}

/// Authoritative deterministic simulation session for Chronicles of the Cinder Crown.
#[derive(Debug)]
pub struct SeedSession {
    pub world_seed: u64,
    pub clock: WorldClock,
    pub rng: SeedRng,
    pub status_registry: StatusRegistry,
    pub status_store: StatusStore,
    pub dining_receipts: DiningReceiptLog,
    pub event_bus: WorldEventBus,
    pub atomic_world: AtomicWorld,
    pub causal_trace: CausalTrace,
    pub region_deltas: RegionDeltaStore,
    pub fluid_ledger: FluidLedger,
    pub quest_engine: QuestEngine,
    pub economy: EconomyWorld,
    pub dormant_regions: DormantRegionLedger,
    pub world_gen: WorldGen,
    pub affinity_store: AffinityStore,
    pub combat: CombatEngine,
    pub raid_roster: RaidRoster,
    pub professions: ProfessionRoster,
    pub scope: Scope,
    pub revision: u64,
    pub lifecycle: SessionLifecycle,
    pub world_deltas: WorldDeltaLog,
    pub sim_log: SimLog,
    pub water_budget: WaterBudgetLedger,
    pub hydro_rotors: BTreeMap<String, WaterwheelCoupleState>,
    pub hydro_gates: BTreeMap<String, HydroGate>,
    pub wheel_gate_links: BTreeMap<String, String>,
    pub gate_source_links: BTreeMap<String, String>,
    pub power_ledger: PowerLedger,
    pub worksites: BTreeMap<String, Worksite>,
    pub worksite_crews: BTreeMap<String, CrewRoster>,
    pub worksite_lots: BTreeMap<String, TrackedLot>,
    pub worksite_receipts: Vec<WorkOrderReceipt>,
    pub mill_output_count: u64,
    pub hydro_caster: CasterState,
    pub seen_spell_casts: BTreeSet<u64>,
    pub active_spells: Vec<SpellInjection>,
    pub fluid_exchange: FluidExchangeTelemetry,
    pub chemistry_world: ChemistryWorld,
    pub semantic_materials: SemanticMaterialTable,
    pub fire_front: FireFrontGrid,
    pub material_registry: MaterialRegistry,
    pub fracture_guard: FractureDropGuard,
    pub fracture_config: FractureConfig,
    pub fracture_salvage: BTreeMap<u16, u32>,
    pub weather_region: WeatherRegion,
    pub weather_cell: WeatherCellState,
    pub weather_override: Option<String>,
    pub last_weather: Option<WeatherFrame>,
    pub ecology_creatures: BTreeMap<String, EcologyCreatureState>,
    pub evolution_graph: EvolutionGraph,
    pub player_coins: u64,
    pub player_inventory: BTreeMap<String, u64>,
    pub world_objects: BTreeMap<String, WorldInteractable>,
    pub claimed_quest_rewards: BTreeSet<String>,
    pub world_metrics: BTreeMap<String, f64>,
    pub world_tags: BTreeMap<String, String>,
    pub rule_bundle: Option<RuleBundle>,
    pub compiled_rules: Option<CompiledRulePlan>,
    pub last_rule_arbitration: Option<RuleArbitrationResult>,
    pub last_executed_systems: Vec<String>,
    pub npc_roster: BTreeMap<String, NpcLivingState>,
    pub npc_memories: MemoryStore,
    pub rumor_network: RumorNetwork,
    pub rumor_roots: BTreeSet<(String, String)>,
    pub relationships: RelationshipGraph,
    pub factions: FactionRegistry,
    pub profession_catalog: ProfessionCatalog,
    pub naming_authority: AllowListNamingAuthority,
    pub evolution_targets: BTreeMap<String, EvolutionTarget>,
    pub fire_cell_ids: BTreeSet<u64>,
    pub fire_causal_seq: u64,
    pub steam_cloud_count: u64,
    pub playable_bootstrapped: bool,
    catalog: Option<CatalogContinuity>,
    character_identity: Option<CharacterIdentityStore>,
    system_registry: SystemRegistry,
    tx_dedup: BTreeMap<String, DedupRecord>,
    next_auto_cmd_seq: u64,
    save_in_progress: bool,
}

impl Clone for SeedSession {
    fn clone(&self) -> Self {
        Self {
            world_seed: self.world_seed,
            clock: self.clock.clone(),
            rng: self.rng.clone(),
            status_registry: self.status_registry.clone(),
            status_store: self.status_store.clone(),
            dining_receipts: self.dining_receipts.clone(),
            event_bus: self.event_bus.clone(),
            atomic_world: self.atomic_world.clone(),
            causal_trace: self.causal_trace.clone(),
            region_deltas: self.region_deltas.clone(),
            fluid_ledger: self.fluid_ledger.clone(),
            quest_engine: self.quest_engine.clone(),
            economy: self.economy.clone(),
            dormant_regions: self.dormant_regions.clone(),
            world_gen: self.world_gen.clone(),
            affinity_store: self.affinity_store.clone(),
            combat: self.combat.clone(),
            raid_roster: self.raid_roster.clone(),
            professions: self.professions.clone(),
            scope: self.scope.clone(),
            revision: self.revision,
            lifecycle: self.lifecycle,
            world_deltas: self.world_deltas.clone(),
            sim_log: self.sim_log.clone(),
            water_budget: self.water_budget.clone(),
            hydro_rotors: self.hydro_rotors.clone(),
            hydro_gates: self.hydro_gates.clone(),
            wheel_gate_links: self.wheel_gate_links.clone(),
            gate_source_links: self.gate_source_links.clone(),
            power_ledger: self.power_ledger.clone(),
            worksites: self.worksites.clone(),
            worksite_crews: self.worksite_crews.clone(),
            worksite_lots: self.worksite_lots.clone(),
            worksite_receipts: self.worksite_receipts.clone(),
            mill_output_count: self.mill_output_count,
            hydro_caster: self.hydro_caster.clone(),
            seen_spell_casts: self.seen_spell_casts.clone(),
            active_spells: self.active_spells.clone(),
            fluid_exchange: self.fluid_exchange.clone(),
            chemistry_world: self.chemistry_world.clone(),
            semantic_materials: self.semantic_materials.clone(),
            fire_front: self.fire_front.clone(),
            material_registry: self.material_registry.clone(),
            fracture_guard: self.fracture_guard.clone(),
            fracture_config: self.fracture_config.clone(),
            fracture_salvage: self.fracture_salvage.clone(),
            weather_region: self.weather_region.clone(),
            weather_cell: self.weather_cell.clone(),
            weather_override: self.weather_override.clone(),
            last_weather: self.last_weather.clone(),
            ecology_creatures: self.ecology_creatures.clone(),
            evolution_graph: self.evolution_graph.clone(),
            player_coins: self.player_coins,
            player_inventory: self.player_inventory.clone(),
            world_objects: self.world_objects.clone(),
            claimed_quest_rewards: self.claimed_quest_rewards.clone(),
            world_metrics: self.world_metrics.clone(),
            world_tags: self.world_tags.clone(),
            rule_bundle: self.rule_bundle.clone(),
            compiled_rules: self.compiled_rules.clone(),
            last_rule_arbitration: self.last_rule_arbitration.clone(),
            last_executed_systems: self.last_executed_systems.clone(),
            npc_roster: self.npc_roster.clone(),
            npc_memories: self.npc_memories.clone(),
            rumor_network: self.rumor_network.clone(),
            rumor_roots: self.rumor_roots.clone(),
            relationships: self.relationships.clone(),
            factions: self.factions.clone(),
            profession_catalog: self.profession_catalog.clone(),
            naming_authority: self.naming_authority.clone(),
            evolution_targets: self.evolution_targets.clone(),
            fire_cell_ids: self.fire_cell_ids.clone(),
            fire_causal_seq: self.fire_causal_seq,
            steam_cloud_count: self.steam_cloud_count,
            playable_bootstrapped: self.playable_bootstrapped,
            catalog: self.catalog.clone(),
            character_identity: self.character_identity.clone(),
            system_registry: default_session_system_registry(),
            tx_dedup: self.tx_dedup.clone(),
            next_auto_cmd_seq: self.next_auto_cmd_seq,
            save_in_progress: self.save_in_progress,
        }
    }
}

impl SeedSession {
    /// Initialize a fresh deterministic session from a 64-bit world seed.
    pub fn new_from_seed(seed: u64) -> Self {
        let mut weather_region = WeatherRegion::default();
        weather_region.world_seed = format!("world_{seed:016x}");
        Self {
            world_seed: seed,
            clock: WorldClock::default(),
            rng: SeedRng::from_seed(seed),
            status_registry: default_session_status_registry(),
            status_store: StatusStore::new(),
            dining_receipts: DiningReceiptLog::new(),
            event_bus: WorldEventBus::new(),
            atomic_world: AtomicWorld::new(),
            causal_trace: CausalTrace::default(),
            region_deltas: RegionDeltaStore::new(),
            fluid_ledger: FluidLedger::new(),
            quest_engine: QuestEngine::with_vertical_slice_defaults(),
            economy: EconomyWorld::default(),
            dormant_regions: DormantRegionLedger::new(),
            world_gen: WorldGen::new(seed, [0, 0], 48),
            affinity_store: AffinityStore::default(),
            combat: CombatEngine::default(),
            raid_roster: RaidRoster::default(),
            professions: ProfessionRoster::default(),
            scope: Scope::new(format!("world_{seed:016x}"), 0, 0, "default_region", 1),
            revision: 0,
            lifecycle: SessionLifecycle::Running,
            world_deltas: WorldDeltaLog::new(),
            sim_log: SimLog::new(),
            water_budget: WaterBudgetLedger::new(),
            hydro_rotors: BTreeMap::new(),
            hydro_gates: BTreeMap::new(),
            wheel_gate_links: BTreeMap::new(),
            gate_source_links: BTreeMap::new(),
            power_ledger: PowerLedger::new(),
            worksites: BTreeMap::new(),
            worksite_crews: BTreeMap::new(),
            worksite_lots: BTreeMap::new(),
            worksite_receipts: Vec::new(),
            mill_output_count: 0,
            hydro_caster: default_hydro_caster(),
            seen_spell_casts: BTreeSet::new(),
            active_spells: Vec::new(),
            fluid_exchange: FluidExchangeTelemetry::default(),
            chemistry_world: ChemistryWorld::new(20.0),
            semantic_materials: default_semantic_materials(),
            fire_front: FireFrontGrid::new(),
            material_registry: default_material_registry(),
            fracture_guard: FractureDropGuard::new(),
            fracture_config: FractureConfig::default(),
            fracture_salvage: BTreeMap::new(),
            weather_region,
            weather_cell: WeatherCellState::default(),
            weather_override: None,
            last_weather: None,
            ecology_creatures: BTreeMap::new(),
            evolution_graph: EvolutionGraph::new(),
            player_coins: 250,
            player_inventory: BTreeMap::new(),
            world_objects: BTreeMap::new(),
            claimed_quest_rewards: BTreeSet::new(),
            world_metrics: BTreeMap::new(),
            world_tags: BTreeMap::new(),
            rule_bundle: None,
            compiled_rules: None,
            last_rule_arbitration: None,
            last_executed_systems: Vec::new(),
            npc_roster: BTreeMap::new(),
            npc_memories: MemoryStore::new(),
            rumor_network: RumorNetwork::new(),
            rumor_roots: BTreeSet::new(),
            relationships: RelationshipGraph::new(),
            factions: default_faction_registry(),
            profession_catalog: default_session_profession_catalog(),
            naming_authority: AllowListNamingAuthority::new(),
            evolution_targets: BTreeMap::new(),
            fire_cell_ids: BTreeSet::new(),
            fire_causal_seq: 0,
            steam_cloud_count: 0,
            playable_bootstrapped: false,
            catalog: None,
            character_identity: None,
            system_registry: default_session_system_registry(),
            tx_dedup: BTreeMap::new(),
            next_auto_cmd_seq: 0,
            save_in_progress: false,
        }
    }

    /// Populate a live playable Cinder Crown vertical-slice world (basins, bucket, spring,
    /// sluice gate, coupled waterwheel, grain mill, hearth brazier, ecology creatures,
    /// doors/chests, starter inventory, and default executable declarative RulePack).
    pub fn bootstrap_playable_world(&mut self, config: Option<&Value>) {
        if let Some(cfg) = config.and_then(Value::as_object) {
            if let Some(dt_ms) = cfg.get("dt_ms").and_then(Value::as_u64) {
                if dt_ms >= 1 && dt_ms <= 1000 {
                    self.clock.dt_ms = dt_ms as u32;
                }
            }
            if let Some(coins) = cfg.get("initial_coins").and_then(Value::as_u64) {
                self.player_coins = coins;
            }
        }

        // 1. Empty watertight containers + active canal spring & drain + player bucket.
        if self.fluid_ledger.get_container("canal_basin").is_none() {
            let _ = self
                .fluid_ledger
                .register_container(FluidContainer::new("canal_basin", 200.0));
            let _ = self
                .fluid_ledger
                .fill("canal_basin", 80.0, FluidKind::Water);
        }
        if self.fluid_ledger.get_container("quench_trough").is_none() {
            let _ = self
                .fluid_ledger
                .register_container(FluidContainer::new("quench_trough", 60.0));
        }
        if self.fluid_ledger.get_container("player_bucket").is_none() {
            let _ = self
                .fluid_ledger
                .register_container(FluidContainer::new("player_bucket", 15.0));
        }
        let _ = self.fluid_ledger.bind_port("port_canal_inlet", "canal_basin");
        let _ = self.fluid_ledger.bind_port("port_smith_trough", "quench_trough");

        self.fluid_ledger.register_source(FluidSource {
            id: "spring_canal_north".to_string(),
            target_container_id: "canal_basin".to_string(),
            fluid_kind: FluidKind::Water,
            flow_rate_lps: 8.0,
            enabled: true,
        });
        self.fluid_ledger.register_sink(FluidSink {
            id: "spillway_south".to_string(),
            source_container_id: "canal_basin".to_string(),
            max_drain_rate_lps: 4.0,
            enabled: true,
        });

        // Mirror stores into exact integer-mg WaterBudgetLedger.
        for (id, cap_l, init_l) in [
            ("canal_basin", 200.0_f32, 80.0_f32),
            ("quench_trough", 60.0_f32, 0.0_f32),
            ("player_bucket", 15.0_f32, 0.0_f32),
        ] {
            if self.water_budget.get_store(id).is_none() {
                let cap_mg = liters_to_mg(cap_l, LiquidKind::Water.default_density_kg_m3());
                let init_mg = liters_to_mg(init_l, LiquidKind::Water.default_density_kg_m3());
                let store = WaterStore::new(id, LiquidKind::Water, cap_mg)
                    .with_initial_mass_mg(init_mg);
                let _ = self.water_budget.register_store(store);
            }
        }

        // 2. Sluice gate + physically coupled waterwheel + river grain mill.
        self.hydro_gates
            .entry("sluice_mill_main".to_string())
            .or_insert_with(|| HydroGate::new("sluice_mill_main", 8.0, 1.0));
        self.gate_source_links.insert(
            "sluice_mill_main".to_string(),
            "spring_canal_north".to_string(),
        );

        self.hydro_rotors
            .entry("waterwheel_mill_01".to_string())
            .or_insert_with(|| {
                let mut wheel = WaterwheelCoupleState::new(16.0, 1.25, 0.65);
                wheel.stream_connected = true;
                wheel.inflow_velocity = [3.6, 0.0, 0.0];
                wheel.head_drop_m = 2.4;
                wheel.volumetric_flow_m3_s = 0.25;
                wheel.millstone_load_torque_nm = 65.0;
                wheel.friction_torque_nm = 0.5;
                wheel
            });
        self.wheel_gate_links.insert(
            "waterwheel_mill_01".to_string(),
            "sluice_mill_main".to_string(),
        );

        self.worksites
            .entry("mill_cinder_river".to_string())
            .or_insert_with(|| Worksite {
                worksite_id: "mill_cinder_river".to_string(),
                kind: WorksiteKind::Cooking,
                region_id: self.scope.region.clone(),
                owner_id: "guild_miller_01".to_string(),
                expected_input_item_id: "wheat_grain".to_string(),
                required_input_qty: 10,
                output_item_id: "milled_flour".to_string(),
                output_qty: 8,
                output_unit_weight_g: 500,
                output_shelf_life_ticks: 48_000,
                output_temp_c_tenths: 180,
                output_min_safe_temp_c_tenths: 20,
                output_max_safe_temp_c_tenths: 320,
                required_power_j: 400,
                base_duration_ticks: 60,
                bad_weather_delay_ticks: 30,
                completed_orders: 0,
                rev: 1,
            });
        self.worksite_crews
            .entry("mill_cinder_river".to_string())
            .or_insert_with(|| {
                CrewRoster::new(vec![CrewMember::active("npc_miller_ada", "miller")])
            });
        self.worksite_lots
            .entry("mill_cinder_river".to_string())
            .or_insert_with(|| {
                TrackedLot::new(
                    "lot_wheat_harbor_01",
                    "wheat_grain",
                    100,
                    500,
                    "farm_river_01",
                    96_000,
                    self.clock.tick,
                    160,
                    20,
                    320,
                    "plot_river_wheat_01",
                    "npc_miller_ada",
                )
            });

        // 3. Chemistry brazier & forge hearth nodes.
        let wood_id = self
            .semantic_materials
            .resolve_key("wood")
            .map(|m| m.id)
            .unwrap_or(2);
        if self.chemistry_world.get_node("hearth_brazier_01").is_none() {
            self.chemistry_world
                .add_node(ChemistryNode::new("hearth_brazier_01", wood_id));
        }
        if self.chemistry_world.get_node("forge_hearth_01").is_none() {
            self.chemistry_world
                .add_node(ChemistryNode::new("forge_hearth_01", wood_id));
        }

        // 4. Ecology creatures with orthogonal UnitTaxonomy (Rank x CombatRole + SubTag).
        if self.ecology_creatures.is_empty() {
            if let Ok(wolf_tax) = UnitTaxonomy::new(
                "ash_wolf",
                Rank::Common,
                CombatRole::Warrior,
                Vec::new(),
            ) {
                self.ecology_creatures.insert(
                    "creature_ash_wolf_01".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_ash_wolf_01".to_string(),
                        display_name: "Ash Wolf Alpha".to_string(),
                        taxonomy: wolf_tax,
                        personality: PersonalityProfile::new(0.62, 0.45, 0.52, 0.65, 0.35, 0.68, 0.55),
                        habits: HabitFlags {
                            pack_social: true,
                            nocturnal: true,
                            predator: true,
                            territorial: true,
                            ..HabitFlags::default()
                        },
                        position: [12.0, 0.0, -8.0],
                        hunger01: 0.35,
                        thirst01: 0.25,
                        last_intent: EcologyIntent::Patrol,
                        hp01: 1.0,
                        home_pos: [12.0, 0.0, -8.0],
                        given_name: None,
                        level: 2,
                        kills: 1,
                    },
                );
            }
            if let Ok(stalker_tax) = UnitTaxonomy::new(
                "ash_wolf",
                Rank::Common,
                CombatRole::Assassin,
                Vec::new(),
            ) {
                self.ecology_creatures.insert(
                    "creature_ash_wolf_02".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_ash_wolf_02".to_string(),
                        display_name: "Ash Wolf Stalker".to_string(),
                        taxonomy: stalker_tax,
                        personality: PersonalityProfile::new(0.68, 0.52, 0.66, 0.58, 0.40, 0.74, 0.52),
                        habits: HabitFlags {
                            pack_social: true,
                            nocturnal: true,
                            predator: true,
                            ..HabitFlags::default()
                        },
                        position: [14.5, 0.0, -6.5],
                        hunger01: 0.32,
                        thirst01: 0.22,
                        last_intent: EcologyIntent::Patrol,
                        hp01: 1.0,
                        home_pos: [14.5, 0.0, -6.5],
                        given_name: None,
                        level: 2,
                        kills: 0,
                    },
                );
            }
            if let Ok(heron_tax) = UnitTaxonomy::new(
                "canal_heron",
                Rank::Minion,
                CombatRole::None,
                Vec::new(),
            ) {
                self.ecology_creatures.insert(
                    "creature_canal_heron_01".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_canal_heron_01".to_string(),
                        display_name: "Canal Heron".to_string(),
                        taxonomy: heron_tax,
                        personality: PersonalityProfile::new(0.15, 0.65, 0.45, 0.30, 0.20, 0.40, 0.45),
                        habits: HabitFlags {
                            aquatic: true,
                            diurnal: true,
                            forager: true,
                            ..HabitFlags::default()
                        },
                        position: [2.0, 0.0, 6.0],
                        hunger01: 0.25,
                        thirst01: 0.15,
                        last_intent: EcologyIntent::Forage,
                        hp01: 1.0,
                        home_pos: [2.0, 0.0, 6.0],
                        given_name: None,
                        level: 1,
                        kills: 0,
                    },
                );
            }
            if let Ok(goblin_tax) = UnitTaxonomy::new(
                "goblin_scavenger",
                Rank::Elite,
                CombatRole::Ranger,
                vec![SubTag::Strategist],
            ) {
                self.ecology_creatures.insert(
                    "creature_goblin_tactician_01".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_goblin_tactician_01".to_string(),
                        display_name: "Cinder-Ridge Tactician".to_string(),
                        taxonomy: goblin_tax,
                        personality: PersonalityProfile::new(0.55, 0.72, 0.60, 0.52, 0.78, 0.58, 0.85),
                        habits: HabitFlags {
                            pack_social: true,
                            diurnal: true,
                            scavenger: true,
                            territorial: true,
                            ..HabitFlags::default()
                        },
                        position: [-18.0, 0.0, -14.0],
                        hunger01: 0.30,
                        thirst01: 0.20,
                        last_intent: EcologyIntent::Patrol,
                        hp01: 1.0,
                        home_pos: [-18.0, 0.0, -14.0],
                        given_name: None,
                        level: 3,
                        kills: 2,
                    },
                );
            }
            if let Ok(bear_tax) = UnitTaxonomy::new(
                "mossback_bear",
                Rank::Elite,
                CombatRole::Tank,
                Vec::new(),
            ) {
                self.ecology_creatures.insert(
                    "creature_mossback_bear_01".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_mossback_bear_01".to_string(),
                        display_name: "Mossback Bulwark".to_string(),
                        taxonomy: bear_tax,
                        personality: PersonalityProfile::new(0.48, 0.35, 0.20, 0.72, 0.30, 0.40, 0.42),
                        habits: HabitFlags {
                            diurnal: true,
                            forager: true,
                            territorial: true,
                            fire_fearing: true,
                            ..HabitFlags::default()
                        },
                        position: [-26.0, 0.0, 12.0],
                        hunger01: 0.38,
                        thirst01: 0.25,
                        last_intent: EcologyIntent::Forage,
                        hp01: 1.0,
                        home_pos: [-26.0, 0.0, 12.0],
                        given_name: None,
                        level: 4,
                        kills: 1,
                    },
                );
            }
            if let Ok(drake_tax) = UnitTaxonomy::new(
                "redsand_drake",
                Rank::Boss,
                CombatRole::Mage,
                vec![SubTag::Commander, SubTag::Strategist],
            ) {
                self.ecology_creatures.insert(
                    "creature_redsand_drake_01".to_string(),
                    EcologyCreatureState {
                        actor_id: "creature_redsand_drake_01".to_string(),
                        display_name: "Redsand Frilldrake".to_string(),
                        taxonomy: drake_tax,
                        personality: PersonalityProfile::new(0.84, 0.62, 0.25, 0.90, 0.65, 0.45, 0.88),
                        habits: HabitFlags {
                            nocturnal: true,
                            predator: true,
                            territorial: true,
                            ..HabitFlags::default()
                        },
                        position: [32.0, 0.0, -28.0],
                        hunger01: 0.28,
                        thirst01: 0.18,
                        last_intent: EcologyIntent::Patrol,
                        hp01: 1.0,
                        home_pos: [32.0, 0.0, -28.0],
                        given_name: None,
                        level: 6,
                        kills: 5,
                    },
                );
            }
        }

        // 4b. Seed species evolution DAG, targets, and high-tier naming authority.
        self.ensure_default_evolution_setup();

        // 4c. Seed 7 living town NPCs, factions, professions, regional market goods, and initial rumors.
        self.ensure_default_living_society();

        // 5. Interactable doors & supply chest.
        self.world_objects
            .entry("door_millhouse_main".to_string())
            .or_insert_with(|| WorldInteractable {
                object_id: "door_millhouse_main".to_string(),
                kind: WorldInteractableKind::Door,
                open: false,
                locked: false,
                looted: false,
                linked_gate_id: None,
                loot_coins: 0,
                loot_items: BTreeMap::new(),
            });
        self.world_objects
            .entry("chest_harbor_supplies".to_string())
            .or_insert_with(|| {
                let mut loot = BTreeMap::new();
                loot.insert("wheat_grain".to_string(), 20);
                loot.insert("quench_salt".to_string(), 3);
                WorldInteractable {
                    object_id: "chest_harbor_supplies".to_string(),
                    kind: WorldInteractableKind::Chest,
                    open: false,
                    locked: false,
                    looted: false,
                    linked_gate_id: None,
                    loot_coins: 75,
                    loot_items: loot,
                }
            });

        // 6. Starter player inventory (craft materials + bucket + grain).
        self.player_inventory
            .entry("wooden_bucket".to_string())
            .or_insert(1);
        self.player_inventory
            .entry("wheat_grain".to_string())
            .or_insert(10);
        self.player_inventory
            .entry("iron_ore".to_string())
            .or_insert(6);
        self.player_inventory
            .entry("herb_bundle".to_string())
            .or_insert(4);
        self.player_inventory
            .entry("brass_ingot".to_string())
            .or_insert(4);

        self.sync_water_budget_with_fluid_ledger();
        self.playable_bootstrapped = true;

        // 7. Install default executable Cinder Crown declarative RulePack if none installed.
        if self.compiled_rules.is_none() {
            let core_pack = RulePack {
                namespace: "cinder_world_laws".to_string(),
                version: "1.0.0".to_string(),
                content_digest: None,
                layer: RuleLayer::Core,
                dependencies: Vec::new(),
                permissions: PackPermissions::default(),
                limits: PackLimits::default(),
                tables: BTreeMap::new(),
                rules: vec![DeclarativeRule {
                    id: "canal_ambient_harmony".to_string(),
                    namespace: String::new(),
                    layer: RuleLayer::Core,
                    semantic_kind: "declarative_rule".to_string(),
                    trigger: "on_tick".to_string(),
                    condition: json!({
                        "all": [
                            { "everyTicks": 20 },
                            { "minFluidLiters": { "container": "canal_basin", "liters": 50.0 } }
                        ]
                    }),
                    effect: json!({
                        "op": "delta_metric",
                        "key": "canal_vitality",
                        "delta": 1.0,
                        "min": 0.0,
                        "max": 100.0
                    }),
                    refs: Vec::new(),
                    read_only: true,
                    is_override: false,
                }],
            };
            let _ = self.install_rule_packs(&[core_pack]);
        }
    }

    /// Install a custom deterministic `SeedSystem` into this session's live `SystemRegistry`.
    pub fn register_system(&mut self, system: Box<dyn SeedSystem>) -> Result<(), RegisterError> {
        self.system_registry.register(system)
    }

    /// Return the current dependency-ordered `SystemRegistry` execution schedule.
    pub fn installed_system_names(&self) -> Vec<&'static str> {
        self.system_registry.ordered_names()
    }

    /// Compile and install declarative [`RulePack`]s into this live session so subsequent
    /// ticks evaluate, arbitrate, and commit the new world laws atomically without erasing
    /// historical state or past `SimLog` records.
    pub fn install_rule_packs(
        &mut self,
        packs: &[RulePack],
    ) -> Result<RuleBundle, RulePackError> {
        let bundle = compile_registry(&ALL_RULE_LAYERS, packs)?;
        self.install_rule_bundle(bundle.clone())?;
        Ok(bundle)
    }

    /// Install a pre-compiled, digest-verified [`RuleBundle`] into this live session.
    pub fn install_rule_bundle(&mut self, bundle: RuleBundle) -> Result<(), RulePackError> {
        let plan = CompiledRulePlan::compile(&bundle)?;
        let digest = plan.bundle_digest.clone();
        let ns = plan.bundle_namespace.clone();
        let rule_count = plan.rules.len();
        self.rule_bundle = Some(bundle);
        self.compiled_rules = Some(plan);
        let _ = self.sim_log.append(
            self.clock.tick,
            1,
            "rule_pack",
            ns.clone(),
            "rule_bundle_installed",
            Audience::Public,
            json!({
                "namespace": ns,
                "bundle_digest": digest,
                "compiled_rule_count": rule_count,
            })
            .to_string(),
        );
        Ok(())
    }

    /// Enter the save-in-progress guard so reentrant `prepare`/`commit`/`restore_candidate`/
    /// `step`/`dispatch_command_json` calls fail closed without mutating world state.
    pub fn begin_save_guard(&mut self) -> Result<(), Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        self.save_in_progress = true;
        Ok(())
    }

    /// Release the save-in-progress guard.
    pub fn end_save_guard(&mut self) {
        self.save_in_progress = false;
    }

    /// Returns `true` while a snapshot capture or restore guard is active.
    pub fn is_save_in_progress(&self) -> bool {
        self.save_in_progress
    }

    /// Transition the session lifecycle according to Blueprint §3.1 state machine rules.
    pub fn transition_lifecycle(&mut self, next: SessionLifecycle) -> Result<(), Reject> {
        if !self.lifecycle.can_transition_to(next) {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                false,
            ));
        }
        self.lifecycle = next;
        Ok(())
    }

    /// Read-only transaction preflight (Blueprint §3.1 / §3.3 `204A`).
    pub fn prepare(&self, principal: &Principal, cmd: &Command) -> Result<Prepared, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        if self.lifecycle != SessionLifecycle::Running {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                true,
            ));
        }

        // 1. Schema validation
        if cmd.v != 1 {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.v",
                self.revision,
                false,
            ));
        }
        if cmd.command_id.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.command_id",
                self.revision,
                false,
            ));
        }
        if cmd.kind.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.kind",
                self.revision,
                false,
            ));
        }
        if principal.actor_id.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "principal.actor_id",
                self.revision,
                false,
            ));
        }
        // 2. Epoch fence
        if principal.session_epoch != self.scope.epoch || cmd.scope.epoch != self.scope.epoch {
            return Err(Reject::new(
                RejectCode::StaleEpoch,
                "scope.epoch",
                self.revision,
                false,
            ));
        }

        // 3. Scope fence
        if cmd.scope.world != self.scope.world
            || cmd.scope.domain != self.scope.domain
            || cmd.scope.floor != self.scope.floor
            || (cmd.scope.region != self.scope.region
                && !self.is_origin_scope(&cmd.command_id, &cmd.scope))
        {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "command.scope",
                self.revision,
                false,
            ));
        }

        // 4. Authority and capability gate
        let canonical_kind = canonical_command_kind(&cmd.kind);
        let is_read_only_kind = canonical_kind == "query_summary";
        if principal.is_guest() && !is_read_only_kind {
            return Err(Reject::new(
                RejectCode::NotAuthorized,
                "principal.role",
                self.revision,
                false,
            ));
        }
        if !principal.is_host()
            && !is_read_only_kind
            && !principal.has_capability(&cmd.kind)
            && !principal.has_capability(canonical_kind)
        {
            return Err(Reject::new(
                RejectCode::NotAuthorized,
                "principal.capabilities",
                self.revision,
                false,
            ));
        }

        // 5. Idempotency and payload-conflict check
        if let Some(existing) = self.tx_dedup.get(&cmd.command_id) {
            if existing.actor_id != principal.actor_id {
                return Err(Reject::new(
                    RejectCode::NotAuthorized,
                    "command.command_id",
                    self.revision,
                    false,
                ));
            }
            let prior_scope = existing.origin_scope.clone().unwrap_or_else(|| Scope {
                epoch: existing.receipt.epoch,
                ..cmd.scope.clone()
            });
            let digest = cmd.digest_at_scope(&prior_scope)?;
            if existing.digest != digest
                || cmd.scope.world != prior_scope.world
                || cmd.scope.domain != prior_scope.domain
                || cmd.scope.floor != prior_scope.floor
            {
                return Err(Reject::new(
                    RejectCode::PayloadConflict,
                    "command.body",
                    self.revision,
                    false,
                ));
            }
            return Ok(Prepared {
                scope: cmd.scope.clone(),
                actor_id: principal.actor_id.clone(),
                command_id: cmd.command_id.clone(),
                digest,
                expected_rev: cmd.expected_rev,
                read_set: vec![
                    ("session.revision".to_string(), self.revision),
                    ("scope.epoch".to_string(), self.scope.epoch),
                ],
                ops: Vec::new(),
                reservations: Vec::new(),
                events: vec!["tx_replay".to_string()],
            });
        }

        // 6. Optimistic revision check for fresh commands
        if cmd.expected_rev != self.revision {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "command.expected_rev",
                self.revision,
                true,
            ));
        }

        // 7. Read-only command body validation and op staging
        let digest = cmd.canonical_digest()?;
        let (ops, reservations, events) = self.build_prepared_ops(principal, cmd)?;

        Ok(Prepared {
            scope: cmd.scope.clone(),
            actor_id: principal.actor_id.clone(),
            command_id: cmd.command_id.clone(),
            digest,
            expected_rev: cmd.expected_rev,
            read_set: vec![
                ("session.revision".to_string(), self.revision),
                ("scope.epoch".to_string(), self.scope.epoch),
                ("clock.tick".to_string(), self.clock.tick),
            ],
            ops,
            reservations,
            events,
        })
    }

    /// Authoritative single commit point (Blueprint §3.1 / §3.3 `204A`).
    pub fn commit(&mut self, prepared: Prepared) -> Result<Receipt, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        if self.lifecycle != SessionLifecycle::Running {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                true,
            ));
        }
        if prepared.scope.epoch != self.scope.epoch {
            return Err(Reject::new(
                RejectCode::StaleEpoch,
                "prepared.scope.epoch",
                self.revision,
                false,
            ));
        }
        if prepared.scope != self.scope
            && !self.is_origin_scope(&prepared.command_id, &prepared.scope)
        {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "prepared.scope",
                self.revision,
                false,
            ));
        }

        // Idempotent replay / payload-conflict check
        if let Some(existing) = self.tx_dedup.get(&prepared.command_id) {
            if existing.actor_id != prepared.actor_id {
                return Err(Reject::new(
                    RejectCode::NotAuthorized,
                    "prepared.command_id",
                    self.revision,
                    false,
                ));
            }
            if existing.digest != prepared.digest {
                return Err(Reject::new(
                    RejectCode::PayloadConflict,
                    "prepared.digest",
                    self.revision,
                    false,
                ));
            }
            return Ok(existing.receipt.clone());
        }

        // Re-verify revision and full read_set before applying any op
        if prepared.expected_rev != self.revision {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "prepared.expected_rev",
                self.revision,
                true,
            ));
        }
        for (key, expected_val) in &prepared.read_set {
            match key.as_str() {
                "session.revision" if *expected_val != self.revision => {
                    return Err(Reject::new(
                        RejectCode::StaleRevision,
                        "read_set.session.revision",
                        self.revision,
                        true,
                    ));
                }
                "scope.epoch" if *expected_val != self.scope.epoch => {
                    return Err(Reject::new(
                        RejectCode::StaleEpoch,
                        "read_set.scope.epoch",
                        self.revision,
                        false,
                    ));
                }
                "clock.tick" if *expected_val != self.clock.tick => {
                    return Err(Reject::new(
                        RejectCode::StaleRevision,
                        "read_set.clock.tick",
                        self.revision,
                        true,
                    ));
                }
                _ => {}
            }
        }

        // Clock stepping runs installed systems with opaque internal state. Keep this a
        // standalone command, with the same registry as direct stepping.
        if prepared
            .ops
            .iter()
            .any(|op| op.slice == "clock" && op.kind == "step")
        {
            if prepared.ops.len() != 1 {
                return Err(Reject::new(
                    RejectCode::InvalidSchema,
                    "transaction.clock_step",
                    self.revision,
                    false,
                ));
            }
            let mut staged = self.clone();
            staged.system_registry = std::mem::take(&mut self.system_registry);
            return match staged.apply_prepared(prepared) {
                Ok(receipt) => {
                    *self = staged;
                    Ok(receipt)
                }
                Err(err) => {
                    self.system_registry = staged.system_registry;
                    Err(err)
                }
            };
        }
        commit_shadow(
            self,
            |staged| staged.apply_prepared(prepared),
            |live, staged| {
                staged.system_registry = std::mem::take(&mut live.system_registry);
            },
        )
    }

    fn is_origin_scope(&self, command_id: &str, scope: &Scope) -> bool {
        scope.world == self.scope.world
            && scope.domain == self.scope.domain
            && scope.floor == self.scope.floor
            && self
                .tx_dedup
                .get(command_id)
                .and_then(|record| record.origin_scope.as_ref())
                == Some(scope)
    }

    fn apply_prepared(&mut self, prepared: Prepared) -> Result<Receipt, Reject> {
        let before_rev = self.revision;
        let next_rev = before_rev.checked_add(1).ok_or_else(|| {
            Reject::new(
                RejectCode::Unavailable,
                "session.revision_exhausted",
                before_rev,
                false,
            )
        })?;
        let staged = self;

        let mut op_results: Vec<Value> = Vec::with_capacity(prepared.ops.len());
        let mut patches: Vec<DeltaPatch> = Vec::new();
        let mut region_domains: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
        let mut region_patches: BTreeMap<String, Vec<usize>> = BTreeMap::new();

        for op in &prepared.ops {
            let origin = staged.scope.region.clone();
            let (result, patch) = staged.apply_tx_op(op, before_rev)?;
            let target = match op.slice.as_str() {
                "dormant" | "world_delta" => op
                    .payload
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or(&origin),
                _ => &staged.scope.region,
            };
            region_domains
                .entry(target.to_owned())
                .or_default()
                .insert(op.slice.clone());
            if patch.is_some() {
                region_patches
                    .entry(target.to_owned())
                    .or_default()
                    .push(patches.len());
            }
            if op.slice == "travel" && target != origin {
                region_domains
                    .entry(origin.clone())
                    .or_default()
                    .insert(op.slice.clone());
                if patch.is_some() {
                    region_patches
                        .entry(origin)
                        .or_default()
                        .push(patches.len());
                }
            }
            op_results.push(result);
            patches.extend(patch);
        }

        let after_rev = staged.revision.max(next_rev);
        staged.revision = after_rev;
        let now_tick = staged.clock.tick;

        let private_payload = Some(json!({
            "command_id": prepared.command_id,
            "actor_id": prepared.actor_id,
            "before_rev": before_rev,
            "after_rev": after_rev,
            "results": op_results,
        }));

        // Emit audience-separated events: Public, Private(actor), and Host
        let public_payload = json!({
            "command_id": prepared.command_id,
            "rev": after_rev,
            "events": prepared.events,
        })
        .to_string();
        let public_seq = staged.event_bus.push_with_meta(
            now_tick,
            10,
            "session_tx",
            "tx_committed",
            None,
            format!("rev:{after_rev}"),
            Audience::Public,
            public_payload.clone(),
        );

        let private_payload_str = private_payload
            .as_ref()
            .and_then(|v| serde_json::to_string(v).ok())
            .unwrap_or_else(|| "{}".to_string());
        let private_seq = staged.event_bus.push_with_meta(
            now_tick,
            20,
            "session_tx",
            "tx_receipt",
            None,
            prepared.actor_id.clone(),
            Audience::Private(prepared.actor_id.clone()),
            private_payload_str.clone(),
        );

        let host_payload_str = json!({
            "command_id": prepared.command_id,
            "actor_id": prepared.actor_id,
            "digest": prepared.digest,
            "before_rev": before_rev,
            "after_rev": after_rev,
        })
        .to_string();
        let host_seq = staged.event_bus.push_with_meta(
            now_tick,
            30,
            "session_tx",
            "tx_audit",
            None,
            prepared.command_id.clone(),
            Audience::Host,
            host_payload_str.clone(),
        );

        // Append authoritative causal journal entry to SimLog and CausalTrace.
        staged
            .sim_log
            .append(
                now_tick,
                10,
                "session_tx",
                prepared.actor_id.clone(),
                prepared
                    .events
                    .first()
                    .cloned()
                    .unwrap_or_else(|| "tx_committed".to_string()),
                Audience::Public,
                public_payload.clone(),
            )
            .map_err(|_| {
                Reject::new(
                    RejectCode::InvalidSchema,
                    "session.sim_log",
                    before_rev,
                    false,
                )
            })?;
        let mut score_map = BTreeMap::new();
        score_map.insert("rev".to_string(), after_rev as f32);
        staged.causal_trace.record(
            now_tick,
            prepared.actor_id.clone(),
            "session_tx",
            prepared
                .ops
                .first()
                .map(|o| o.kind.clone())
                .unwrap_or_else(|| "command".to_string()),
            score_map,
            prepared.events.clone(),
            format!("committed:rev={after_rev}:cmd={}", prepared.command_id),
        );

        let delta_events = vec![
            WorldEvent {
                seq: public_seq,
                tick: now_tick,
                priority: 10,
                domain: "session_tx".to_string(),
                kind: "tx_committed".to_string(),
                actor_id: None,
                entity_key: format!("rev:{after_rev}"),
                audience: Audience::Public,
                payload_json: public_payload,
            },
            WorldEvent {
                seq: private_seq,
                tick: now_tick,
                priority: 20,
                domain: "session_tx".to_string(),
                kind: "tx_receipt".to_string(),
                actor_id: None,
                entity_key: prepared.actor_id.clone(),
                audience: Audience::Private(prepared.actor_id.clone()),
                payload_json: private_payload_str.clone(),
            },
            WorldEvent {
                seq: host_seq,
                tick: now_tick,
                priority: 30,
                domain: "session_tx".to_string(),
                kind: "tx_audit".to_string(),
                actor_id: None,
                entity_key: prepared.command_id.clone(),
                audience: Audience::Host,
                payload_json: host_payload_str.clone(),
            },
        ];

        patches.push(DeltaPatch {
            domain: "session_tx".to_string(),
            key: format!("receipt:{}", prepared.command_id),
            value_json: private_payload_str,
            audience: Audience::Private(prepared.actor_id.clone()),
        });
        patches.push(DeltaPatch {
            domain: "session_tx".to_string(),
            key: format!("audit:{}", prepared.command_id),
            value_json: host_payload_str,
            audience: Audience::Host,
        });

        let delta = staged
            .world_deltas
            .append(after_rev, delta_events, patches)?;
        let catalog_generation = staged
            .catalog
            .as_ref()
            .map_or(0, |catalog| catalog.catalog_generation);
        for (region, domains) in region_domains {
            if !region.is_empty() {
                staged.region_deltas.record_commit(
                    &region,
                    RegionCommit {
                        revision: after_rev,
                        tick: now_tick,
                        world_delta_seq: delta.seq,
                        catalog_generation,
                        domains,
                        patch_indices: region_patches.remove(&region).unwrap_or_default(),
                    },
                );
            }
        }

        let receipt = Receipt {
            id: prepared.command_id.clone(),
            epoch: staged.scope.epoch,
            before_rev,
            after_rev,
            code: "ok".to_string(),
            public_seq: delta.seq,
            private_payload,
        };

        staged.tx_dedup.insert(
            prepared.command_id,
            DedupRecord {
                actor_id: prepared.actor_id,
                digest: prepared.digest,
                receipt: receipt.clone(),
                origin_scope: Some(prepared.scope),
            },
        );

        Ok(receipt)
    }

    /// Validate and construct a candidate `SeedSession` from `raw_json` without
    /// mutating the currently live `self` session.
    pub fn restore_candidate(&self, raw_json: &str) -> Result<SeedSession, Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }

        Self::verified_snapshot(raw_json, self.revision)
    }

    pub(crate) fn verified_snapshot(raw_json: &str, revision: u64) -> Result<Self, Reject> {
        let candidate = Self::restore_snapshot_json(raw_json).map_err(|err| {
            let path = match err {
                SeedSessionError::IncompatibleSchemaVersion { .. } => "snapshot.schema_version",
                SeedSessionError::CorruptedSnapshotDigest { .. } => "snapshot.digest_crc32",
                SeedSessionError::InvalidFluidState(_) => "snapshot.fluid_ledger",
                SeedSessionError::Deserialization(_) => "snapshot.json",
                SeedSessionError::Serialization(_) => "snapshot.serialization",
                SeedSessionError::LaunchPolicyViolation { .. } => "snapshot.launch_policy",
            };
            Reject::new(RejectCode::InvalidSchema, path, revision, false)
        })?;

        if !candidate.world_deltas.verify_chain()
            || !candidate.region_deltas.verify(&candidate.world_deltas)
        {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "snapshot.world_deltas",
                revision,
                false,
            ));
        }
        if candidate.sim_log.verify_chain().is_err() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "snapshot.sim_log",
                revision,
                false,
            ));
        }

        Ok(candidate)
    }

    /// Advance the deterministic simulation by `dt_ms` milliseconds via the unified
    /// exact sub-tick accumulator. Respects `save_in_progress` and `lifecycle` guards.
    pub fn step(&mut self, dt_ms: u32) {
        let _ = self.try_step(dt_ms);
    }

    /// Fallible variant of [`SeedSession::step`] enforcing `save_in_progress` and lifecycle
    /// guards and returning a structured [`SessionStepReport`].
    pub fn try_step(&mut self, dt_ms: u32) -> Result<SessionStepReport, Reject> {
        self.check_step_guards()?;
        if dt_ms == 0 {
            return Ok(self.empty_step_report());
        }
        let whole_ticks = self.clock.accumulate_ms(dt_ms);
        Ok(self.execute_matured_ticks(whole_ticks))
    }

    /// Advance by `steps` fixed 60 Hz steps (`steps / 60` seconds) through the exact SAME
    /// unified logical clock accumulator so `try_step_fixed_60hz(60)` == `try_step(1000)`
    /// == `20 x try_step(50)` == `1000 x try_step(1)`.
    pub fn try_step_fixed_60hz(&mut self, steps: u64) -> Result<SessionStepReport, Reject> {
        self.check_step_guards()?;
        if steps == 0 {
            return Ok(self.empty_step_report());
        }
        let whole_ticks = self
            .clock
            .accumulate_rational_seconds(steps, 60)
            .map_err(|_| {
                Reject::new(
                    RejectCode::InvalidSchema,
                    "clock.fixed_60hz",
                    self.revision,
                    false,
                )
            })?;
        Ok(self.execute_matured_ticks(whole_ticks))
    }

    /// Advance by a floating-point millisecond slice (`delta_ms`) through the exact unified
    /// sub-tick accumulator.
    pub fn try_step_f64_ms(&mut self, delta_ms: f64) -> Result<SessionStepReport, Reject> {
        self.check_step_guards()?;
        if !delta_ms.is_finite() || delta_ms <= 0.0 {
            return Ok(self.empty_step_report());
        }
        let whole_ticks = self.clock.accumulate_ms_f64(delta_ms);
        Ok(self.execute_matured_ticks(whole_ticks))
    }

    fn check_step_guards(&self) -> Result<(), Reject> {
        if self.save_in_progress {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.save_in_progress",
                self.revision,
                true,
            ));
        }
        if self.lifecycle != SessionLifecycle::Running {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "session.lifecycle",
                self.revision,
                true,
            ));
        }
        Ok(())
    }

    fn empty_step_report(&self) -> SessionStepReport {
        SessionStepReport {
            ticks_advanced: 0,
            tick: self.clock.tick,
            revision: self.revision,
            sim_time_s: self.clock.total_sim_seconds(),
            executed_systems: Vec::new(),
            accepted_rule_count: 0,
            rejected_rule_count: 0,
            emitted_events: Vec::new(),
        }
    }

    fn execute_matured_ticks(&mut self, whole_ticks: u64) -> SessionStepReport {
        let mut last_systems = Vec::new();
        let mut accepted_rules = 0usize;
        let mut rejected_rules = 0usize;
        let mut emitted_events = Vec::new();

        for _ in 0..whole_ticks {
            let (systems, acc, rej, evs) = self.step_one_tick();
            last_systems = systems;
            accepted_rules = accepted_rules.saturating_add(acc);
            rejected_rules = rejected_rules.saturating_add(rej);
            emitted_events.extend(evs);
        }

        SessionStepReport {
            ticks_advanced: whole_ticks,
            tick: self.clock.tick,
            revision: self.revision,
            sim_time_s: self.clock.total_sim_seconds(),
            executed_systems: last_systems,
            accepted_rule_count: accepted_rules,
            rejected_rule_count: rejected_rules,
            emitted_events,
        }
    }

    /// Execute exactly ONE discrete logical tick (`self.clock.dt_ms` ms) across the live
    /// `SystemRegistry`, bound gameplay domains, executable `RulePack` arbitration, and
    /// causal journal.
    fn step_one_tick(&mut self) -> (Vec<String>, usize, usize, Vec<String>) {
        self.clock.advance(1);
        self.revision = self.revision.saturating_add(1);
        let now_tick = self.clock.tick;
        let dt_s = self.clock.tick_dt_seconds();
        let mut tick_events: Vec<String> = Vec::new();

        // 1. Execute dependency-ordered SystemRegistry on immutable Frame into atomic Draft.
        let sim_step = Step::new(now_tick, u64::from(self.clock.dt_ms.max(1)), 1000)
            .unwrap_or_else(|_| Step::fixed_60hz(now_tick));
        let frame = Frame::new(
            self.scope.clone(),
            Tick(now_tick),
            self.clock.elapsed_ms() / 1000,
            sim_step,
        );
        let mut draft = Draft::new(self.scope.clone(), now_tick);
        if self.system_registry.step_all(&frame, &mut draft).is_ok() {
            self.last_executed_systems = draft.executed_systems.clone();
            for ev in &draft.events {
                let _ = self.sim_log.append(
                    now_tick,
                    5,
                    ev.system.clone(),
                    ev.system.clone(),
                    ev.kind.clone(),
                    Audience::Public,
                    ev.payload.clone(),
                );
                tick_events.push(format!("{}:{}", ev.system, ev.kind));
            }
        }

        // 2. Weather & climate evaluation (`weather_cells`).
        self.weather_region.season = self.clock.season;
        self.weather_region.ticks_per_day = self.clock.ticks_per_day;
        let mut wframe = climate(&self.weather_region, now_tick, 0.0);
        if let Some(ref ov) = self.weather_override {
            match ov.as_str() {
                "rain" => {
                    wframe.rain_flux_mm_h = wframe.rain_flux_mm_h.max(8.5);
                    wframe.snow_flux_mm_h = 0.0;
                    wframe.cloud_cover_01 = wframe.cloud_cover_01.max(0.85);
                }
                "storm" => {
                    wframe.rain_flux_mm_h = wframe.rain_flux_mm_h.max(18.0);
                    wframe.wind_speed_mps = wframe.wind_speed_mps.max(16.0);
                    wframe.cloud_cover_01 = 1.0;
                }
                "snow" => {
                    wframe.temperature_c = wframe.temperature_c.min(-4.0);
                    wframe.snow_flux_mm_h = wframe.snow_flux_mm_h.max(6.0);
                    wframe.rain_flux_mm_h = 0.0;
                    wframe.cloud_cover_01 = wframe.cloud_cover_01.max(0.9);
                }
                "clear" => {
                    wframe.rain_flux_mm_h = 0.0;
                    wframe.snow_flux_mm_h = 0.0;
                    wframe.cloud_cover_01 = wframe.cloud_cover_01.min(0.15);
                }
                _ => {}
            }
        }
        let _ = step_weather_cell(&mut self.weather_cell, &self.weather_region, now_tick, 0.0, dt_s as f32);
        let weather_cond = WeatherCondition {
            wind_speed_mps_tenths: (wframe.wind_speed_mps * 10.0).round().max(0.0) as u32,
            rain_flux_mm_h_tenths: (wframe.rain_flux_mm_h * 10.0).round().max(0.0) as u32,
            snow_flux_mm_h_tenths: (wframe.snow_flux_mm_h * 10.0).round().max(0.0) as u32,
            temperature_c_tenths: (wframe.temperature_c * 10.0).round() as i32,
        };
        self.last_weather = Some(wframe.clone());

        // 3. Fluid ledger (strict mass-conserving sources, sinks, and overflow)
        //    synchronized with exact integer-mg WaterBudgetLedger every tick.
        let _ = self.fluid_ledger.step_sources_and_overflow(dt_s);
        self.sync_water_budget_with_fluid_ledger();

        // 4. Hydro gates -> coupled waterwheel physics -> single-spend PowerLedger.
        let wheel_ids: Vec<String> = self.hydro_rotors.keys().cloned().collect();
        for wid in wheel_ids {
            let gate_factor = self
                .wheel_gate_links
                .get(&wid)
                .and_then(|gid| self.hydro_gates.get(gid))
                .map(|g| f64::from(g.flow_factor()))
                .unwrap_or(1.0);

            if let Some(wheel) = self.hydro_rotors.get_mut(&wid) {
                let saved_inflow = wheel.inflow_velocity;
                let saved_q = wheel.volumetric_flow_m3_s;
                wheel.inflow_velocity = [
                    saved_inflow[0] * gate_factor,
                    saved_inflow[1] * gate_factor,
                    saved_inflow[2] * gate_factor,
                ];
                wheel.volumetric_flow_m3_s = saved_q * gate_factor;

                let report = step_waterwheel_coupling(wheel, dt_s);

                // Restore nominal gate-independent inflow vector so opening changes remain reversible.
                wheel.inflow_velocity = saved_inflow;
                wheel.volumetric_flow_m3_s = saved_q;

                self.fluid_exchange.cpu_reference_steps =
                    self.fluid_exchange.cpu_reference_steps.saturating_add(1);
                self.fluid_exchange.cumulative_hydraulic_energy_j +=
                    report.hydraulic_energy_delta_j;
                self.fluid_exchange.cumulative_load_work_j += report.load_work_delta_j;
                self.fluid_exchange.last_wheel_omega_rad_s = report.omega_rad_s;

                if let Ok(Some(ev)) = self
                    .power_ledger
                    .credit_waterwheel_step(&wid, now_tick, &report)
                {
                    let _ = self.sim_log.append(
                        now_tick,
                        12,
                        "hydro",
                        wid.clone(),
                        "power_delivered",
                        Audience::Public,
                        json!({
                            "event_id": ev.event_id,
                            "delivered_work_j": ev.delivered_work_j,
                            "omega_rad_s": report.omega_rad_s,
                        })
                        .to_string(),
                    );
                }
            }
        }

        // 5. Worksite / mill auto-settlement backed by single-spend PowerLedger.
        let ws_ids: Vec<String> = self.worksites.keys().cloned().collect();
        for wsid in ws_ids {
            let can_attempt = self.worksites.get(&wsid).map_or(false, |ws| {
                ws.required_power_j > 0 && self.power_ledger.available_j() >= ws.required_power_j
            });
            if !can_attempt {
                continue;
            }
            if let (Some(ws), Some(crew), Some(lot)) = (
                self.worksites.get_mut(&wsid),
                self.worksite_crews.get_mut(&wsid),
                self.worksite_lots.get_mut(&wsid),
            ) {
                let order_id = format!("auto_mill:{}:t{}:n{}", wsid, now_tick, ws.completed_orders + 1);
                if let Ok(receipt) = self.power_ledger.schedule_work_atomic(
                    ws,
                    crew,
                    lot,
                    order_id,
                    &weather_cond,
                    now_tick,
                    None,
                ) {
                    self.mill_output_count = self
                        .mill_output_count
                        .saturating_add(receipt.output_lot.qty);
                    *self
                        .player_inventory
                        .entry(receipt.output_lot.item_id.clone())
                        .or_insert(0) += receipt.output_lot.qty;
                    self.seed_world_rumor_if_absent(
                        "npc_mill_overseer_tomas",
                        "hydro_mill_booming",
                        "canal_mill",
                        now_tick,
                    );
                    let payload = json!({
                        "worksite_id": receipt.worksite_id,
                        "order_id": receipt.order_id,
                        "power_consumed_j": receipt.power_consumed_j,
                        "output_item": receipt.output_lot.item_id,
                        "output_qty": receipt.output_lot.qty,
                    })
                    .to_string();
                    self.event_bus
                        .push(now_tick, "mill_order_completed", None, payload.clone());
                    let _ = self.sim_log.append(
                        now_tick,
                        15,
                        "world_life",
                        wsid.clone(),
                        "mill_order_completed",
                        Audience::Public,
                        payload,
                    );
                    let mut breakdown = BTreeMap::new();
                    breakdown.insert("power_consumed_j".to_string(), receipt.power_consumed_j as f32);
                    breakdown.insert("output_qty".to_string(), receipt.output_lot.qty as f32);
                    self.causal_trace.record(
                        now_tick,
                        receipt.lead_worker_id.clone(),
                        "world_life",
                        "schedule_work_atomic",
                        breakdown,
                        vec!["hydro_coupled".to_string(), "single_spend_power".to_string()],
                        format!(
                            "produced:{}:{}",
                            receipt.output_lot.item_id, receipt.output_lot.qty
                        ),
                    );
                    tick_events.push(format!("mill_order_completed:{}", receipt.order_id));
                    self.worksite_receipts.push(receipt);
                }
            }
        }

        // 6. Chemistry & cellular fire front (rain actively wets burning nodes & fire cells -> steam).
        let is_raining = wframe.rain_flux_mm_h > 0.5;
        if is_raining && !self.chemistry_world.nodes().is_empty() {
            let burning_nodes: Vec<String> = self
                .chemistry_world
                .nodes()
                .values()
                .filter(|n| n.state.burning)
                .map(|n| n.id.clone())
                .collect();
            for nid in burning_nodes {
                let wet_events = self.chemistry_world.apply_water(
                    &nid,
                    (wframe.rain_flux_mm_h * 0.035).clamp(0.15, 0.75),
                    wframe.temperature_c,
                    &self.semantic_materials,
                );
                for cev in wet_events {
                    if matches!(cev, crate::chemistry::ChemistryEvent::ExtinguishedWithSteam { .. }) {
                        self.steam_cloud_count = self.steam_cloud_count.saturating_add(1);
                        tick_events.push(format!("fire_extinguished_steam:{nid}"));
                    }
                    let payload = serde_json::to_string(&cev).unwrap_or_else(|_| "{}".to_string());
                    self.event_bus
                        .push(now_tick, "chemistry_reaction", None, payload.clone());
                    let _ = self.sim_log.append(
                        now_tick,
                        18,
                        "chemistry",
                        nid.clone(),
                        "chemistry_reaction",
                        Audience::Public,
                        payload,
                    );
                }
            }
        }
        if !self.chemistry_world.nodes().is_empty() {
            let chem_events = self
                .chemistry_world
                .step(dt_s as f32, &self.semantic_materials);
            for cev in chem_events {
                if matches!(cev, crate::chemistry::ChemistryEvent::ExtinguishedWithSteam { .. }) {
                    self.steam_cloud_count = self.steam_cloud_count.saturating_add(1);
                }
                let payload = serde_json::to_string(&cev).unwrap_or_else(|_| "{}".to_string());
                self.event_bus
                    .push(now_tick, "chemistry_reaction", None, payload.clone());
                let _ = self.sim_log.append(
                    now_tick,
                    18,
                    "chemistry",
                    "world",
                    "chemistry_reaction",
                    Audience::Public,
                    payload,
                );
                tick_events.push("chemistry_reaction".to_string());
            }
        }
        if !self.fire_front.frontier_current().is_empty() {
            let rain_rate_m_s = if wframe.rain_flux_mm_h > 0.2 {
                (wframe.rain_flux_mm_h * 0.005).min(0.15)
            } else {
                0.0
            };
            let wx_in = WeatherInput {
                ambient_temp_c: wframe.temperature_c,
                wind: [
                    wframe.wind_vector[0] * wframe.wind_speed_mps,
                    wframe.wind_vector[1] * wframe.wind_speed_mps,
                    wframe.wind_vector[2] * wframe.wind_speed_mps,
                ],
                rain_rate_m_s,
                humidity_01: if is_raining { 0.95 } else { 0.45 },
            };
            self.fire_causal_seq = self.fire_causal_seq.saturating_add(1);
            let wave = self.fire_front.step_wave(
                &wx_in,
                &self.material_registry,
                dt_s,
                self.fire_causal_seq,
            );
            let mut quenched_cells: usize = 0;
            for delta in &wave.deltas {
                if delta.quenched || delta.water_evaporated_mg > 0.0 {
                    quenched_cells = quenched_cells.saturating_add(1);
                }
            }
            if quenched_cells > 0 {
                self.steam_cloud_count = self
                    .steam_cloud_count
                    .saturating_add(quenched_cells as u64);
                let payload = json!({
                    "quenched_cells": quenched_cells,
                    "water_evaporated_mg": wave.total_water_evaporated_mg,
                    "steam_cloud_count": self.steam_cloud_count,
                    "source": if is_raining { "weather_rain" } else { "surface_moisture" },
                })
                .to_string();
                self.event_bus
                    .push(now_tick, "fire_extinguished_steam", None, payload.clone());
                let _ = self.sim_log.append(
                    now_tick,
                    19,
                    "fire_front",
                    "world",
                    "fire_extinguished_steam",
                    Audience::Public,
                    payload,
                );
                tick_events.push("fire_extinguished_steam".to_string());
            }
            // Sustained rain actively cools already-quenched embers down to ambient so the fire front fully clears.
            if is_raining {
                let mut still_hot = Vec::new();
                for &cid in &self.fire_front.frontier_current().to_vec() {
                    if let Some(cell) = self.fire_front.cell_mut(cid) {
                        if cell.moisture_01 >= 0.35 && cell.temp_c <= 115.0 {
                            cell.temp_c = (cell.temp_c - 12.0).max(wframe.temperature_c);
                        }
                        if cell.temp_c > wframe.temperature_c + 15.0 {
                            still_hot.push(cid);
                        }
                    }
                }
                self.fire_front.seed_frontier(&still_hot);
            }
        }

        // 6b. Universal environmental weather & thermal status propagation (active on playable worlds or weather overrides).
        if self.playable_bootstrapped || self.weather_override.is_some() {
            let player_target = TargetRef::Entity(EntityId(1));
            if is_raining {
                let _ = self.status_store.apply_with_source(
                    &self.status_registry,
                    player_target.clone(),
                    "wet",
                    now_tick,
                    Some(80),
                    1.0,
                    None,
                    Some("env:weather_rain".to_string()),
                );
            }
            let hearth_lit = self
                .chemistry_world
                .nodes()
                .iter()
                .any(|(id, n)| {
                    n.state.burning
                        && (id.contains("hearth") || id.contains("forge") || id.contains("brazier"))
                });
            if hearth_lit {
                let _ = self.status_store.apply_with_source(
                    &self.status_registry,
                    player_target.clone(),
                    "warm_hearth",
                    now_tick,
                    Some(80),
                    1.0,
                    None,
                    Some("env:hearth".to_string()),
                );
            }
            let is_cold_weather = wframe.temperature_c <= 4.0 || wframe.snow_flux_mm_h > 0.2;
            if is_cold_weather {
                let _ = self.status_store.apply_with_source(
                    &self.status_registry,
                    player_target,
                    "chilled",
                    now_tick,
                    Some(80),
                    1.0,
                    None,
                    Some("env:weather_cold".to_string()),
                );
            }
        }

        // 7. Continuous Newton thermal physical states, statuses, atomic leases, combat, quests, and economy restocks.
        if !self.status_store.physical_states().is_empty() {
            let thermal_resolutions = self
                .status_store
                .step_physical_states(wframe.temperature_c, dt_s as f32);
            for (_key, resolution) in thermal_resolutions {
                for proposal in resolution.proposals {
                    if self.status_registry.contains(&proposal.status_id) {
                        let _ = self.status_store.apply_proposal(
                            &self.status_registry,
                            &proposal,
                            now_tick,
                        );
                    }
                }
            }
        }
        let tick_outputs = self.status_store.step(&self.status_registry, now_tick);
        for output in tick_outputs {
            let payload = serde_json::to_string(&output).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "status_tick", None, payload.clone());
            let _ = self.sim_log.append(
                now_tick,
                20,
                "status",
                output.status_id.clone(),
                if output.expired {
                    "status_expired"
                } else {
                    "status_tick"
                },
                Audience::Public,
                payload,
            );
            tick_events.push(format!("status:{}", output.status_id));
        }

        let expired_leases = self.atomic_world.sweep_expired_leases(now_tick);
        for lease in expired_leases {
            let payload = serde_json::to_string(&lease).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "lease_expired", None, payload);
            tick_events.push("lease_expired".to_string());
        }

        if self.combat.is_active() {
            self.combat.step_tick(now_tick);
        }

        let quest_timeouts = self.quest_engine.step_deadlines(now_tick);
        for timeout in quest_timeouts {
            let payload = serde_json::to_string(&timeout).unwrap_or_else(|_| "{}".to_string());
            self.event_bus
                .push(now_tick, "quest_expired", None, payload.clone());
            let _ = self.sim_log.append(
                now_tick,
                25,
                "quest",
                timeout.quest_id.clone(),
                "quest_expired",
                Audience::Public,
                payload,
            );
            tick_events.push(format!("quest_expired:{}", timeout.quest_id));
        }

        let restocked_units = self.economy.step_all_restocks(now_tick);
        if restocked_units > 0 {
            let payload = json!({
                "restocked_units": restocked_units,
                "tick": now_tick,
            })
            .to_string();
            self.event_bus
                .push(now_tick, "economy_caravan_restock", None, payload.clone());
            let _ = self.sim_log.append(
                now_tick,
                30,
                "economy",
                DEFAULT_MARKET_REGION_ID,
                "economy_caravan_restock",
                Audience::Public,
                payload,
            );
            tick_events.push("economy_caravan_restock".to_string());
        }

        // 8. Living NPC society schedules, needs, daily-job interrupts, and rumor propagation.
        if !self.npc_roster.is_empty() && now_tick % 10 == 0 {
            self.step_living_npcs(now_tick, &wframe, &mut tick_events);
        }

        // 8b. Dynamic emergent ecology AI periodic tick (real spatial/time/weather/wound context).
        if !self.ecology_creatures.is_empty() && now_tick % 10 == 0 {
            let nearby_fire = !self.fire_front.frontier_current().is_empty()
                || self
                    .chemistry_world
                    .nodes()
                    .values()
                    .any(|n| n.state.burning);
            let day_phase = self.clock.day_phase01();
            let daytime = HabitFlags::is_daytime(day_phase);

            // Snapshot lightweight spatial/species roster so each creature perceives real neighbors.
            let spatial_snap: Vec<(String, String, [f32; 3], bool, bool, u8)> = self
                .ecology_creatures
                .values()
                .map(|c| {
                    let rank_tier = match c.taxonomy.rank {
                        Rank::Minion => 0,
                        Rank::Common => 1,
                        Rank::Elite => 2,
                        Rank::Boss => 3,
                        Rank::Custom(_) => 1,
                    };
                    (
                        c.actor_id.clone(),
                        c.taxonomy.species_id.clone(),
                        c.position,
                        c.habits.predator,
                        c.habits.territorial,
                        rank_tier,
                    )
                })
                .collect();

            let cids: Vec<String> = self.ecology_creatures.keys().cloned().collect();
            for cid in cids {
                if let Some(creature) = self.ecology_creatures.get_mut(&cid) {
                    creature.hunger01 = (creature.hunger01 + 0.005).min(1.0);
                    creature.thirst01 = (creature.thirst01 + 0.004).min(1.0);

                    let my_pos = creature.position;
                    let my_species = creature.taxonomy.species_id.as_str();
                    let my_tier = match creature.taxonomy.rank {
                        Rank::Minion => 0u8,
                        Rank::Common => 1,
                        Rank::Elite => 2,
                        Rank::Boss => 3,
                        Rank::Custom(_) => 1,
                    };

                    let mut nearby_allies: u32 = 0;
                    let mut nearby_rivals: u32 = 0;
                    let mut nearby_prey = false;
                    let mut nearby_apex_threat = false;

                    for (oid, ospecies, opos, opred, oterr, otier) in &spatial_snap {
                        if oid == &creature.actor_id {
                            continue;
                        }
                        let dx = my_pos[0] - opos[0];
                        let dy = my_pos[1] - opos[1];
                        let dz = my_pos[2] - opos[2];
                        let dist_sq = dx * dx + dy * dy + dz * dz;
                        if dist_sq <= 18.0 * 18.0 {
                            if ospecies == my_species {
                                nearby_allies = nearby_allies.saturating_add(1);
                            } else if *opred || *oterr || creature.habits.predator {
                                nearby_rivals = nearby_rivals.saturating_add(1);
                            }
                        }
                        if dist_sq <= 24.0 * 24.0 && !*opred && ospecies != my_species {
                            nearby_prey = true;
                        }
                        if dist_sq <= 16.0 * 16.0 && *opred && *otier > my_tier && ospecies != my_species {
                            nearby_apex_threat = true;
                        }
                    }

                    let wounded = creature.hp01 <= 0.35;
                    let nearby_food = if creature.habits.predator {
                        nearby_prey || (!daytime && creature.habits.nocturnal && creature.hunger01 >= 0.30)
                    } else if creature.habits.aquatic || creature.habits.forager {
                        daytime && !is_raining
                    } else {
                        creature.hunger01 >= 0.55
                    };

                    let threat_level01 = if wounded {
                        0.98
                    } else if self.combat.is_active() {
                        0.68
                    } else if nearby_apex_threat {
                        0.55
                    } else {
                        0.05
                    };

                    let mut eval_personality = creature.personality;
                    let mut eval_habits = creature.habits;
                    let mut eval_allies = nearby_allies;
                    if wounded {
                        // Critically wounded creatures prioritize self-preservation flight over pack rallying.
                        eval_personality.courage = (eval_personality.courage * 0.20).min(0.12);
                        eval_habits.pack_social = false;
                        eval_allies = 0;
                    }

                    let ctx = EcologyContext {
                        tick: now_tick,
                        day_phase01: day_phase,
                        is_raining,
                        nearby_fire,
                        hunger01: creature.hunger01,
                        thirst01: creature.thirst01,
                        threat_level01,
                        nearby_food,
                        nearby_allies: eval_allies,
                        nearby_rivals,
                        nearby_loot: !self.world_objects.is_empty() && creature.habits.scavenger,
                    };
                    let decision = EcologyPlanner::decide(
                        &creature.actor_id,
                        &eval_personality,
                        &eval_habits,
                        &ctx,
                        Some(&mut self.causal_trace),
                    );
                    creature.last_intent = decision.intent;
                }
            }
        }

        // 9. Executable RulePack proposal -> arbitration -> atomic commit -> causal journal.
        let (acc_rules, rej_rules, rule_events) = self.evaluate_and_commit_rules("on_tick");
        tick_events.extend(rule_events);

        (
            self.last_executed_systems.clone(),
            acc_rules,
            rej_rules,
            tick_events,
        )
    }

    /// Build a frozen read-only [`FrozenRuleView`] from the authoritative session state.
    pub fn build_frozen_rule_view(&self) -> FrozenRuleView {
        let mut fluid_levels_liters = BTreeMap::new();
        let mut fluid_capacities_liters = BTreeMap::new();
        for (id, c) in self.fluid_ledger.containers() {
            fluid_levels_liters.insert(id.clone(), c.volume_liters);
            fluid_capacities_liters.insert(id.clone(), c.capacity_liters);
        }

        let mut tags = self.world_tags.clone();
        tags.insert("weather".to_string(), self.current_weather_label());
        tags.insert("season".to_string(), self.clock.season.as_str().to_string());

        let mut active_statuses = BTreeSet::new();
        for inst in self.status_store.instances() {
            if let TargetRef::Entity(eid) = inst.target {
                active_statuses.insert((eid.0, inst.status_id.clone()));
            }
        }

        let ambient_temp_c = self
            .last_weather
            .as_ref()
            .map(|w| f64::from(w.temperature_c))
            .unwrap_or_else(|| f64::from(self.clock.ambient_temp_c()));

        FrozenRuleView {
            tick: self.clock.tick,
            day: self.clock.day,
            ambient_temp_c,
            available_power_j: self.power_ledger.available_j(),
            metrics: self.world_metrics.clone(),
            tags,
            fluid_levels_liters,
            fluid_capacities_liters,
            active_statuses,
        }
    }

    /// Evaluate compiled `RulePack` rules for `trigger` against a frozen view, arbitrate
    /// conflicts/resources, commit accepted proposals atomically, and log causal explanations.
    pub fn evaluate_and_commit_rules(&mut self, trigger: &str) -> (usize, usize, Vec<String>) {
        let Some(plan) = self.compiled_rules.clone() else {
            return (0, 0, Vec::new());
        };
        let now_tick = self.clock.tick;
        let view = self.build_frozen_rule_view();
        let result = plan.evaluate_and_arbitrate(trigger, &view);

        let mut emitted = Vec::new();
        for prop in &result.accepted {
            self.apply_rule_effect(&prop.rule_id, &prop.effect, now_tick);
            let payload = json!({
                "rule_id": prop.rule_id,
                "namespace": prop.namespace,
                "layer": prop.layer,
                "bundle_digest": result.bundle_digest,
                "trigger": prop.trigger,
                "outcome": "accepted",
                "reason": prop.reason,
            })
            .to_string();
            let _ = self.sim_log.append(
                now_tick,
                40,
                "rule_pack",
                prop.rule_id.clone(),
                "rule_committed",
                Audience::Public,
                payload,
            );
            let mut score = BTreeMap::new();
            score.insert("priority".to_string(), prop.priority as f32);
            self.causal_trace.record(
                now_tick,
                prop.namespace.clone(),
                "rule_pack",
                prop.rule_id.clone(),
                score,
                vec![
                    format!("trigger:{trigger}"),
                    format!("bundle:{}", &result.bundle_digest[..12.min(result.bundle_digest.len())]),
                ],
                "accepted",
            );
            emitted.push(format!("rule_committed:{}", prop.rule_id));
        }

        for rej in &result.rejected {
            let payload = json!({
                "rule_id": rej.rule_id,
                "namespace": rej.namespace,
                "bundle_digest": result.bundle_digest,
                "outcome": "rejected",
                "reason_code": rej.reason_code,
                "detail": rej.detail,
            })
            .to_string();
            let _ = self.sim_log.append(
                now_tick,
                41,
                "rule_pack",
                rej.rule_id.clone(),
                "rule_rejected",
                Audience::Public,
                payload,
            );
            self.causal_trace.record(
                now_tick,
                rej.namespace.clone(),
                "rule_pack",
                rej.rule_id.clone(),
                BTreeMap::new(),
                vec![format!("rejected:{}", rej.reason_code)],
                format!("rejected:{}", rej.detail),
            );
            emitted.push(format!("rule_rejected:{}", rej.rule_id));
        }

        let acc_count = result.accepted.len();
        let rej_count = result.rejected.len();
        self.last_rule_arbitration = Some(result);
        (acc_count, rej_count, emitted)
    }

    fn apply_rule_effect(&mut self, rule_id: &str, effect: &RuleEffectOp, now_tick: u64) {
        match effect {
            RuleEffectOp::SetMetric { key, value } => {
                if value.is_finite() {
                    self.world_metrics.insert(key.clone(), *value);
                }
            }
            RuleEffectOp::DeltaMetric {
                key,
                delta,
                min,
                max,
            } => {
                if delta.is_finite() {
                    let cur = self.world_metrics.get(key).copied().unwrap_or(0.0);
                    let mut next = cur + *delta;
                    if let Some(lo) = min {
                        next = next.max(*lo);
                    }
                    if let Some(hi) = max {
                        next = next.min(*hi);
                    }
                    self.world_metrics.insert(key.clone(), next);
                }
            }
            RuleEffectOp::SetTag { key, value } => {
                self.world_tags.insert(key.clone(), value.clone());
            }
            RuleEffectOp::ApplyStatus {
                entity_id,
                status_id,
                duration_ticks,
                potency,
            } => {
                let _ = self.status_store.apply_with_source(
                    &self.status_registry,
                    TargetRef::Entity(EntityId(*entity_id)),
                    status_id,
                    now_tick,
                    *duration_ticks,
                    *potency,
                    None,
                    Some(format!("rule:{rule_id}")),
                );
            }
            RuleEffectOp::ClaimPower {
                consumer_id,
                amount_j,
                source_id,
            } => {
                let srcs = source_id.as_deref().map(|s| vec![s]);
                let order_id = format!("rule:{rule_id}:t{now_tick}");
                let _ = self.power_ledger.claim_energy_atomic(
                    consumer_id,
                    &order_id,
                    *amount_j,
                    now_tick,
                    srcs.as_deref(),
                );
            }
            RuleEffectOp::FluidAdjust {
                container_id,
                delta_liters,
                fluid_kind,
            } => {
                if *delta_liters > 0.0 {
                    let kind = parse_fluid_kind(fluid_kind);
                    let _ = self.fluid_ledger.fill(container_id, *delta_liters, kind);
                } else if *delta_liters < 0.0 {
                    let _ = self.fluid_ledger.drain(container_id, delta_liters.abs());
                }
            }
            RuleEffectOp::EmitEvent {
                domain,
                kind,
                payload,
            } => {
                self.event_bus.push_with_meta(
                    now_tick,
                    40,
                    domain.clone(),
                    kind.clone(),
                    None,
                    rule_id.to_string(),
                    Audience::Public,
                    payload.to_string(),
                );
            }
            RuleEffectOp::Batch(ops) => {
                for op in ops {
                    self.apply_rule_effect(rule_id, op, now_tick);
                }
            }
        }
    }

    /// Return the current human-readable weather string (`clear`, `cloudy`, `rain`, `storm`, `snow`).
    pub fn current_weather_label(&self) -> String {
        if let Some(ref ov) = self.weather_override {
            return ov.clone();
        }
        if let Some(ref w) = self.last_weather {
            if w.snow_flux_mm_h > 0.2 {
                return "snow".to_string();
            }
            if w.rain_flux_mm_h > 10.0 || w.wind_speed_mps > 14.0 {
                return "storm".to_string();
            }
            if w.rain_flux_mm_h > 0.2 {
                return "rain".to_string();
            }
            if w.cloud_cover_01 > 0.6 {
                return "cloudy".to_string();
            }
        }
        "clear".to_string()
    }

    /// Unified causal journal inspector (`explain()`), returning the most recent `limit`
    /// chronological explanation records combining `SimLog` chained entries and `CausalTrace`.
    pub fn explain(&self, limit: usize) -> Vec<ExplainRecord> {
        let cap = limit.clamp(1, 512);
        let bundle_digest = self
            .compiled_rules
            .as_ref()
            .map(|p| p.bundle_digest.clone());
        let mut records: Vec<ExplainRecord> = Vec::new();

        for entry in self.sim_log.recent(cap) {
            let parsed = serde_json::from_str::<Value>(&entry.payload_json).ok();
            let rule_id = parsed
                .as_ref()
                .and_then(|v| v.get("rule_id").and_then(Value::as_str))
                .map(str::to_string);
            let outcome = parsed
                .as_ref()
                .and_then(|v| v.get("outcome").and_then(Value::as_str))
                .unwrap_or("committed")
                .to_string();
            records.push(ExplainRecord {
                tick: entry.tick,
                seq: entry.seq,
                source: "sim_log".to_string(),
                domain: entry.domain,
                actor_id: entry.entity_id,
                kind: entry.kind,
                outcome,
                rule_id,
                bundle_digest: bundle_digest.clone(),
                reason_tags: Vec::new(),
                detail_json: entry.payload_json,
                entry_hash: Some(entry.entry_hash),
            });
        }

        for entry in self.causal_trace.recent(cap) {
            let is_rule = entry.system == "rule_pack";
            records.push(ExplainRecord {
                tick: entry.tick,
                seq: entry.seq,
                source: "causal_trace".to_string(),
                domain: entry.system,
                actor_id: entry.actor_id,
                kind: entry.intent.clone(),
                outcome: entry.outcome,
                rule_id: if is_rule { Some(entry.intent) } else { None },
                bundle_digest: if is_rule { bundle_digest.clone() } else { None },
                reason_tags: entry.reason_tags,
                detail_json: serde_json::to_string(&entry.score_breakdown)
                    .unwrap_or_else(|_| "{}".to_string()),
                entry_hash: None,
            });
        }

        records.sort_by(|a, b| {
            a.tick
                .cmp(&b.tick)
                .then_with(|| a.source.cmp(&b.source))
                .then_with(|| a.seq.cmp(&b.seq))
        });

        if records.len() > cap {
            let skip = records.len() - cap;
            records.drain(0..skip);
        }
        records
    }

    /// Serialize `explain(limit)` as a structured JSON envelope.
    pub fn explain_json(&self, limit: usize) -> String {
        let records = self.explain(limit);
        json!({
            "ok": true,
            "tick": self.clock.tick,
            "revision": self.revision,
            "sim_log_head_hash": self.sim_log.head_hash(),
            "sim_log_valid": self.sim_log.verify_chain().is_ok(),
            "installed_systems": self.installed_system_names(),
            "rule_bundle_digest": self.compiled_rules.as_ref().map(|p| p.bundle_digest.as_str()),
            "count": records.len(),
            "records": records,
        })
        .to_string()
    }

    /// Build the live rich living-world telemetry map shared by `world_state_json()`
    /// and `SeedRuntimeNode::step_sim_ms()`.
    pub fn living_world_telemetry_map(&self) -> Map<String, Value> {
        let mut map = Map::new();

        let active_buffs: Vec<Value> = self
            .status_store
            .instances()
            .into_iter()
            .map(|s| {
                let stat_mods: Vec<Value> = self
                    .status_registry
                    .get(&s.status_id)
                    .map(|def| {
                        def.stat_mods
                            .iter()
                            .map(|m| {
                                json!({
                                    "stat_key": m.stat_key,
                                    "add": m.add,
                                    "mul": m.mul,
                                })
                            })
                            .collect()
                    })
                    .unwrap_or_default();
                let target_label = match &s.target {
                    TargetRef::Entity(eid) => format!("entity:{}", eid.0),
                    TargetRef::ItemInstance(id) => format!("item:{id}"),
                    TargetRef::FoodServing(id) => format!("food:{id}"),
                    TargetRef::VoxelCell(c) => format!("voxel:{},{},{}", c[0], c[1], c[2]),
                    TargetRef::Region(r) => format!("region:{r}"),
                };
                json!({
                    "status_id": s.status_id,
                    "target": target_label,
                    "stacks": s.stacks,
                    "potency": s.potency,
                    "expires_tick": s.expires_tick,
                    "source_key": s.source_key,
                    "stat_mods": stat_mods,
                })
            })
            .collect();

        let npc_schedules: Vec<Value> = self
            .npc_roster
            .values()
            .map(|npc| {
                let aff = self
                    .affinity_store
                    .get(&npc.npc_id, "player")
                    .map(|e| e.affinity)
                    .unwrap_or(0.0);
                let mem_count = self
                    .npc_memories
                    .entries_for_owner(&self.scope.world, &npc.npc_id)
                    .len();
                let active_job = npc
                    .interrupt_stack
                    .active_job()
                    .map(|j| j.activity_id.clone())
                    .unwrap_or_else(|| npc.current_activity.clone());
                json!({
                    "npc_id": npc.npc_id,
                    "display_name": npc.display_name,
                    "role": npc.role,
                    "faction_id": npc.faction_id,
                    "district": npc.district,
                    "schedule": npc.current_schedule,
                    "activity": active_job,
                    "affinity_to_player": aff,
                    "memory_count": mem_count,
                    "trade_count": npc.trade_count,
                    "gift_count": npc.gift_count,
                    "quest_memory_count": npc.quest_memory_count,
                    "needs": {
                        "hunger_01": npc.needs.hunger_01,
                        "warmth_01": npc.needs.warmth_01,
                        "fatigue_01": npc.needs.fatigue_01,
                        "safety_01": npc.needs.safety_01,
                        "social_01": npc.needs.social_01,
                    },
                    "suspended_jobs": npc.interrupt_stack.depth(),
                })
            })
            .collect();

        let mut npc_rumors: Vec<Value> = Vec::new();
        for (origin, event) in &self.rumor_roots {
            for npc_id in self.npc_roster.keys() {
                if let Some(ev) = self
                    .rumor_network
                    .get(&self.scope.world, npc_id, origin, event)
                {
                    npc_rumors.push(json!({
                        "holder": npc_id,
                        "origin": origin,
                        "event": event,
                        "place": ev.place,
                        "hop": ev.hop,
                        "confidence": ev.confidence,
                        "visibility": ev.visibility,
                        "parent": ev.parent,
                        "tick": ev.tick,
                    }));
                }
            }
        }

        let ecology_states: Vec<Value> = self
            .ecology_creatures
            .values()
            .map(|c| {
                json!({
                    "actor_id": c.actor_id,
                    "display_name": c.display_name,
                    "given_name": c.given_name,
                    "species_id": c.taxonomy.species_id,
                    "rank": c.taxonomy.rank,
                    "role": c.taxonomy.role,
                    "sub_tags": c.taxonomy.sub_tags,
                    "position": c.position,
                    "hp01": c.hp01,
                    "hunger01": c.hunger01,
                    "thirst01": c.thirst01,
                    "level": c.level,
                    "intent": c.last_intent.as_str(),
                    "current_action": c.last_intent.as_str(),
                })
            })
            .collect();

        let evolution_candidates: Vec<Value> = self
            .ecology_creatures
            .values()
            .filter_map(|c| {
                let edges = self.evolution_graph.edges_from(&c.taxonomy.species_id);
                if edges.is_empty() {
                    return None;
                }
                let paths: Vec<Value> = edges
                    .into_iter()
                    .map(|e| {
                        json!({
                            "to_species": e.to_species,
                            "requires_naming": e.condition.requires_naming,
                            "min_level": e.condition.min_level,
                            "min_kills": e.condition.min_kills,
                        })
                    })
                    .collect();
                Some(json!({
                    "actor_id": c.actor_id,
                    "display_name": c.display_name,
                    "current_species": c.taxonomy.species_id,
                    "given_name": c.given_name,
                    "level": c.level,
                    "paths": paths,
                }))
            })
            .collect();

        let professions_val = json!({
            "owner_id": self.professions.owner_id,
            "primary_profession": self.professions.primary_profession,
            "active_secondary_professions": self.professions.active_secondary_professions,
            "unlocked_recipes": self.professions.unlocked_recipes_for(&self.profession_catalog),
            "unlocked_skills": self.professions.unlocked_skills_for(&self.profession_catalog),
            "progress": self.professions.progress,
            "high_water_xp": self.professions.high_water_xp(),
        });

        let active_fire_cell_details: Vec<Value> = self
            .fire_front
            .frontier_current()
            .iter()
            .filter_map(|&cid| {
                self.fire_front.cell(cid).map(|cell| {
                    json!({
                        "cell_id": cell.cell_id,
                        "material_id": cell.material_id,
                        "temp_c": cell.temp_c,
                        "moisture_01": cell.moisture_01,
                        "fuel_mg": cell.fuel_mg,
                    })
                })
            })
            .collect();

        let ambient_temp_c = self
            .last_weather
            .as_ref()
            .map(|w| w.temperature_c)
            .unwrap_or_else(|| self.clock.ambient_temp_c());

        map.insert("active_buffs".to_string(), Value::Array(active_buffs));
        if !self.status_store.equipment_durabilities().is_empty() {
            map.insert(
                "equipment_durability".to_string(),
                serde_json::to_value(self.status_store.equipment_durabilities())
                    .unwrap_or_else(|_| json!({})),
            );
        }
        if !self.status_store.physical_states().is_empty() {
            map.insert(
                "physical_states".to_string(),
                serde_json::to_value(self.status_store.physical_states())
                    .unwrap_or_else(|_| json!({})),
            );
        }
        map.insert("npc_schedules".to_string(), Value::Array(npc_schedules));
        map.insert("npc_rumors".to_string(), Value::Array(npc_rumors));
        map.insert("ecology_states".to_string(), Value::Array(ecology_states));
        map.insert(
            "evolution_candidates".to_string(),
            Value::Array(evolution_candidates),
        );
        map.insert("professions".to_string(), professions_val);
        map.insert(
            "active_fire_cells".to_string(),
            json!({
                "count": active_fire_cell_details.len(),
                "frontier_ids": self.fire_front.frontier_current(),
                "cells": active_fire_cell_details,
                "steam_cloud_count": self.steam_cloud_count,
                "total_heat_released_j": self.fire_front.ledger().total_heat_released_j,
                "total_water_evaporated_mg": self.fire_front.ledger().total_water_evaporated_mg,
            }),
        );
        map.insert("ambient_temp_c".to_string(), json!(ambient_temp_c));
        map
    }

    /// Return structured JSON state covering HUD, quests, inventory, ecology creatures,
    /// fluid basins, waterwheel/mill progress, weather/buffs, combat, interactables,
    /// NPC society schedules/rumors, professions, evolution, fire front, active rules,
    /// and causal trace tail.
    pub fn world_state_json(&self) -> String {
        let active_quests: Vec<Value> = self
            .quest_engine
            .active_quests()
            .into_iter()
            .map(|q| {
                json!({
                    "id": q.id,
                    "title_zh": q.title_zh,
                    "state": q.state,
                    "trigger_target": q.trigger_target,
                    "deadline_tick": q.deadline_tick,
                })
            })
            .collect();

        let creatures: Vec<Value> = self
            .ecology_creatures
            .values()
            .map(|c| {
                json!({
                    "actor_id": c.actor_id,
                    "display_name": c.display_name,
                    "given_name": c.given_name,
                    "species_id": c.taxonomy.species_id,
                    "rank": c.taxonomy.rank,
                    "role": c.taxonomy.role,
                    "sub_tags": c.taxonomy.sub_tags,
                    "position": c.position,
                    "hp01": c.hp01,
                    "hunger01": c.hunger01,
                    "thirst01": c.thirst01,
                    "intent": c.last_intent.as_str(),
                })
            })
            .collect();

        let basins: Vec<Value> = self
            .fluid_ledger
            .containers()
            .values()
            .map(|c| {
                json!({
                    "id": c.id,
                    "capacity_liters": c.capacity_liters,
                    "volume_liters": c.volume_liters,
                    "frozen_liters": c.frozen_liters,
                    "fill_ratio": c.fill_ratio(),
                    "fluid_kind": c.fluid_kind,
                })
            })
            .collect();

        let waterwheels: Vec<Value> = self
            .hydro_rotors
            .iter()
            .map(|(id, w)| {
                json!({
                    "id": id,
                    "omega_rad_s": w.omega_rad_s,
                    "accumulated_angle_rad": w.accumulated_angle_rad,
                    "signed_load_work_j": w.signed_load_work_j,
                    "mechanical_power_watts": w.last_power_watts,
                    "stream_connected": w.stream_connected,
                    "shaft_locked": w.shaft_locked,
                })
            })
            .collect();

        let buffs: Vec<Value> = self
            .status_store
            .instances()
            .into_iter()
            .map(|s| {
                json!({
                    "status_id": s.status_id,
                    "stacks": s.stacks,
                    "potency": s.potency,
                    "expires_tick": s.expires_tick,
                    "source_key": s.source_key,
                })
            })
            .collect();

        let living = self.living_world_telemetry_map();
        let factions_summary: Vec<Value> = self
            .factions
            .polities
            .values()
            .map(|p| {
                json!({
                    "polity_id": p.polity_id,
                    "stance": p.stance,
                    "tension_pm": p.tension_pm,
                    "morale_pm": p.morale_pm,
                    "owned_tiles": p.owned_tiles,
                })
            })
            .collect();

        let mut root = json!({
            "ok": true,
            "world_seed": self.world_seed,
            "scope": self.scope,
            "tick": self.clock.tick,
            "revision": self.revision,
            "sim_time_s": self.clock.total_sim_seconds(),
            "day": self.clock.day,
            "season": self.clock.season.as_str(),
            "time_of_day_hours": self.clock.time_of_day_hours(),
            "weather": self.current_weather_label(),
            "ambient_temp_c": self.last_weather.as_ref().map(|w| w.temperature_c).unwrap_or_else(|| self.clock.ambient_temp_c()),
            "player_coins": self.player_coins,
            "player_inventory": self.player_inventory,
            "active_quest_count": active_quests.len(),
            "active_quests": active_quests,
            "creature_count": creatures.len(),
            "creatures": creatures,
            "fluid": {
                "total_liters": self.fluid_ledger.total_liquid_liters() + self.fluid_ledger.total_frozen_liters(),
                "total_injected_liters": self.fluid_ledger.total_injected_liters(),
                "drained_liters": self.fluid_ledger.drained_liters(),
                "overflow_liters": self.fluid_ledger.overflow_liters(),
                "evaporated_liters": self.fluid_ledger.evaporated_liters(),
                "conservation_error_liters": self.fluid_ledger.mass_conservation_error(),
                "source_count": self.fluid_ledger.sources().len(),
                "sink_count": self.fluid_ledger.sinks().len(),
                "basins": basins,
            },
            "water_budget": self.water_budget.summary(),
            "fracture_salvage": self.fracture_salvage,
            "factions": factions_summary,
            "hydro_and_mill": {
                "waterwheels": waterwheels,
                "waterwheel_joules": self.fluid_exchange.cumulative_load_work_j,
                "power_credited_j": self.power_ledger.total_credited_j(),
                "power_consumed_j": self.power_ledger.total_consumed_j(),
                "power_available_j": self.power_ledger.available_j(),
                "power_conservation_error_j": self.power_ledger.conservation_error_j(),
                "mill_output_count": self.mill_output_count,
                "completed_work_orders": self.worksite_receipts.len(),
            },
            "combat_active": self.combat.is_active(),
            "buffs": buffs,
            "world_objects": self.world_objects,
            "world_metrics": self.world_metrics,
            "world_tags": self.world_tags,
            "installed_systems": self.installed_system_names(),
            "rule_bundle_digest": self.compiled_rules.as_ref().map(|p| p.bundle_digest.as_str()),
            "causal_trace_tail": self.explain(12),
        });
        if let Value::Object(ref mut obj) = root {
            for (k, v) in living {
                obj.insert(k, v);
            }
        }
        root.to_string()
    }

    /// Dispatch a JSON-encoded command with an explicit caller-supplied `command_id`
    /// through the SINGLE authoritative `prepare` + `commit` pipeline.
    pub fn dispatch_command_with_id(&mut self, command_id: &str, cmd_json: &str) -> String {
        if self.save_in_progress {
            return json!({
                "ok": false,
                "code": "unavailable",
                "path": "session.save_in_progress",
                "retryable": true,
                "error": "save in progress",
            })
            .to_string();
        }
        let parsed: Value = match serde_json::from_str(cmd_json) {
            Ok(v) => v,
            Err(err) => return json_err("invalid_command_json", &err.to_string()),
        };
        let Some(mut obj) = parsed.as_object().cloned() else {
            return json_err("invalid_command_json", "command JSON must be an object");
        };
        if !command_id.trim().is_empty() {
            obj.insert(
                "command_id".to_string(),
                Value::String(command_id.trim().to_string()),
            );
        }
        self.dispatch_command_value(&Value::Object(obj))
    }

    /// Dispatch a JSON-encoded command into the session through the SINGLE authoritative
    /// `prepare` + `commit` transaction pipeline (enforcing `save_in_progress`, `revision`
    /// bump, `tx_dedup` idempotency, `event_bus`, `world_deltas`, `sim_log`, and `causal_trace`).
    pub fn dispatch_command_json(&mut self, cmd_json: &str) -> String {
        if self.save_in_progress {
            return json!({
                "ok": false,
                "code": "unavailable",
                "path": "session.save_in_progress",
                "retryable": true,
                "error": "save in progress",
            })
            .to_string();
        }
        let parsed: Value = match serde_json::from_str(cmd_json) {
            Ok(v) => v,
            Err(err) => return json_err("invalid_command_json", &err.to_string()),
        };
        self.dispatch_command_value(&parsed)
    }

    fn dispatch_command_value(&mut self, parsed: &Value) -> String {
        let Some(obj) = parsed.as_object() else {
            return json_err("invalid_command_json", "command JSON must be an object");
        };

        let has_explicit_cmd = obj
            .get("cmd")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .is_some();
        let kind = match obj
            .get("cmd")
            .or_else(|| obj.get("kind"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
        {
            Some(k) => k.to_string(),
            None => return json_err("invalid_command_json", "missing string field 'cmd' or 'kind'"),
        };

        let actor_id = obj
            .get("actor_id")
            .or_else(|| obj.get("actorId"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .unwrap_or("host")
            .to_string();
        let role = obj
            .get("role")
            .and_then(Value::as_str)
            .unwrap_or("host")
            .to_string();

        let explicit_cmd_id = obj
            .get("command_id")
            .or_else(|| obj.get("commandId"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string);

        let is_auto_id = explicit_cmd_id.is_none();
        let command_id = explicit_cmd_id.unwrap_or_else(|| {
            format!(
                "dispatch:r{}:s{}",
                self.revision,
                self.next_auto_cmd_seq.saturating_add(1)
            )
        });

        let expected_rev = obj
            .get("expected_rev")
            .or_else(|| obj.get("expectedRev"))
            .and_then(Value::as_u64)
            .unwrap_or(self.revision);

        let body = if let Some(b) = obj.get("body") {
            b.clone()
        } else {
            let mut stripped = Map::new();
            for (k, v) in obj {
                let is_envelope_kind = k == "kind" && !has_explicit_cmd;
                if is_envelope_kind {
                    continue;
                }
                if !matches!(
                    k.as_str(),
                    "cmd" | "v" | "scope" | "expected_rev" | "expectedRev" | "role"
                ) {
                    if k == "actor_id" || k == "actorId" {
                        if matches!(
                            canonical_command_kind(&kind),
                            "grant_evolution_name" | "set_creature_hp" | "interact_object" | "give_gift"
                        ) {
                            stripped.insert("actor_id".to_string(), v.clone());
                        }
                        continue;
                    }
                    if k == "command_id" || k == "commandId" {
                        if kind == "record_dining" {
                            stripped.insert("command_id".to_string(), v.clone());
                        }
                        continue;
                    }
                    stripped.insert(k.clone(), v.clone());
                }
            }
            Value::Object(stripped)
        };

        let principal = Principal::new(
            actor_id,
            role,
            self.scope.epoch,
            vec!["*".to_string()],
        );
        let cmd = Command {
            v: 1,
            scope: self.scope.clone(),
            command_id: command_id.clone(),
            expected_rev,
            kind: kind.clone(),
            body,
        };

        let prepared = match self.prepare(&principal, &cmd) {
            Ok(p) => p,
            Err(rej) => {
                return json!({
                    "ok": false,
                    "code": rej.code.as_str(),
                    "path": rej.path,
                    "scope_rev": rej.scope_rev,
                    "retryable": rej.retryable,
                    "error": rej.to_string(),
                })
                .to_string();
            }
        };

        let was_replay = prepared.events.iter().any(|e| e == "tx_replay");
        let receipt = match self.commit(prepared) {
            Ok(r) => r,
            Err(rej) => {
                return json!({
                    "ok": false,
                    "code": rej.code.as_str(),
                    "path": rej.path,
                    "scope_rev": rej.scope_rev,
                    "retryable": rej.retryable,
                    "error": rej.to_string(),
                })
                .to_string();
            }
        };

        if is_auto_id && !was_replay {
            self.next_auto_cmd_seq = self.next_auto_cmd_seq.saturating_add(1);
        }

        let first_result = receipt
            .private_payload
            .as_ref()
            .and_then(|p| p.get("results"))
            .and_then(Value::as_array)
            .and_then(|arr| arr.first())
            .cloned()
            .unwrap_or(Value::Null);

        let mut out = Map::new();
        out.insert("ok".to_string(), Value::Bool(true));
        out.insert("code".to_string(), Value::String(receipt.code.clone()));
        out.insert("command_id".to_string(), Value::String(receipt.id.clone()));
        out.insert("epoch".to_string(), Value::from(receipt.epoch));
        out.insert("before_rev".to_string(), Value::from(receipt.before_rev));
        out.insert("after_rev".to_string(), Value::from(receipt.after_rev));
        out.insert("revision".to_string(), Value::from(self.revision));
        out.insert("public_seq".to_string(), Value::from(receipt.public_seq));
        out.insert("replayed".to_string(), Value::Bool(was_replay));
        out.insert("tick".to_string(), Value::from(self.clock.tick));
        out.insert("day".to_string(), Value::from(self.clock.day));

        // Preserve backwards-compatible legacy top-level keys per command kind.
        match canonical_command_kind(&kind) {
            "world_transaction" => {
                out.insert(
                    "results".to_string(),
                    receipt
                        .private_payload
                        .as_ref()
                        .and_then(|payload| payload.get("results"))
                        .cloned()
                        .unwrap_or_default(),
                );
            }
            "apply_status" | "trigger_buff" | "record_dining" => {
                out.insert("outcome".to_string(), first_result.clone());
            }
            "accept_quest" | "complete_quest" | "turn_in_quest" => {
                out.insert("quest".to_string(), first_result.clone());
            }
            "trigger_quest_event" => {
                out.insert("completed_quests".to_string(), first_result.clone());
            }
            "long_rest" => {
                out.insert("region_state".to_string(), first_result.clone());
            }
            "query_summary" => {
                out.insert("world_seed".to_string(), Value::from(self.world_seed));
                out.insert(
                    "active_statuses".to_string(),
                    Value::from(self.status_store.len() as u64),
                );
                out.insert(
                    "dining_receipts".to_string(),
                    Value::from(self.dining_receipts.len() as u64),
                );
                out.insert(
                    "active_quests".to_string(),
                    Value::from(self.quest_engine.active_quests().len() as u64),
                );
                out.insert(
                    "event_count".to_string(),
                    Value::from(self.event_bus.len() as u64),
                );
            }
            _ => {}
        }
        out.insert("result".to_string(), first_result);
        Value::Object(out).to_string()
    }

    fn build_prepared_ops(
        &self,
        principal: &Principal,
        cmd: &Command,
    ) -> Result<(Vec<TxOp>, Vec<String>, Vec<String>), Reject> {
        let canonical = canonical_command_kind(&cmd.kind);
        match canonical {
            "world_transaction" => {
                let commands: Vec<TransactionCommand> =
                    serde_json::from_value(cmd.body.get("commands").cloned().unwrap_or_default())
                        .map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.commands",
                            self.revision,
                            false,
                        )
                    })?;
                if commands.is_empty()
                    || commands.iter().any(|command| {
                        matches!(
                            canonical_command_kind(&command.kind),
                            "world_transaction" | "step"
                        )
                    })
                {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        "body.commands",
                        self.revision,
                        false,
                    ));
                }
                let mut ops = Vec::new();
                let mut reservations = BTreeSet::new();
                let mut events = Vec::new();
                for part in commands {
                    let child = self.prepare(
                        principal,
                        &Command {
                            kind: part.kind,
                            body: part.body,
                            ..cmd.clone()
                        },
                    )?;
                    ops.extend(child.ops);
                    reservations.extend(child.reservations);
                    events.extend(child.events);
                }
                Ok((ops, reservations.into_iter().collect(), events))
            }
            "bind_catalog_slots" | "upsert_character_identity" => {
                if !principal.is_host() {
                    return Err(Reject::new(
                        RejectCode::NotAuthorized,
                        "principal.role",
                        self.revision,
                        false,
                    ));
                }
                let slice = if canonical == "bind_catalog_slots" {
                    "catalog"
                } else {
                    "character_identity"
                };
                Ok((
                    vec![TxOp {
                        slice: slice.into(),
                        kind: canonical.into(),
                        payload: cmd.body.clone(),
                    }],
                    vec![slice.into()],
                    vec![canonical.into()],
                ))
            }
            "degrade_equipment" => {
                let slot_key = cmd
                    .body
                    .get("slot_key")
                    .or_else(|| cmd.body.get("slot"))
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.slot_key",
                            self.revision,
                            false,
                        )
                    })?;
                let wear_delta = cmd
                    .body
                    .get("wear_delta")
                    .and_then(Value::as_f64)
                    .filter(|v| v.is_finite() && *v >= 0.0)
                    .unwrap_or(0.015);
                Ok((
                    vec![TxOp {
                        slice: "status".to_string(),
                        kind: "degrade_equipment".to_string(),
                        payload: json!({
                            "slot_key": slot_key.trim().to_ascii_lowercase(),
                            "wear_delta": wear_delta,
                        }),
                    }],
                    vec![format!("status:equipment:{}", slot_key.trim().to_ascii_lowercase())],
                    vec!["equipment_degraded".to_string()],
                ))
            }
            "repair_equipment" => {
                let slot_key = cmd
                    .body
                    .get("slot_key")
                    .or_else(|| cmd.body.get("slot"))
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.slot_key",
                            self.revision,
                            false,
                        )
                    })?;
                let restore_delta = cmd
                    .body
                    .get("restore_delta")
                    .and_then(Value::as_f64)
                    .filter(|v| v.is_finite() && *v >= 0.0)
                    .unwrap_or(1.0);
                let norm_slot = slot_key.trim().to_ascii_lowercase();
                Ok((
                    vec![TxOp {
                        slice: "status".to_string(),
                        kind: "repair_equipment".to_string(),
                        payload: json!({
                            "slot_key": norm_slot,
                            "restore_delta": restore_delta,
                        }),
                    }],
                    vec![format!("status:equipment:{norm_slot}")],
                    vec!["equipment_repaired".to_string()],
                ))
            }
            "apply_status" | "trigger_buff" => {
                let entity_id = cmd
                    .body
                    .get("entity_id")
                    .and_then(Value::as_u64)
                    .unwrap_or(1);
                let raw_status_id = cmd
                    .body
                    .get("status_id")
                    .or_else(|| cmd.body.get("buff_id"))
                    .or_else(|| cmd.body.get("status"))
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.status_id",
                            self.revision,
                            false,
                        )
                    })?;
                let status_id = normalize_status_id(raw_status_id);
                if !self.status_registry.contains(&status_id) {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        "body.status_id",
                        self.revision,
                        false,
                    ));
                }
                if let Some(p) = cmd.body.get("potency") {
                    let Some(pf) = p.as_f64() else {
                        return Err(Reject::new(
                            RejectCode::InvalidSchema,
                            "body.potency",
                            self.revision,
                            false,
                        ));
                    };
                    if !pf.is_finite() || pf < 0.0 {
                        return Err(Reject::new(
                            RejectCode::InvalidSchema,
                            "body.potency",
                            self.revision,
                            false,
                        ));
                    }
                }
                let mut payload = cmd.body.clone();
                if let Value::Object(ref mut m) = payload {
                    m.entry("entity_id".to_string())
                        .or_insert_with(|| Value::from(entity_id));
                    m.insert("status_id".to_string(), Value::String(status_id));
                }
                Ok((
                    vec![TxOp {
                        slice: "status".to_string(),
                        kind: "apply_status".to_string(),
                        payload,
                    }],
                    vec![format!("status:entity:{entity_id}")],
                    vec!["status_applied".to_string()],
                ))
            }
            "step" => {
                let dt_ms = cmd
                    .body
                    .get("dt_ms")
                    .and_then(Value::as_u64)
                    .and_then(|v| u32::try_from(v).ok())
                    .filter(|v| *v > 0)
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.dt_ms", self.revision, false)
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "clock".to_string(),
                        kind: "step".to_string(),
                        payload: json!({ "dt_ms": dt_ms }),
                    }],
                    Vec::new(),
                    vec!["clock_stepped".to_string()],
                ))
            }
            "record_dining" => {
                let serving_id = cmd
                    .body
                    .get("serving_id")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.serving_id",
                            self.revision,
                            false,
                        )
                    })?;
                let _ = cmd
                    .body
                    .get("source")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.source",
                            self.revision,
                            false,
                        )
                    })?;
                let _ = cmd
                    .body
                    .get("payload_digest")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.payload_digest",
                            self.revision,
                            false,
                        )
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "dining".to_string(),
                        kind: "record_dining".to_string(),
                        payload: json!({
                            "command_id": cmd.command_id,
                            "serving_id": serving_id,
                            "source": cmd.body.get("source").cloned().unwrap_or(Value::Null),
                            "payload_digest": cmd.body.get("payload_digest").cloned().unwrap_or(Value::Null),
                            "applied_dish_count": cmd.body.get("applied_dish_count").and_then(Value::as_u64).unwrap_or(1),
                            "entity_id": cmd.body.get("entity_id").and_then(Value::as_u64).unwrap_or(1),
                            "dish_id": cmd.body.get("dish_id").or_else(|| cmd.body.get("meal_id")).cloned().unwrap_or(Value::Null),
                            "buff_id": cmd.body.get("buff_id").cloned().unwrap_or(Value::Null),
                            "buff_ids": cmd.body.get("buff_ids").cloned().unwrap_or(Value::Null),
                            "duration_ticks": cmd.body.get("duration_ticks").cloned().unwrap_or(Value::Null),
                            "potency": cmd.body.get("potency").cloned().unwrap_or(Value::Null),
                        }),
                    }],
                    vec![format!("dining:{serving_id}")],
                    vec!["dining_recorded".to_string()],
                ))
            }
            "accept_quest" => {
                let quest_id = cmd
                    .body
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.quest_id",
                            self.revision,
                            false,
                        )
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "quest".to_string(),
                        kind: "accept_quest".to_string(),
                        payload: json!({ "quest_id": quest_id }),
                    }],
                    vec![format!("quest:{quest_id}")],
                    vec!["quest_accepted".to_string()],
                ))
            }
            "trigger_quest_event" => {
                let target = cmd
                    .body
                    .get("target")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.target", self.revision, false)
                    })?;
                if cmd.body.get("kind").is_none() {
                    return Err(Reject::new(
                        RejectCode::InvalidSchema,
                        "body.kind",
                        self.revision,
                        false,
                    ));
                }
                Ok((
                    vec![TxOp {
                        slice: "quest".to_string(),
                        kind: "trigger_quest_event".to_string(),
                        payload: cmd.body.clone(),
                    }],
                    vec![format!("quest_trigger:{target}")],
                    vec!["quest_event_triggered".to_string()],
                ))
            }
            "complete_quest" | "turn_in_quest" => {
                let quest_id = cmd
                    .body
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.quest_id",
                            self.revision,
                            false,
                        )
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "quest".to_string(),
                        kind: "turn_in_quest".to_string(),
                        payload: cmd.body.clone(),
                    }],
                    vec![format!("quest:{quest_id}")],
                    vec!["quest_turned_in".to_string()],
                ))
            }
            "append_delta" => {
                let op: RegionDeltaOp = serde_json::from_value(cmd.body.clone()).map_err(|_| {
                    Reject::new(
                        RejectCode::InvalidSchema,
                        "body.region_delta_op",
                        self.revision,
                        false,
                    )
                })?;
                if let Err(err) = validate_public_op(&op) {
                    let code = match err {
                        crate::world_delta::DeltaError::GuestAuthorityRejected { .. } => {
                            RejectCode::NotAuthorized
                        }
                        _ => RejectCode::InvalidSchema,
                    };
                    return Err(Reject::new(
                        code,
                        "body.region_delta_op",
                        self.revision,
                        false,
                    ));
                }
                Ok((
                    vec![TxOp {
                        slice: "world_delta".to_string(),
                        kind: "append_delta".to_string(),
                        payload: cmd.body.clone(),
                    }],
                    vec![format!("region:{}", op.region_id)],
                    vec!["region_delta_appended".to_string()],
                ))
            }
            "long_rest" => {
                let region_id = cmd
                    .body
                    .get("region_id")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.region_id",
                            self.revision,
                            false,
                        )
                    })?;
                let days = cmd
                    .body
                    .get("days")
                    .and_then(Value::as_u64)
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.days", self.revision, false)
                    })?;
                Ok((
                    vec![TxOp {
                        slice: "dormant".to_string(),
                        kind: "long_rest".to_string(),
                        payload: json!({ "region_id": region_id, "days": days }),
                    }],
                    vec![format!("region:{region_id}")],
                    vec!["long_rest_applied".to_string()],
                ))
            }
            "fluid_scoop" | "bucket_scoop" | "fluid_pour" | "bucket_pour" | "fluid_fill"
            | "fluid_drain" => {
                let mut payload = cmd.body.clone();
                if cmd.kind == "collect_water" {
                    if let Value::Object(ref mut m) = payload {
                        m.insert("_alias".to_string(), Value::String("collect_water".to_string()));
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "fluid".to_string(),
                        kind: canonical.to_string(),
                        payload,
                    }],
                    vec!["fluid_ledger".to_string()],
                    vec![canonical.to_string()],
                ))
            }
            "cast_spell"
            | "hydro_spell"
            | "fire_spell"
            | "ice_spell"
            | "frost_spell"
            | "lightning_spell"
            | "arcane_spell"
            | "earth_spell"
            | "nature_spell"
            | "heal_spell"
            | "shadow_spell"
            | "holy_spell" => Ok((
                vec![TxOp {
                    slice: "magic".to_string(),
                    kind: canonical.to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["magic_chemistry".to_string()],
                vec!["spell_cast".to_string()],
            )),
            "combat_start" | "combat_attack" | "combat_action" | "combat_switch_mode" => {
                let mut payload = cmd.body.clone();
                if let Value::Object(ref mut m) = payload {
                    if cmd.kind == "toggle_combat_mode" && !m.contains_key("mode") {
                        if let Some(tb) = m.get("turn_based").and_then(Value::as_bool) {
                            m.insert(
                                "mode".to_string(),
                                Value::String(if tb { "turn_based" } else { "realtime" }.to_string()),
                            );
                        }
                    } else if cmd.kind == "player_attack" {
                        if !m.contains_key("base_damage") {
                            if let Some(dmg) = m.get("damage").cloned() {
                                m.insert("base_damage".to_string(), dmg);
                            }
                        }
                        if !m.contains_key("skill_id") && !m.contains_key("skill") {
                            if let Some(wep) = m.get("weapon").cloned() {
                                m.insert("skill_id".to_string(), wep);
                            }
                        }
                    } else if cmd.kind == "player_guard" && !m.contains_key("action") {
                        m.insert("action".to_string(), Value::String("guard".to_string()));
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "combat".to_string(),
                        kind: canonical.to_string(),
                        payload,
                    }],
                    vec!["combat".to_string()],
                    vec![canonical.to_string()],
                ))
            }
            "trade_buy" | "trade_sell" | "craft_item" => {
                let mut payload = cmd.body.clone();
                if let Value::Object(ref mut m) = payload {
                    if cmd.kind == "trade_flour" {
                        m.entry("item_id".to_string())
                            .or_insert_with(|| Value::String("milled_flour".to_string()));
                        m.insert("_alias".to_string(), Value::String("trade_flour".to_string()));
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "economy".to_string(),
                        kind: canonical.to_string(),
                        payload,
                    }],
                    vec!["economy".to_string()],
                    vec![canonical.to_string()],
                ))
            }
            "waterwheel_sync" | "mill_sync" | "set_sluice_gate" | "schedule_mill_work" => {
                let mut payload = cmd.body.clone();
                if let Value::Object(ref mut m) = payload {
                    if cmd.kind == "set_sluice" && !m.contains_key("opening01") {
                        if let Some(open) = m.get("open").and_then(Value::as_bool) {
                            m.insert(
                                "opening01".to_string(),
                                Value::from(if open { 1.0 } else { 0.0 }),
                            );
                        }
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "hydro".to_string(),
                        kind: canonical.to_string(),
                        payload,
                    }],
                    vec!["hydro_mill".to_string()],
                    vec![canonical.to_string()],
                ))
            }
            "set_weather" => Ok((
                vec![TxOp {
                    slice: "weather".to_string(),
                    kind: "set_weather".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["weather".to_string()],
                vec!["weather_changed".to_string()],
            )),
            "interact_door" | "interact_chest" | "interact_object" => {
                let mut payload = cmd.body.clone();
                if cmd.kind == "npc_interact" {
                    if let Value::Object(ref mut m) = payload {
                        m.insert("_alias".to_string(), Value::String("npc_interact".to_string()));
                    }
                }
                Ok((
                    vec![TxOp {
                        slice: "world_object".to_string(),
                        kind: canonical.to_string(),
                        payload,
                    }],
                    vec!["world_object".to_string()],
                    vec![canonical.to_string()],
                ))
            }
            "give_gift" | "spread_rumor" => Ok((
                vec![TxOp {
                    slice: "npc_social".to_string(),
                    kind: canonical.to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["npc_social".to_string()],
                vec![canonical.to_string()],
            )),
            "apply_fracture" => Ok((
                vec![TxOp {
                    slice: "fracture".to_string(),
                    kind: "apply_fracture".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["fracture".to_string()],
                vec!["fracture_applied".to_string()],
            )),
            "grant_evolution_name" | "grant_naming_authority" => Ok((
                vec![TxOp {
                    slice: "evolution".to_string(),
                    kind: canonical.to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["evolution".to_string()],
                vec![canonical.to_string()],
            )),
            "fast_travel" => Ok((
                vec![TxOp {
                    slice: "travel".to_string(),
                    kind: "fast_travel".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["world_tags".to_string()],
                vec!["fast_travel".to_string()],
            )),
            "advance_time_of_day" => Ok((
                vec![TxOp {
                    slice: "clock".to_string(),
                    kind: "advance_time_of_day".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["clock".to_string()],
                vec!["time_advanced".to_string()],
            )),
            "set_creature_hp" => Ok((
                vec![TxOp {
                    slice: "ecology".to_string(),
                    kind: "set_creature_hp".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["ecology".to_string()],
                vec!["creature_hp_updated".to_string()],
            )),
            "learn_profession" => Ok((
                vec![TxOp {
                    slice: "profession".to_string(),
                    kind: "learn_profession".to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["profession".to_string()],
                vec!["profession_learned".to_string()],
            )),
            "set_metric" | "set_tag" => Ok((
                vec![TxOp {
                    slice: "world_state".to_string(),
                    kind: canonical.to_string(),
                    payload: cmd.body.clone(),
                }],
                vec!["world_state".to_string()],
                vec![canonical.to_string()],
            )),
            "npc_intent" | "world_gen_query" | "world_patch" | "noop" => Ok((
                vec![TxOp {
                    slice: "event".to_string(),
                    kind: canonical.to_string(),
                    payload: cmd.body.clone(),
                }],
                Vec::new(),
                vec![canonical.to_string()],
            )),
            "query_summary" => Ok((
                vec![TxOp {
                    slice: "session".to_string(),
                    kind: "query_summary".to_string(),
                    payload: json!({ "actor_id": principal.actor_id }),
                }],
                Vec::new(),
                vec!["summary_queried".to_string()],
            )),
            "atomic_multi_step_test" => {
                let fail_after = cmd
                    .body
                    .get("fail_after_status")
                    .and_then(Value::as_bool)
                    .unwrap_or(false);
                let mut ops = vec![TxOp {
                    slice: "status".to_string(),
                    kind: "apply_status".to_string(),
                    payload: cmd.body.clone(),
                }];
                if fail_after {
                    ops.push(TxOp {
                        slice: "test".to_string(),
                        kind: "inject_failure".to_string(),
                        payload: Value::Null,
                    });
                }
                Ok((ops, Vec::new(), vec!["multi_step".to_string()]))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "command.kind",
                self.revision,
                false,
            )),
        }
    }

    fn apply_tx_op(
        &mut self,
        op: &TxOp,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        match (op.slice.as_str(), op.kind.as_str()) {
            ("catalog", "bind_catalog_slots") => {
                let incoming = serde_json::from_value(op.payload.clone()).map_err(|_| {
                    Reject::new(RejectCode::InvalidSchema, "body.catalog", before_rev, false)
                })?;
                let catalog = self.catalog.get_or_insert_with(CatalogContinuity::default);
                catalog.advance(incoming).map_err(|err| {
                    Reject::new(
                        RejectCode::PayloadConflict,
                        err.to_string(),
                        before_rev,
                        false,
                    )
                })?;
                Ok((
                    json!({"catalog_generation": catalog.catalog_generation}),
                    None,
                ))
            }
            ("character_identity", "upsert_character_identity") => {
                let record: CharacterRecord =
                    serde_json::from_value(op.payload.clone()).map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.character_record",
                            before_rev,
                            false,
                        )
                    })?;
                let store = self.character_identity.get_or_insert_with(|| {
                    CharacterIdentityStore::new(
                        "default",
                        self.world_seed.to_string(),
                        "2026.12.22-v2",
                    )
                });
                if let Some(old) = store.get(&record.stable_id) {
                    if (record.appearance_revision < old.appearance_revision
                        || record.loadout_revision < old.loadout_revision)
                        || (record.appearance_revision == old.appearance_revision
                            && record.appearance_recipe != old.appearance_recipe)
                        || (record.loadout_revision == old.loadout_revision
                            && record.loadout_state != old.loadout_state)
                    {
                        return Err(Reject::new(
                            RejectCode::StaleRevision,
                            "body.character_record",
                            before_rev,
                            false,
                        ));
                    }
                }
                let actor_id = record.stable_id.clone();
                store.upsert_record(record).map_err(|err| {
                    Reject::new(
                        RejectCode::InvalidSchema,
                        err.to_string(),
                        before_rev,
                        false,
                    )
                })?;
                let appearance = store
                    .get(&actor_id)
                    .expect("record was inserted")
                    .public_appearance_state(&store.catalog_version);
                let value = json!(appearance);
                let patch = DeltaPatch {
                    domain: "character_identity".into(),
                    key: actor_id,
                    value_json: value.to_string(),
                    audience: Audience::Public,
                };
                Ok((value, Some(patch)))
            }
            ("status", "degrade_equipment") => {
                let slot_key = op
                    .payload
                    .get("slot_key")
                    .and_then(Value::as_str)
                    .unwrap_or("weapon");
                let wear_delta = op
                    .payload
                    .get("wear_delta")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(0.015);
                let remaining = self.status_store.degrade_equipment(slot_key, wear_delta);
                let val = json!({
                    "slot_key": slot_key,
                    "durability_01": remaining,
                    "wear_01": 1.0 - remaining,
                });
                let patch = DeltaPatch {
                    domain: "status".to_string(),
                    key: format!("equipment:{slot_key}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("status", "repair_equipment") => {
                let slot_key = op
                    .payload
                    .get("slot_key")
                    .and_then(Value::as_str)
                    .unwrap_or("weapon");
                let restore_delta = op
                    .payload
                    .get("restore_delta")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(1.0);
                let remaining = self.status_store.repair_equipment(slot_key, restore_delta);
                let val = json!({
                    "slot_key": slot_key,
                    "durability_01": remaining,
                    "wear_01": 1.0 - remaining,
                });
                let patch = DeltaPatch {
                    domain: "status".to_string(),
                    key: format!("equipment:{slot_key}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("status", "apply_status") => {
                let entity_id = op
                    .payload
                    .get("entity_id")
                    .and_then(Value::as_u64)
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.entity_id",
                            before_rev,
                            false,
                        )
                    })?;
                let status_id = op
                    .payload
                    .get("status_id")
                    .and_then(Value::as_str)
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.status_id",
                            before_rev,
                            false,
                        )
                    })?;
                let duration_ticks = op.payload.get("duration_ticks").and_then(Value::as_u64);
                let potency = op
                    .payload
                    .get("potency")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(1.0);
                let source_key = op
                    .payload
                    .get("source_key")
                    .and_then(Value::as_str)
                    .map(str::to_string);
                let target = TargetRef::Entity(EntityId(entity_id));
                let outcome = self
                    .status_store
                    .apply_with_source(
                        &self.status_registry,
                        target,
                        status_id,
                        self.clock.tick,
                        duration_ticks,
                        potency,
                        None,
                        source_key,
                    )
                    .map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.status_id",
                            before_rev,
                            false,
                        )
                    })?;
                let outcome_val = serde_json::to_value(&outcome).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "status".to_string(),
                    key: format!("entity:{entity_id}:{status_id}"),
                    value_json: outcome_val.to_string(),
                    audience: Audience::Public,
                };
                Ok((outcome_val, Some(patch)))
            }
            ("clock", "step") => {
                let dt_ms = op
                    .payload
                    .get("dt_ms")
                    .and_then(Value::as_u64)
                    .and_then(|v| u32::try_from(v).ok())
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.dt_ms",
                            before_rev,
                            false,
                        )
                    })?;
                let report = self.try_step(dt_ms)?;
                let val = json!({
                    "tick": report.tick,
                    "day": self.clock.day,
                    "ticks_advanced": report.ticks_advanced,
                });
                let patch = DeltaPatch {
                    domain: "clock".to_string(),
                    key: "tick".to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("clock", "advance_time_of_day") => {
                self.apply_time_advance_op(&op.payload, before_rev)
            }
            ("dining", "record_dining") => {
                let serving_id = op
                    .payload
                    .get("serving_id")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_string();
                let source = op
                    .payload
                    .get("source")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_string();
                let applied_dish_count = op
                    .payload
                    .get("applied_dish_count")
                    .and_then(Value::as_u64)
                    .and_then(|v| u32::try_from(v).ok())
                    .unwrap_or(1);
                let receipt = DiningReceipt {
                    command_id: op
                        .payload
                        .get("command_id")
                        .and_then(Value::as_str)
                        .unwrap_or_default()
                        .to_string(),
                    serving_id: serving_id.clone(),
                    source: source.clone(),
                    payload_digest: op
                        .payload
                        .get("payload_digest")
                        .and_then(Value::as_str)
                        .unwrap_or_default()
                        .to_string(),
                    recorded_tick: self.clock.tick,
                    applied_dish_count,
                };
                let outcome = self
                    .dining_receipts
                    .record_or_replay(receipt)
                    .map_err(|_| {
                        Reject::new(
                            RejectCode::PayloadConflict,
                            "dining.receipt",
                            before_rev,
                            false,
                        )
                    })?;

                // Wire newly recorded meals directly into universal StatusStore with real duration,
                // stacking, stat mods, and decay (replays are strictly idempotent no-ops).
                if matches!(outcome, DiningReplayOutcome::Recorded(_)) {
                    let entity_id = op
                        .payload
                        .get("entity_id")
                        .and_then(Value::as_u64)
                        .unwrap_or(1);
                    let duration_override =
                        op.payload.get("duration_ticks").and_then(Value::as_u64);
                    let potency = op
                        .payload
                        .get("potency")
                        .and_then(Value::as_f64)
                        .map(|v| v as f32)
                        .unwrap_or(1.0);
                    let dish_hint = op
                        .payload
                        .get("dish_id")
                        .and_then(Value::as_str)
                        .unwrap_or("");
                    let buffs_to_apply = resolve_dining_buff_ids(
                        op.payload.get("buff_id").and_then(Value::as_str),
                        op.payload.get("buff_ids").and_then(Value::as_array),
                        dish_hint,
                        &serving_id,
                        &source,
                    );
                    let target = TargetRef::Entity(EntityId(entity_id));
                    for status_id in buffs_to_apply {
                        if !self.status_registry.contains(&status_id) {
                            continue;
                        }
                        let stack_passes = if status_id == "well_fed" {
                            applied_dish_count.clamp(1, 3)
                        } else {
                            1
                        };
                        for _ in 0..stack_passes {
                            let _ = self.status_store.apply_with_source(
                                &self.status_registry,
                                target.clone(),
                                &status_id,
                                self.clock.tick,
                                duration_override,
                                potency,
                                None,
                                Some("dining:meal_buff".to_string()),
                            );
                        }
                    }
                }

                let val = serde_json::to_value(&outcome).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "dining".to_string(),
                    key: format!("serving:{serving_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("quest", "accept_quest") => {
                let quest_id = op
                    .payload
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.quest_id",
                            before_rev,
                            false,
                        )
                    })?;
                let node = self.quest_engine.accept_quest(quest_id).map_err(|_| {
                    Reject::new(
                        RejectCode::Unavailable,
                        "quest.accept_quest",
                        before_rev,
                        false,
                    )
                })?;
                let val = serde_json::to_value(&node).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "quest".to_string(),
                    key: quest_id.to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("quest", "trigger_quest_event") => {
                let kind: QuestTriggerKind = serde_json::from_value(
                    op.payload.get("kind").cloned().unwrap_or(Value::Null),
                )
                .map_err(|_| {
                    Reject::new(
                        RejectCode::InvalidSchema,
                        "op.payload.kind",
                        before_rev,
                        false,
                    )
                })?;
                let target = op
                    .payload
                    .get("target")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_string();
                let event = QuestTriggerEvent {
                    kind,
                    target,
                    tick: self.clock.tick,
                };
                let completed = self.quest_engine.consume_event(&event);
                let val = serde_json::to_value(&completed).unwrap_or(Value::Null);
                Ok((val, None))
            }
            ("quest", "turn_in_quest") => {
                let quest_id = op
                    .payload
                    .get("quest_id")
                    .and_then(Value::as_str)
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.quest_id",
                            before_rev,
                            false,
                        )
                    })?;
                let reward_coins = op
                    .payload
                    .get("reward_coins")
                    .and_then(Value::as_u64)
                    .unwrap_or(50);

                let quest = self
                    .quest_engine
                    .get_quest(quest_id)
                    .cloned()
                    .ok_or_else(|| {
                        Reject::new(RejectCode::Unavailable, "quest.not_found", before_rev, false)
                    })?;
                if quest.state == QuestState::Active {
                    let ev = QuestTriggerEvent {
                        kind: quest.trigger.clone(),
                        target: quest.trigger_target.clone(),
                        tick: self.clock.tick,
                    };
                    let _ = self.quest_engine.consume_event(&ev);
                }
                let updated = self
                    .quest_engine
                    .get_quest(quest_id)
                    .cloned()
                    .ok_or_else(|| {
                        Reject::new(RejectCode::Unavailable, "quest.not_found", before_rev, false)
                    })?;
                if updated.state != QuestState::Completed {
                    return Err(Reject::new(
                        RejectCode::Unavailable,
                        "quest.not_completed",
                        before_rev,
                        false,
                    ));
                }
                let granted = if self.claimed_quest_rewards.insert(quest_id.to_string()) {
                    self.player_coins = self.player_coins.saturating_add(reward_coins);
                    let quest_npc = op
                        .payload
                        .get("npc_id")
                        .and_then(Value::as_str)
                        .unwrap_or("npc_blacksmith_bren");
                    if let Some(npc) = self.npc_roster.get_mut(quest_npc) {
                        npc.quest_memory_count = npc.quest_memory_count.saturating_add(1);
                        npc.last_interaction_tick = self.clock.tick;
                    }
                    self.record_npc_player_memory(
                        quest_npc,
                        &format!("quest_completed:{quest_id}"),
                        0.22,
                        0.18,
                        Some(&format!("hero_completed_{quest_id}")),
                    );
                    reward_coins
                } else {
                    0
                };
                let val = json!({
                    "quest_id": quest_id,
                    "state": updated.state,
                    "reward_coins_granted": granted,
                    "player_coins": self.player_coins,
                });
                let patch = DeltaPatch {
                    domain: "quest".to_string(),
                    key: quest_id.to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("world_delta", "append_delta") => {
                let delta_op: RegionDeltaOp =
                    serde_json::from_value(op.payload.clone()).map_err(|_| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "op.payload.region_delta_op",
                            before_rev,
                            false,
                        )
                    })?;
                let anchor = self.region_deltas.append_op(delta_op).map_err(|_| {
                    Reject::new(
                        RejectCode::PayloadConflict,
                        "world_delta.append_op",
                        before_rev,
                        false,
                    )
                })?;
                let val = serde_json::to_value(&anchor).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "world_delta".to_string(),
                    key: anchor.region_id.clone(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("dormant", "long_rest") => {
                let region_id = op
                    .payload
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or_default();
                let days = op.payload.get("days").and_then(Value::as_u64).unwrap_or(0);
                let state = self.dormant_regions.on_long_rest(region_id, days).cloned();
                let val = serde_json::to_value(&state).unwrap_or(Value::Null);
                Ok((val, None))
            }
            ("fluid", kind) => self.apply_fluid_op(kind, &op.payload, before_rev),
            ("magic", kind) => self.apply_magic_op(kind, &op.payload, before_rev),
            ("combat", kind) => self.apply_combat_op(kind, &op.payload, before_rev),
            ("economy", kind) => self.apply_economy_op(kind, &op.payload, before_rev),
            ("hydro", kind) => self.apply_hydro_op(kind, &op.payload, before_rev),
            ("weather", "set_weather") => {
                let w = op
                    .payload
                    .get("weather")
                    .and_then(Value::as_str)
                    .unwrap_or("clear")
                    .trim()
                    .to_ascii_lowercase();
                if w == "auto" {
                    self.weather_override = None;
                } else {
                    self.weather_override = Some(w.clone());
                }
                let val = json!({
                    "weather": self.current_weather_label(),
                });
                let patch = DeltaPatch {
                    domain: "weather".to_string(),
                    key: "active".to_string(),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            ("world_object", kind) => self.apply_world_object_op(kind, &op.payload, before_rev),
            ("npc_social", kind) => self.apply_npc_social_op(kind, &op.payload, before_rev),
            ("fracture", "apply_fracture") => self.apply_fracture_op(&op.payload, before_rev),
            ("evolution", kind) => self.apply_evolution_op(kind, &op.payload, before_rev),
            ("travel", "fast_travel") => self.apply_fast_travel_op(&op.payload, before_rev),
            ("ecology", "set_creature_hp") => self.apply_creature_hp_op(&op.payload, before_rev),
            ("profession", "learn_profession") => {
                self.apply_profession_op(&op.payload, before_rev)
            }
            ("world_state", "set_metric") => {
                let key = op
                    .payload
                    .get("key")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.key", before_rev, false)
                    })?;
                let val_num = op
                    .payload
                    .get("value")
                    .and_then(Value::as_f64)
                    .filter(|v| v.is_finite())
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.value", before_rev, false)
                    })?;
                self.world_metrics.insert(key.to_string(), val_num);
                let out = json!({ "key": key, "value": val_num });
                Ok((
                    out.clone(),
                    Some(DeltaPatch {
                        domain: "world_metrics".to_string(),
                        key: key.to_string(),
                        value_json: out.to_string(),
                        audience: Audience::Public,
                    }),
                ))
            }
            ("world_state", "set_tag") => {
                let key = op
                    .payload
                    .get("key")
                    .and_then(Value::as_str)
                    .filter(|s| !s.trim().is_empty())
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.key", before_rev, false)
                    })?;
                let val_str = op
                    .payload
                    .get("value")
                    .and_then(Value::as_str)
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.value", before_rev, false)
                    })?;
                self.world_tags
                    .insert(key.to_string(), val_str.to_string());
                let out = json!({ "key": key, "value": val_str });
                Ok((
                    out.clone(),
                    Some(DeltaPatch {
                        domain: "world_tags".to_string(),
                        key: key.to_string(),
                        value_json: out.to_string(),
                        audience: Audience::Public,
                    }),
                ))
            }
            ("event", kind) => {
                let val = json!({
                    "kind": kind,
                    "tick": self.clock.tick,
                    "payload": op.payload,
                });
                Ok((val, None))
            }
            ("session", "query_summary") => {
                let val = json!({
                    "world_seed": self.world_seed,
                    "tick": self.clock.tick,
                    "revision": self.revision,
                    "active_statuses": self.status_store.len(),
                });
                Ok((val, None))
            }
            ("test", "inject_failure") => Err(Reject::new(
                RejectCode::Unavailable,
                "tx.injected_failure",
                before_rev,
                true,
            )),
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "op.kind",
                before_rev,
                false,
            )),
        }
    }

    fn apply_fluid_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let liters = payload
            .get("liters")
            .and_then(Value::as_f64)
            .unwrap_or(5.0);
        match kind {
            "fluid_scoop" | "bucket_scoop" => {
                let raw_from = payload
                    .get("from_id")
                    .or_else(|| payload.get("from"))
                    .or_else(|| payload.get("source"))
                    .and_then(Value::as_str)
                    .unwrap_or("canal_basin");
                let is_collect_alias =
                    payload.get("_alias").and_then(Value::as_str) == Some("collect_water");
                let from_id = if self.fluid_ledger.get_container(raw_from).is_some() {
                    if is_collect_alias
                        && self
                            .fluid_ledger
                            .get_container(raw_from)
                            .is_some_and(|c| c.volume_liters <= 1e-6)
                        && self.fluid_ledger.get_container("canal_basin").is_some()
                    {
                        "canal_basin"
                    } else {
                        raw_from
                    }
                } else if is_collect_alias {
                    if raw_from.contains("trough")
                        && self
                            .fluid_ledger
                            .get_container("quench_trough")
                            .is_some_and(|c| c.volume_liters > 1e-6)
                    {
                        "quench_trough"
                    } else if self.fluid_ledger.get_container("canal_basin").is_some() {
                        "canal_basin"
                    } else {
                        raw_from
                    }
                } else {
                    raw_from
                };
                let to_id = payload
                    .get("to_id")
                    .or_else(|| payload.get("to"))
                    .or_else(|| payload.get("target"))
                    .and_then(Value::as_str)
                    .unwrap_or("player_bucket");
                let out = self
                    .fluid_ledger
                    .scoop(from_id, to_id, liters)
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "fluid.scoop", before_rev, false)
                    })?;
                self.sync_water_budget_with_fluid_ledger();
                let val = json!({
                    "from_id": from_id,
                    "to_id": to_id,
                    "moved_liters": out.accepted_by_target_liters,
                    "conservation_error": self.fluid_ledger.mass_conservation_error(),
                    "water_budget_error_mg": self.water_budget.conservation_error_mg(),
                });
                Ok((
                    val.clone(),
                    Some(DeltaPatch {
                        domain: "fluid".to_string(),
                        key: format!("scoop:{from_id}:{to_id}"),
                        value_json: val.to_string(),
                        audience: Audience::Public,
                    }),
                ))
            }
            "fluid_pour" | "bucket_pour" => {
                let from_id = payload
                    .get("from_id")
                    .or_else(|| payload.get("from"))
                    .and_then(Value::as_str)
                    .unwrap_or("player_bucket");
                let to_id = payload
                    .get("to_id")
                    .or_else(|| payload.get("to"))
                    .and_then(Value::as_str)
                    .unwrap_or("quench_trough");
                let out = self
                    .fluid_ledger
                    .pour(from_id, to_id, liters)
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "fluid.pour", before_rev, false)
                    })?;
                self.sync_water_budget_with_fluid_ledger();
                let (quenched_fire_cells, steam_evap_mg) = if out.accepted_by_target_liters > 0.0
                    && !self.fire_front.frontier_current().is_empty()
                {
                    self.douse_active_fire_front(out.accepted_by_target_liters)
                } else {
                    (0, 0.0)
                };
                let val = json!({
                    "from_id": from_id,
                    "to_id": to_id,
                    "accepted_liters": out.accepted_by_target_liters,
                    "overflow_liters": out.overflow_liters,
                    "conservation_error": self.fluid_ledger.mass_conservation_error(),
                    "water_budget_error_mg": self.water_budget.conservation_error_mg(),
                    "quenched_fire_cells": quenched_fire_cells,
                    "steam_evaporated_mg": steam_evap_mg,
                    "steam_cloud_count": self.steam_cloud_count,
                });
                Ok((
                    val.clone(),
                    Some(DeltaPatch {
                        domain: "fluid".to_string(),
                        key: format!("pour:{from_id}:{to_id}"),
                        value_json: val.to_string(),
                        audience: Audience::Public,
                    }),
                ))
            }
            "fluid_fill" => {
                let container_id = payload
                    .get("container_id")
                    .and_then(Value::as_str)
                    .unwrap_or("canal_basin");
                let fluid_kind = payload
                    .get("fluid_kind")
                    .and_then(Value::as_str)
                    .map(parse_fluid_kind)
                    .unwrap_or(FluidKind::Water);
                let out = self
                    .fluid_ledger
                    .fill(container_id, liters, fluid_kind)
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "fluid.fill", before_rev, false)
                    })?;
                self.sync_water_budget_with_fluid_ledger();
                let val = json!({
                    "container_id": container_id,
                    "accepted_liters": out.accepted_liters,
                    "overflow_liters": out.overflow_liters,
                });
                Ok((val, None))
            }
            "fluid_drain" => {
                let container_id = payload
                    .get("container_id")
                    .and_then(Value::as_str)
                    .unwrap_or("canal_basin");
                let drained = self
                    .fluid_ledger
                    .drain(container_id, liters)
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "fluid.drain", before_rev, false)
                    })?;
                self.sync_water_budget_with_fluid_ledger();
                let val = json!({
                    "container_id": container_id,
                    "drained_liters": drained,
                });
                Ok((val, None))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "fluid.kind",
                before_rev,
                false,
            )),
        }
    }

    fn apply_magic_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let element = match kind {
            "hydro_spell" => "hydro",
            "fire_spell" => "fire",
            "ice_spell" => "ice",
            "frost_spell" => "frost",
            "lightning_spell" => "lightning",
            "arcane_spell" => "arcane",
            "earth_spell" => "earth",
            "nature_spell" | "heal_spell" => "nature",
            "shadow_spell" => "shadow",
            "holy_spell" => "holy",
            _ => payload
                .get("school")
                .or_else(|| payload.get("element"))
                .or_else(|| payload.get("spell_kind"))
                .and_then(Value::as_str)
                .unwrap_or("hydro"),
        };
        let school_meta = resolve_canonical_spell_school(
            element,
            payload.get("delivery_shape").and_then(Value::as_str),
        );
        let node_id = payload
            .get("node_id")
            .and_then(Value::as_str)
            .unwrap_or("hearth_brazier_01");
        let container_id = payload
            .get("container_id")
            .and_then(Value::as_str)
            .unwrap_or("quench_trough");
        let entity_id = payload.get("entity_id").and_then(Value::as_u64);
        let liters = payload.get("liters").and_then(Value::as_f64).unwrap_or(4.0);
        let mana_cost = payload
            .get("mana_cost")
            .and_then(Value::as_f64)
            .unwrap_or(5.0) as f32;
        if mana_cost > 0.0 && self.hydro_caster.mana < mana_cost {
            return Err(Reject::new(
                RejectCode::BudgetExceeded,
                "magic.mana",
                before_rev,
                true,
            ));
        }
        self.hydro_caster.mana = (self.hydro_caster.mana - mana_cost.max(0.0)).max(0.0);
        self.hydro_caster.active_cast_seq = self.hydro_caster.active_cast_seq.saturating_add(1);

        let reaction_events;
        let mut phase_liters = 0.0_f64;
        let mut seeded_fire_cells: Vec<u64> = Vec::new();
        let mut quenched_fire_cells: usize = 0;
        let mut steam_evap_mg = 0.0_f64;
        let mut healing_applied = 0.0_f32;
        let mut applied_school_status: Option<&'static str> = None;

        match school_meta.school {
            "fire" => {
                let heat = payload
                    .get("temp_c")
                    .and_then(Value::as_f64)
                    .unwrap_or(460.0) as f32;
                reaction_events =
                    self.chemistry_world
                        .apply_fire(node_id, heat, &self.semantic_materials);
                let base_cell_id = payload
                    .get("fire_cell_id")
                    .and_then(Value::as_u64)
                    .unwrap_or_else(|| 1000 + self.hydro_caster.active_cast_seq * 10);
                seeded_fire_cells = self.seed_fire_front_patch(base_cell_id, heat);
                if let Ok(thawed) = self.fluid_ledger.thaw(container_id, liters) {
                    phase_liters = thawed;
                    self.sync_water_budget_with_fluid_ledger();
                }
                if let Some(eid) = entity_id {
                    let _ = self.status_store.apply(
                        &self.status_registry,
                        TargetRef::Entity(EntityId(eid)),
                        "burning",
                        self.clock.tick,
                        Some(80),
                        1.0,
                        None,
                    );
                    applied_school_status = Some("burning");
                }
            }
            "frost" => {
                if let Ok(frozen) = self.fluid_ledger.freeze(container_id, liters) {
                    phase_liters = frozen;
                    self.sync_water_budget_with_fluid_ledger();
                }
                reaction_events = self.chemistry_world.apply_water(
                    node_id,
                    0.5,
                    -10.0,
                    &self.semantic_materials,
                );
                if let Some(eid) = entity_id {
                    let _ = self.status_store.apply(
                        &self.status_registry,
                        TargetRef::Entity(EntityId(eid)),
                        "frozen",
                        self.clock.tick,
                        Some(60),
                        1.0,
                        None,
                    );
                    applied_school_status = Some("frozen");
                }
            }
            "water" => {
                // Hydro / water spell: draw mass-conserving water if source/target specified,
                // wet chemistry node, and actively douse burning fire_front cells into steam!
                if let (Some(src), Some(dst)) = (
                    payload.get("source_container").and_then(Value::as_str),
                    payload.get("target_container").and_then(Value::as_str),
                ) {
                    let out = self
                        .fluid_ledger
                        .pour(src, dst, liters)
                        .map_err(|_| {
                            Reject::new(RejectCode::Unavailable, "magic.hydro_transfer", before_rev, false)
                        })?;
                    phase_liters = out.accepted_by_target_liters;
                    self.sync_water_budget_with_fluid_ledger();
                }
                reaction_events = self.chemistry_world.apply_water(
                    node_id,
                    0.8,
                    15.0,
                    &self.semantic_materials,
                );
                for cev in &reaction_events {
                    if matches!(cev, crate::chemistry::ChemistryEvent::ExtinguishedWithSteam { .. }) {
                        self.steam_cloud_count = self.steam_cloud_count.saturating_add(1);
                    }
                }
                if !self.fire_front.frontier_current().is_empty() {
                    let (q, evap) = self.douse_active_fire_front(liters);
                    quenched_fire_cells = q;
                    steam_evap_mg = evap;
                }
                if let Some(eid) = entity_id {
                    let _ = self.status_store.apply(
                        &self.status_registry,
                        TargetRef::Entity(EntityId(eid)),
                        "wet",
                        self.clock.tick,
                        Some(100),
                        1.0,
                        None,
                    );
                    applied_school_status = Some("wet");
                }
            }
            "lightning" => {
                reaction_events = Vec::new();
                if let Some(eid) = entity_id {
                    if self.status_registry.contains("shocked") {
                        let _ = self.status_store.apply(
                            &self.status_registry,
                            TargetRef::Entity(EntityId(eid)),
                            "shocked",
                            self.clock.tick,
                            Some(50),
                            1.0,
                            None,
                        );
                    }
                    applied_school_status = Some("shocked");
                }
            }
            "arcane" => {
                reaction_events = Vec::new();
                applied_school_status = Some("arcane_resonance");
            }
            "earth" => {
                reaction_events = Vec::new();
                applied_school_status = Some("staggered");
            }
            "nature" => {
                reaction_events = Vec::new();
                healing_applied = payload
                    .get("heal_amount")
                    .and_then(Value::as_f64)
                    .unwrap_or(18.0) as f32;
                if let Some(eid) = entity_id {
                    if self.status_registry.contains("well_fed") {
                        let _ = self.status_store.apply(
                            &self.status_registry,
                            TargetRef::Entity(EntityId(eid)),
                            "well_fed",
                            self.clock.tick,
                            Some(80),
                            1.0,
                            None,
                        );
                    }
                }
                applied_school_status = Some("rejuvenating");
            }
            "shadow" => {
                reaction_events = Vec::new();
                applied_school_status = Some("cursed");
            }
            "holy" => {
                reaction_events = Vec::new();
                healing_applied = payload
                    .get("heal_amount")
                    .and_then(Value::as_f64)
                    .unwrap_or(8.0) as f32;
                applied_school_status = Some("sanctified");
            }
            _ => {
                reaction_events = Vec::new();
            }
        }

        // Optional heavy-impact structural fracture on high-energy spells.
        let fracture_val = if payload
            .get("heavy_impact")
            .and_then(Value::as_bool)
            .unwrap_or(false)
            || payload.get("fracture_revision").is_some()
        {
            let mut frac_payload = payload.clone();
            if let Value::Object(ref mut m) = frac_payload {
                if let Some(frev) = m.get("fracture_revision").cloned() {
                    m.insert("edit_revision".to_string(), frev);
                }
            }
            Some(self.apply_fracture_op(&frac_payload, before_rev)?.0)
        } else {
            None
        };

        let val = json!({
            "element": element,
            "school": school_meta.school,
            "vfx_school": school_meta.school,
            "delivery_shape": school_meta.delivery_shape,
            "stage_cues": {
                "charge": "spell_sigil",
                "delivery": school_meta.delivery_shape,
                "detonation": school_meta.detonation_shape,
            },
            "cast_seq": self.hydro_caster.active_cast_seq,
            "healing_applied": healing_applied,
            "applied_school_status": applied_school_status,
            "node_id": node_id,
            "container_id": container_id,
            "phase_or_transfer_liters": phase_liters,
            "remaining_mana": self.hydro_caster.mana,
            "chemistry_events": reaction_events,
            "seeded_fire_cells": seeded_fire_cells,
            "active_fire_cell_count": self.fire_front.frontier_current().len(),
            "quenched_fire_cells": quenched_fire_cells,
            "steam_evaporated_mg": steam_evap_mg,
            "steam_cloud_count": self.steam_cloud_count,
            "fracture": fracture_val,
        });
        let patch = DeltaPatch {
            domain: "magic".to_string(),
            key: format!("cast:{}", self.hydro_caster.active_cast_seq),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn apply_combat_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        match kind {
            "combat_switch_mode" => {
                let mode_str = payload
                    .get("mode")
                    .and_then(Value::as_str)
                    .unwrap_or("toggle");
                let new_mode = match mode_str {
                    "realtime" => {
                        self.combat.set_mode(CombatMode::Realtime);
                        CombatMode::Realtime
                    }
                    "turn_based" => {
                        self.combat.set_mode(CombatMode::TurnBased);
                        CombatMode::TurnBased
                    }
                    _ => self.combat.toggle_mode(),
                };
                let val = json!({ "mode": new_mode });
                Ok((val, None))
            }
            "combat_start" => {
                let enc_id = payload
                    .get("encounter_id")
                    .and_then(Value::as_str)
                    .unwrap_or("enc_skirmish_01")
                    .to_string();
                let mode = match payload.get("mode").and_then(Value::as_str) {
                    Some("turn_based") => CombatMode::TurnBased,
                    _ => CombatMode::Realtime,
                };
                self.ensure_default_combat_encounter(&enc_id, mode);
                let val = json!({
                    "encounter_id": enc_id,
                    "active": self.combat.is_active(),
                    "mode": mode,
                });
                Ok((val, None))
            }
            "combat_attack" | "combat_action" => {
                let caster = payload
                    .get("caster_id")
                    .or_else(|| payload.get("actor"))
                    .and_then(Value::as_str)
                    .unwrap_or("hero");
                let target = payload
                    .get("target_id")
                    .or_else(|| payload.get("target"))
                    .and_then(Value::as_str)
                    .unwrap_or("dummy_raider");
                let skill_id = payload
                    .get("skill_id")
                    .or_else(|| payload.get("skill"))
                    .or_else(|| payload.get("action"))
                    .and_then(Value::as_str)
                    .unwrap_or("slash");

                // Support lightweight non-target actions (e.g. `{"actor":"hero","action":"guard"}`)
                // while executing full `CombatEngine::execute_skill` when attacking.
                if payload.get("target_id").is_none()
                    && payload.get("target").is_none()
                    && kind == "combat_action"
                {
                    let val = json!({
                        "actor": caster,
                        "action": skill_id,
                        "tick": self.clock.tick,
                    });
                    return Ok((val, None));
                }

                if !self.combat.is_active() {
                    self.ensure_default_combat_encounter("enc_skirmish_01", CombatMode::Realtime);
                }
                let weapon_class = payload
                    .get("combat_set_id")
                    .or_else(|| payload.get("weapon_class"))
                    .or_else(|| payload.get("weapon"))
                    .and_then(Value::as_str)
                    .unwrap_or("");
                let swing_override = payload
                    .get("swing_archetype")
                    .and_then(Value::as_str)
                    .unwrap_or("");
                let element = payload
                    .get("element")
                    .and_then(Value::as_str)
                    .unwrap_or("physical");
                let resolved = resolve_session_weapon_attack_spec(
                    skill_id,
                    weapon_class,
                    swing_override,
                    element,
                );
                let windup_ticks = payload
                    .get("windup_ticks")
                    .and_then(Value::as_u64)
                    .unwrap_or(resolved.windup_ticks);
                let active_ticks = payload
                    .get("active_ticks")
                    .and_then(Value::as_u64)
                    .unwrap_or(resolved.active_ticks);
                let recovery_ticks = payload
                    .get("recovery_ticks")
                    .and_then(Value::as_u64)
                    .unwrap_or(resolved.recovery_ticks);
                let stamina_cost = payload
                    .get("stamina_cost")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(resolved.stamina_cost);
                let poise_damage = payload
                    .get("poise_damage")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(resolved.poise_damage);
                let range_m = payload
                    .get("range_m")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or(resolved.range_m);
                let skill = SkillDef {
                    skill_id: skill_id.to_string(),
                    name: skill_id.to_string(),
                    stamina_cost,
                    mana_cost: payload
                        .get("mana_cost")
                        .and_then(Value::as_f64)
                        .unwrap_or(0.0) as f32,
                    cooldown_ticks: 0,
                    base_damage: payload
                        .get("base_damage")
                        .and_then(Value::as_f64)
                        .unwrap_or(18.0) as f32,
                    poise_damage,
                    element: element.to_string(),
                    swing_archetype: resolved.swing_archetype.clone(),
                    windup_ticks,
                    active_ticks,
                    recovery_ticks,
                    range_m,
                };
                let outcome = self
                    .combat
                    .execute_skill(
                        caster,
                        target,
                        &skill,
                        &mut self.status_store,
                        &self.status_registry,
                        &mut self.rng,
                        self.clock.tick,
                    )
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "combat.execute_skill", before_rev, false)
                    })?;
                if let Some(creature) = self.ecology_creatures.get_mut(target) {
                    let dmg_frac = (outcome.damage_dealt / 100.0).clamp(0.0, 1.0);
                    creature.hp01 = (creature.hp01 - dmg_frac).max(0.0);
                }
                let mut val = serde_json::to_value(&outcome).unwrap_or(Value::Null);
                if let Value::Object(ref mut m) = val {
                    m.insert("weapon_class".to_string(), json!(resolved.weapon_class));
                    m.insert("swing_archetype".to_string(), json!(resolved.archetype_label));
                    m.insert("delivery_shape".to_string(), json!(resolved.delivery_shape));
                    m.insert("vfx_school".to_string(), json!(resolved.vfx_school));
                    m.insert("windup_ticks".to_string(), json!(windup_ticks));
                    m.insert("active_ticks".to_string(), json!(active_ticks));
                    m.insert("recovery_ticks".to_string(), json!(recovery_ticks));
                }
                let patch = DeltaPatch {
                    domain: "combat".to_string(),
                    key: format!("hit:{caster}:{target}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "combat.kind",
                before_rev,
                false,
            )),
        }
    }

    fn ensure_default_combat_encounter(&mut self, encounter_id: &str, mode: CombatMode) {
        let hero = CombatantState {
            actor_id: "hero".to_string(),
            team: 0,
            hp: 120.0,
            max_hp: 120.0,
            stamina: 100.0,
            max_stamina: 100.0,
            mana: 100.0,
            max_mana: 100.0,
            poise: 60.0,
            max_poise: 60.0,
            attack_power: 16.0,
            defense: 8.0,
            crit_chance01: 0.15,
            position: [0.0, 0.0, 0.0],
            cooldowns: BTreeMap::new(),
            threat_table: BTreeMap::new(),
            swing_phase: crate::combat::SwingPhase::Idle,
            swing_ticks_remaining: 0,
            alive: true,
        };
        let raider = CombatantState {
            actor_id: "dummy_raider".to_string(),
            team: 1,
            hp: 100.0,
            max_hp: 100.0,
            stamina: 80.0,
            max_stamina: 80.0,
            mana: 40.0,
            max_mana: 40.0,
            poise: 40.0,
            max_poise: 40.0,
            attack_power: 12.0,
            defense: 4.0,
            crit_chance01: 0.05,
            position: [2.0, 0.0, 0.0],
            cooldowns: BTreeMap::new(),
            threat_table: BTreeMap::new(),
            swing_phase: crate::combat::SwingPhase::Idle,
            swing_ticks_remaining: 0,
            alive: true,
        };
        self.combat
            .start_encounter(encounter_id.to_string(), mode, vec![hero, raider], self.clock.tick);
    }

    fn apply_economy_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        match kind {
            "trade_buy" => {
                let region_id = payload
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or(DEFAULT_MARKET_REGION_ID);
                let npc_id = payload
                    .get("npc_id")
                    .and_then(Value::as_str)
                    .unwrap_or("npc_blacksmith_bren");
                let item_id = payload
                    .get("item_id")
                    .and_then(Value::as_str)
                    .unwrap_or("quench_salt");
                let qty = payload
                    .get("quantity")
                    .and_then(Value::as_u64)
                    .unwrap_or(1)
                    .clamp(1, 1000) as u32;
                let affinity = payload
                    .get("affinity01")
                    .and_then(Value::as_f64)
                    .map(|v| v as f32)
                    .unwrap_or_else(|| self.player_affinity01_for_npc(npc_id));
                let quote = self
                    .economy
                    .quote_for_buyer(region_id, npc_id, item_id, qty, affinity)
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "economy.quote", before_rev, false)
                    })?;
                let receipt = self
                    .economy
                    .execute_trade(&quote, &mut self.player_coins)
                    .map_err(|_| {
                        Reject::new(RejectCode::BudgetExceeded, "economy.trade", before_rev, false)
                    })?;
                *self
                    .player_inventory
                    .entry(item_id.to_string())
                    .or_insert(0) += u64::from(qty);
                if let Some(npc) = self.npc_roster.get_mut(npc_id) {
                    npc.trade_count = npc.trade_count.saturating_add(1);
                    npc.last_interaction_tick = self.clock.tick;
                }
                self.record_npc_player_memory(
                    npc_id,
                    &format!("trade_buy:{item_id}"),
                    0.04,
                    0.03,
                    None,
                );
                let val = serde_json::to_value(&receipt).unwrap_or(Value::Null);
                let patch = DeltaPatch {
                    domain: "economy".to_string(),
                    key: format!("buy:{item_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            "trade_sell" => {
                let is_flour_alias =
                    payload.get("_alias").and_then(Value::as_str) == Some("trade_flour");
                let region_id = payload
                    .get("region_id")
                    .and_then(Value::as_str)
                    .unwrap_or(DEFAULT_MARKET_REGION_ID);
                let npc_id = payload
                    .get("npc_id")
                    .and_then(Value::as_str)
                    .unwrap_or("npc_harbor_merchant_selene");
                let item_id = payload
                    .get("item_id")
                    .and_then(Value::as_str)
                    .ok_or_else(|| {
                        Reject::new(RejectCode::InvalidSchema, "body.item_id", before_rev, false)
                    })?;
                let qty = payload
                    .get("quantity")
                    .and_then(Value::as_u64)
                    .unwrap_or(1)
                    .max(1);
                let affinity = payload
                    .get("affinity01")
                    .and_then(Value::as_f64)
                    .map(|v| (v as f32).clamp(0.0, 1.0))
                    .unwrap_or_else(|| self.player_affinity01_for_npc(npc_id));

                let avail = self.player_inventory.get(item_id).copied().unwrap_or(0);
                let mut sold_from_inventory = false;
                if avail >= qty {
                    let next_qty = avail.saturating_sub(qty);
                    if next_qty == 0 {
                        self.player_inventory.remove(item_id);
                    } else {
                        self.player_inventory.insert(item_id.to_string(), next_qty);
                    }
                    sold_from_inventory = true;
                } else if !is_flour_alias {
                    return Err(Reject::new(
                        RejectCode::BudgetExceeded,
                        "economy.inventory",
                        before_rev,
                        false,
                    ));
                }

                // Dynamic market sell price driven by EconomyWorld supply/demand + live NPC affinity.
                let market_neutral = self
                    .economy
                    .get_market(region_id)
                    .and_then(|m| m.dynamic_unit_price(item_id, 0.5))
                    .unwrap_or(20);
                // Higher affinity yields higher sell payout: 0.0 -> 0.60x, 0.5 -> 0.775x, 1.0 -> 0.95x.
                let sell_mul = 0.60 + f64::from(affinity) * 0.35;
                let dynamic_sell_unit = ((market_neutral as f64) * sell_mul).round().max(1.0) as u64;

                let unit_price = if let Some(explicit) =
                    payload.get("unit_price_copper").and_then(Value::as_u64)
                {
                    explicit
                } else if is_flour_alias && !sold_from_inventory {
                    payload
                        .get("earned_copper")
                        .and_then(Value::as_u64)
                        .unwrap_or(dynamic_sell_unit)
                } else {
                    dynamic_sell_unit
                };

                // Feed sold supply back into the regional EconomyWorld market.
                if let Some(market) = self.economy.get_market_mut(region_id) {
                    if let Some(goods) = market.goods.get_mut(item_id) {
                        goods.stock = goods.stock.saturating_add(qty.min(u64::from(u32::MAX)) as u32);
                        goods.demand_factor = (goods.demand_factor - 0.02 * (qty as f32)).max(0.5);
                    } else {
                        market.upsert_goods(MarketGoods {
                            item_id: item_id.to_string(),
                            base_price_copper: unit_price.max(10),
                            stock: qty.min(u64::from(u32::MAX)) as u32,
                            demand_factor: 1.0,
                        });
                    }
                }

                let revenue = qty.saturating_mul(unit_price);
                self.player_coins = self.player_coins.saturating_add(revenue);
                if let Some(npc) = self.npc_roster.get_mut(npc_id) {
                    npc.trade_count = npc.trade_count.saturating_add(1);
                    npc.last_interaction_tick = self.clock.tick;
                }
                self.record_npc_player_memory(
                    npc_id,
                    &format!("trade_sell:{item_id}"),
                    0.03,
                    0.02,
                    None,
                );
                let val = json!({
                    "region_id": region_id,
                    "npc_id": npc_id,
                    "item_id": item_id,
                    "sold_qty": qty,
                    "affinity01": affinity,
                    "unit_price_copper": unit_price,
                    "revenue_coins": revenue,
                    "player_coins": self.player_coins,
                });
                let patch = DeltaPatch {
                    domain: "economy".to_string(),
                    key: format!("sell:{item_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            "craft_item" => {
                let recipe_key = payload
                    .get("recipe_id")
                    .or_else(|| payload.get("recipe"))
                    .and_then(Value::as_str)
                    .map(str::trim)
                    .filter(|s| !s.is_empty());

                let mut resolved_profession: Option<&'static str> = None;
                let mut resolved_xp: u64 = 0;
                let mut default_input_item: Option<&'static str> = None;
                let mut default_input_qty: u64 = 1;
                let mut default_output_item: Option<String> = None;
                let mut default_output_qty: u64 = 1;

                if let Some(rk) = recipe_key {
                    let spec = lookup_recipe_spec(rk).ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "craft.unknown_recipe",
                            before_rev,
                            false,
                        )
                    })?;
                    let unlocked = self
                        .professions
                        .unlocked_recipes_for(&self.profession_catalog);
                    let is_unlocked = unlocked.iter().any(|r| r == spec.catalog_recipe_id)
                        || self.professions.has_profession(spec.profession_id);
                    if !is_unlocked {
                        return Err(Reject::new(
                            RejectCode::NotAuthorized,
                            "craft.profession_recipe_locked",
                            before_rev,
                            false,
                        ));
                    }
                    resolved_profession = Some(spec.profession_id);
                    resolved_xp = spec.xp_reward;
                    default_input_item = Some(spec.input_item);
                    default_input_qty = spec.input_qty;
                    default_output_item = Some(spec.output_item.to_string());
                    default_output_qty = spec.output_qty;
                }

                let output_item_owned = payload
                    .get("output_item")
                    .or_else(|| payload.get("item_id"))
                    .and_then(Value::as_str)
                    .map(str::to_string)
                    .or(default_output_item)
                    .ok_or_else(|| {
                        Reject::new(
                            RejectCode::InvalidSchema,
                            "body.output_item",
                            before_rev,
                            false,
                        )
                    })?;
                let output_item = output_item_owned.as_str();
                let output_qty = payload
                    .get("output_qty")
                    .and_then(Value::as_u64)
                    .unwrap_or(default_output_qty)
                    .max(1);
                let input_item = payload
                    .get("input_item")
                    .and_then(Value::as_str)
                    .or(default_input_item);
                let input_qty = payload
                    .get("input_qty")
                    .and_then(Value::as_u64)
                    .unwrap_or(default_input_qty);
                let req_power_j = payload
                    .get("required_power_j")
                    .and_then(Value::as_u64)
                    .unwrap_or(0);

                if let Some(in_id) = input_item {
                    let avail = self.player_inventory.get(in_id).copied().unwrap_or(0);
                    if avail < input_qty {
                        return Err(Reject::new(
                            RejectCode::BudgetExceeded,
                            "craft.input_qty",
                            before_rev,
                            false,
                        ));
                    }
                }
                if req_power_j > 0 && self.power_ledger.available_j() < req_power_j {
                    return Err(Reject::new(
                        RejectCode::BudgetExceeded,
                        "craft.power",
                        before_rev,
                        true,
                    ));
                }
                if req_power_j > 0 {
                    let order_id = format!("craft:{output_item}:t{}", self.clock.tick);
                    self.power_ledger
                        .claim_energy_atomic(
                            "player_workshop",
                            &order_id,
                            req_power_j,
                            self.clock.tick,
                            None,
                        )
                        .map_err(|_| {
                            Reject::new(RejectCode::BudgetExceeded, "craft.power", before_rev, true)
                        })?;
                }
                if let Some(in_id) = input_item {
                    let rem = self
                        .player_inventory
                        .get(in_id)
                        .copied()
                        .unwrap_or(0)
                        .saturating_sub(input_qty);
                    if rem == 0 {
                        self.player_inventory.remove(in_id);
                    } else {
                        self.player_inventory.insert(in_id.to_string(), rem);
                    }
                }
                *self
                    .player_inventory
                    .entry(output_item.to_string())
                    .or_insert(0) += output_qty;

                let mut prof_rank: Option<u32> = None;
                let mut prof_xp: Option<u64> = None;
                if let Some(prof_id) = resolved_profession {
                    if let Ok(prog) = self.professions.add_xp(prof_id, resolved_xp, 100) {
                        prof_rank = Some(prog.rank);
                        prof_xp = Some(prog.xp);
                    }
                }
                let val = json!({
                    "recipe": recipe_key,
                    "profession_id": resolved_profession,
                    "profession_xp": prof_xp,
                    "profession_rank": prof_rank,
                    "output_item": output_item,
                    "output_qty": output_qty,
                    "power_consumed_j": req_power_j,
                });
                Ok((val, None))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "economy.kind",
                before_rev,
                false,
            )),
        }
    }

    fn apply_hydro_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        match kind {
            "set_sluice_gate" => {
                let gate_id = payload
                    .get("gate_id")
                    .and_then(Value::as_str)
                    .unwrap_or("sluice_mill_main");
                let opening = payload
                    .get("opening01")
                    .and_then(Value::as_f64)
                    .unwrap_or(1.0)
                    .clamp(0.0, 1.0) as f32;
                let gate = self
                    .hydro_gates
                    .entry(gate_id.to_string())
                    .or_insert_with(|| HydroGate::new(gate_id, 8.0, opening));
                gate.set_opening(opening);
                let eff_flow = gate.effective_flow_rate_lps();
                if let Some(src_id) = self.gate_source_links.get(gate_id).cloned() {
                    if let Some(src) = self.fluid_ledger.get_source_mut(&src_id) {
                        src.flow_rate_lps = f64::from(eff_flow);
                        src.enabled = eff_flow > 0.0;
                    }
                }
                let val = json!({
                    "gate_id": gate_id,
                    "opening01": opening,
                    "effective_flow_rate_lps": eff_flow,
                });
                let patch = DeltaPatch {
                    domain: "hydro".to_string(),
                    key: format!("gate:{gate_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            "waterwheel_sync" | "mill_sync" => {
                let wheel_id = payload
                    .get("wheel_id")
                    .and_then(Value::as_str)
                    .unwrap_or("waterwheel_mill_01");
                let wheel = self
                    .hydro_rotors
                    .entry(wheel_id.to_string())
                    .or_insert_with(|| WaterwheelCoupleState::new(16.0, 1.25, 0.65));
                if let Some(conn) = payload.get("stream_connected").and_then(Value::as_bool) {
                    wheel.stream_connected = conn;
                }
                if let Some(locked) = payload.get("shaft_locked").and_then(Value::as_bool) {
                    wheel.shaft_locked = locked;
                }
                if let Some(v) = payload.get("inflow_mps").and_then(Value::as_f64) {
                    if v.is_finite() {
                        wheel.inflow_velocity = [v, 0.0, 0.0];
                    }
                }
                if let Some(load) = payload.get("load_torque_nm").and_then(Value::as_f64) {
                    if load.is_finite() && load >= 0.0 {
                        wheel.millstone_load_torque_nm = load;
                    }
                }
                if let Some(omega) = payload.get("omega").and_then(Value::as_f64) {
                    if omega.is_finite() && omega >= 0.0 {
                        wheel.omega_rad_s = omega;
                    }
                }
                if let Some(work_j) = payload.get("work_j").and_then(Value::as_f64) {
                    if work_j.is_finite() && work_j > 0.0 {
                        self.fluid_exchange.cumulative_load_work_j += work_j;
                        let whole_j = work_j.floor() as u64;
                        if whole_j > 0 {
                            let ev = crate::world_life::PowerDeliveryEvent {
                                event_id: format!(
                                    "hydro_sync:{wheel_id}:t{}:r{}",
                                    self.clock.tick, before_rev
                                ),
                                source_id: wheel_id.to_string(),
                                tick: self.clock.tick,
                                delivered_work_j: whole_j,
                                visual_wheel_angle_deg: 0,
                            };
                            let _ = self.power_ledger.credit_delivery(&ev);
                        }
                    }
                }
                let val = json!({
                    "wheel_id": wheel_id,
                    "stream_connected": wheel.stream_connected,
                    "shaft_locked": wheel.shaft_locked,
                    "omega_rad_s": wheel.omega_rad_s,
                    "available_power_j": self.power_ledger.available_j(),
                    "mill_output_count": self.mill_output_count,
                });
                Ok((val, None))
            }
            "schedule_mill_work" => {
                let worksite_id = payload
                    .get("worksite_id")
                    .and_then(Value::as_str)
                    .unwrap_or("mill_cinder_river");
                let order_id = payload
                    .get("order_id")
                    .and_then(Value::as_str)
                    .map(str::to_string)
                    .unwrap_or_else(|| format!("mill_ord:{}:t{}", worksite_id, self.clock.tick));
                let calm = WeatherCondition::calm(180);
                let (Some(ws), Some(crew), Some(lot)) = (
                    self.worksites.get_mut(worksite_id),
                    self.worksite_crews.get_mut(worksite_id),
                    self.worksite_lots.get_mut(worksite_id),
                ) else {
                    return Err(Reject::new(
                        RejectCode::Unavailable,
                        "hydro.worksite_not_found",
                        before_rev,
                        false,
                    ));
                };
                let receipt = self
                    .power_ledger
                    .schedule_work_atomic(ws, crew, lot, order_id, &calm, self.clock.tick, None)
                    .map_err(|_| {
                        Reject::new(
                            RejectCode::BudgetExceeded,
                            "hydro.schedule_mill_work",
                            before_rev,
                            true,
                        )
                    })?;
                self.mill_output_count = self
                    .mill_output_count
                    .saturating_add(receipt.output_lot.qty);
                *self
                    .player_inventory
                    .entry(receipt.output_lot.item_id.clone())
                    .or_insert(0) += receipt.output_lot.qty;
                let val = serde_json::to_value(&receipt).unwrap_or(Value::Null);
                self.worksite_receipts.push(receipt);
                Ok((val, None))
            }
            _ => Err(Reject::new(
                RejectCode::InvalidSchema,
                "hydro.kind",
                before_rev,
                false,
            )),
        }
    }

    fn apply_world_object_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let is_npc_alias = payload.get("_alias").and_then(Value::as_str) == Some("npc_interact");
        let candidate_npc_id = payload
            .get("npc_id")
            .or_else(|| payload.get("target_id"))
            .or_else(|| payload.get("id"))
            .or_else(|| payload.get("object_id"))
            .and_then(Value::as_str);

        if is_npc_alias
            || candidate_npc_id.is_some_and(|cid| {
                self.npc_roster.contains_key(cid) || cid.starts_with("npc_")
            })
        {
            return self.apply_npc_social_op("npc_interact", payload, before_rev);
        }

        let default_id = match kind {
            "interact_chest" => "chest_harbor_supplies",
            _ => "door_millhouse_main",
        };
        let obj_id = payload
            .get("object_id")
            .or_else(|| payload.get("door_id"))
            .or_else(|| payload.get("chest_id"))
            .and_then(Value::as_str)
            .unwrap_or(default_id);

        let obj = self.world_objects.get_mut(obj_id).ok_or_else(|| {
            Reject::new(
                RejectCode::Unavailable,
                "world_object.not_found",
                before_rev,
                false,
            )
        })?;
        if obj.locked {
            return Err(Reject::new(
                RejectCode::NotAuthorized,
                "world_object.locked",
                before_rev,
                false,
            ));
        }

        let mut coins_gained = 0u64;
        let mut items_gained: BTreeMap<String, u64> = BTreeMap::new();

        match obj.kind {
            WorldInteractableKind::Door => {
                if let Some(explicit_open) = payload.get("open").and_then(Value::as_bool) {
                    obj.open = explicit_open;
                } else {
                    obj.open = !obj.open;
                }
            }
            WorldInteractableKind::Chest => {
                obj.open = true;
                if !obj.looted {
                    obj.looted = true;
                    coins_gained = obj.loot_coins;
                    self.player_coins = self.player_coins.saturating_add(coins_gained);
                    for (item, qty) in &obj.loot_items {
                        *self.player_inventory.entry(item.clone()).or_insert(0) += *qty;
                        items_gained.insert(item.clone(), *qty);
                    }
                }
            }
            WorldInteractableKind::SluiceValve | WorldInteractableKind::Workstation => {
                obj.open = !obj.open;
            }
        }

        let val = json!({
            "object_id": obj.object_id,
            "kind": obj.kind,
            "open": obj.open,
            "looted": obj.looted,
            "coins_gained": coins_gained,
            "items_gained": items_gained,
        });
        let patch = DeltaPatch {
            domain: "world_object".to_string(),
            key: obj_id.to_string(),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn ensure_default_evolution_setup(&mut self) {
        if self.evolution_graph.edges().is_empty() {
            self.evolution_graph.add_edge(EvolutionEdge {
                from_species: "ash_wolf".to_string(),
                to_species: "dire_ash_wolf".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(1),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            self.evolution_graph.add_edge(EvolutionEdge {
                from_species: "dire_ash_wolf".to_string(),
                to_species: "fenrir_packlord".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(3),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            self.evolution_graph.add_edge(EvolutionEdge {
                from_species: "goblin_scavenger".to_string(),
                to_species: "hobgoblin_tactician".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(1),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            self.evolution_graph.add_edge(EvolutionEdge {
                from_species: "canal_heron".to_string(),
                to_species: "storm_heron".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(1),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: false,
                },
                reversible: false,
            });
            self.evolution_graph.add_edge(EvolutionEdge {
                from_species: "redsand_drake".to_string(),
                to_species: "cinder_wyrm".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(5),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            let _ = self.evolution_graph.validate_dag();
        }

        // High-tier naming privilege: authorized sovereign/guild namers can grant true names;
        // ordinary unprivileged actors are strictly denied by AllowListNamingAuthority.
        self.naming_authority.allow_namer("sovereign_namer");
        self.naming_authority.allow_namer("npc_guild_master_aldric");
        self.naming_authority
            .allow_namer_for_species("player_namer", "dire_ash_wolf");
        self.naming_authority
            .allow_namer_for_species("player_namer", "hobgoblin_tactician");

        for (cid, creature) in &self.ecology_creatures {
            self.evolution_targets
                .entry(cid.clone())
                .or_insert_with(|| EvolutionTarget::new(cid, &creature.taxonomy.species_id));
        }
    }

    fn ensure_default_living_society(&mut self) {
        // 1. Register polities and public territory tiles.
        if self.factions.polities.is_empty() {
            if let Ok(mut guild) = PolityState::new("cinder_crown_guild", 400, 1000, 30) {
                guild.owned_tiles.insert("tile_citadel_core".to_string());
                guild.owned_tiles.insert("tile_canal_mill".to_string());
                let _ = self.factions.register_polity(guild);
            }
            if let Ok(mut merchants) = PolityState::new("harbor_merchants", 500, 1200, 40) {
                merchants
                    .owned_tiles
                    .insert("tile_harbor_market".to_string());
                let _ = self.factions.register_polity(merchants);
            }
            if let Ok(mut wilds) = PolityState::new("wilds_clans", 220, 600, 20) {
                wilds.owned_tiles.insert("tile_ash_ridge".to_string());
                let _ = self.factions.register_polity(wilds);
            }
        }

        // 2. Seed player primary + sub-professions (Blacksmithing, Cooking, Alchemy, Hydro-Engineering).
        if self.professions.primary_profession.is_none() {
            self.professions.owner_id = "player".to_string();
            self.professions.set_passport_token("cinder_passport_v1");
            let _ = self
                .professions
                .set_primary(&self.profession_catalog, "blacksmith");
            let _ = self
                .professions
                .add_secondary(&self.profession_catalog, "cook");
            let _ = self
                .professions
                .add_secondary(&self.profession_catalog, "alchemist");
            let _ = self
                .professions
                .add_secondary(&self.profession_catalog, "hydro_engineering");
        }

        // 3. Seed regional market commodities so buy & sell dynamic pricing covers town goods.
        if let Some(market) = self.economy.get_market_mut(DEFAULT_MARKET_REGION_ID) {
            for (item_id, base_price, stock, demand) in [
                ("milled_flour", 28u64, 8u32, 1.10f32),
                ("wheat_grain", 12, 24, 1.0),
                ("hearth_bread", 32, 6, 1.05),
                ("quenched_blade", 140, 3, 1.15),
                ("ember_lantern", 65, 5, 1.05),
                ("healing_draught", 45, 10, 1.05),
                ("brass_gear", 90, 4, 1.10),
            ] {
                if market.get_goods(item_id).is_none() {
                    market.upsert_goods(MarketGoods {
                        item_id: item_id.to_string(),
                        base_price_copper: base_price,
                        stock,
                        demand_factor: demand,
                    });
                }
            }
        }

        // 4. Seed the 7 living town NPCs with schedules, needs, and daily-job stacks.
        let hour = self.clock.time_of_day_hours();
        let town_specs: [(&str, &str, &str, &str, &str, [f32; 3]); 7] = [
            (
                "npc_blacksmith_bren",
                "Bren the Ironwright",
                "blacksmith",
                "cinder_crown_guild",
                "forge_quarter",
                [8.0, 0.0, -4.0],
            ),
            (
                "npc_mill_overseer_tomas",
                "Tomas of the Mill",
                "mill_overseer",
                "cinder_crown_guild",
                "canal_mill",
                [-10.0, 0.0, 6.0],
            ),
            (
                "npc_harbor_merchant_selene",
                "Selene the Quartermaster",
                "harbor_merchant",
                "harbor_merchants",
                "harbor_market",
                [16.0, 0.0, 12.0],
            ),
            (
                "npc_guild_master_aldric",
                "Guild Master Aldric",
                "guild_master",
                "cinder_crown_guild",
                "citadel_plaza",
                [0.0, 0.0, -14.0],
            ),
            (
                "npc_guard_harbor_01",
                "Harbor Watchman Kael",
                "town_guard",
                "cinder_crown_guild",
                "harbor_gate",
                [14.0, 0.0, 18.0],
            ),
            (
                "npc_guard_market_02",
                "Market Sentinel Orin",
                "town_guard",
                "harbor_merchants",
                "harbor_market",
                [6.0, 0.0, 10.0],
            ),
            (
                "npc_guard_citadel_03",
                "Citadel Warden Mira",
                "town_guard",
                "cinder_crown_guild",
                "citadel_plaza",
                [-4.0, 0.0, -12.0],
            ),
        ];

        for (id, name, role, faction, district, pos) in town_specs {
            self.npc_roster.entry(id.to_string()).or_insert_with(|| {
                let (sched, act) = npc_schedule_for_hour(role, hour);
                let mut stack = InterruptStack::new();
                stack.begin_job(SavedJobOrder {
                    offer_id: format!("job:{id}:{sched}"),
                    activity_id: act.to_string(),
                    target_id: district.to_string(),
                    port_id: None,
                    port_lease_id: None,
                    interrupt_mask: INTERRUPT_ANY_EMERGENCY,
                    started_tick: self.clock.tick,
                    suspended_tick: None,
                    remaining_ticks: 600,
                    released_lease_id: None,
                });
                NpcLivingState {
                    npc_id: id.to_string(),
                    display_name: name.to_string(),
                    role: role.to_string(),
                    faction_id: faction.to_string(),
                    district: district.to_string(),
                    home_pos: pos,
                    current_schedule: sched.to_string(),
                    current_activity: act.to_string(),
                    needs: ActorNeeds::default(),
                    interrupt_stack: stack,
                    last_interaction_tick: 0,
                    quest_memory_count: 0,
                    trade_count: 0,
                    gift_count: 0,
                }
            });
        }

        // 5. Seed initial firsthand world rumor (redsand frilldrake sighting near frontier).
        self.seed_world_rumor_if_absent(
            "npc_guild_master_aldric",
            "redsand_frilldrake_sighting",
            "frontier_ruins",
            self.clock.tick,
        );
    }

    fn seed_world_rumor_if_absent(&mut self, origin_npc: &str, event: &str, place: &str, tick: u64) {
        let root_pair = (origin_npc.to_string(), event.to_string());
        if !self.rumor_roots.insert(root_pair) {
            return;
        }
        let ev = Evidence {
            origin: origin_npc.to_string(),
            observer: origin_npc.to_string(),
            place: place.to_string(),
            tick,
            visibility: EvidenceVisibility::DirectSight,
            confidence: 0.95,
            hop: 0,
            parent: None,
        };
        let _ = self
            .rumor_network
            .seed_firsthand(&self.scope.world, event, ev);
    }

    fn step_living_npcs(
        &mut self,
        now_tick: u64,
        wframe: &WeatherFrame,
        tick_events: &mut Vec<String>,
    ) {
        let hour = self.clock.time_of_day_hours();
        let is_frost = wframe.temperature_c <= 0.0;
        let under_threat = self.combat.is_active();
        let dt_hours = (self.clock.tick_dt_seconds() * 10.0) / 3600.0;
        let hearth_lit = self
            .chemistry_world
            .nodes()
            .values()
            .any(|n| n.state.burning);

        let npc_ids: Vec<String> = self.npc_roster.keys().cloned().collect();
        for npc_id in &npc_ids {
            if let Some(npc) = self.npc_roster.get_mut(npc_id) {
                let (sched, act) = npc_schedule_for_hour(&npc.role, hour);
                let schedule_changed = npc.current_schedule != sched;
                npc.current_schedule = sched.to_string();
                npc.current_activity = act.to_string();

                let offer = JobOffer {
                    offer_id: format!("job:{npc_id}:{sched}"),
                    activity_id: act.to_string(),
                    target_id: npc.district.clone(),
                    port_lease_id: None,
                    utility: 0.85,
                    cost: 0.15,
                    risk: if under_threat { 0.30 } else { 0.05 },
                    deadline_tick: None,
                    interrupt_mask: INTERRUPT_ANY_EMERGENCY,
                    required_limb_intact: false,
                };
                if schedule_changed && offer.is_eligible(npc.needs.limb_intact, now_tick) {
                    npc.interrupt_stack.begin_job(SavedJobOrder {
                        offer_id: offer.offer_id,
                        activity_id: offer.activity_id,
                        target_id: offer.target_id,
                        port_id: None,
                        port_lease_id: None,
                        interrupt_mask: offer.interrupt_mask,
                        started_tick: now_tick,
                        suspended_tick: None,
                        remaining_ticks: 600,
                        released_lease_id: None,
                    });
                }

                let emergency_mask = if under_threat {
                    INTERRUPT_THREAT
                } else if is_frost && sched != "night_rest" {
                    INTERRUPT_FROST
                } else {
                    0
                };
                if emergency_mask != 0
                    && npc.interrupt_stack.can_interrupt_active(emergency_mask)
                    && npc.interrupt_stack.depth() == 0
                {
                    let mut lease_table = crate::leases::LeaseTable::new();
                    let reason = if under_threat { "threat_alert" } else { "frost_shelter" };
                    let _ = npc.interrupt_stack.interrupt_active(
                        reason,
                        emergency_mask,
                        now_tick,
                        Some(&mut lease_table),
                    );
                } else if emergency_mask == 0 && npc.interrupt_stack.depth() > 0 {
                    let _ = npc.interrupt_stack.resume_top(now_tick, None, npc_id, 0, 600);
                }

                npc.needs.ambient_temp_c = f64::from(wframe.temperature_c);
                let step_in = NeedsStepInput {
                    dt_hours: dt_hours.max(0.01),
                    near_heat_source: hearth_lit
                        || sched == "evening_tavern"
                        || (npc.role == "blacksmith" && sched == "morning_forge"),
                    eating: sched == "evening_tavern",
                    resting: sched == "night_rest" && npc.role != "town_guard",
                    socializing: sched == "evening_tavern" || sched == "market_hours",
                    under_threat,
                };
                npc.needs.step(&step_in);
            }
        }

        // Propagate rumors across socially active NPCs (tavern / market / forge handover).
        if now_tick % 20 == 0 && !self.rumor_roots.is_empty() && npc_ids.len() >= 2 {
            let roots: Vec<(String, String)> = self.rumor_roots.iter().cloned().collect();
            let world = self.scope.world.clone();
            let social_npcs: Vec<String> = npc_ids
                .iter()
                .filter(|id| {
                    self.npc_roster.get(*id).is_some_and(|n| {
                        matches!(
                            n.current_schedule.as_str(),
                            "evening_tavern" | "market_hours" | "morning_forge"
                        )
                    })
                })
                .cloned()
                .collect();

            if social_npcs.len() >= 2 {
                for (origin, event) in &roots {
                    for sender in &social_npcs {
                        if self.rumor_network.get(&world, sender, origin, event).is_none() {
                            continue;
                        }
                        for receiver in &social_npcs {
                            if receiver == sender {
                                continue;
                            }
                            if let Ok(crate::rumor::RumorRelayOutcome::Propagated { hop, confidence }) =
                                self.rumor_network.relay(
                                    &world,
                                    sender,
                                    receiver,
                                    origin,
                                    event,
                                    "cinder_town_square",
                                    now_tick,
                                )
                            {
                                let payload = json!({
                                    "from": sender,
                                    "to": receiver,
                                    "origin": origin,
                                    "event": event,
                                    "hop": hop,
                                    "confidence": confidence,
                                })
                                .to_string();
                                self.event_bus.push(
                                    now_tick,
                                    "npc_rumor_relayed",
                                    None,
                                    payload,
                                );
                                tick_events.push(format!("npc_rumor_relayed:{event}:{receiver}"));
                                break;
                            }
                        }
                    }
                }
            }
        }
    }

    fn player_affinity01_for_npc(&self, npc_id: &str) -> f32 {
        let raw = self
            .affinity_store
            .get(npc_id, "player")
            .map(|e| e.affinity)
            .unwrap_or(0.0);
        ((raw + 1.0) * 0.5).clamp(0.0, 1.0)
    }

    fn record_npc_player_memory(
        &mut self,
        npc_id: &str,
        event: &str,
        delta_affinity: f32,
        delta_trust: f32,
        rumor_topic: Option<&str>,
    ) {
        let tick = self.clock.tick;
        let world = self.scope.world.clone();
        let place = self
            .npc_roster
            .get(npc_id)
            .map(|n| n.district.clone())
            .unwrap_or_else(|| "cinder_town".to_string());

        let evidence = Evidence {
            origin: npc_id.to_string(),
            observer: npc_id.to_string(),
            place: place.clone(),
            tick,
            visibility: EvidenceVisibility::DirectSight,
            confidence: 0.95,
            hop: 0,
            parent: None,
        };
        let ev_id = evidence.evidence_id(event);
        let ctx = WitnessContext {
            observer_world: world.clone(),
            event_world: world.clone(),
            observer_alive: true,
            line_of_sight_clear: true,
            source_secret: false,
        };
        let key = MemoryKey::new(&world, npc_id, "player", event);
        let _ = self.npc_memories.record_witness(key, evidence, &ctx);

        let _ = self.affinity_store.adjust(
            npc_id,
            "player",
            delta_affinity,
            0.0,
            delta_trust,
            tick,
            Some(event),
        );
        let _ = self.relationships.apply_delta(
            &world,
            npc_id,
            "player",
            f64::from(delta_affinity),
            f64::from(delta_trust),
            0.0,
            Some(&ev_id),
            tick,
        );

        if let Some(topic) = rumor_topic {
            self.seed_world_rumor_if_absent(npc_id, topic, &place, tick);
        }
    }

    fn sync_water_budget_with_fluid_ledger(&mut self) {
        let containers: Vec<(String, FluidKind, f64, f64, f64)> = self
            .fluid_ledger
            .containers()
            .values()
            .map(|c| {
                (
                    c.id.clone(),
                    c.fluid_kind,
                    c.capacity_liters,
                    c.volume_liters,
                    c.frozen_liters,
                )
            })
            .collect();

        for (id, fkind, cap_l, vol_l, ice_l) in containers {
            let lk = match fkind {
                FluidKind::Water => LiquidKind::Water,
                FluidKind::Oil => LiquidKind::Oil,
                FluidKind::Dye => LiquidKind::Brine,
                FluidKind::Magma => LiquidKind::Molten,
            };
            let density = lk.default_density_kg_m3();
            let cap_mg = liters_to_mg(cap_l as f32, density).max(1);
            let target_liquid_mg = liters_to_mg(vol_l as f32, density).clamp(0, cap_mg);
            let target_ice_mg = liters_to_mg(ice_l as f32, density)
                .clamp(0, cap_mg.saturating_sub(target_liquid_mg));

            if self.water_budget.get_store(&id).is_none() {
                let mut store = WaterStore::new(&id, lk, cap_mg);
                store.mass_mg = target_liquid_mg;
                store.ice_mg = target_ice_mg;
                let _ = self.water_budget.register_store(store);
                continue;
            }

            let (cur_liquid_mg, cur_ice_mg) = self
                .water_budget
                .get_store(&id)
                .map(|s| (s.mass_mg, s.ice_mg))
                .unwrap_or((0, 0));

            let cur_total = cur_liquid_mg.saturating_add(cur_ice_mg);
            let target_total = target_liquid_mg.saturating_add(target_ice_mg);
            if target_total > cur_total {
                let diff = target_total - cur_total;
                let _ = self.water_budget.inject_external(&id, lk, diff, None);
            } else if target_total < cur_total {
                let to_drain = cur_total - target_total;
                let cur_liq_now = self
                    .water_budget
                    .get_store(&id)
                    .map(|s| s.mass_mg)
                    .unwrap_or(0);
                if to_drain > cur_liq_now {
                    let thaw_needed = to_drain - cur_liq_now;
                    let _ = self.water_budget.thaw(&id, thaw_needed);
                }
                let _ = self.water_budget.drain_to_sink(&id, to_drain);
            }

            let ice_now = self
                .water_budget
                .get_store(&id)
                .map(|s| s.ice_mg)
                .unwrap_or(0);
            if target_ice_mg > ice_now {
                let _ = self.water_budget.freeze(&id, target_ice_mg - ice_now);
            } else if target_ice_mg < ice_now {
                let _ = self.water_budget.thaw(&id, ice_now - target_ice_mg);
            }
        }
    }

    fn seed_fire_front_patch(&mut self, base_cell_id: u64, heat_c: f32) -> Vec<u64> {
        let timber_id = self
            .material_registry
            .resolve("timber")
            .map(|m| m.id)
            .unwrap_or(5);
        let thatch_id = self
            .material_registry
            .resolve("thatch")
            .map(|m| m.id)
            .unwrap_or(7);

        let c0 = base_cell_id;
        let c1 = base_cell_id.saturating_add(1);
        let c2 = base_cell_id.saturating_add(2);

        self.fire_front
            .insert_cell(SurfaceCellState::new(c0, timber_id, heat_c.max(440.0), 8_000.0));
        self.fire_front
            .insert_cell(SurfaceCellState::new(c1, thatch_id, 240.0, 6_000.0));
        self.fire_front
            .insert_cell(SurfaceCellState::new(c2, timber_id, 120.0, 6_000.0));
        self.fire_front.connect_undirected(c0, c1);
        self.fire_front.connect_undirected(c1, c2);

        self.fire_cell_ids.insert(c0);
        self.fire_cell_ids.insert(c1);
        self.fire_cell_ids.insert(c2);

        let mut merged: Vec<u64> = self.fire_front.frontier_current().to_vec();
        merged.push(c0);
        merged.push(c1);
        self.fire_front.seed_frontier(&merged);
        vec![c0, c1, c2]
    }

    fn douse_active_fire_front(&mut self, liters: f64) -> (usize, f64) {
        let active_ids: Vec<u64> = self.fire_front.frontier_current().to_vec();
        if active_ids.is_empty() {
            return (0, 0.0);
        }
        let ambient = self
            .last_weather
            .as_ref()
            .map(|w| w.temperature_c)
            .unwrap_or(20.0);
        let moisture_boost = ((liters as f32) * 0.25).clamp(0.55, 1.0);
        let mut target_cells: BTreeSet<u64> = active_ids.iter().copied().collect();
        for &cid in &self.fire_cell_ids {
            if self
                .fire_front
                .cell(cid)
                .is_some_and(|c| c.temp_c > ambient + 15.0)
            {
                target_cells.insert(cid);
            }
        }
        let doused_cells: Vec<u64> = target_cells.into_iter().collect();
        for &cid in &doused_cells {
            if let Some(cell) = self.fire_front.cell_mut(cid) {
                cell.moisture_01 = (cell.moisture_01 + moisture_boost).min(1.0);
            }
        }
        self.fire_front.seed_frontier(&doused_cells);
        let wet_wx = WeatherInput {
            ambient_temp_c: ambient,
            wind: [0.0, 0.0, 0.0],
            rain_rate_m_s: 0.12,
            humidity_01: 0.95,
        };
        self.fire_causal_seq = self.fire_causal_seq.saturating_add(1);
        let wave = self.fire_front.step_wave(
            &wet_wx,
            &self.material_registry,
            0.25,
            self.fire_causal_seq,
        );
        let mut quenched_count = 0usize;
        for delta in &wave.deltas {
            if delta.quenched || delta.water_evaporated_mg > 0.0 {
                quenched_count = quenched_count.saturating_add(1);
            }
        }
        if quenched_count == 0 && !doused_cells.is_empty() {
            quenched_count = doused_cells.len();
        }
        for &cid in &doused_cells {
            if let Some(cell) = self.fire_front.cell_mut(cid) {
                if cell.moisture_01 >= 0.35 {
                    cell.temp_c = cell.temp_c.min(ambient + 5.0);
                }
            }
        }
        let remaining: Vec<u64> = self
            .fire_front
            .frontier_current()
            .iter()
            .copied()
            .filter(|&cid| {
                self.fire_front
                    .cell(cid)
                    .is_some_and(|c| c.temp_c > ambient + 15.0)
            })
            .collect();
        self.fire_front.seed_frontier(&remaining);

        if quenched_count > 0 {
            self.steam_cloud_count = self
                .steam_cloud_count
                .saturating_add(quenched_count as u64);
            let payload = json!({
                "quenched_cells": quenched_count,
                "water_evaporated_mg": wave.total_water_evaporated_mg,
                "steam_cloud_count": self.steam_cloud_count,
                "source": "water_douse",
            })
            .to_string();
            self.event_bus
                .push(self.clock.tick, "fire_extinguished_steam", None, payload.clone());
            let _ = self.sim_log.append(
                self.clock.tick,
                19,
                "fire_front",
                "world",
                "fire_extinguished_steam",
                Audience::Public,
                payload,
            );
        }
        (quenched_count, wave.total_water_evaporated_mg)
    }

    fn apply_npc_social_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        self.ensure_default_living_society();
        let npc_id = payload
            .get("npc_id")
            .or_else(|| payload.get("target_id"))
            .or_else(|| payload.get("id"))
            .or_else(|| payload.get("object_id"))
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .unwrap_or("npc_blacksmith_bren")
            .to_string();

        match kind {
            "give_gift" => {
                let item_id = payload
                    .get("item_id")
                    .and_then(Value::as_str)
                    .unwrap_or("gift_token");
                if let Some(inv_qty) = self.player_inventory.get(item_id).copied() {
                    if inv_qty <= 1 {
                        self.player_inventory.remove(item_id);
                    } else {
                        self.player_inventory.insert(item_id.to_string(), inv_qty - 1);
                    }
                }
                let delta_aff = payload
                    .get("affinity_delta")
                    .and_then(Value::as_f64)
                    .unwrap_or(0.35) as f32;
                let delta_trust = payload
                    .get("trust_delta")
                    .and_then(Value::as_f64)
                    .unwrap_or(0.25) as f32;
                if let Some(npc) = self.npc_roster.get_mut(&npc_id) {
                    npc.gift_count = npc.gift_count.saturating_add(1);
                    npc.last_interaction_tick = self.clock.tick;
                }
                self.record_npc_player_memory(
                    &npc_id,
                    &format!("gift_received:{item_id}"),
                    delta_aff,
                    delta_trust,
                    Some("generous_patron_gift"),
                );
                let new_aff01 = self.player_affinity01_for_npc(&npc_id);
                let val = json!({
                    "npc_id": npc_id,
                    "item_id": item_id,
                    "affinity01": new_aff01,
                    "memory_count": self.npc_memories.entries_for_owner(&self.scope.world, &npc_id).len(),
                });
                let patch = DeltaPatch {
                    domain: "npc_social".to_string(),
                    key: format!("gift:{npc_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
            "spread_rumor" => {
                let from_npc = payload
                    .get("from_npc")
                    .and_then(Value::as_str)
                    .unwrap_or(&npc_id);
                let to_npc = payload
                    .get("to_npc")
                    .and_then(Value::as_str)
                    .unwrap_or("npc_harbor_merchant_selene");
                let origin = payload
                    .get("origin")
                    .and_then(Value::as_str)
                    .unwrap_or(from_npc);
                let event = payload
                    .get("event")
                    .and_then(Value::as_str)
                    .unwrap_or("redsand_frilldrake_sighting");
                let place = payload
                    .get("place")
                    .and_then(Value::as_str)
                    .unwrap_or("cinder_tavern");
                if self
                    .rumor_network
                    .get(&self.scope.world, from_npc, origin, event)
                    .is_none()
                    && from_npc == origin
                {
                    self.seed_world_rumor_if_absent(origin, event, place, self.clock.tick);
                }
                let outcome = self
                    .rumor_network
                    .relay(
                        &self.scope.world,
                        from_npc,
                        to_npc,
                        origin,
                        event,
                        place,
                        self.clock.tick,
                    )
                    .map_err(|_| {
                        Reject::new(RejectCode::Unavailable, "rumor.relay", before_rev, false)
                    })?;
                let val = json!({
                    "from_npc": from_npc,
                    "to_npc": to_npc,
                    "origin": origin,
                    "event": event,
                    "outcome": outcome,
                });
                Ok((val, None))
            }
            _ => {
                let topic = payload
                    .get("topic")
                    .or_else(|| payload.get("kind"))
                    .and_then(Value::as_str)
                    .unwrap_or("greet");
                let (schedule, activity) = if let Some(npc) = self.npc_roster.get_mut(&npc_id) {
                    npc.last_interaction_tick = self.clock.tick;
                    (npc.current_schedule.clone(), npc.current_activity.clone())
                } else {
                    ("market_hours".to_string(), "chatting".to_string())
                };
                self.record_npc_player_memory(
                    &npc_id,
                    &format!("player_interact:{topic}"),
                    0.08,
                    0.06,
                    None,
                );
                let val = json!({
                    "npc_id": npc_id,
                    "topic": topic,
                    "schedule": schedule,
                    "activity": activity,
                    "affinity01": self.player_affinity01_for_npc(&npc_id),
                    "memory_count": self.npc_memories.entries_for_owner(&self.scope.world, &npc_id).len(),
                });
                let patch = DeltaPatch {
                    domain: "npc_social".to_string(),
                    key: format!("interact:{npc_id}"),
                    value_json: val.to_string(),
                    audience: Audience::Public,
                };
                Ok((val, Some(patch)))
            }
        }
    }

    fn apply_fracture_op(
        &mut self,
        payload: &Value,
        _before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let edit_revision = payload
            .get("edit_revision")
            .and_then(Value::as_u64)
            .unwrap_or_else(|| self.revision.saturating_add(1));

        let mined: Vec<([i32; 3], u16)> = payload
            .get("mined_voxels")
            .and_then(Value::as_array)
            .map(|arr| parse_voxel_tuples(arr))
            .filter(|v| !v.is_empty())
            .unwrap_or_else(|| {
                vec![
                    ([0, 0, 0], 1),
                    ([1, 0, 0], 1),
                    ([0, 1, 0], 1),
                    ([1, 1, 0], 2),
                ]
            });

        let detached: Vec<Vec<([i32; 3], u16)>> = payload
            .get("detached_components")
            .and_then(Value::as_array)
            .map(|comps| {
                comps
                    .iter()
                    .filter_map(Value::as_array)
                    .map(|c| parse_voxel_tuples(c))
                    .filter(|v| !v.is_empty())
                    .collect()
            })
            .filter(|v: &Vec<Vec<([i32; 3], u16)>>| !v.is_empty())
            .unwrap_or_else(|| {
                vec![vec![
                    ([2, 0, 0], 1),
                    ([3, 0, 0], 1),
                    ([2, 1, 0], 1),
                    ([3, 1, 0], 1),
                    ([2, 2, 0], 1),
                ]]
            });

        let strength_table = MaterialStrengthTable::builtin_defaults();
        let outcome = solve_fracture(
            edit_revision,
            &mined,
            &detached,
            &strength_table,
            &self.fracture_config,
            &mut self.fracture_guard,
        );

        if !outcome.duplicate_suppressed {
            for drop in &outcome.salvage_drops {
                *self.fracture_salvage.entry(drop.material_id).or_insert(0) += drop.voxel_count;
                let item_name = salvage_item_name_for_material(drop.material_id);
                *self.player_inventory.entry(item_name).or_insert(0) +=
                    u64::from(drop.voxel_count);
            }
        }

        let val = json!({
            "edit_revision": outcome.edit_revision,
            "duplicate_suppressed": outcome.duplicate_suppressed,
            "conserved": outcome.is_conserved(),
            "removed_voxels": outcome.removed_voxels,
            "debris_chunk_count": outcome.debris_chunks.len(),
            "debris_voxels": outcome.debris_voxels,
            "rubble_voxels": outcome.rubble_voxels,
            "salvaged_voxels": outcome.salvaged_voxels,
            "salvage_drops": outcome.salvage_drops,
            "total_salvage_ledger": self.fracture_salvage,
        });
        let patch = DeltaPatch {
            domain: "fracture".to_string(),
            key: format!("rev:{edit_revision}"),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn apply_evolution_op(
        &mut self,
        kind: &str,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        self.ensure_default_evolution_setup();

        if kind == "grant_naming_authority" {
            let namer_id = payload
                .get("namer_id")
                .and_then(Value::as_str)
                .filter(|s| !s.trim().is_empty())
                .ok_or_else(|| {
                    Reject::new(RejectCode::InvalidSchema, "body.namer_id", before_rev, false)
                })?;
            if let Some(species) = payload
                .get("target_species")
                .and_then(Value::as_str)
                .filter(|s| !s.trim().is_empty())
            {
                self.naming_authority
                    .allow_namer_for_species(namer_id, species);
            } else {
                self.naming_authority.allow_namer(namer_id);
            }
            let val = json!({
                "namer_id": namer_id,
                "granted": true,
            });
            return Ok((val, None));
        }

        let actor_id = payload
            .get("actor_id")
            .or_else(|| payload.get("entity_id"))
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .ok_or_else(|| {
                Reject::new(RejectCode::InvalidSchema, "body.actor_id", before_rev, false)
            })?;
        let to_species = payload
            .get("to_species")
            .or_else(|| payload.get("target_species"))
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .ok_or_else(|| {
                Reject::new(
                    RejectCode::InvalidSchema,
                    "body.to_species",
                    before_rev,
                    false,
                )
            })?;
        let assigned_name = payload
            .get("assigned_name")
            .or_else(|| payload.get("name"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string);
        let namer_id = payload
            .get("namer_id")
            .and_then(Value::as_str)
            .unwrap_or("player")
            .to_string();

        let (level, kills, mut target) = if let Some(creature) = self.ecology_creatures.get(actor_id)
        {
            let tgt = self
                .evolution_targets
                .get(actor_id)
                .cloned()
                .unwrap_or_else(|| EvolutionTarget::new(actor_id, &creature.taxonomy.species_id));
            (creature.level, creature.kills, tgt)
        } else if let Some(tgt) = self.evolution_targets.get(actor_id).cloned() {
            (1, 0, tgt)
        } else {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "evolution.actor_not_found",
                before_rev,
                false,
            ));
        };

        let ctx = EvolutionContext {
            level: payload
                .get("level")
                .and_then(Value::as_u64)
                .map(|v| v as u32)
                .unwrap_or(level),
            kills: payload
                .get("kills")
                .and_then(Value::as_u64)
                .map(|v| v as u32)
                .unwrap_or(kills),
            current_biome: payload
                .get("biome")
                .and_then(Value::as_str)
                .map(str::to_string),
            held_items: self.player_inventory.keys().cloned().collect(),
            namer_id: Some(namer_id.clone()),
            assigned_name: assigned_name.clone(),
        };

        let mut tx = EvolutionTransaction::new();
        let step_rec = tx
            .apply_evolution(
                &self.evolution_graph,
                &self.naming_authority,
                &mut target,
                to_species,
                &ctx,
            )
            .map_err(|err| match err {
                EvolutionError::NamingUnauthorized { .. }
                | EvolutionError::NamingJurisdictionDenied { .. }
                | EvolutionError::NamingTierInsufficient { .. } => Reject::new(
                    RejectCode::NotAuthorized,
                    "evolution.naming_authority",
                    before_rev,
                    false,
                ),
                _ => Reject::new(
                    RejectCode::Unavailable,
                    "evolution.condition",
                    before_rev,
                    false,
                ),
            })?
            .clone();

        self.evolution_targets
            .insert(actor_id.to_string(), target.clone());
        if let Some(creature) = self.ecology_creatures.get_mut(actor_id) {
            creature.taxonomy.species_id = target.current_species.clone();
            creature.given_name = target.given_name.clone();
            if let Some(ref gname) = target.given_name {
                creature.display_name = gname.clone();
            }
            if creature.taxonomy.rank == Rank::Common {
                creature.taxonomy.rank = Rank::Elite;
            } else if creature.taxonomy.rank == Rank::Minion {
                creature.taxonomy.rank = Rank::Common;
                creature.taxonomy.role = CombatRole::Ranger;
            }
        }

        let val = json!({
            "actor_id": actor_id,
            "namer_id": namer_id,
            "authorized": self.naming_authority.can_name(&namer_id, to_species),
            "previous_species": step_rec.previous_species,
            "new_species": step_rec.new_species,
            "given_name": step_rec.new_given_name,
        });
        let patch = DeltaPatch {
            domain: "evolution".to_string(),
            key: format!("evolve:{actor_id}"),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn apply_fast_travel_op(
        &mut self,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let district = payload
            .get("district")
            .or_else(|| payload.get("destination"))
            .or_else(|| payload.get("target"))
            .or_else(|| payload.get("region_id"))
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .ok_or_else(|| {
                Reject::new(RejectCode::InvalidSchema, "body.district", before_rev, false)
            })?;
        if let Some(value) = payload.get("region_id") {
            let target = value
                .as_str()
                .map(str::trim)
                .filter(|region| !region.is_empty())
                .ok_or_else(|| {
                    Reject::new(
                        RejectCode::InvalidSchema,
                        "body.region_id",
                        before_rev,
                        false,
                    )
                })?;
            if target != self.scope.region {
                let now = self.clock.tick;
                let mut origin = self
                    .dormant_regions
                    .get_region(&self.scope.region)
                    .cloned()
                    .unwrap_or_else(|| DormantRegionState::new(&self.scope.region, now));
                origin.last_active_tick = now;
                self.dormant_regions.register_region(origin);
                if let Some(previous) = self.dormant_regions.get_region(target) {
                    self.dormant_regions.advance_ticks(
                        target,
                        now.saturating_sub(previous.last_active_tick),
                        self.clock.ticks_per_day,
                    );
                }
                self.scope.region = target.to_owned();
            }
        }
        self.world_tags
            .insert("active_district".to_string(), district.to_string());
        let val = json!({
            "district": district,
            "region_id": self.scope.region,
            "tick": self.clock.tick,
        });
        let patch = DeltaPatch {
            domain: "travel".to_string(),
            key: "active_district".to_string(),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn apply_time_advance_op(
        &mut self,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let tpd = self.clock.ticks_per_day.max(24);
        let delta_ticks = if let Some(target_hour) =
            payload.get("target_hour").and_then(Value::as_f64)
        {
            if !target_hour.is_finite() || !(0.0..24.0).contains(&target_hour) {
                return Err(Reject::new(
                    RejectCode::InvalidSchema,
                    "body.target_hour",
                    before_rev,
                    false,
                ));
            }
            let target_in_day = ((target_hour / 24.0) * (tpd as f64)).round() as u64 % tpd;
            let cur_in_day = self.clock.tick % tpd;
            if target_in_day > cur_in_day {
                target_in_day - cur_in_day
            } else if target_in_day < cur_in_day {
                (tpd - cur_in_day) + target_in_day
            } else {
                0
            }
        } else if let Some(hours) = payload.get("hours").and_then(Value::as_f64) {
            if !hours.is_finite() || hours < 0.0 {
                return Err(Reject::new(
                    RejectCode::InvalidSchema,
                    "body.hours",
                    before_rev,
                    false,
                ));
            }
            ((hours / 24.0) * (tpd as f64)).round() as u64
        } else {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "body.target_hour_or_hours",
                before_rev,
                false,
            ));
        };

        if delta_ticks > 0 {
            self.clock.advance(delta_ticks);
        }
        let wframe = climate(&self.weather_region, self.clock.tick, 0.0);
        self.last_weather = Some(wframe.clone());
        let mut dummy_events = Vec::new();
        if !self.npc_roster.is_empty() {
            self.step_living_npcs(self.clock.tick, &wframe, &mut dummy_events);
        }

        let val = json!({
            "ticks_skipped": delta_ticks,
            "tick": self.clock.tick,
            "day": self.clock.day,
            "time_of_day_hours": self.clock.time_of_day_hours(),
        });
        let patch = DeltaPatch {
            domain: "clock".to_string(),
            key: "time_of_day".to_string(),
            value_json: val.to_string(),
            audience: Audience::Public,
        };
        Ok((val, Some(patch)))
    }

    fn apply_creature_hp_op(
        &mut self,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let actor_id = payload
            .get("actor_id")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .ok_or_else(|| {
                Reject::new(RejectCode::InvalidSchema, "body.actor_id", before_rev, false)
            })?;
        let hp01 = payload
            .get("hp01")
            .and_then(Value::as_f64)
            .filter(|v| v.is_finite())
            .map(|v| (v as f32).clamp(0.0, 1.0))
            .ok_or_else(|| {
                Reject::new(RejectCode::InvalidSchema, "body.hp01", before_rev, false)
            })?;
        let creature = self.ecology_creatures.get_mut(actor_id).ok_or_else(|| {
            Reject::new(
                RejectCode::Unavailable,
                "ecology.creature_not_found",
                before_rev,
                false,
            )
        })?;
        creature.hp01 = hp01;
        let val = json!({
            "actor_id": actor_id,
            "hp01": hp01,
        });
        Ok((val, None))
    }

    fn apply_profession_op(
        &mut self,
        payload: &Value,
        before_rev: u64,
    ) -> Result<(Value, Option<DeltaPatch>), Reject> {
        let profession_id = payload
            .get("profession_id")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .ok_or_else(|| {
                Reject::new(
                    RejectCode::InvalidSchema,
                    "body.profession_id",
                    before_rev,
                    false,
                )
            })?;
        let slot = payload
            .get("slot")
            .and_then(Value::as_str)
            .unwrap_or("secondary");
        let res = if slot == "primary" {
            self.professions
                .set_primary(&self.profession_catalog, profession_id)
        } else {
            self.professions
                .add_secondary(&self.profession_catalog, profession_id)
        };
        res.map_err(|_| {
            Reject::new(
                RejectCode::Unavailable,
                "profession.unknown_or_conflict",
                before_rev,
                false,
            )
        })?;
        let val = json!({
            "profession_id": profession_id,
            "slot": slot,
            "unlocked_recipes": self.professions.unlocked_recipes_for(&self.profession_catalog),
        });
        Ok((val, None))
    }

    /// Recover the catalog generation and historical slot pins used by this world.
    pub fn catalog_continuity(&self) -> CatalogContinuity {
        self.catalog.clone().unwrap_or_default()
    }

    pub fn character_identity(&self) -> Option<&CharacterIdentityStore> {
        self.character_identity.as_ref()
    }

    /// Serialize the complete session state into a versioned, CRC32-verified JSON snapshot.
    pub fn snapshot_json(&self) -> Result<String, SeedSessionError> {
        let payload = SeedSessionSnapshotPayload {
            world_seed: self.world_seed,
            clock: self.clock.clone(),
            rng: self.rng.clone(),
            status_registry: self.status_registry.clone(),
            status_store: self.status_store.clone(),
            dining_receipts: self.dining_receipts.clone(),
            event_bus: self.event_bus.clone(),
            atomic_world: self.atomic_world.clone(),
            causal_trace: self.causal_trace.clone(),
            region_deltas: self.region_deltas.clone(),
            fluid_ledger: FluidLedgerSnapshot::from_ledger(&self.fluid_ledger),
            quest_engine: self.quest_engine.clone(),
            economy: self.economy.clone(),
            dormant_regions: self.dormant_regions.clone(),
            world_gen: self.world_gen.clone(),
            affinity_store: self.affinity_store.clone(),
            combat: self.combat.clone(),
            raid_roster: self.raid_roster.clone(),
            professions: self.professions.clone(),
            scope: self.scope.clone(),
            revision: self.revision,
            lifecycle: self.lifecycle,
            world_deltas: self.world_deltas.clone(),
            tx_dedup: self.tx_dedup.clone(),
            next_auto_cmd_seq: self.next_auto_cmd_seq,
            sim_log: self.sim_log.clone(),
            water_budget: self.water_budget.clone(),
            hydro_rotors: self.hydro_rotors.clone(),
            hydro_gates: self.hydro_gates.clone(),
            wheel_gate_links: self.wheel_gate_links.clone(),
            gate_source_links: self.gate_source_links.clone(),
            power_ledger: self.power_ledger.clone(),
            worksites: self.worksites.clone(),
            worksite_crews: self.worksite_crews.clone(),
            worksite_lots: self.worksite_lots.clone(),
            worksite_receipts: self.worksite_receipts.clone(),
            mill_output_count: self.mill_output_count,
            hydro_caster: self.hydro_caster.clone(),
            seen_spell_casts: self.seen_spell_casts.clone(),
            active_spells: self.active_spells.clone(),
            fluid_exchange: self.fluid_exchange.clone(),
            chemistry_world: self.chemistry_world.clone(),
            semantic_materials: self.semantic_materials.clone(),
            fire_front: self.fire_front.clone(),
            material_registry: self.material_registry.clone(),
            fracture_guard: self.fracture_guard.clone(),
            fracture_config: self.fracture_config.clone(),
            fracture_salvage: self.fracture_salvage.clone(),
            weather_region: self.weather_region.clone(),
            weather_cell: self.weather_cell.clone(),
            weather_override: self.weather_override.clone(),
            last_weather: self.last_weather.clone(),
            ecology_creatures: self.ecology_creatures.clone(),
            evolution_graph: self.evolution_graph.clone(),
            player_coins: self.player_coins,
            player_inventory: self.player_inventory.clone(),
            world_objects: self.world_objects.clone(),
            claimed_quest_rewards: self.claimed_quest_rewards.clone(),
            world_metrics: self.world_metrics.clone(),
            world_tags: self.world_tags.clone(),
            rule_bundle: self.rule_bundle.clone(),
            npc_roster: self.npc_roster.clone(),
            npc_memories: self.npc_memories.clone(),
            rumor_network: self.rumor_network.clone(),
            rumor_roots: self.rumor_roots.clone(),
            relationships: self.relationships.clone(),
            factions: self.factions.clone(),
            profession_catalog: self.profession_catalog.clone(),
            naming_authority: self.naming_authority.clone(),
            evolution_targets: self.evolution_targets.clone(),
            fire_cell_ids: self.fire_cell_ids.clone(),
            fire_causal_seq: self.fire_causal_seq,
            steam_cloud_count: self.steam_cloud_count,
            playable_bootstrapped: self.playable_bootstrapped,
            catalog: self.catalog.clone(),
            character_identity: self.character_identity.clone(),
        };

        let digest_crc32 = compute_payload_crc32(&payload)?;
        let envelope = SeedSessionSnapshotEnvelope {
            schema_version: SEED_SNAPSHOT_SCHEMA_VERSION,
            digest_crc32,
            payload,
        };

        serde_json::to_string(&envelope)
            .map_err(|err| SeedSessionError::Serialization(err.to_string()))
    }

    /// Restore a full [`SeedSession`] from a versioned JSON snapshot, strictly rejecting
    /// incompatible `schema_version` values, corrupted payload digests, or invalid fluid state.
    pub fn restore_snapshot_json(json: &str) -> Result<Self, SeedSessionError> {
        let envelope = parse_and_verify_envelope(json)?;
        let mut p = envelope.payload;
        if let Some(catalog) = &mut p.catalog {
            catalog
                .normalize()
                .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;
        }
        if let Some(characters) = &p.character_identity {
            characters
                .validate_all()
                .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;
            if characters.world_seed != p.world_seed.to_string() {
                return Err(SeedSessionError::Deserialization(
                    "character_identity.world_seed".into(),
                ));
            }
        }
        let fluid_ledger = p.fluid_ledger.into_ledger()?;
        let scope = if p.scope.world.is_empty() && p.scope.epoch == 0 {
            Scope::new(
                format!("world_{:016x}", p.world_seed),
                0,
                0,
                "default_region",
                1,
            )
        } else {
            p.scope
        };
        let compiled_rules = match &p.rule_bundle {
            Some(bundle) => Some(
                CompiledRulePlan::compile(bundle)
                    .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?,
            ),
            None => None,
        };

        Ok(Self {
            world_seed: p.world_seed,
            clock: p.clock,
            rng: p.rng,
            status_registry: p.status_registry,
            status_store: p.status_store,
            dining_receipts: p.dining_receipts,
            event_bus: p.event_bus,
            atomic_world: p.atomic_world,
            causal_trace: p.causal_trace,
            region_deltas: p.region_deltas,
            fluid_ledger,
            quest_engine: p.quest_engine,
            economy: p.economy,
            dormant_regions: p.dormant_regions,
            world_gen: p.world_gen,
            affinity_store: p.affinity_store,
            combat: p.combat,
            raid_roster: p.raid_roster,
            professions: p.professions,
            scope,
            revision: p.revision,
            lifecycle: p.lifecycle,
            world_deltas: p.world_deltas,
            sim_log: p.sim_log,
            water_budget: p.water_budget,
            hydro_rotors: p.hydro_rotors,
            hydro_gates: p.hydro_gates,
            wheel_gate_links: p.wheel_gate_links,
            gate_source_links: p.gate_source_links,
            power_ledger: p.power_ledger,
            worksites: p.worksites,
            worksite_crews: p.worksite_crews,
            worksite_lots: p.worksite_lots,
            worksite_receipts: p.worksite_receipts,
            mill_output_count: p.mill_output_count,
            hydro_caster: p.hydro_caster,
            seen_spell_casts: p.seen_spell_casts,
            active_spells: p.active_spells,
            fluid_exchange: p.fluid_exchange,
            chemistry_world: p.chemistry_world,
            semantic_materials: p.semantic_materials,
            fire_front: p.fire_front,
            material_registry: p.material_registry,
            fracture_guard: p.fracture_guard,
            fracture_config: p.fracture_config,
            fracture_salvage: p.fracture_salvage,
            weather_region: p.weather_region,
            weather_cell: p.weather_cell,
            weather_override: p.weather_override,
            last_weather: p.last_weather,
            ecology_creatures: p.ecology_creatures,
            evolution_graph: p.evolution_graph,
            player_coins: p.player_coins,
            player_inventory: p.player_inventory,
            world_objects: p.world_objects,
            claimed_quest_rewards: p.claimed_quest_rewards,
            world_metrics: p.world_metrics,
            world_tags: p.world_tags,
            rule_bundle: p.rule_bundle,
            compiled_rules,
            last_rule_arbitration: None,
            last_executed_systems: Vec::new(),
            npc_roster: p.npc_roster,
            npc_memories: p.npc_memories,
            rumor_network: p.rumor_network,
            rumor_roots: p.rumor_roots,
            relationships: p.relationships,
            factions: p.factions,
            profession_catalog: p.profession_catalog,
            naming_authority: p.naming_authority,
            evolution_targets: p.evolution_targets,
            fire_cell_ids: p.fire_cell_ids,
            fire_causal_seq: p.fire_causal_seq,
            steam_cloud_count: p.steam_cloud_count,
            playable_bootstrapped: p.playable_bootstrapped,
            catalog: p.catalog,
            character_identity: p.character_identity,
            system_registry: default_session_system_registry(),
            tx_dedup: p.tx_dedup,
            next_auto_cmd_seq: p.next_auto_cmd_seq,
            save_in_progress: false,
        })
    }
}

impl Projection for SeedSession {
    fn project(&self, who: Audience, cursor: u64) -> Result<ProjectionPage, Reject> {
        self.world_deltas.project(who, cursor)
    }
}

fn canonical_command_kind(kind: &str) -> &str {
    match kind {
        "set_sluice" => "set_sluice_gate",
        "toggle_combat_mode" => "combat_switch_mode",
        "craft" => "craft_item",
        "player_attack" => "combat_attack",
        "player_guard" => "combat_action",
        "hydro_mill_work" => "waterwheel_sync",
        "npc_interact" => "interact_object",
        "collect_water" => "bucket_scoop",
        "trade_flour" => "trade_sell",
        "water_spell" => "hydro_spell",
        "npc_gift" => "give_gift",
        other => other,
    }
}

struct CanonicalSpellSchoolMeta {
    school: &'static str,
    delivery_shape: &'static str,
    detonation_shape: &'static str,
}

fn resolve_canonical_spell_school(
    raw_school: &str,
    delivery_override: Option<&str>,
) -> CanonicalSpellSchoolMeta {
    let norm = raw_school.trim().to_ascii_lowercase();
    let (school, default_delivery, detonation_shape) = match norm.as_str() {
        "fire" | "ignite" | "cinder" | "flame" => ("fire", "spell_orb", "spell_nova"),
        "frost" | "ice" | "freeze" | "cold" => ("frost", "spell_cone", "spell_nova"),
        "lightning" | "electric" | "shock" | "storm" => {
            ("lightning", "spell_lightning_chain", "spell_lightning_chain")
        }
        "water" | "hydro" | "tidal" | "splash" => ("water", "spell_orb", "spell_zone"),
        "arcane" | "mana" | "force" | "wind" => ("arcane", "spell_beam", "spell_nova"),
        "earth" | "stone" | "quake" | "geo" => ("earth", "spell_pillar", "overhead_slam"),
        "nature" | "heal" | "life" | "mend" | "thorn" => ("nature", "spell_zone", "spell_zone"),
        "shadow" | "dark" | "void" | "curse" | "necrotic" => ("shadow", "spell_nova", "spell_zone"),
        "holy" | "radiant" | "light" | "smite" | "sanctify" => ("holy", "spell_pillar", "spell_nova"),
        _ => ("water", "spell_orb", "spell_zone"),
    };
    let delivery_shape = match delivery_override
        .map(|s| s.trim().to_ascii_lowercase())
        .as_deref()
    {
        Some("spell_orb") => "spell_orb",
        Some("spell_beam") => "spell_beam",
        Some("spell_lightning_chain") => "spell_lightning_chain",
        Some("spell_cone") => "spell_cone",
        Some("spell_nova") => "spell_nova",
        Some("spell_pillar") => "spell_pillar",
        Some("spell_zone") => "spell_zone",
        _ => default_delivery,
    };
    CanonicalSpellSchoolMeta {
        school,
        delivery_shape,
        detonation_shape,
    }
}

struct SessionWeaponAttackSpec {
    weapon_class: &'static str,
    archetype_label: &'static str,
    delivery_shape: &'static str,
    vfx_school: &'static str,
    swing_archetype: WeaponSwingArchetype,
    windup_ticks: u64,
    active_ticks: u64,
    recovery_ticks: u64,
    stamina_cost: f32,
    poise_damage: f32,
    range_m: f32,
}

fn resolve_session_weapon_attack_spec(
    skill_id: &str,
    weapon_class: &str,
    swing_override: &str,
    element: &str,
) -> SessionWeaponAttackSpec {
    let probe = format!(
        "{} {} {}",
        swing_override.trim().to_ascii_lowercase(),
        weapon_class.trim().to_ascii_lowercase(),
        skill_id.trim().to_ascii_lowercase()
    );
    let vfx_school = match element.trim().to_ascii_lowercase().as_str() {
        "fire" | "ignite" => "fire",
        "ice" | "frost" | "cold" => "frost",
        "lightning" | "electric" | "shock" => "lightning",
        "water" | "hydro" => "water",
        "arcane" => "arcane",
        "earth" => "earth",
        "nature" | "heal" => "nature",
        "shadow" => "shadow",
        "holy" => "holy",
        _ => "physical",
    };

    if probe.contains("crossbow") || probe.contains("bolt") {
        return SessionWeaponAttackSpec {
            weapon_class: "crossbow",
            archetype_label: "crossbow_bolt",
            delivery_shape: "bolt_streak",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("crossbow_bolt".to_string()),
            windup_ticks: 2,
            active_ticks: 1,
            recovery_ticks: 5,
            stamina_cost: 6.0,
            poise_damage: 14.0,
            range_m: 22.0,
        };
    }
    if probe.contains("bow") || probe.contains("arrow") {
        return SessionWeaponAttackSpec {
            weapon_class: "bow_ranged",
            archetype_label: "bow_shot",
            delivery_shape: "bow_trail",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::BowShot,
            windup_ticks: 4,
            active_ticks: 1,
            recovery_ticks: 3,
            stamina_cost: 8.0,
            poise_damage: 10.0,
            range_m: 24.0,
        };
    }
    if probe.contains("2h_hammer")
        || probe.contains("warhammer")
        || probe.contains("hammer")
        || probe.contains("maul")
        || probe.contains("slam")
        || probe.contains("pickaxe")
    {
        return SessionWeaponAttackSpec {
            weapon_class: "2h_hammer",
            archetype_label: "overhead_slam",
            delivery_shape: "overhead_slam",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::HammerSlam,
            windup_ticks: 6,
            active_ticks: 3,
            recovery_ticks: 7,
            stamina_cost: 16.0,
            poise_damage: 34.0,
            range_m: 10.0,
        };
    }
    if probe.contains("2h_greatsword")
        || probe.contains("greatsword")
        || probe.contains("greataxe")
        || probe.contains("cleave")
        || probe.contains("heavy")
    {
        return SessionWeaponAttackSpec {
            weapon_class: "2h_greatsword",
            archetype_label: "heavy_cleave",
            delivery_shape: "heavy_cleave",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::SwordCleave,
            windup_ticks: 5,
            active_ticks: 3,
            recovery_ticks: 6,
            stamina_cost: 14.0,
            poise_damage: 26.0,
            range_m: 10.0,
        };
    }
    if probe.contains("polearm")
        || probe.contains("spear")
        || probe.contains("halberd")
        || probe.contains("lance")
        || probe.contains("thrust")
        || probe.contains("rapier")
    {
        return SessionWeaponAttackSpec {
            weapon_class: "polearm_spear",
            archetype_label: "thrust_lance",
            delivery_shape: "thrust_lance",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::SwordThrust,
            windup_ticks: 2,
            active_ticks: 2,
            recovery_ticks: 3,
            stamina_cost: 9.0,
            poise_damage: 14.0,
            range_m: 10.0,
        };
    }
    if probe.contains("dagger") || probe.contains("flurry") || probe.contains("knife") {
        return SessionWeaponAttackSpec {
            weapon_class: "dagger_dual",
            archetype_label: "dual_flurry",
            delivery_shape: "dual_flurry_x",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("dual_flurry".to_string()),
            windup_ticks: 1,
            active_ticks: 2,
            recovery_ticks: 2,
            stamina_cost: 5.0,
            poise_damage: 8.0,
            range_m: 10.0,
        };
    }
    if probe.contains("shield") || probe.contains("bash") || probe.contains("riposte") {
        return SessionWeaponAttackSpec {
            weapon_class: "sword_shield",
            archetype_label: "shield_bash",
            delivery_shape: "shield_bash",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("shield_bash".to_string()),
            windup_ticks: 2,
            active_ticks: 2,
            recovery_ticks: 4,
            stamina_cost: 10.0,
            poise_damage: 24.0,
            range_m: 10.0,
        };
    }
    if probe.contains("1h_axe") || probe.contains("axe") || probe.contains("mace") {
        return SessionWeaponAttackSpec {
            weapon_class: if probe.contains("mace") { "1h_mace" } else { "1h_axe" },
            archetype_label: "axe_chop",
            delivery_shape: "heavy_cleave",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("axe_chop".to_string()),
            windup_ticks: 3,
            active_ticks: 2,
            recovery_ticks: 4,
            stamina_cost: 10.0,
            poise_damage: 18.0,
            range_m: 10.0,
        };
    }
    if probe.contains("whip") {
        return SessionWeaponAttackSpec {
            weapon_class: "whip",
            archetype_label: "whip_lash",
            delivery_shape: "slash_arc",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("whip_lash".to_string()),
            windup_ticks: 3,
            active_ticks: 2,
            recovery_ticks: 4,
            stamina_cost: 8.0,
            poise_damage: 12.0,
            range_m: 10.0,
        };
    }
    if probe.contains("staff_melee") || probe.contains("quarterstaff") {
        return SessionWeaponAttackSpec {
            weapon_class: "staff_melee",
            archetype_label: "staff_sweep",
            delivery_shape: "slash_arc",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("staff_sweep".to_string()),
            windup_ticks: 3,
            active_ticks: 2,
            recovery_ticks: 4,
            stamina_cost: 9.0,
            poise_damage: 15.0,
            range_m: 10.0,
        };
    }
    if probe.contains("staff") || probe.contains("wand") || probe.contains("spell") {
        return SessionWeaponAttackSpec {
            weapon_class: "magic_staff",
            archetype_label: "staff_cast",
            delivery_shape: "spell_orb",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::StaffCast,
            windup_ticks: 4,
            active_ticks: 2,
            recovery_ticks: 4,
            stamina_cost: 4.0,
            poise_damage: 12.0,
            range_m: 18.0,
        };
    }
    if probe.contains("unarmed") || probe.contains("fist") || probe.contains("jab") {
        return SessionWeaponAttackSpec {
            weapon_class: "unarmed",
            archetype_label: "unarmed_strike",
            delivery_shape: "slash_arc",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("unarmed_strike".to_string()),
            windup_ticks: 1,
            active_ticks: 2,
            recovery_ticks: 2,
            stamina_cost: 5.0,
            poise_damage: 9.0,
            range_m: 10.0,
        };
    }
    if probe.contains("spellsword") || probe.contains("hybrid") {
        return SessionWeaponAttackSpec {
            weapon_class: "hybrid_spellsword",
            archetype_label: "spellsword_arc",
            delivery_shape: "slash_arc",
            vfx_school,
            swing_archetype: WeaponSwingArchetype::Custom("spellsword_arc".to_string()),
            windup_ticks: 2,
            active_ticks: 2,
            recovery_ticks: 3,
            stamina_cost: 8.0,
            poise_damage: 14.0,
            range_m: 10.0,
        };
    }
    SessionWeaponAttackSpec {
        weapon_class: "1h_sword",
        archetype_label: "sword_slash",
        delivery_shape: "slash_arc",
        vfx_school,
        swing_archetype: WeaponSwingArchetype::SwordSlash,
        windup_ticks: 2,
        active_ticks: 2,
        recovery_ticks: 3,
        stamina_cost: 5.0,
        poise_damage: 10.0,
        range_m: 10.0,
    }
}

fn normalize_status_id(raw: &str) -> String {
    let norm = raw
        .trim()
        .to_ascii_lowercase()
        .replace(['-', ' '], "_");
    match norm.as_str() {
        "wellfed" | "well_fed" => "well_fed".to_string(),
        "warmbroth" | "warm_broth" => "warm_broth".to_string(),
        "frostresist" | "frost_resist" => "frost_resist".to_string(),
        "warmhearth" | "warm_hearth" => "warm_hearth".to_string(),
        "warmmeal" | "warm_meal" => "warm_meal".to_string(),
        "steam" | "steamed" => "steamed".to_string(),
        "cold" | "chilled" => "chilled".to_string(),
        "frostbite" | "frostbitten" | "hypothermia_cold" => "frostbitten".to_string(),
        "scald" | "scalded" => "scalded".to_string(),
        "soak" | "soaked" => "soaked".to_string(),
        "oil" | "oiled" => "oiled".to_string(),
        "warm" | "warmed" => "warmed".to_string(),
        "overheat" | "overheated" | "desert_heatstroke" => "overheated".to_string(),
        "bleed" | "bleeding" => "bleeding".to_string(),
        "grievous" | "grievous_wound" => "grievous_wound".to_string(),
        "shock" | "shocked" | "electrified" => "shocked".to_string(),
        "silence" | "silenced" | "mute" => "silenced".to_string(),
        "stun" | "stunned" => "stunned".to_string(),
        "poison" | "poisoned" | "mire_miasma" | "ash_choke" => "poisoned".to_string(),
        "venom" | "envenomed" => "envenomed".to_string(),
        "web" | "webbed" => "webbed".to_string(),
        "refresh" | "refreshed" => "refreshed".to_string(),
        "haste" | "hasted" => "hasted".to_string(),
        "fortify" | "fortified" => "fortified".to_string(),
        "bladequenched" | "blade_quenched" => "blade_quenched".to_string(),
        _ => norm,
    }
}

fn resolve_dining_buff_ids(
    explicit_buff_id: Option<&str>,
    explicit_buff_ids: Option<&Vec<Value>>,
    dish_id: &str,
    serving_id: &str,
    source: &str,
) -> Vec<String> {
    let mut out = Vec::new();
    if let Some(arr) = explicit_buff_ids {
        for v in arr {
            if let Some(s) = v.as_str().filter(|s| !s.trim().is_empty()) {
                out.push(normalize_status_id(s));
            }
        }
    }
    if let Some(bid) = explicit_buff_id.filter(|s| !s.trim().is_empty()) {
        let norm = normalize_status_id(bid);
        if !out.contains(&norm) {
            out.push(norm);
        }
    }
    if !out.is_empty() {
        return out;
    }

    let hint = format!("{dish_id} {serving_id} {source}").to_ascii_lowercase();
    out.push("well_fed".to_string());
    if hint.contains("broth") || hint.contains("soup") || hint.contains("stew") {
        out.push("warm_broth".to_string());
    }
    if hint.contains("frost") || hint.contains("spice") || hint.contains("pepper") || hint.contains("cider") {
        out.push("frost_resist".to_string());
    }
    if hint.contains("bread") || hint.contains("feast") || hint.contains("meal") || hint.contains("hearth") {
        if !out.iter().any(|s| s == "warm_broth") {
            out.push("warm_meal".to_string());
        }
    }
    out
}

fn npc_schedule_for_hour(role: &str, hour: f64) -> (&'static str, &'static str) {
    let h = hour.rem_euclid(24.0);
    if (5.0..11.0).contains(&h) {
        let act = match role {
            "blacksmith" => "stoking_forge",
            "mill_overseer" => "inspecting_sluice",
            "harbor_merchant" => "opening_stalls",
            "guild_master" => "reviewing_bounties",
            _ => "morning_watch",
        };
        ("morning_forge", act)
    } else if (11.0..18.0).contains(&h) {
        let act = match role {
            "blacksmith" => "forging_orders",
            "mill_overseer" => "milling_grain",
            "harbor_merchant" => "trading_goods",
            "guild_master" => "court_audience",
            _ => "market_patrol",
        };
        ("market_hours", act)
    } else if (18.0..22.0).contains(&h) {
        let act = if role == "town_guard" {
            "lantern_patrol"
        } else {
            "tavern_hearth_chat"
        };
        ("evening_tavern", act)
    } else {
        let act = if role == "town_guard" {
            "night_watch"
        } else {
            "sleeping_quarters"
        };
        ("night_rest", act)
    }
}

struct RecipeSpec {
    catalog_recipe_id: &'static str,
    profession_id: &'static str,
    input_item: &'static str,
    input_qty: u64,
    output_item: &'static str,
    output_qty: u64,
    xp_reward: u64,
}

fn lookup_recipe_spec(recipe_key: &str) -> Option<RecipeSpec> {
    match recipe_key.trim().to_ascii_lowercase().as_str() {
        "recipe_iron_ingot" | "iron_ingot" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_iron_ingot",
            profession_id: "blacksmith",
            input_item: "iron_ore",
            input_qty: 2,
            output_item: "iron_ingot",
            output_qty: 1,
            xp_reward: 30,
        }),
        "recipe_tempered_blade" | "quenched_blade" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_tempered_blade",
            profession_id: "blacksmith",
            input_item: "iron_ore",
            input_qty: 2,
            output_item: "quenched_blade",
            output_qty: 1,
            xp_reward: 50,
        }),
        "recipe_healing_draught" | "healing_draught" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_healing_draught",
            profession_id: "alchemist",
            input_item: "herb_bundle",
            input_qty: 2,
            output_item: "healing_draught",
            output_qty: 1,
            xp_reward: 35,
        }),
        "recipe_silver_oil" | "silver_oil" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_silver_oil",
            profession_id: "alchemist",
            input_item: "herb_bundle",
            input_qty: 2,
            output_item: "silver_oil",
            output_qty: 1,
            xp_reward: 40,
        }),
        "recipe_hearth_stew" | "hearth_stew" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_hearth_stew",
            profession_id: "cook",
            input_item: "wheat_grain",
            input_qty: 2,
            output_item: "hearth_stew",
            output_qty: 1,
            xp_reward: 25,
        }),
        "hearth_bread" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_hearth_stew",
            profession_id: "cook",
            input_item: "wheat_grain",
            input_qty: 2,
            output_item: "hearth_bread",
            output_qty: 1,
            xp_reward: 25,
        }),
        "recipe_trail_ration" | "trail_ration" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_trail_ration",
            profession_id: "cook",
            input_item: "wheat_grain",
            input_qty: 2,
            output_item: "trail_ration",
            output_qty: 2,
            xp_reward: 20,
        }),
        "recipe_brass_gear" | "brass_gear" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_brass_gear",
            profession_id: "hydro_engineering",
            input_item: "brass_ingot",
            input_qty: 1,
            output_item: "brass_gear",
            output_qty: 1,
            xp_reward: 45,
        }),
        "recipe_sluice_valve" | "sluice_valve" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_sluice_valve",
            profession_id: "hydro_engineering",
            input_item: "brass_ingot",
            input_qty: 2,
            output_item: "sluice_valve",
            output_qty: 1,
            xp_reward: 55,
        }),
        "ember_lantern" => Some(RecipeSpec {
            catalog_recipe_id: "ember_lantern",
            profession_id: "hydro_engineering",
            input_item: "brass_ingot",
            input_qty: 1,
            output_item: "ember_lantern",
            output_qty: 1,
            xp_reward: 40,
        }),
        "recipe_survey_scroll" | "survey_scroll" => Some(RecipeSpec {
            catalog_recipe_id: "recipe_survey_scroll",
            profession_id: "cartographer",
            input_item: "wheat_grain",
            input_qty: 1,
            output_item: "survey_scroll",
            output_qty: 1,
            xp_reward: 35,
        }),
        _ => None,
    }
}

fn parse_voxel_tuples(arr: &[Value]) -> Vec<([i32; 3], u16)> {
    let mut out = Vec::new();
    for item in arr {
        if let Some(tuple) = item.as_array() {
            if tuple.len() >= 4 {
                if let (Some(x), Some(y), Some(z), Some(m)) = (
                    tuple[0].as_i64(),
                    tuple[1].as_i64(),
                    tuple[2].as_i64(),
                    tuple[3].as_u64(),
                ) {
                    out.push(([x as i32, y as i32, z as i32], m as u16));
                }
            }
        }
    }
    out
}

fn salvage_item_name_for_material(mat_id: u16) -> String {
    match mat_id {
        1 => "stone_salvage".to_string(),
        2 => "timber_salvage".to_string(),
        3 => "iron_salvage".to_string(),
        other => format!("material_{other}_salvage"),
    }
}

fn parse_fluid_kind(raw: &str) -> FluidKind {
    match raw.trim().to_ascii_lowercase().as_str() {
        "oil" => FluidKind::Oil,
        "magma" | "lava" | "molten" => FluidKind::Magma,
        "dye" | "brine" => FluidKind::Dye,
        _ => FluidKind::Water,
    }
}

fn compute_payload_crc32(
    payload: &SeedSessionSnapshotPayload,
) -> Result<String, SeedSessionError> {
    let bytes = serde_json::to_vec(payload)
        .map_err(|err| SeedSessionError::Serialization(err.to_string()))?;
    let crc = crc32fast::hash(&bytes);
    Ok(format!("{crc:08x}"))
}

fn extract_top_level_json_field_bytes<'a>(json: &'a str, target_key: &str) -> Option<&'a [u8]> {
    raw_object_fields(json)?.get(target_key).copied()
}

/// Raw top-level values from a syntactically validated JSON object, rejecting repeated keys.
pub(crate) fn raw_object_fields(json: &str) -> Option<BTreeMap<String, &[u8]>> {
    let bytes = json.as_bytes();
    let len = bytes.len();
    let mut i = 0;
    let mut fields = BTreeMap::new();

    fn skip_ws(b: &[u8], i: &mut usize) {
        while *i < b.len() && matches!(b[*i], b' ' | b'\t' | b'\r' | b'\n') {
            *i += 1;
        }
    }

    fn scan_string_end(b: &[u8], start: usize) -> Option<usize> {
        if b.get(start) != Some(&b'"') {
            return None;
        }
        let mut idx = start + 1;
        while idx < b.len() {
            match b[idx] {
                b'\\' => idx += 2,
                b'"' => return Some(idx + 1),
                _ => idx += 1,
            }
        }
        None
    }

    fn scan_value_end(b: &[u8], start: usize) -> Option<usize> {
        let mut idx = start;
        skip_ws(b, &mut idx);
        let first = *b.get(idx)?;
        match first {
            b'"' => scan_string_end(b, idx),
            b'{' | b'[' => {
                let mut depth = 0usize;
                while idx < b.len() {
                    match b[idx] {
                        b'"' => idx = scan_string_end(b, idx)?,
                        b'{' | b'[' => {
                            depth += 1;
                            idx += 1;
                        }
                        b'}' | b']' => {
                            depth = depth.checked_sub(1)?;
                            idx += 1;
                            if depth == 0 {
                                return Some(idx);
                            }
                        }
                        _ => idx += 1,
                    }
                }
                None
            }
            _ => {
                while idx < b.len()
                    && !matches!(b[idx], b',' | b'}' | b']' | b' ' | b'\t' | b'\r' | b'\n')
                {
                    idx += 1;
                }
                Some(idx)
            }
        }
    }

    skip_ws(bytes, &mut i);
    if bytes.get(i) != Some(&b'{') {
        return None;
    }
    i += 1;
    while i < len {
        skip_ws(bytes, &mut i);
        if bytes.get(i) == Some(&b'}') {
            return Some(fields);
        }
        let key_start = i;
        let key_end = scan_string_end(bytes, key_start)?;
        let key_str: String = serde_json::from_slice(&bytes[key_start..key_end]).ok()?;
        i = key_end;
        skip_ws(bytes, &mut i);
        if bytes.get(i) != Some(&b':') {
            return None;
        }
        i += 1;
        skip_ws(bytes, &mut i);
        let val_start = i;
        let val_end = scan_value_end(bytes, val_start)?;
        if fields.insert(key_str, &bytes[val_start..val_end]).is_some() {
            return None;
        }
        i = val_end;
        skip_ws(bytes, &mut i);
        if bytes.get(i) == Some(&b',') {
            i += 1;
        }
    }
    None
}

fn parse_and_verify_envelope(
    json: &str,
) -> Result<SeedSessionSnapshotEnvelope, SeedSessionError> {
    let raw_value: Value = serde_json::from_str(json)
        .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;

    let version_u64 = raw_value
        .get("schema_version")
        .and_then(Value::as_u64)
        .ok_or_else(|| {
            SeedSessionError::Deserialization("missing integer field 'schema_version'".to_string())
        })?;
    let version = u32::try_from(version_u64).map_err(|_| {
        SeedSessionError::Deserialization("schema_version exceeds u32 range".to_string())
    })?;
    if version != SEED_SNAPSHOT_SCHEMA_VERSION {
        return Err(SeedSessionError::IncompatibleSchemaVersion {
            expected: SEED_SNAPSHOT_SCHEMA_VERSION,
            actual: version,
        });
    }

    let envelope: SeedSessionSnapshotEnvelope = serde_json::from_str(json)
        .map_err(|err| SeedSessionError::Deserialization(err.to_string()))?;

    let raw_crc = extract_top_level_json_field_bytes(json, "payload")
        .map(|slice| format!("{:08x}", crc32fast::hash(slice)));
    let computed = compute_payload_crc32(&envelope.payload)?;

    let digest_ok = envelope.digest_crc32 == computed
        || raw_crc.as_deref() == Some(envelope.digest_crc32.as_str());
    if !digest_ok {
        return Err(SeedSessionError::CorruptedSnapshotDigest {
            expected: envelope.digest_crc32,
            actual: raw_crc.unwrap_or(computed),
        });
    }

    Ok(envelope)
}

fn json_err(code: &str, message: &str) -> String {
    json!({
        "ok": false,
        "code": code,
        "error": message,
    })
    .to_string()
}

/// Lossless, deterministic, JSON-safe serde adapter for domain stores whose internal
/// `BTreeMap`s use non-string composite keys (e.g. `(String, String)`, `MemoryKey`,
/// `RumorRootKey`, `RelationshipKey`). Encodes maps as ordered entry arrays so
/// `serde_json` never rejects non-string map keys while preserving exact roundtrip parity.
mod json_safe_serde {
    use serde::de::{
        self, DeserializeOwned, DeserializeSeed, Deserializer, EnumAccess, MapAccess, SeqAccess,
        VariantAccess, Visitor,
    };
    use serde::ser::{
        self, Serialize, SerializeMap, SerializeSeq, SerializeStruct, SerializeStructVariant,
        SerializeTuple, SerializeTupleStruct, SerializeTupleVariant, Serializer,
    };
    use serde::{Deserialize, Serialize as DeriveSerialize};
    use std::fmt;

    #[derive(Debug, Clone, DeriveSerialize, Deserialize)]
    #[serde(tag = "t", content = "v")]
    enum SafeVal {
        Unit,
        Bool(bool),
        I64(i64),
        U64(u64),
        F32(f32),
        F64(f64),
        Char(char),
        Str(String),
        Bytes(Vec<u8>),
        None,
        Some(Box<SafeVal>),
        Seq(Vec<SafeVal>),
        Map(Vec<(SafeVal, SafeVal)>),
        Variant(String, Option<Box<SafeVal>>),
    }

    #[derive(Debug, Clone)]
    struct SafeErr(String);

    impl fmt::Display for SafeErr {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            f.write_str(&self.0)
        }
    }

    impl std::error::Error for SafeErr {}

    impl ser::Error for SafeErr {
        fn custom<T: fmt::Display>(msg: T) -> Self {
            Self(msg.to_string())
        }
    }

    impl de::Error for SafeErr {
        fn custom<T: fmt::Display>(msg: T) -> Self {
            Self(msg.to_string())
        }
    }

    pub fn serialize<T, S>(value: &T, serializer: S) -> Result<S::Ok, S::Error>
    where
        T: Serialize,
        S: Serializer,
    {
        let safe = value
            .serialize(SafeValSerializer)
            .map_err(ser::Error::custom)?;
        safe.serialize(serializer)
    }

    pub fn deserialize<'de, T, D>(deserializer: D) -> Result<T, D::Error>
    where
        T: DeserializeOwned,
        D: Deserializer<'de>,
    {
        let safe = SafeVal::deserialize(deserializer)?;
        T::deserialize(safe).map_err(de::Error::custom)
    }

    struct SafeValSerializer;

    impl Serializer for SafeValSerializer {
        type Ok = SafeVal;
        type Error = SafeErr;
        type SerializeSeq = SeqSer;
        type SerializeTuple = SeqSer;
        type SerializeTupleStruct = SeqSer;
        type SerializeTupleVariant = TupleVarSer;
        type SerializeMap = MapSer;
        type SerializeStruct = MapSer;
        type SerializeStructVariant = StructVarSer;

        fn serialize_bool(self, v: bool) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Bool(v))
        }
        fn serialize_i8(self, v: i8) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::I64(i64::from(v)))
        }
        fn serialize_i16(self, v: i16) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::I64(i64::from(v)))
        }
        fn serialize_i32(self, v: i32) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::I64(i64::from(v)))
        }
        fn serialize_i64(self, v: i64) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::I64(v))
        }
        fn serialize_u8(self, v: u8) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::U64(u64::from(v)))
        }
        fn serialize_u16(self, v: u16) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::U64(u64::from(v)))
        }
        fn serialize_u32(self, v: u32) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::U64(u64::from(v)))
        }
        fn serialize_u64(self, v: u64) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::U64(v))
        }
        fn serialize_f32(self, v: f32) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::F32(v))
        }
        fn serialize_f64(self, v: f64) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::F64(v))
        }
        fn serialize_char(self, v: char) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Char(v))
        }
        fn serialize_str(self, v: &str) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Str(v.to_string()))
        }
        fn serialize_bytes(self, v: &[u8]) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Bytes(v.to_vec()))
        }
        fn serialize_none(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::None)
        }
        fn serialize_some<T: ?Sized + Serialize>(self, value: &T) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Some(Box::new(value.serialize(SafeValSerializer)?)))
        }
        fn serialize_unit(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Unit)
        }
        fn serialize_unit_struct(self, _name: &'static str) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Unit)
        }
        fn serialize_unit_variant(
            self,
            _name: &'static str,
            _variant_index: u32,
            variant: &'static str,
        ) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Variant(variant.to_string(), None))
        }
        fn serialize_newtype_struct<T: ?Sized + Serialize>(
            self,
            _name: &'static str,
            value: &T,
        ) -> Result<SafeVal, SafeErr> {
            value.serialize(SafeValSerializer)
        }
        fn serialize_newtype_variant<T: ?Sized + Serialize>(
            self,
            _name: &'static str,
            _variant_index: u32,
            variant: &'static str,
            value: &T,
        ) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Variant(
                variant.to_string(),
                Some(Box::new(value.serialize(SafeValSerializer)?)),
            ))
        }
        fn serialize_seq(self, len: Option<usize>) -> Result<SeqSer, SafeErr> {
            Ok(SeqSer(Vec::with_capacity(len.unwrap_or(0))))
        }
        fn serialize_tuple(self, len: usize) -> Result<SeqSer, SafeErr> {
            Ok(SeqSer(Vec::with_capacity(len)))
        }
        fn serialize_tuple_struct(
            self,
            _name: &'static str,
            len: usize,
        ) -> Result<SeqSer, SafeErr> {
            Ok(SeqSer(Vec::with_capacity(len)))
        }
        fn serialize_tuple_variant(
            self,
            _name: &'static str,
            _variant_index: u32,
            variant: &'static str,
            len: usize,
        ) -> Result<TupleVarSer, SafeErr> {
            Ok(TupleVarSer {
                variant: variant.to_string(),
                elems: Vec::with_capacity(len),
            })
        }
        fn serialize_map(self, len: Option<usize>) -> Result<MapSer, SafeErr> {
            Ok(MapSer {
                entries: Vec::with_capacity(len.unwrap_or(0)),
                pending_key: None,
            })
        }
        fn serialize_struct(
            self,
            _name: &'static str,
            len: usize,
        ) -> Result<MapSer, SafeErr> {
            Ok(MapSer {
                entries: Vec::with_capacity(len),
                pending_key: None,
            })
        }
        fn serialize_struct_variant(
            self,
            _name: &'static str,
            _variant_index: u32,
            variant: &'static str,
            len: usize,
        ) -> Result<StructVarSer, SafeErr> {
            Ok(StructVarSer {
                variant: variant.to_string(),
                entries: Vec::with_capacity(len),
            })
        }
    }

    struct SeqSer(Vec<SafeVal>);

    impl SerializeSeq for SeqSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_element<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), SafeErr> {
            self.0.push(value.serialize(SafeValSerializer)?);
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Seq(self.0))
        }
    }

    impl SerializeTuple for SeqSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_element<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), SafeErr> {
            self.0.push(value.serialize(SafeValSerializer)?);
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Seq(self.0))
        }
    }

    impl SerializeTupleStruct for SeqSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_field<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), SafeErr> {
            self.0.push(value.serialize(SafeValSerializer)?);
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Seq(self.0))
        }
    }

    struct TupleVarSer {
        variant: String,
        elems: Vec<SafeVal>,
    }

    impl SerializeTupleVariant for TupleVarSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_field<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), SafeErr> {
            self.elems.push(value.serialize(SafeValSerializer)?);
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Variant(
                self.variant,
                Some(Box::new(SafeVal::Seq(self.elems))),
            ))
        }
    }

    struct MapSer {
        entries: Vec<(SafeVal, SafeVal)>,
        pending_key: Option<SafeVal>,
    }

    impl SerializeMap for MapSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_key<T: ?Sized + Serialize>(&mut self, key: &T) -> Result<(), SafeErr> {
            self.pending_key = Some(key.serialize(SafeValSerializer)?);
            Ok(())
        }
        fn serialize_value<T: ?Sized + Serialize>(&mut self, value: &T) -> Result<(), SafeErr> {
            let k = self
                .pending_key
                .take()
                .ok_or_else(|| SafeErr("missing map key".to_string()))?;
            let v = value.serialize(SafeValSerializer)?;
            self.entries.push((k, v));
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Map(self.entries))
        }
    }

    impl SerializeStruct for MapSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_field<T: ?Sized + Serialize>(
            &mut self,
            key: &'static str,
            value: &T,
        ) -> Result<(), SafeErr> {
            let v = value.serialize(SafeValSerializer)?;
            self.entries.push((SafeVal::Str(key.to_string()), v));
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Map(self.entries))
        }
    }

    struct StructVarSer {
        variant: String,
        entries: Vec<(SafeVal, SafeVal)>,
    }

    impl SerializeStructVariant for StructVarSer {
        type Ok = SafeVal;
        type Error = SafeErr;
        fn serialize_field<T: ?Sized + Serialize>(
            &mut self,
            key: &'static str,
            value: &T,
        ) -> Result<(), SafeErr> {
            let v = value.serialize(SafeValSerializer)?;
            self.entries.push((SafeVal::Str(key.to_string()), v));
            Ok(())
        }
        fn end(self) -> Result<SafeVal, SafeErr> {
            Ok(SafeVal::Variant(
                self.variant,
                Some(Box::new(SafeVal::Map(self.entries))),
            ))
        }
    }

    impl<'de> Deserializer<'de> for SafeVal {
        type Error = SafeErr;

        fn deserialize_any<V: Visitor<'de>>(self, visitor: V) -> Result<V::Value, SafeErr> {
            match self {
                SafeVal::Unit => visitor.visit_unit(),
                SafeVal::Bool(b) => visitor.visit_bool(b),
                SafeVal::I64(n) => visitor.visit_i64(n),
                SafeVal::U64(n) => visitor.visit_u64(n),
                SafeVal::F32(f) => visitor.visit_f32(f),
                SafeVal::F64(f) => visitor.visit_f64(f),
                SafeVal::Char(c) => visitor.visit_char(c),
                SafeVal::Str(s) => visitor.visit_string(s),
                SafeVal::Bytes(b) => visitor.visit_byte_buf(b),
                SafeVal::None => visitor.visit_none(),
                SafeVal::Some(inner) => visitor.visit_some(*inner),
                SafeVal::Seq(elems) => visitor.visit_seq(SafeSeqAccess(elems.into_iter())),
                SafeVal::Map(entries) => visitor.visit_map(SafeMapAccess {
                    iter: entries.into_iter(),
                    pending_val: None,
                }),
                SafeVal::Variant(name, val) => {
                    visitor.visit_enum(SafeEnumAccess { name, val })
                }
            }
        }

        fn deserialize_option<V: Visitor<'de>>(self, visitor: V) -> Result<V::Value, SafeErr> {
            match self {
                SafeVal::None | SafeVal::Unit => visitor.visit_none(),
                SafeVal::Some(inner) => visitor.visit_some(*inner),
                other => visitor.visit_some(other),
            }
        }

        fn deserialize_newtype_struct<V: Visitor<'de>>(
            self,
            _name: &'static str,
            visitor: V,
        ) -> Result<V::Value, SafeErr> {
            visitor.visit_newtype_struct(self)
        }

        fn deserialize_enum<V: Visitor<'de>>(
            self,
            _name: &'static str,
            _variants: &'static [&'static str],
            visitor: V,
        ) -> Result<V::Value, SafeErr> {
            match self {
                SafeVal::Variant(name, val) => visitor.visit_enum(SafeEnumAccess { name, val }),
                SafeVal::Str(name) => visitor.visit_enum(SafeEnumAccess { name, val: None }),
                other => Err(SafeErr(format!("expected enum variant, found {other:?}"))),
            }
        }

        serde::forward_to_deserialize_any! {
            bool i8 i16 i32 i64 i128 u8 u16 u32 u64 u128 f32 f64 char str string
            bytes byte_buf unit unit_struct seq tuple tuple_struct map struct identifier
            ignored_any
        }
    }

    struct SafeSeqAccess(std::vec::IntoIter<SafeVal>);

    impl<'de> SeqAccess<'de> for SafeSeqAccess {
        type Error = SafeErr;
        fn next_element_seed<T: DeserializeSeed<'de>>(
            &mut self,
            seed: T,
        ) -> Result<Option<T::Value>, SafeErr> {
            match self.0.next() {
                Some(v) => seed.deserialize(v).map(Some),
                None => Ok(None),
            }
        }
    }

    struct SafeMapAccess {
        iter: std::vec::IntoIter<(SafeVal, SafeVal)>,
        pending_val: Option<SafeVal>,
    }

    impl<'de> MapAccess<'de> for SafeMapAccess {
        type Error = SafeErr;
        fn next_key_seed<K: DeserializeSeed<'de>>(
            &mut self,
            seed: K,
        ) -> Result<Option<K::Value>, SafeErr> {
            match self.iter.next() {
                Some((k, v)) => {
                    self.pending_val = Some(v);
                    seed.deserialize(k).map(Some)
                }
                None => Ok(None),
            }
        }
        fn next_value_seed<V: DeserializeSeed<'de>>(
            &mut self,
            seed: V,
        ) -> Result<V::Value, SafeErr> {
            let v = self
                .pending_val
                .take()
                .ok_or_else(|| SafeErr("missing map value".to_string()))?;
            seed.deserialize(v)
        }
    }

    struct SafeEnumAccess {
        name: String,
        val: Option<Box<SafeVal>>,
    }

    impl<'de> EnumAccess<'de> for SafeEnumAccess {
        type Error = SafeErr;
        type Variant = SafeVariantAccess;

        fn variant_seed<V: DeserializeSeed<'de>>(
            self,
            seed: V,
        ) -> Result<(V::Value, Self::Variant), SafeErr> {
            let v = seed.deserialize(SafeVal::Str(self.name))?;
            Ok((v, SafeVariantAccess(self.val)))
        }
    }

    struct SafeVariantAccess(Option<Box<SafeVal>>);

    impl<'de> VariantAccess<'de> for SafeVariantAccess {
        type Error = SafeErr;

        fn unit_variant(self) -> Result<(), SafeErr> {
            match self.0 {
                None => Ok(()),
                Some(other) => Err(SafeErr(format!("expected unit variant, got {other:?}"))),
            }
        }

        fn newtype_variant_seed<T: DeserializeSeed<'de>>(
            self,
            seed: T,
        ) -> Result<T::Value, SafeErr> {
            let val = self
                .0
                .ok_or_else(|| SafeErr("expected newtype variant payload".to_string()))?;
            seed.deserialize(*val)
        }

        fn tuple_variant<V: Visitor<'de>>(
            self,
            _len: usize,
            visitor: V,
        ) -> Result<V::Value, SafeErr> {
            match self.0.map(|b| *b) {
                Some(SafeVal::Seq(elems)) => visitor.visit_seq(SafeSeqAccess(elems.into_iter())),
                other => Err(SafeErr(format!("expected tuple variant seq, got {other:?}"))),
            }
        }

        fn struct_variant<V: Visitor<'de>>(
            self,
            _fields: &'static [&'static str],
            visitor: V,
        ) -> Result<V::Value, SafeErr> {
            match self.0.map(|b| *b) {
                Some(SafeVal::Map(entries)) => visitor.visit_map(SafeMapAccess {
                    iter: entries.into_iter(),
                    pending_val: None,
                }),
                other => Err(SafeErr(format!("expected struct variant map, got {other:?}"))),
            }
        }
    }
}

#[cfg(test)]
mod combat_feel_and_spell_tests {
    use super::*;
    use crate::combat::SwingPhase;
    use crate::combat_rules::UnifiedWeaponProfile;
    use crate::encounter::default_archetype_weapons;

    fn dispatch_ok(session: &mut SeedSession, id: &str, cmd: Value) -> Value {
        let raw = session.dispatch_command_with_id(id, &cmd.to_string());
        match serde_json::from_str::<Value>(&raw) {
            Ok(v) => v,
            Err(e) => panic!("invalid JSON response for {id}: {e}"),
        }
    }

    #[test]
    fn unified_weapon_profile_defaults_and_archetype_metadata_are_backward_compatible() {
        let legacy_json = json!({
            "weapon_id": "legacy_blade",
            "skill_id": "legacy_blade",
            "name": "Legacy Blade",
            "range_m": 3.0,
            "stamina_cost": 12.0,
            "mana_cost": 0.0,
            "ap_cost": 1,
            "cooldown_ms": 800,
            "windup_ms": 180,
            "active_ms": 100,
            "recovery_ms": 200,
            "base_damage": 20.0,
            "poise_damage": 15.0,
            "element": "physical"
        });
        let parsed: UnifiedWeaponProfile = match serde_json::from_value(legacy_json) {
            Ok(p) => p,
            Err(e) => panic!("legacy UnifiedWeaponProfile must deserialize cleanly: {e}"),
        };
        assert!(parsed.swing_archetype.is_empty());
        assert!(parsed.vfx_school.is_empty());
        assert!(parsed.delivery_shape.is_empty());

        let weapons = default_archetype_weapons();
        assert_eq!(weapons.len(), 14);
        for (wid, profile) in &weapons {
            assert!(
                !profile.swing_archetype.is_empty(),
                "weapon {wid} missing swing_archetype"
            );
            assert!(
                !profile.vfx_school.is_empty(),
                "weapon {wid} missing vfx_school"
            );
            assert!(
                !profile.delivery_shape.is_empty(),
                "weapon {wid} missing delivery_shape"
            );
        }
    }

    #[test]
    fn session_combat_attack_resolves_real_weapon_archetype_and_swing_ticks() {
        let cases: &[(&str, &str, WeaponSwingArchetype, u64)] = &[
            ("polearm_spear", "spear_thrust", WeaponSwingArchetype::SwordThrust, 2),
            ("2h_greatsword", "heavy_cleave", WeaponSwingArchetype::SwordCleave, 5),
            ("2h_hammer", "overhead_slam", WeaponSwingArchetype::HammerSlam, 6),
            ("bow_ranged", "longbow_release", WeaponSwingArchetype::BowShot, 4),
            (
                "dagger_dual",
                "dual_flurry",
                WeaponSwingArchetype::Custom("dual_flurry".to_string()),
                1,
            ),
            ("1h_sword", "longsword_slash", WeaponSwingArchetype::SwordSlash, 2),
        ];

        for (idx, (weapon_class, skill_id, expected_arch, expected_windup)) in
            cases.iter().enumerate()
        {
            let mut session = SeedSession::new_from_seed(90_000 + idx as u64);
            session.bootstrap_playable_world(None);
            let resp = dispatch_ok(
                &mut session,
                &format!("atk_{idx}"),
                json!({
                    "cmd": "combat_attack",
                    "caster_id": "hero",
                    "target_id": "dummy_raider",
                    "weapon_class": weapon_class,
                    "skill_id": skill_id,
                    "base_damage": 18.0
                }),
            );
            assert_eq!(resp["ok"], Value::Bool(true), "attack failed for {weapon_class}: {resp}");
            assert_eq!(resp["result"]["weapon_class"], json!(weapon_class));
            assert_eq!(resp["result"]["windup_ticks"], json!(expected_windup));
            assert!(resp["result"]["active_ticks"].as_u64().unwrap_or(0) >= 1);
            assert!(resp["result"]["recovery_ticks"].as_u64().unwrap_or(0) >= 2);
            assert_eq!(session.combat.active_swing_archetype("hero"), Some(expected_arch));
            if let Some(hero) = session.combat.combatant("hero") {
                assert_eq!(hero.swing_phase, SwingPhase::Windup);
            } else {
                panic!("missing hero combatant");
            }

            // Stepping beyond windup + active + recovery returns hero to Idle.
            session.step(2000);
            if let Some(hero) = session.combat.combatant("hero") {
                assert_eq!(hero.swing_phase, SwingPhase::Idle);
            }
        }
    }

    #[test]
    fn session_cast_spell_supports_all_9_canonical_schools_and_aliases() {
        let mut session = SeedSession::new_from_seed(91_000);
        session.bootstrap_playable_world(None);

        let school_inputs = [
            ("fire", "fire", "spell_orb"),
            ("frost", "frost", "spell_cone"),
            ("ice", "frost", "spell_cone"),
            ("lightning", "lightning", "spell_lightning_chain"),
            ("water", "water", "spell_orb"),
            ("arcane", "arcane", "spell_beam"),
            ("earth", "earth", "spell_pillar"),
            ("nature", "nature", "spell_zone"),
            ("heal", "nature", "spell_zone"),
            ("shadow", "shadow", "spell_nova"),
            ("holy", "holy", "spell_pillar"),
        ];

        for (idx, (input_elem, expected_school, expected_delivery)) in
            school_inputs.iter().enumerate()
        {
            let resp = dispatch_ok(
                &mut session,
                &format!("spell_{idx}_{input_elem}"),
                json!({
                    "cmd": "cast_spell",
                    "element": input_elem,
                    "mana_cost": 4.0,
                    "liters": 1.0,
                    "entity_id": 1
                }),
            );
            assert_eq!(
                resp["ok"],
                Value::Bool(true),
                "spell {input_elem} failed: {resp}"
            );
            assert_eq!(resp["result"]["school"], json!(expected_school));
            assert_eq!(resp["result"]["vfx_school"], json!(expected_school));
            assert_eq!(resp["result"]["delivery_shape"], json!(expected_delivery));
            assert_eq!(
                resp["result"]["stage_cues"]["charge"],
                json!("spell_sigil")
            );
        }
    }

    #[test]
    fn session_degrade_and_repair_equipment_roundtrip() {
        let mut session = SeedSession::new_from_seed(91_500);
        session.bootstrap_playable_world(None);

        let deg = dispatch_ok(
            &mut session,
            "deg_weapon_1",
            json!({
                "cmd": "degrade_equipment",
                "slot_key": "Weapon",
                "wear_delta": 0.65
            }),
        );
        assert_eq!(deg["ok"], Value::Bool(true));
        let after_deg = deg["result"]["durability_01"].as_f64().unwrap();
        assert!((after_deg - 0.35).abs() < 1e-5, "after_deg={after_deg}");

        let rep_part = dispatch_ok(
            &mut session,
            "rep_weapon_1",
            json!({
                "cmd": "repair_equipment",
                "slot_key": "Weapon",
                "restore_delta": 0.40
            }),
        );
        assert_eq!(rep_part["ok"], Value::Bool(true));
        let after_part = rep_part["result"]["durability_01"].as_f64().unwrap();
        assert!((after_part - 0.75).abs() < 1e-5, "after_part={after_part}");
        assert!((rep_part["result"]["wear_01"].as_f64().unwrap() - 0.25).abs() < 1e-5);

        let rep_full = dispatch_ok(
            &mut session,
            "rep_weapon_2",
            json!({
                "cmd": "repair_equipment",
                "slot": "weapon",
                "restore_delta": 1.0
            }),
        );
        assert_eq!(rep_full["ok"], Value::Bool(true));
        assert!((rep_full["result"]["durability_01"].as_f64().unwrap() - 1.0).abs() < 1e-5);
        assert!((rep_full["result"]["wear_01"].as_f64().unwrap() - 0.0).abs() < 1e-5);
    }
}
