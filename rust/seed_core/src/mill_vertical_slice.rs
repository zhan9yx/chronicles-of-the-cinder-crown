//! Authoritative Rust Hydro-Mill Vertical-Slice Engine (`V03-N`).
//!
//! Replaces client-side GDScript flour fabrication and `required_power_j: 0` shortcuts
//! with a single deterministic, fail-closed simulation state machine coupling:
//! 1. Sluice gate aperture (`HydroGate`, rectangular weir `Q ~ a^(3/2)`) -> canal discharge (`m^3/s`);
//! 2. Coupled waterwheel hydraulic torque & mechanical power (`WaterwheelCoupleState` +
//!    `step_waterwheel_coupling`, zero-fake-spin, locked-shaft reaction);
//! 3. Single-spend mechanical energy accounting (`PowerLedger`) + atomic mill worksite orders
//!    (`Worksite`, `CrewRoster`, `TrackedLot`, strictly `>= 36 J` per flour sack, zero double-spend);
//! 4. Mass-conserving bucket & stone trough water accounting (`FluidLedger`, empty container
//!    contract, `>= 10.0 L` real bucket pour target);
//! 5. Unified atomic quest receipt (`q_hydro_mill`: Stage 0 Talk to Tomas -> Stage 1 In Progress ->
//!    Stage 2 Deliver Receipt -> Stage 3 Settled, strictly idempotent);
//! 6. Bit-exact F5/F9 JSON snapshot envelope with canonical FIPS 180-4 SHA-256 digest and
//!    invariant verification.

use crate::fluid_container::{FluidContainer, FluidKind, FluidLedger};
use crate::harvest::{TrackedLot, WeatherCondition};
use crate::hydro::HydroGate;
use crate::rigid_exchange::{WaterwheelCoupleState, step_waterwheel_coupling};
use crate::rule_pack::{canonical_json, sha256_hex};
use crate::world_life::{CrewMember, CrewRoster, PowerLedger, WorkOrderReceipt, Worksite, WorksiteKind};
use serde::{Deserialize, Serialize};
use std::f64::consts::PI;
use thiserror::Error;

/// Canonical vertical-slice quest identifier.
pub const MILL_QUEST_ID: &str = "q_hydro_mill";
/// Canonical hydro-mill worksite identifier.
pub const MILL_WORKSITE_ID: &str = "mill_cinder_river";
/// Canonical waterwheel power-delivery source identifier.
pub const MILL_WHEEL_ID: &str = "waterwheel_mill_01";
/// Canonical sluice gate identifier.
pub const MILL_GATE_ID: &str = "sluice_mill_main";
/// Canonical overseer NPC identifier.
pub const MILL_OVERSEER_NPC_ID: &str = "npc_mill_overseer_tomas";
/// Canonical mill crew lead identifier.
pub const MILL_WORKER_ID: &str = "npc_miller_ada";
/// Canonical guild faction identifier.
pub const MILL_FACTION_ID: &str = "cinder_crown_guild";
/// Canal plunge pool fluid container identifier.
pub const CANAL_POOL_CONTAINER_ID: &str = "canal_plunge_pool";
/// Player wooden bucket fluid container identifier.
pub const BUCKET_CONTAINER_ID: &str = "wooden_bucket";
/// Blue-stone mill trough fluid container identifier.
pub const STONE_TROUGH_CONTAINER_ID: &str = "stone_trough";

/// Authoritative mechanical energy cost per flour sack (Joules). Never zero.
pub const JOULES_PER_FLOUR_SACK: u64 = 36;
/// Required real flour sacks for `q_hydro_mill` settlement.
pub const REQUIRED_FLOUR_SACKS: u64 = 2;
/// Required conserved trough water volume (liters) for `q_hydro_mill` settlement.
pub const REQUIRED_TROUGH_LITERS: f64 = 10.0;
/// Atomic settlement coin payout (copper).
pub const SETTLEMENT_REWARD_COINS: u64 = 120;
/// Atomic settlement XP payout.
pub const SETTLEMENT_REWARD_XP: u64 = 150;
/// Atomic settlement guild reputation payout.
pub const SETTLEMENT_REWARD_REPUTATION: i32 = 25;
/// Versioned snapshot schema identifier.
pub const MILL_SCHEMA_VERSION: u32 = 1;

/// Maximum full-open canal discharge (`m^3/s`, equal to 250 L/s).
pub const MAX_CANAL_DISCHARGE_M3S: f64 = 0.25;
/// Nominal full-open jet inflow velocity at the wheel paddles (`m/s`).
pub const NOMINAL_INFLOW_MPS: f64 = 3.6;
/// Hydraulic head drop across the millrace chute (`m`).
pub const HEAD_DROP_M: f64 = 2.4;
/// Waterwheel rotational moment of inertia (`kg*m^2`).
pub const WHEEL_INERTIA_KG_M2: f64 = 16.0;
/// Waterwheel effective paddle lever radius (`m`).
pub const WHEEL_RADIUS_M: f64 = 1.25;
/// Waterwheel active submerged paddle area (`m^2`).
pub const WHEEL_BLADE_AREA_M2: f64 = 0.65;
/// Millstone grinding resistance load torque (`N*m`).
pub const MILLSTONE_LOAD_TORQUE_NM: f64 = 65.0;
/// Bearing static friction torque (`N*m`).
pub const WHEEL_FRICTION_TORQUE_NM: f64 = 0.5;
/// Bearing viscous damping (`N*m*s/rad`).
pub const WHEEL_VISCOUS_DAMPING_NM_S: f64 = 0.5;

/// Plunge pool capacity (liters).
pub const CANAL_POOL_CAPACITY_L: f64 = 500.0;
/// Initial plunge pool water volume (liters) in the canal basin.
pub const CANAL_POOL_INITIAL_L: f64 = 200.0;
/// Player wooden bucket capacity (liters). Starts strictly empty.
pub const BUCKET_CAPACITY_L: f64 = 15.0;
/// Blue-stone mill trough capacity (liters). Starts strictly empty.
pub const STONE_TROUGH_CAPACITY_L: f64 = 60.0;
/// Initial mill hopper wheat grain quantity.
pub const INITIAL_WHEAT_GRAIN_QTY: u64 = 64;
/// Maximum allowed single-call simulation step (`s`).
pub const MAX_STEP_DT_SEC: f64 = 60.0;
/// Deterministic internal physics substep ceiling (`s`).
const FIXED_PHYSICS_SUBSTEP_SEC: f64 = 0.05;
/// Volume comparison epsilon (liters).
const VOLUME_EPSILON_L: f64 = 1.0e-6;

/// Progression stages for the authoritative `q_hydro_mill` contract.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MillQuestStage {
    /// Stage 0: Talk to Tomas to accept the hydro-mill contract.
    TalkToTomas = 0,
    /// Stage 1: Open sluice, grind real flour (>= 2 sacks via PowerLedger), and fill stone trough (>= 10 L).
    InProgress = 1,
    /// Stage 2: All physical objectives verified; deliver receipt to Tomas.
    ReadyToDeliver = 2,
    /// Stage 3: Atomically settled (coins + XP + reputation paid); strictly idempotent.
    Settled = 3,
}

impl MillQuestStage {
    pub const fn as_u8(self) -> u8 {
        match self {
            Self::TalkToTomas => 0,
            Self::InProgress => 1,
            Self::ReadyToDeliver => 2,
            Self::Settled => 3,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::TalkToTomas => "talk_to_tomas",
            Self::InProgress => "in_progress",
            Self::ReadyToDeliver => "ready_to_deliver",
            Self::Settled => "settled",
        }
    }
}

/// Structured fail-closed errors returned by [`HydroMillVerticalSlice`].
#[derive(Debug, Clone, PartialEq, Error)]
pub enum MillSliceError {
    #[error("sluice aperture must be finite and within [0.0, 1.0], got {0}")]
    InvalidAperture(f32),
    #[error("physics step dt_sec must be finite and within [0.0, 60.0], got {0}")]
    InvalidDeltaTime(f32),
    #[error("fluid transfer liters must be finite and strictly > 0.0, got {0}")]
    InvalidFluidAmount(f32),
    #[error("wooden bucket is already full (capacity {capacity_l:.2} L)")]
    BucketFull { capacity_l: f64 },
    #[error("wooden bucket is empty; scoop water from the canal first")]
    BucketEmpty,
    #[error("canal plunge pool has no available water to scoop")]
    SourceEmpty,
    #[error("contract q_hydro_mill has not been accepted from Tomas yet")]
    ContractNotAccepted,
    #[error("contract q_hydro_mill is already active")]
    ContractAlreadyAccepted,
    #[error("contract q_hydro_mill is already settled and cannot be claimed again")]
    AlreadySettled,
    #[error("contract objectives incomplete: flour {flour_sacks}/{required_flour} sacks, trough {trough_liters:.2}/{required_trough_l:.2} L")]
    InsufficientObjectives {
        flour_sacks: u64,
        required_flour: u64,
        trough_liters: f64,
        required_trough_l: f64,
    },
    #[error("authoritative PowerLedger consumed energy insufficient: {consumed_j}/{required_j} J")]
    InsufficientVerifiedPower { consumed_j: u64, required_j: u64 },
    #[error("conservation invariant violated: {0}")]
    ConservationViolation(String),
    #[error("invalid hydro-mill snapshot: {0}")]
    InvalidSnapshot(String),
    #[error("snapshot SHA-256 digest mismatch: expected {expected}, actual {actual}")]
    SnapshotDigestMismatch { expected: String, actual: String },
    #[error("unsupported hydro-mill snapshot schema_version {0}")]
    UnsupportedSchemaVersion(u32),
}

impl MillSliceError {
    /// Machine-readable snake_case rejection reason / error code.
    pub fn code(&self) -> &'static str {
        match self {
            Self::InvalidAperture(_) => "invalid_aperture",
            Self::InvalidDeltaTime(_) => "invalid_dt",
            Self::InvalidFluidAmount(_) => "invalid_fluid_amount",
            Self::BucketFull { .. } => "bucket_full",
            Self::BucketEmpty => "bucket_empty",
            Self::SourceEmpty => "source_empty",
            Self::ContractNotAccepted => "contract_not_accepted",
            Self::ContractAlreadyAccepted => "already_accepted",
            Self::AlreadySettled => "already_settled",
            Self::InsufficientObjectives {
                flour_sacks,
                required_flour,
                trough_liters,
                required_trough_l,
            } => {
                let flour_short = *flour_sacks < *required_flour;
                let water_short = *trough_liters + VOLUME_EPSILON_L < *required_trough_l;
                match (flour_short, water_short) {
                    (true, true) => "insufficient_flour_and_water",
                    (true, false) => "insufficient_flour",
                    (false, true) => "insufficient_trough_water",
                    (false, false) => "objectives_unverified",
                }
            }
            Self::InsufficientVerifiedPower { .. } => "insufficient_verified_power",
            Self::ConservationViolation(_) => "conservation_violation",
            Self::InvalidSnapshot(_) => "invalid_snapshot",
            Self::SnapshotDigestMismatch { .. } => "snapshot_digest_mismatch",
            Self::UnsupportedSchemaVersion(_) => "unsupported_schema_version",
        }
    }
}

/// Telemetry returned by [`HydroMillVerticalSlice::set_sluice_aperture`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MillSluiceOutcome {
    pub sluice_aperture: f64,
    pub gate_flow_factor: f64,
    pub discharge_m3s: f64,
    pub stream_connected: bool,
    pub wheel_rpm: f64,
    pub quest_stage: MillQuestStage,
    pub ready_to_settle: bool,
}

/// Live physical & quest telemetry returned by [`HydroMillVerticalSlice::step_physics`]
/// and [`HydroMillVerticalSlice::telemetry`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MillStepTelemetry {
    pub dt_sec: f64,
    pub sluice_aperture: f64,
    pub discharge_m3s: f64,
    pub wheel_rpm: f64,
    pub wheel_omega_rad_s: f64,
    pub wheel_angle_rad: f64,
    pub fluid_torque_nm: f64,
    pub reaction_torque_nm: f64,
    pub mechanical_power_w: f64,
    pub load_power_w: f64,
    pub accumulated_j: f64,
    pub available_power_j: f64,
    pub consumed_power_j: f64,
    pub required_power_per_sack_j: u64,
    pub power_conservation_error_j: u64,
    pub flour_sacks: u64,
    pub total_flour_produced: u64,
    pub delivered_flour_sacks: u64,
    pub step_flour_produced: u64,
    pub grain_remaining: u64,
    pub bucket_liters: f64,
    pub trough_liters: f64,
    pub canal_liters: f64,
    pub mass_conservation_error_l: f64,
    pub quest_stage: MillQuestStage,
    pub ready_to_settle: bool,
    pub step_count: u64,
    pub sim_time_s: f64,
    pub shaft_locked: bool,
}

/// Result of [`HydroMillVerticalSlice::bucket_scoop`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BucketScoopOutcome {
    pub requested_liters: f64,
    pub scooped_liters: f64,
    pub bucket_liters: f64,
    pub bucket_capacity_liters: f64,
    pub canal_liters: f64,
    pub trough_liters: f64,
    pub mass_conservation_error_l: f64,
    pub quest_stage: MillQuestStage,
    pub ready_to_settle: bool,
}

/// Result of [`HydroMillVerticalSlice::bucket_pour_trough`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BucketPourOutcome {
    pub requested_liters: f64,
    pub poured_liters: f64,
    pub accepted_liters: f64,
    pub overflow_liters: f64,
    pub bucket_liters: f64,
    pub trough_liters: f64,
    pub trough_target_liters: f64,
    pub trough_satisfied: bool,
    pub mass_conservation_error_l: f64,
    pub quest_stage: MillQuestStage,
    pub ready_to_settle: bool,
}

/// Result of [`HydroMillVerticalSlice::accept_contract`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ContractAcceptOutcome {
    pub quest_id: String,
    pub overseer_npc_id: String,
    pub quest_stage: MillQuestStage,
    pub required_flour_sacks: u64,
    pub required_power_per_sack_j: u64,
    pub required_trough_liters: f64,
    pub flour_sacks: u64,
    pub trough_liters: f64,
    pub ready_to_settle: bool,
}

/// Immutable, SHA-256 signed receipt emitted once upon atomic settlement of `q_hydro_mill`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MillQuestReceipt {
    pub receipt_id: String,
    pub quest_id: String,
    pub overseer_npc_id: String,
    pub worksite_id: String,
    pub faction_id: String,
    pub flour_sacks_delivered: u64,
    pub power_consumed_j: u64,
    pub trough_liters_verified: f64,
    pub work_order_ids: Vec<String>,
    pub coins_awarded: u64,
    pub xp_awarded: u64,
    pub reputation_awarded: i32,
    pub settled_step: u64,
    pub settled_sim_time_s: f64,
    pub receipt_digest_sha256: String,
}

impl MillQuestReceipt {
    fn compute_digest(&self) -> String {
        let payload = serde_json::json!({
            "receipt_id": self.receipt_id,
            "quest_id": self.quest_id,
            "overseer_npc_id": self.overseer_npc_id,
            "worksite_id": self.worksite_id,
            "faction_id": self.faction_id,
            "flour_sacks_delivered": self.flour_sacks_delivered,
            "power_consumed_j": self.power_consumed_j,
            "trough_liters_verified": self.trough_liters_verified,
            "work_order_ids": self.work_order_ids,
            "coins_awarded": self.coins_awarded,
            "xp_awarded": self.xp_awarded,
            "reputation_awarded": self.reputation_awarded,
            "settled_step": self.settled_step,
            "settled_sim_time_s": self.settled_sim_time_s,
        });
        sha256_hex(canonical_json(&payload).as_bytes())
    }
}

/// Signed JSON snapshot envelope for bit-exact F5/F9 save and cold restore.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MillSnapshotEnvelope {
    pub schema_version: u32,
    pub digest_sha256: String,
    pub state: HydroMillVerticalSlice,
}

/// Sole authoritative hydro-mill vertical-slice simulation engine.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HydroMillVerticalSlice {
    pub schema_version: u32,
    pub sluice_gate: HydroGate,
    pub waterwheel: WaterwheelCoupleState,
    pub power_ledger: PowerLedger,
    pub worksite: Worksite,
    pub crew: CrewRoster,
    pub grain_lot: TrackedLot,
    pub fluid_ledger: FluidLedger,
    pub step_count: u64,
    pub sim_time_s: f64,
    pub sluice_opened_ever: bool,
    pub last_discharge_m3s: f64,
    pub last_fluid_torque_nm: f64,
    pub last_reaction_torque_nm: f64,
    pub last_mechanical_power_w: f64,
    pub last_load_power_w: f64,
    pub flour_sacks: u64,
    pub total_flour_produced: u64,
    pub delivered_flour_sacks: u64,
    pub total_scooped_liters: f64,
    pub total_poured_trough_liters: f64,
    pub work_receipts: Vec<WorkOrderReceipt>,
    pub quest_stage: MillQuestStage,
    pub settlement_receipt: Option<MillQuestReceipt>,
    pub player_coins: u64,
    pub player_xp: u64,
    pub guild_reputation: i32,
}

impl Default for HydroMillVerticalSlice {
    fn default() -> Self {
        Self::new()
    }
}

impl HydroMillVerticalSlice {
    /// Construct a fresh hydro-mill vertical slice starting with:
    /// - Sluice gate closed (`aperture = 0.0`, waterwheel stationary at `0 RPM`);
    /// - Empty single-spend `PowerLedger` and real `36 J/sack` worksite;
    /// - Empty watertight `wooden_bucket` and `stone_trough` plus stocked `canal_plunge_pool`;
    /// - `q_hydro_mill` at Stage 0 (`TalkToTomas`).
    pub fn new() -> Self {
        let sluice_gate = HydroGate::new(
            MILL_GATE_ID,
            (MAX_CANAL_DISCHARGE_M3S * 1000.0) as f32,
            0.0,
        );

        let mut waterwheel = WaterwheelCoupleState::new(
            WHEEL_INERTIA_KG_M2,
            WHEEL_RADIUS_M,
            WHEEL_BLADE_AREA_M2,
        );
        waterwheel.stream_connected = false;
        waterwheel.inflow_velocity = [NOMINAL_INFLOW_MPS, 0.0, 0.0];
        waterwheel.head_drop_m = HEAD_DROP_M;
        waterwheel.volumetric_flow_m3_s = MAX_CANAL_DISCHARGE_M3S;
        waterwheel.millstone_load_torque_nm = MILLSTONE_LOAD_TORQUE_NM;
        waterwheel.friction_torque_nm = WHEEL_FRICTION_TORQUE_NM;
        waterwheel.viscous_damping_nm_s = WHEEL_VISCOUS_DAMPING_NM_S;

        let worksite = Worksite {
            worksite_id: MILL_WORKSITE_ID.to_string(),
            kind: WorksiteKind::Cooking,
            region_id: "region_gray_sail_port".to_string(),
            owner_id: MILL_OVERSEER_NPC_ID.to_string(),
            expected_input_item_id: "wheat_grain".to_string(),
            required_input_qty: 1,
            output_item_id: "milled_flour".to_string(),
            output_qty: 1,
            output_unit_weight_g: 1000,
            output_shelf_life_ticks: 10_000_000,
            output_temp_c_tenths: 180,
            output_min_safe_temp_c_tenths: 20,
            output_max_safe_temp_c_tenths: 320,
            required_power_j: JOULES_PER_FLOUR_SACK,
            base_duration_ticks: 1,
            bad_weather_delay_ticks: 0,
            completed_orders: 0,
            rev: 1,
        };

        let crew = CrewRoster::new(vec![CrewMember::active(MILL_WORKER_ID, "miller")]);

        let grain_lot = TrackedLot::new(
            "lot_mill_wheat_01",
            "wheat_grain",
            INITIAL_WHEAT_GRAIN_QTY,
            1000,
            "farm_cinder_river_01",
            10_000_000,
            0,
            160,
            20,
            320,
            "plot_river_wheat_01",
            MILL_WORKER_ID,
        );

        let mut fluid_ledger = FluidLedger::new();
        let _ = fluid_ledger
            .register_container(FluidContainer::new(CANAL_POOL_CONTAINER_ID, CANAL_POOL_CAPACITY_L));
        let _ = fluid_ledger.fill(CANAL_POOL_CONTAINER_ID, CANAL_POOL_INITIAL_L, FluidKind::Water);
        let _ = fluid_ledger
            .register_container(FluidContainer::new(BUCKET_CONTAINER_ID, BUCKET_CAPACITY_L));
        let _ = fluid_ledger.register_container(FluidContainer::new(
            STONE_TROUGH_CONTAINER_ID,
            STONE_TROUGH_CAPACITY_L,
        ));
        let _ = fluid_ledger.bind_port("port_canal_plunge_pool", CANAL_POOL_CONTAINER_ID);
        let _ = fluid_ledger.bind_port("port_mill_stone_trough", STONE_TROUGH_CONTAINER_ID);

        Self {
            schema_version: MILL_SCHEMA_VERSION,
            sluice_gate,
            waterwheel,
            power_ledger: PowerLedger::new(),
            worksite,
            crew,
            grain_lot,
            fluid_ledger,
            step_count: 0,
            sim_time_s: 0.0,
            sluice_opened_ever: false,
            last_discharge_m3s: 0.0,
            last_fluid_torque_nm: 0.0,
            last_reaction_torque_nm: 0.0,
            last_mechanical_power_w: 0.0,
            last_load_power_w: 0.0,
            flour_sacks: 0,
            total_flour_produced: 0,
            delivered_flour_sacks: 0,
            total_scooped_liters: 0.0,
            total_poured_trough_liters: 0.0,
            work_receipts: Vec::new(),
            quest_stage: MillQuestStage::TalkToTomas,
            settlement_receipt: None,
            player_coins: 0,
            player_xp: 0,
            guild_reputation: 0,
        }
    }

    /// Current sluice gate aperture in `[0.0, 1.0]`.
    pub fn sluice_aperture(&self) -> f64 {
        f64::from(self.sluice_gate.opening01)
    }

    /// Current waterwheel rotational speed in revolutions per minute (`RPM`).
    pub fn wheel_rpm(&self) -> f64 {
        (self.waterwheel.omega_rad_s * 60.0) / (2.0 * PI)
    }

    /// Total accumulated real mechanical load energy credited to `PowerLedger` plus sub-joule carry.
    pub fn accumulated_j(&self) -> f64 {
        (self.power_ledger.total_credited_j() as f64) + self.power_ledger.total_sub_joule_carry()
    }

    /// Unspent real mechanical energy currently buffered in `PowerLedger` plus sub-joule carry.
    pub fn available_power_j(&self) -> f64 {
        (self.power_ledger.available_j() as f64) + self.power_ledger.total_sub_joule_carry()
    }

    /// Current liquid volume in the player's wooden bucket (liters).
    pub fn bucket_liters(&self) -> f64 {
        self.fluid_ledger
            .get_container(BUCKET_CONTAINER_ID)
            .map_or(0.0, |c| c.volume_liters)
    }

    /// Current liquid volume in the blue-stone mill trough (liters).
    pub fn trough_liters(&self) -> f64 {
        self.fluid_ledger
            .get_container(STONE_TROUGH_CONTAINER_ID)
            .map_or(0.0, |c| c.volume_liters)
    }

    /// Current liquid volume in the canal plunge pool (liters).
    pub fn canal_liters(&self) -> f64 {
        self.fluid_ledger
            .get_container(CANAL_POOL_CONTAINER_ID)
            .map_or(0.0, |c| c.volume_liters)
    }

    /// Whether all physical milling and water delivery objectives are satisfied.
    pub fn objectives_met(&self) -> bool {
        let verified_power_j = REQUIRED_FLOUR_SACKS.saturating_mul(JOULES_PER_FLOUR_SACK);
        self.flour_sacks >= REQUIRED_FLOUR_SACKS
            && self.power_ledger.total_consumed_j() >= verified_power_j
            && self.trough_liters() + VOLUME_EPSILON_L >= REQUIRED_TROUGH_LITERS
            && self.total_poured_trough_liters + VOLUME_EPSILON_L >= REQUIRED_TROUGH_LITERS
            && self.power_ledger.conservation_error_j() == 0
            && self.fluid_ledger.mass_conservation_error() <= VOLUME_EPSILON_L
    }

    /// Whether `q_hydro_mill` is currently accepted, physically satisfied, and ready to settle.
    pub fn ready_to_settle(&self) -> bool {
        self.quest_stage == MillQuestStage::ReadyToDeliver && self.objectives_met()
    }

    /// Set the sluice gate aperture strictly within `[0.0, 1.0]`.
    /// Rejects non-finite or out-of-range inputs fail-closed without mutating state.
    pub fn set_sluice_aperture(&mut self, aperture: f32) -> Result<MillSluiceOutcome, MillSliceError> {
        if !aperture.is_finite() || !(0.0..=1.0).contains(&aperture) {
            return Err(MillSliceError::InvalidAperture(aperture));
        }

        self.sluice_gate.set_opening(aperture);
        let flow_factor = f64::from(self.sluice_gate.flow_factor());
        let discharge_m3s = MAX_CANAL_DISCHARGE_M3S * flow_factor;
        let connected = aperture > 0.0 && discharge_m3s > 0.0;
        self.waterwheel.stream_connected = connected;
        self.last_discharge_m3s = discharge_m3s;
        if connected {
            self.sluice_opened_ever = true;
        }
        self.refresh_quest_stage();

        Ok(MillSluiceOutcome {
            sluice_aperture: self.sluice_aperture(),
            gate_flow_factor: flow_factor,
            discharge_m3s,
            stream_connected: connected,
            wheel_rpm: self.wheel_rpm(),
            quest_stage: self.quest_stage,
            ready_to_settle: self.ready_to_settle(),
        })
    }

    /// Lock or unlock the waterwheel drive shaft. When locked, hydraulic torque produces
    /// equal-and-opposite reaction torque, `0 RPM`, `0 W`, and `0 J` delivered.
    pub fn set_shaft_locked(&mut self, locked: bool) -> MillStepTelemetry {
        self.waterwheel.shaft_locked = locked;
        if locked {
            self.waterwheel.omega_rad_s = 0.0;
            self.last_mechanical_power_w = 0.0;
            self.last_load_power_w = 0.0;
        }
        self.telemetry(0.0, 0)
    }

    /// Advance coupled hydro-mill physics by `dt_sec` seconds, crediting real load work into
    /// `PowerLedger` and atomically executing `36 J` millstone grinding orders.
    pub fn step_physics(&mut self, dt_sec: f32) -> Result<MillStepTelemetry, MillSliceError> {
        if !dt_sec.is_finite() || dt_sec < 0.0 || f64::from(dt_sec) > MAX_STEP_DT_SEC {
            return Err(MillSliceError::InvalidDeltaTime(dt_sec));
        }
        if dt_sec == 0.0 {
            return Ok(self.telemetry(0.0, 0));
        }

        let total_dt = f64::from(dt_sec);
        let substeps = ((total_dt / FIXED_PHYSICS_SUBSTEP_SEC).ceil() as u64).max(1);
        let sub_dt = total_dt / (substeps as f64);
        let calm = WeatherCondition::calm(180);

        let mut step_flour_produced: u64 = 0;

        for _ in 0..substeps {
            self.step_count = self.step_count.saturating_add(1);
            self.sim_time_s += sub_dt;

            let gate_factor = f64::from(self.sluice_gate.flow_factor());
            let discharge_m3s = MAX_CANAL_DISCHARGE_M3S * gate_factor;
            let connected = self.sluice_gate.opening01 > 0.0 && discharge_m3s > 0.0;

            // Replenish canal plunge pool up to capacity when sluice is flowing (zero drift).
            if connected {
                if let Some(pool) = self.fluid_ledger.get_container(CANAL_POOL_CONTAINER_ID) {
                    let free = pool.free_capacity_liters();
                    let inflow_l = (discharge_m3s * 1000.0 * sub_dt).min(free);
                    if inflow_l > 0.0 {
                        let _ = self
                            .fluid_ledger
                            .fill(CANAL_POOL_CONTAINER_ID, inflow_l, FluidKind::Water);
                    }
                }
            }

            // Couple waterwheel to scaled sluice discharge and step real rigid-fluid exchange.
            let saved_inflow = self.waterwheel.inflow_velocity;
            let saved_q = self.waterwheel.volumetric_flow_m3_s;
            self.waterwheel.stream_connected = connected;
            self.waterwheel.inflow_velocity = [
                saved_inflow[0] * gate_factor,
                saved_inflow[1] * gate_factor,
                saved_inflow[2] * gate_factor,
            ];
            self.waterwheel.volumetric_flow_m3_s = discharge_m3s;

            let report = step_waterwheel_coupling(&mut self.waterwheel, sub_dt);

            self.waterwheel.inflow_velocity = saved_inflow;
            self.waterwheel.volumetric_flow_m3_s = saved_q;

            self.last_discharge_m3s = discharge_m3s;
            self.last_fluid_torque_nm = report.fluid_torque_nm;
            self.last_reaction_torque_nm = report.reaction_torque_nm;
            self.last_mechanical_power_w = report.mechanical_power_watts;
            self.last_load_power_w = if sub_dt > 0.0 {
                report.load_work_delta_j / sub_dt
            } else {
                0.0
            };

            // Credit strictly real mechanical load work into single-spend PowerLedger.
            self.power_ledger
                .credit_waterwheel_step(MILL_WHEEL_ID, self.step_count, &report)
                .map_err(|err| MillSliceError::ConservationViolation(err.to_string()))?;

            // Execute authoritative 36 J/sack mill grinding orders via PowerLedger.
            while self.worksite.required_power_j >= JOULES_PER_FLOUR_SACK
                && self
                    .power_ledger
                    .available_j_for_sources(Some(&[MILL_WHEEL_ID]))
                    >= self.worksite.required_power_j
                && self.grain_lot.qty >= self.worksite.required_input_qty
            {
                let next_ord = self.worksite.completed_orders.saturating_add(1);
                let order_id = format!("mill_grind:{}:s{}:n{}", MILL_WORKSITE_ID, self.step_count, next_ord);
                match self.power_ledger.schedule_work_atomic(
                    &mut self.worksite,
                    &mut self.crew,
                    &mut self.grain_lot,
                    order_id,
                    &calm,
                    self.step_count,
                    Some(&[MILL_WHEEL_ID]),
                ) {
                    Ok(receipt) => {
                        let qty = receipt.output_lot.qty;
                        self.flour_sacks = self.flour_sacks.saturating_add(qty);
                        self.total_flour_produced = self.total_flour_produced.saturating_add(qty);
                        step_flour_produced = step_flour_produced.saturating_add(qty);
                        self.work_receipts.push(receipt);
                    }
                    Err(_) => break,
                }
            }
        }

        if self.power_ledger.conservation_error_j() != 0 {
            return Err(MillSliceError::ConservationViolation(format!(
                "power ledger conservation error {} J",
                self.power_ledger.conservation_error_j()
            )));
        }

        self.refresh_quest_stage();
        Ok(self.telemetry(total_dt, step_flour_produced))
    }

    /// Scoop conserved water from the canal plunge pool into the player's wooden bucket.
    pub fn bucket_scoop(&mut self, liters: f32) -> Result<BucketScoopOutcome, MillSliceError> {
        if !liters.is_finite() || liters <= 0.0 {
            return Err(MillSliceError::InvalidFluidAmount(liters));
        }

        let bucket_free = self
            .fluid_ledger
            .get_container(BUCKET_CONTAINER_ID)
            .map_or(0.0, |c| c.free_capacity_liters());
        if bucket_free <= 1.0e-9 {
            return Err(MillSliceError::BucketFull {
                capacity_l: BUCKET_CAPACITY_L,
            });
        }

        let canal_avail = self.canal_liters();
        if canal_avail <= 1.0e-9 {
            return Err(MillSliceError::SourceEmpty);
        }

        let req = f64::from(liters);
        let outcome = self
            .fluid_ledger
            .scoop(CANAL_POOL_CONTAINER_ID, BUCKET_CONTAINER_ID, req)
            .map_err(|err| MillSliceError::ConservationViolation(err.to_string()))?;

        if outcome.accepted_by_target_liters <= 0.0 {
            return Err(MillSliceError::SourceEmpty);
        }

        self.total_scooped_liters += outcome.accepted_by_target_liters;
        let err_l = self.fluid_ledger.mass_conservation_error();
        if err_l > VOLUME_EPSILON_L {
            return Err(MillSliceError::ConservationViolation(format!(
                "fluid conservation error {err_l} L after scoop"
            )));
        }

        Ok(BucketScoopOutcome {
            requested_liters: req,
            scooped_liters: outcome.accepted_by_target_liters,
            bucket_liters: self.bucket_liters(),
            bucket_capacity_liters: BUCKET_CAPACITY_L,
            canal_liters: self.canal_liters(),
            trough_liters: self.trough_liters(),
            mass_conservation_error_l: err_l,
            quest_stage: self.quest_stage,
            ready_to_settle: self.ready_to_settle(),
        })
    }

    /// Pour conserved water from the player's wooden bucket into the blue-stone mill trough.
    pub fn bucket_pour_trough(&mut self, liters: f32) -> Result<BucketPourOutcome, MillSliceError> {
        if !liters.is_finite() || liters <= 0.0 {
            return Err(MillSliceError::InvalidFluidAmount(liters));
        }

        let bucket_avail = self.bucket_liters();
        if bucket_avail <= 1.0e-9 {
            return Err(MillSliceError::BucketEmpty);
        }

        let req = f64::from(liters);
        let outcome = self
            .fluid_ledger
            .pour(BUCKET_CONTAINER_ID, STONE_TROUGH_CONTAINER_ID, req)
            .map_err(|err| MillSliceError::ConservationViolation(err.to_string()))?;

        self.total_poured_trough_liters += outcome.accepted_by_target_liters;
        let err_l = self.fluid_ledger.mass_conservation_error();
        if err_l > VOLUME_EPSILON_L {
            return Err(MillSliceError::ConservationViolation(format!(
                "fluid conservation error {err_l} L after pour"
            )));
        }

        self.refresh_quest_stage();
        let trough_l = self.trough_liters();

        Ok(BucketPourOutcome {
            requested_liters: req,
            poured_liters: outcome.removed_from_source_liters,
            accepted_liters: outcome.accepted_by_target_liters,
            overflow_liters: outcome.overflow_liters,
            bucket_liters: self.bucket_liters(),
            trough_liters: trough_l,
            trough_target_liters: REQUIRED_TROUGH_LITERS,
            trough_satisfied: trough_l + VOLUME_EPSILON_L >= REQUIRED_TROUGH_LITERS,
            mass_conservation_error_l: err_l,
            quest_stage: self.quest_stage,
            ready_to_settle: self.ready_to_settle(),
        })
    }

    /// Stage 0 -> Stage 1 (or Stage 2 if physical work was already completed):
    /// accept the `q_hydro_mill` contract from Tomas.
    pub fn accept_contract(&mut self) -> Result<ContractAcceptOutcome, MillSliceError> {
        match self.quest_stage {
            MillQuestStage::TalkToTomas => {
                self.quest_stage = MillQuestStage::InProgress;
                self.refresh_quest_stage();
                Ok(ContractAcceptOutcome {
                    quest_id: MILL_QUEST_ID.to_string(),
                    overseer_npc_id: MILL_OVERSEER_NPC_ID.to_string(),
                    quest_stage: self.quest_stage,
                    required_flour_sacks: REQUIRED_FLOUR_SACKS,
                    required_power_per_sack_j: JOULES_PER_FLOUR_SACK,
                    required_trough_liters: REQUIRED_TROUGH_LITERS,
                    flour_sacks: self.flour_sacks,
                    trough_liters: self.trough_liters(),
                    ready_to_settle: self.ready_to_settle(),
                })
            }
            MillQuestStage::InProgress | MillQuestStage::ReadyToDeliver => {
                Err(MillSliceError::ContractAlreadyAccepted)
            }
            MillQuestStage::Settled => Err(MillSliceError::AlreadySettled),
        }
    }

    /// Stage 2 -> Stage 3: atomically settle `q_hydro_mill` once all physical objectives
    /// (real mechanical flour sacks >= 2 backed by PowerLedger >= 72 J AND conserved stone trough
    /// water >= 10.0 L) are verified. Strictly idempotent; second claim always fails with
    /// [`MillSliceError::AlreadySettled`].
    pub fn settle_contract(&mut self) -> Result<MillQuestReceipt, MillSliceError> {
        if self.quest_stage == MillQuestStage::Settled || self.settlement_receipt.is_some() {
            return Err(MillSliceError::AlreadySettled);
        }
        if self.quest_stage == MillQuestStage::TalkToTomas {
            return Err(MillSliceError::ContractNotAccepted);
        }

        let trough_l = self.trough_liters();
        let required_power_j = REQUIRED_FLOUR_SACKS.saturating_mul(JOULES_PER_FLOUR_SACK);

        if self.flour_sacks < REQUIRED_FLOUR_SACKS
            || trough_l + VOLUME_EPSILON_L < REQUIRED_TROUGH_LITERS
            || self.total_poured_trough_liters + VOLUME_EPSILON_L < REQUIRED_TROUGH_LITERS
        {
            return Err(MillSliceError::InsufficientObjectives {
                flour_sacks: self.flour_sacks,
                required_flour: REQUIRED_FLOUR_SACKS,
                trough_liters: trough_l,
                required_trough_l: REQUIRED_TROUGH_LITERS,
            });
        }

        let consumed_j = self.power_ledger.total_consumed_j();
        if consumed_j < required_power_j {
            return Err(MillSliceError::InsufficientVerifiedPower {
                consumed_j,
                required_j: required_power_j,
            });
        }

        if self.power_ledger.conservation_error_j() != 0 {
            return Err(MillSliceError::ConservationViolation(format!(
                "power ledger conservation error {} J",
                self.power_ledger.conservation_error_j()
            )));
        }
        let fluid_err = self.fluid_ledger.mass_conservation_error();
        if fluid_err > VOLUME_EPSILON_L {
            return Err(MillSliceError::ConservationViolation(format!(
                "fluid conservation error {fluid_err} L"
            )));
        }

        // Atomic commit: deduct delivered flour sacks, pay rewards, and seal signed receipt.
        self.flour_sacks = self.flour_sacks.saturating_sub(REQUIRED_FLOUR_SACKS);
        self.delivered_flour_sacks = self
            .delivered_flour_sacks
            .saturating_add(REQUIRED_FLOUR_SACKS);
        self.player_coins = self.player_coins.saturating_add(SETTLEMENT_REWARD_COINS);
        self.player_xp = self.player_xp.saturating_add(SETTLEMENT_REWARD_XP);
        self.guild_reputation = self
            .guild_reputation
            .saturating_add(SETTLEMENT_REWARD_REPUTATION);
        self.quest_stage = MillQuestStage::Settled;

        let work_order_ids: Vec<String> = self
            .work_receipts
            .iter()
            .map(|r| r.order_id.clone())
            .collect();

        let mut receipt = MillQuestReceipt {
            receipt_id: format!("receipt:{}:s{}", MILL_QUEST_ID, self.step_count),
            quest_id: MILL_QUEST_ID.to_string(),
            overseer_npc_id: MILL_OVERSEER_NPC_ID.to_string(),
            worksite_id: MILL_WORKSITE_ID.to_string(),
            faction_id: MILL_FACTION_ID.to_string(),
            flour_sacks_delivered: REQUIRED_FLOUR_SACKS,
            power_consumed_j: consumed_j,
            trough_liters_verified: trough_l,
            work_order_ids,
            coins_awarded: SETTLEMENT_REWARD_COINS,
            xp_awarded: SETTLEMENT_REWARD_XP,
            reputation_awarded: SETTLEMENT_REWARD_REPUTATION,
            settled_step: self.step_count,
            settled_sim_time_s: self.sim_time_s,
            receipt_digest_sha256: String::new(),
        };
        receipt.receipt_digest_sha256 = receipt.compute_digest();
        self.settlement_receipt = Some(receipt.clone());

        Ok(receipt)
    }

    /// Build a non-mutating snapshot of live physics, water, power, and quest telemetry.
    pub fn telemetry(&self, dt_sec: f64, step_flour_produced: u64) -> MillStepTelemetry {
        MillStepTelemetry {
            dt_sec,
            sluice_aperture: self.sluice_aperture(),
            discharge_m3s: self.last_discharge_m3s,
            wheel_rpm: self.wheel_rpm(),
            wheel_omega_rad_s: self.waterwheel.omega_rad_s,
            wheel_angle_rad: self.waterwheel.accumulated_angle_rad,
            fluid_torque_nm: self.last_fluid_torque_nm,
            reaction_torque_nm: self.last_reaction_torque_nm,
            mechanical_power_w: self.last_mechanical_power_w,
            load_power_w: self.last_load_power_w,
            accumulated_j: self.accumulated_j(),
            available_power_j: self.available_power_j(),
            consumed_power_j: self.power_ledger.total_consumed_j() as f64,
            required_power_per_sack_j: self.worksite.required_power_j,
            power_conservation_error_j: self.power_ledger.conservation_error_j(),
            flour_sacks: self.flour_sacks,
            total_flour_produced: self.total_flour_produced,
            delivered_flour_sacks: self.delivered_flour_sacks,
            step_flour_produced,
            grain_remaining: self.grain_lot.qty,
            bucket_liters: self.bucket_liters(),
            trough_liters: self.trough_liters(),
            canal_liters: self.canal_liters(),
            mass_conservation_error_l: self.fluid_ledger.mass_conservation_error(),
            quest_stage: self.quest_stage,
            ready_to_settle: self.ready_to_settle(),
            step_count: self.step_count,
            sim_time_s: self.sim_time_s,
            shaft_locked: self.waterwheel.shaft_locked,
        }
    }

    /// Compute the deterministic FIPS 180-4 SHA-256 hex digest of canonical serialized state.
    pub fn state_digest_sha256(&self) -> String {
        match serde_json::to_value(self) {
            Ok(val) => sha256_hex(canonical_json(&val).as_bytes()),
            Err(_) => String::new(),
        }
    }

    /// Serialize the entire hydro-mill vertical slice into a digest-verified JSON envelope.
    pub fn to_snapshot_json(&self) -> Result<String, MillSliceError> {
        let envelope = MillSnapshotEnvelope {
            schema_version: MILL_SCHEMA_VERSION,
            digest_sha256: self.state_digest_sha256(),
            state: self.clone(),
        };
        serde_json::to_string(&envelope)
            .map_err(|err| MillSliceError::InvalidSnapshot(err.to_string()))
    }

    /// Deserialize and strictly verify a signed JSON snapshot envelope (schema version,
    /// SHA-256 digest, energy/mass conservation, container presence, and receipt integrity).
    pub fn from_snapshot_json(json: &str) -> Result<Self, MillSliceError> {
        if json.trim().is_empty() {
            return Err(MillSliceError::InvalidSnapshot("empty snapshot JSON".to_string()));
        }
        let envelope: MillSnapshotEnvelope = serde_json::from_str(json)
            .map_err(|err| MillSliceError::InvalidSnapshot(err.to_string()))?;

        if envelope.schema_version != MILL_SCHEMA_VERSION {
            return Err(MillSliceError::UnsupportedSchemaVersion(
                envelope.schema_version,
            ));
        }
        if envelope.state.schema_version != MILL_SCHEMA_VERSION {
            return Err(MillSliceError::UnsupportedSchemaVersion(
                envelope.state.schema_version,
            ));
        }

        let actual_digest = envelope.state.state_digest_sha256();
        if actual_digest != envelope.digest_sha256 {
            return Err(MillSliceError::SnapshotDigestMismatch {
                expected: envelope.digest_sha256,
                actual: actual_digest,
            });
        }

        envelope.state.validate_invariants()?;
        Ok(envelope.state)
    }

    fn refresh_quest_stage(&mut self) {
        match self.quest_stage {
            MillQuestStage::TalkToTomas | MillQuestStage::Settled => {}
            MillQuestStage::InProgress | MillQuestStage::ReadyToDeliver => {
                if self.objectives_met() {
                    self.quest_stage = MillQuestStage::ReadyToDeliver;
                } else {
                    self.quest_stage = MillQuestStage::InProgress;
                }
            }
        }
    }

    fn validate_invariants(&self) -> Result<(), MillSliceError> {
        if !self.sluice_gate.opening01.is_finite()
            || !(0.0..=1.0).contains(&self.sluice_gate.opening01)
        {
            return Err(MillSliceError::InvalidAperture(self.sluice_gate.opening01));
        }
        if !self.sim_time_s.is_finite()
            || self.sim_time_s < 0.0
            || !self.waterwheel.omega_rad_s.is_finite()
            || !self.last_discharge_m3s.is_finite()
            || !self.last_mechanical_power_w.is_finite()
            || !self.total_scooped_liters.is_finite()
            || self.total_scooped_liters < 0.0
            || !self.total_poured_trough_liters.is_finite()
            || self.total_poured_trough_liters < 0.0
        {
            return Err(MillSliceError::InvalidSnapshot(
                "non-finite or negative physical telemetry in snapshot".to_string(),
            ));
        }
        if self.worksite.required_power_j < JOULES_PER_FLOUR_SACK {
            return Err(MillSliceError::InvalidSnapshot(format!(
                "worksite.required_power_j {} below authoritative floor {}",
                self.worksite.required_power_j, JOULES_PER_FLOUR_SACK
            )));
        }
        if self.power_ledger.conservation_error_j() != 0 {
            return Err(MillSliceError::ConservationViolation(format!(
                "power ledger conservation error {} J",
                self.power_ledger.conservation_error_j()
            )));
        }

        // Re-validate FluidLedger container limits and mass conservation.
        let _ = FluidLedger::from_state_snapshot(self.fluid_ledger.to_state_snapshot())
            .map_err(|err| MillSliceError::ConservationViolation(err.to_string()))?;

        for cid in [
            CANAL_POOL_CONTAINER_ID,
            BUCKET_CONTAINER_ID,
            STONE_TROUGH_CONTAINER_ID,
        ] {
            if self.fluid_ledger.get_container(cid).is_none() {
                return Err(MillSliceError::InvalidSnapshot(format!(
                    "missing required fluid container '{cid}'"
                )));
            }
        }

        // Verify flour accounting and PowerLedger backing.
        if self.total_flour_produced != self.flour_sacks.saturating_add(self.delivered_flour_sacks)
        {
            return Err(MillSliceError::ConservationViolation(
                "flour sack conservation mismatch".to_string(),
            ));
        }
        let min_backed_j = self
            .total_flour_produced
            .saturating_mul(JOULES_PER_FLOUR_SACK);
        if self.power_ledger.total_consumed_j() < min_backed_j {
            return Err(MillSliceError::InsufficientVerifiedPower {
                consumed_j: self.power_ledger.total_consumed_j(),
                required_j: min_backed_j,
            });
        }

        // Verify quest stage and receipt consistency.
        match (self.quest_stage == MillQuestStage::Settled, &self.settlement_receipt) {
            (true, Some(receipt)) => {
                let expected_rcpt_digest = receipt.compute_digest();
                if receipt.receipt_digest_sha256 != expected_rcpt_digest {
                    return Err(MillSliceError::SnapshotDigestMismatch {
                        expected: receipt.receipt_digest_sha256.clone(),
                        actual: expected_rcpt_digest,
                    });
                }
            }
            (false, None) => {}
            _ => {
                return Err(MillSliceError::InvalidSnapshot(
                    "quest_stage settled flag disagrees with settlement_receipt presence"
                        .to_string(),
                ));
            }
        }

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn initial_state_is_idle_empty_and_fail_closed() {
        let mut mill = HydroMillVerticalSlice::new();
        let snap = mill.telemetry(0.0, 0);
        assert_eq!(snap.sluice_aperture, 0.0);
        assert_eq!(snap.discharge_m3s, 0.0);
        assert_eq!(snap.wheel_rpm, 0.0);
        assert_eq!(snap.mechanical_power_w, 0.0);
        assert_eq!(snap.accumulated_j, 0.0);
        assert_eq!(snap.flour_sacks, 0);
        assert_eq!(snap.bucket_liters, 0.0);
        assert_eq!(snap.trough_liters, 0.0);
        assert_eq!(snap.required_power_per_sack_j, JOULES_PER_FLOUR_SACK);
        assert_eq!(snap.quest_stage, MillQuestStage::TalkToTomas);
        assert!(!snap.ready_to_settle);
        assert_eq!(snap.power_conservation_error_j, 0);
        assert!(snap.mass_conservation_error_l < 1.0e-12);

        // Premature settlement before accepting contract fails closed.
        let err = mill.settle_contract().expect_err("must reject unaccepted");
        assert_eq!(err, MillSliceError::ContractNotAccepted);
        assert_eq!(err.code(), "contract_not_accepted");

        // Closed sluice over 5 seconds produces zero RPM, zero Joules, zero flour.
        let closed_step = mill.step_physics(5.0).expect("closed step ok");
        assert_eq!(closed_step.wheel_rpm, 0.0);
        assert_eq!(closed_step.mechanical_power_w, 0.0);
        assert_eq!(closed_step.accumulated_j, 0.0);
        assert_eq!(closed_step.flour_sacks, 0);
    }

    #[test]
    fn locked_shaft_and_tiny_aperture_produce_zero_work() {
        let mut mill = HydroMillVerticalSlice::new();

        // Tiny aperture (0.05) cannot overcome 65 N*m millstone static load.
        mill.set_sluice_aperture(0.05).expect("valid tiny aperture");
        let stalled = mill.step_physics(3.0).expect("step stalled");
        assert!(stalled.discharge_m3s > 0.0);
        assert_eq!(stalled.wheel_rpm, 0.0);
        assert_eq!(stalled.accumulated_j, 0.0);
        assert_eq!(stalled.flour_sacks, 0);

        // Full open sluice with locked shaft produces reaction torque but zero rotation/work.
        mill.set_shaft_locked(true);
        mill.set_sluice_aperture(1.0).expect("full open");
        let locked = mill.step_physics(3.0).expect("step locked");
        assert!(locked.fluid_torque_nm > 1000.0);
        assert!(locked.reaction_torque_nm < -1000.0);
        assert_eq!(locked.wheel_rpm, 0.0);
        assert_eq!(locked.mechanical_power_w, 0.0);
        assert_eq!(locked.accumulated_j, 0.0);
        assert_eq!(locked.flour_sacks, 0);
    }

    #[test]
    fn full_authoritative_loop_conservation_idempotency_and_snapshot_roundtrip() {
        let mut mill = HydroMillVerticalSlice::new();

        // 1. Accept contract from Tomas -> Stage 1.
        let accepted = mill.accept_contract().expect("accept contract");
        assert_eq!(accepted.quest_stage, MillQuestStage::InProgress);
        assert!(!accepted.ready_to_settle);

        // Duplicate accept rejects.
        assert_eq!(
            mill.accept_contract().expect_err("dup accept").code(),
            "already_accepted"
        );

        // Premature settle with neither flour nor water fails closed.
        assert_eq!(
            mill.settle_contract().expect_err("premature settle").code(),
            "insufficient_flour_and_water"
        );

        // 2. Open sluice and step real physics until >= 2 sacks of flour milled via PowerLedger.
        let sluice = mill.set_sluice_aperture(1.0).expect("open sluice");
        assert!(sluice.discharge_m3s > 0.2);
        assert!(sluice.stream_connected);

        let step = mill.step_physics(1.5).expect("step open sluice");
        assert!(step.wheel_rpm > 15.0, "expected real RPM, got {}", step.wheel_rpm);
        assert!(step.mechanical_power_w > 100.0);
        assert!(step.accumulated_j >= 72.0);
        assert!(step.flour_sacks >= 2, "expected >= 2 sacks, got {}", step.flour_sacks);
        assert_eq!(step.power_conservation_error_j, 0);
        assert_eq!(
            step.consumed_power_j as u64,
            step.total_flour_produced * JOULES_PER_FLOUR_SACK
        );
        assert_eq!(
            step.grain_remaining,
            INITIAL_WHEAT_GRAIN_QTY - step.total_flour_produced
        );

        // Still cannot settle because stone trough is empty (< 10 L).
        assert_eq!(
            mill.settle_contract().expect_err("missing water").code(),
            "insufficient_trough_water"
        );

        // Pouring from empty bucket fails closed.
        assert_eq!(
            mill.bucket_pour_trough(5.0).expect_err("empty bucket").code(),
            "bucket_empty"
        );

        // 3. Scoop and pour water in two conserved trips (6 L + 6 L = 12 L >= 10 L).
        let s1 = mill.bucket_scoop(6.0).expect("scoop 1");
        assert!((s1.scooped_liters - 6.0).abs() < 1e-9);
        assert!((s1.bucket_liters - 6.0).abs() < 1e-9);
        let p1 = mill.bucket_pour_trough(6.0).expect("pour 1");
        assert!((p1.trough_liters - 6.0).abs() < 1e-9);
        assert!(!p1.trough_satisfied);
        assert_eq!(p1.quest_stage, MillQuestStage::InProgress);

        // Mid-quest F5/F9 cold snapshot roundtrip must match bit-for-bit.
        let mid_digest = mill.state_digest_sha256();
        let mid_json = mill.to_snapshot_json().expect("mid snapshot");
        let restored_mid =
            HydroMillVerticalSlice::from_snapshot_json(&mid_json).expect("restore mid");
        assert_eq!(restored_mid.state_digest_sha256(), mid_digest);
        assert_eq!(restored_mid, mill);

        // Second trip reaches 12 L >= 10 L -> Stage 2 ReadyToDeliver.
        mill.bucket_scoop(6.0).expect("scoop 2");
        let p2 = mill.bucket_pour_trough(6.0).expect("pour 2");
        assert!((p2.trough_liters - 12.0).abs() < 1e-9);
        assert!(p2.trough_satisfied);
        assert_eq!(p2.quest_stage, MillQuestStage::ReadyToDeliver);
        assert!(p2.ready_to_settle);
        assert!(p2.mass_conservation_error_l < 1.0e-9);

        // 4. Atomic settlement succeeds once; second claim rejects with "already_settled".
        let flour_before = mill.flour_sacks;
        let receipt = mill.settle_contract().expect("settle contract");
        assert_eq!(receipt.quest_id, MILL_QUEST_ID);
        assert_eq!(receipt.flour_sacks_delivered, REQUIRED_FLOUR_SACKS);
        assert!(receipt.power_consumed_j >= REQUIRED_FLOUR_SACKS * JOULES_PER_FLOUR_SACK);
        assert!(receipt.trough_liters_verified >= REQUIRED_TROUGH_LITERS);
        assert_eq!(receipt.coins_awarded, SETTLEMENT_REWARD_COINS);
        assert_eq!(receipt.xp_awarded, SETTLEMENT_REWARD_XP);
        assert_eq!(receipt.reputation_awarded, SETTLEMENT_REWARD_REPUTATION);
        assert_eq!(receipt.receipt_digest_sha256.len(), 64);
        assert_eq!(mill.flour_sacks, flour_before - REQUIRED_FLOUR_SACKS);
        assert_eq!(mill.quest_stage, MillQuestStage::Settled);
        assert!(!mill.ready_to_settle());

        let dup_err = mill.settle_contract().expect_err("must reject double claim");
        assert_eq!(dup_err, MillSliceError::AlreadySettled);
        assert_eq!(dup_err.code(), "already_settled");
        assert_eq!(mill.player_coins, SETTLEMENT_REWARD_COINS);

        // 5. Cold F5/F9 restore after settlement matches digest bit-for-bit and still blocks double-claim.
        let post_digest = mill.state_digest_sha256();
        let post_json = mill.to_snapshot_json().expect("post snapshot");
        let mut restored_post =
            HydroMillVerticalSlice::from_snapshot_json(&post_json).expect("restore post");
        assert_eq!(restored_post.state_digest_sha256(), post_digest);
        assert_eq!(restored_post, mill);
        assert_eq!(
            restored_post.settle_contract().expect_err("post-restore dup").code(),
            "already_settled"
        );
    }

    #[test]
    fn water_first_then_flour_order_and_tamper_rejection() {
        let mut mill = HydroMillVerticalSlice::new();
        mill.accept_contract().expect("accept");

        // Water first: 10 L into trough, still insufficient_flour.
        mill.bucket_scoop(10.0).expect("scoop 10");
        mill.bucket_pour_trough(10.0).expect("pour 10");
        assert_eq!(
            mill.settle_contract().expect_err("missing flour").code(),
            "insufficient_flour"
        );

        // Invalid inputs fail closed.
        assert_eq!(mill.set_sluice_aperture(-0.1).unwrap_err().code(), "invalid_aperture");
        assert_eq!(mill.set_sluice_aperture(1.1).unwrap_err().code(), "invalid_aperture");
        assert_eq!(mill.set_sluice_aperture(f32::NAN).unwrap_err().code(), "invalid_aperture");
        assert_eq!(mill.step_physics(-0.5).unwrap_err().code(), "invalid_dt");
        assert_eq!(mill.step_physics(f32::INFINITY).unwrap_err().code(), "invalid_dt");
        assert_eq!(mill.step_physics(120.0).unwrap_err().code(), "invalid_dt");
        assert_eq!(mill.bucket_scoop(0.0).unwrap_err().code(), "invalid_fluid_amount");
        assert_eq!(mill.bucket_pour_trough(-2.0).unwrap_err().code(), "invalid_fluid_amount");

        // Tampered snapshot JSON fails SHA-256 digest verification.
        let valid_json = mill.to_snapshot_json().expect("snap");
        let tampered = valid_json.replace("\"flour_sacks\":0", "\"flour_sacks\":99");
        assert_ne!(tampered, valid_json);
        let err = HydroMillVerticalSlice::from_snapshot_json(&tampered)
            .expect_err("tampered snapshot must fail");
        assert_eq!(err.code(), "snapshot_digest_mismatch");
    }
}
