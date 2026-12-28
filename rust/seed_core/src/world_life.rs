//! World-life work scheduling (`schedule_work`), 216A actual power delivery coupling,
//! crew liveness and deceased-worker reassignment, failed material substitution, and
//! once-only offline settlement for M3 Wave 307 (Seat 307B).
//!
//! Hard invariants:
//! - Production counts strictly from 216A actual power delivery events (`delivered_work_j`),
//!   NEVER from waterwheel animation angle (`visual_wheel_angle_deg`).
//! - Deceased workers block scheduled work (`WorkerDeceased`) and require explicit
//!   reassignment to a living replacement before work can proceed.
//! - Spoiled or out-of-temperature lots fail closed without mutating stock, supporting
//!   explicit replacement via [`substitute_lot`].
//! - Offline/dormant work settles strictly once per `(worksite_id, order_id, cycle_id)`.

use crate::harvest::{LotSpoilageReason, TrackedLot, WeatherCondition};
use crate::inventory::Transfer;
use crate::rigid_exchange::WaterwheelStepReport;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Unified worksite domain spanning 307B world-life activities connected to 302-305.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum WorksiteKind {
    Farming,
    Ranching,
    Fishing,
    Hunting,
    Mining,
    Cooking,
    Smithing,
    Shop,
    Camp,
    MerchantGuild,
    ShippingRoute,
}

/// Lifecycle state of an employed crew member.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum CrewMemberStatus {
    Active,
    Injured,
    Deceased,
    Reassigned,
}

/// Errors returned by [`schedule_work`], crew management, and offline work settlement.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum WorldLifeError {
    #[error("worksite '{worksite_id}' has no assigned crew")]
    EmptyCrew { worksite_id: String },
    #[error("worker '{worker_id}' on worksite '{worksite_id}' is deceased and must be reassigned")]
    WorkerDeceased {
        worker_id: String,
        worksite_id: String,
    },
    #[error("worker '{worker_id}' is not eligible for assignment (status: {status:?})")]
    WorkerNotEligible {
        worker_id: String,
        status: CrewMemberStatus,
    },
    #[error("unknown worker '{0}'")]
    UnknownWorker(String),
    #[error("worksite '{worksite_id}' lacks actual 216A power: required {required_j} J, delivered {delivered_j} J")]
    InsufficientPower {
        worksite_id: String,
        required_j: u64,
        delivered_j: u64,
    },
    #[error("input lot '{lot_id}' rejected: {reason:?}")]
    LotRejected {
        lot_id: String,
        reason: LotSpoilageReason,
    },
    #[error("insufficient input quantity on lot '{lot_id}': available {available}, required {required}")]
    InsufficientLotQty {
        lot_id: String,
        available: u64,
        required: u64,
    },
    #[error("item mismatch on worksite '{worksite_id}': expected '{expected_item}', got '{actual_item}'")]
    ItemMismatch {
        worksite_id: String,
        expected_item: String,
        actual_item: String,
    },
    #[error("order id must not be empty")]
    EmptyOrderId,
}

/// Actual mechanical power delivery event from 216A / 208B physics.
///
/// `visual_wheel_angle_deg` is carried solely to prove that visual/animation rotation
/// is ignored when computing delivered work.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PowerDeliveryEvent {
    pub event_id: String,
    pub source_id: String,
    pub tick: u64,
    /// Real mechanical work delivered in Joules (`>= 0`).
    pub delivered_work_j: u64,
    /// Animation/visual wheel angle in degrees (strictly ignored by production math).
    pub visual_wheel_angle_deg: i32,
}

impl PowerDeliveryEvent {
    /// Construct a `PowerDeliveryEvent` from a 208B/216A [`WaterwheelStepReport`].
    /// Reads strictly `load_work_delta_j` and never derives work from `angle_delta_rad`.
    pub fn from_waterwheel_report(
        event_id: impl Into<String>,
        source_id: impl Into<String>,
        tick: u64,
        report: &WaterwheelStepReport,
    ) -> Self {
        let delivered_j = if report.load_work_delta_j.is_finite() && report.load_work_delta_j > 0.0
        {
            report.load_work_delta_j.floor().min(u64::MAX as f64) as u64
        } else {
            0
        };
        let visual_deg = if report.angle_delta_rad.is_finite() {
            (report.angle_delta_rad.to_degrees())
                .round()
                .clamp(f64::from(i32::MIN), f64::from(i32::MAX)) as i32
        } else {
            0
        };
        Self {
            event_id: event_id.into(),
            source_id: source_id.into(),
            tick,
            delivered_work_j: delivered_j,
            visual_wheel_angle_deg: visual_deg,
        }
    }
}

/// Individual employed worker tracked in a [`CrewRoster`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CrewMember {
    pub worker_id: String,
    pub role: String,
    pub status: CrewMemberStatus,
    pub deceased_tick: Option<u64>,
}

impl CrewMember {
    /// Create a living, active crew member.
    pub fn active(worker_id: impl Into<String>, role: impl Into<String>) -> Self {
        Self {
            worker_id: worker_id.into(),
            role: role.into(),
            status: CrewMemberStatus::Active,
            deceased_tick: None,
        }
    }
}

/// Reassignment audit entry emitted when a deceased worker is replaced.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CrewReassignment {
    pub worksite_id: String,
    pub previous_worker_id: String,
    pub replacement_worker_id: String,
    pub tick: u64,
}

/// Crew roster assigned to a worksite, tracking worker liveness and reassignments.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct CrewRoster {
    pub members: BTreeMap<String, CrewMember>,
    pub assigned_worker_ids: Vec<String>,
    pub reassignment_required: bool,
    pub reassignment_log: Vec<CrewReassignment>,
}

impl CrewRoster {
    /// Create a roster from initial assigned workers.
    pub fn new(initial_members: Vec<CrewMember>) -> Self {
        let mut members = BTreeMap::new();
        let mut assigned_worker_ids = Vec::new();
        for member in initial_members {
            assigned_worker_ids.push(member.worker_id.clone());
            members.insert(member.worker_id.clone(), member);
        }
        Self {
            members,
            assigned_worker_ids,
            reassignment_required: false,
            reassignment_log: Vec::new(),
        }
    }

    /// Add a standby or replacement worker to the roster directory without assigning them yet.
    pub fn register_member(&mut self, member: CrewMember) {
        self.members.insert(member.worker_id.clone(), member);
    }

    /// Record that a worker has died at `tick`. If assigned, flags `reassignment_required`.
    pub fn mark_worker_deceased(
        &mut self,
        worker_id: &str,
        tick: u64,
    ) -> Result<(), WorldLifeError> {
        let Some(member) = self.members.get_mut(worker_id) else {
            return Err(WorldLifeError::UnknownWorker(worker_id.to_string()));
        };
        member.status = CrewMemberStatus::Deceased;
        member.deceased_tick = Some(tick);
        if self.assigned_worker_ids.iter().any(|id| id == worker_id) {
            self.reassignment_required = true;
        }
        Ok(())
    }

    /// Replace a deceased assigned worker with a living `Active` worker.
    pub fn reassign_worker(
        &mut self,
        worksite_id: impl Into<String>,
        previous_worker_id: &str,
        replacement_worker_id: &str,
        tick: u64,
    ) -> Result<CrewReassignment, WorldLifeError> {
        let Some(replacement) = self.members.get(replacement_worker_id) else {
            return Err(WorldLifeError::UnknownWorker(
                replacement_worker_id.to_string(),
            ));
        };
        if replacement.status != CrewMemberStatus::Active {
            return Err(WorldLifeError::WorkerNotEligible {
                worker_id: replacement_worker_id.to_string(),
                status: replacement.status,
            });
        }
        let mut replaced = false;
        for slot in &mut self.assigned_worker_ids {
            if slot == previous_worker_id {
                *slot = replacement_worker_id.to_string();
                replaced = true;
            }
        }
        if !replaced {
            self.assigned_worker_ids
                .push(replacement_worker_id.to_string());
        }
        // Recompute whether any other deceased worker remains assigned.
        self.reassignment_required = self.assigned_worker_ids.iter().any(|id| {
            self.members
                .get(id)
                .map(|m| m.status == CrewMemberStatus::Deceased)
                .unwrap_or(false)
        });
        let record = CrewReassignment {
            worksite_id: worksite_id.into(),
            previous_worker_id: previous_worker_id.to_string(),
            replacement_worker_id: replacement_worker_id.to_string(),
            tick,
        };
        self.reassignment_log.push(record.clone());
        Ok(record)
    }

    /// Validate that the roster has at least one assigned worker and zero deceased workers.
    pub fn validate_assigned(&self, worksite_id: &str) -> Result<String, WorldLifeError> {
        if self.assigned_worker_ids.is_empty() {
            return Err(WorldLifeError::EmptyCrew {
                worksite_id: worksite_id.to_string(),
            });
        }
        for worker_id in &self.assigned_worker_ids {
            let Some(member) = self.members.get(worker_id) else {
                return Err(WorldLifeError::UnknownWorker(worker_id.clone()));
            };
            if member.status == CrewMemberStatus::Deceased {
                return Err(WorldLifeError::WorkerDeceased {
                    worker_id: worker_id.clone(),
                    worksite_id: worksite_id.to_string(),
                });
            }
            if member.status != CrewMemberStatus::Active {
                return Err(WorldLifeError::WorkerNotEligible {
                    worker_id: worker_id.clone(),
                    status: member.status,
                });
            }
        }
        Ok(self.assigned_worker_ids[0].clone())
    }
}

/// Worksite specification for farming, cooking, smithing, milling, or guild processing.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Worksite {
    pub worksite_id: String,
    pub kind: WorksiteKind,
    pub region_id: String,
    pub owner_id: String,
    pub expected_input_item_id: String,
    pub required_input_qty: u64,
    pub output_item_id: String,
    pub output_qty: u64,
    pub output_unit_weight_g: u64,
    pub output_shelf_life_ticks: u64,
    pub output_temp_c_tenths: i32,
    pub output_min_safe_temp_c_tenths: i32,
    pub output_max_safe_temp_c_tenths: i32,
    /// Actual mechanical energy required from 216A power delivery events (Joules).
    pub required_power_j: u64,
    pub base_duration_ticks: u64,
    pub bad_weather_delay_ticks: u64,
    pub completed_orders: u64,
    pub rev: u64,
}

/// Audit record of a failed-material swap onto a replacement lot.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MaterialSwapRecord {
    pub worksite_id: String,
    pub failed_lot_id: String,
    pub failure_reason: LotSpoilageReason,
    pub replacement_lot_id: String,
    pub tick: u64,
}

/// Completion receipt returned by [`schedule_work`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorkOrderReceipt {
    pub order_id: String,
    pub worksite_id: String,
    pub kind: WorksiteKind,
    pub lead_worker_id: String,
    pub crew_ids: Vec<String>,
    pub input_lot_id: String,
    pub substituted_from_lot_id: Option<String>,
    pub output_lot: TrackedLot,
    pub power_consumed_j: u64,
    pub weather_delay_ticks: u64,
    pub started_tick: u64,
    pub completed_tick: u64,
    pub transfer: Transfer,
    pub offline_settled: bool,
}

/// Blueprint §3.4 `307B` canonical work scheduling entrypoint:
/// `schedule_work(worksite, crew, lot)` with explicit 216A power events, weather, and tick.
///
/// Validates crew liveness (rejecting deceased workers), sums ONLY real `delivered_work_j`
/// from `power_events` (ignoring `visual_wheel_angle_deg`), checks lot ownership/custody/
/// shelf-life/temperature, applies deterministic bad-weather delay, consumes input quantity,
/// and produces an output [`TrackedLot`] with full provenance and a 302A [`Transfer`].
#[allow(clippy::too_many_arguments)]
pub fn schedule_work(
    worksite: &mut Worksite,
    crew: &mut CrewRoster,
    lot: &mut TrackedLot,
    order_id: impl Into<String>,
    power_events: &[PowerDeliveryEvent],
    weather: &WeatherCondition,
    now_tick: u64,
) -> Result<WorkOrderReceipt, WorldLifeError> {
    schedule_work_internal(
        worksite,
        crew,
        lot,
        order_id.into(),
        power_events,
        weather,
        now_tick,
        None,
        false,
    )
}

/// Attempts [`schedule_work`] on `primary_lot`; if `primary_lot` fails due to spoilage or
/// unsafe temperature, deterministically swaps in `replacement_lot` and records a
/// [`MaterialSwapRecord`] without mutating the failed `primary_lot`.
#[allow(clippy::too_many_arguments)]
pub fn schedule_work_with_substitution(
    worksite: &mut Worksite,
    crew: &mut CrewRoster,
    primary_lot: &mut TrackedLot,
    replacement_lot: &mut TrackedLot,
    order_id: impl Into<String>,
    power_events: &[PowerDeliveryEvent],
    weather: &WeatherCondition,
    now_tick: u64,
) -> Result<(WorkOrderReceipt, Option<MaterialSwapRecord>), WorldLifeError> {
    let order_id = order_id.into();
    match schedule_work_internal(
        worksite,
        crew,
        primary_lot,
        order_id.clone(),
        power_events,
        weather,
        now_tick,
        None,
        false,
    ) {
        Ok(receipt) => Ok((receipt, None)),
        Err(WorldLifeError::LotRejected { lot_id, reason }) => {
            let receipt = schedule_work_internal(
                worksite,
                crew,
                replacement_lot,
                order_id,
                power_events,
                weather,
                now_tick,
                Some(lot_id.clone()),
                false,
            )?;
            let swap = MaterialSwapRecord {
                worksite_id: worksite.worksite_id.clone(),
                failed_lot_id: lot_id,
                failure_reason: reason,
                replacement_lot_id: replacement_lot.lot_id.clone(),
                tick: now_tick,
            };
            Ok((receipt, Some(swap)))
        }
        Err(other) => Err(other),
    }
}

#[allow(clippy::too_many_arguments)]
fn schedule_work_internal(
    worksite: &mut Worksite,
    crew: &mut CrewRoster,
    lot: &mut TrackedLot,
    order_id: String,
    power_events: &[PowerDeliveryEvent],
    weather: &WeatherCondition,
    now_tick: u64,
    substituted_from_lot_id: Option<String>,
    offline_settled: bool,
) -> Result<WorkOrderReceipt, WorldLifeError> {
    if order_id.trim().is_empty() {
        return Err(WorldLifeError::EmptyOrderId);
    }

    // 1. Validate living crew; deceased worker must fail closed and require reassignment.
    let lead_worker_id = match crew.validate_assigned(&worksite.worksite_id) {
        Ok(id) => id,
        Err(err) => {
            if matches!(err, WorldLifeError::WorkerDeceased { .. }) {
                crew.reassignment_required = true;
            }
            return Err(err);
        }
    };

    // 2. Validate 216A actual power delivery (strictly ignoring visual_wheel_angle_deg)
    // and deduplicating repeated event_id records so a single ticket cannot be double-counted
    // within the same call.
    let mut seen_event_ids: BTreeSet<&str> = BTreeSet::new();
    let mut delivered_j: u64 = 0;
    for ev in power_events {
        let id = ev.event_id.trim();
        if id.is_empty() || !seen_event_ids.insert(id) {
            continue;
        }
        delivered_j = delivered_j.saturating_add(ev.delivered_work_j);
    }
    if worksite.required_power_j > 0 && delivered_j < worksite.required_power_j {
        return Err(WorldLifeError::InsufficientPower {
            worksite_id: worksite.worksite_id.clone(),
            required_j: worksite.required_power_j,
            delivered_j,
        });
    }

    // 3. Validate input lot item, accountability, shelf life, temperature, and quantity.
    if lot.item_id != worksite.expected_input_item_id {
        return Err(WorldLifeError::ItemMismatch {
            worksite_id: worksite.worksite_id.clone(),
            expected_item: worksite.expected_input_item_id.clone(),
            actual_item: lot.item_id.clone(),
        });
    }
    if let Err(reason) = lot.validate_usable(now_tick) {
        return Err(WorldLifeError::LotRejected {
            lot_id: lot.lot_id.clone(),
            reason,
        });
    }
    if lot.qty < worksite.required_input_qty {
        return Err(WorldLifeError::InsufficientLotQty {
            lot_id: lot.lot_id.clone(),
            available: lot.qty,
            required: worksite.required_input_qty,
        });
    }

    // 4. Commit mutations atomically only after all checks pass.
    let weather_delay_ticks = weather.delay_ticks(worksite.bad_weather_delay_ticks);
    let completed_tick = now_tick
        .saturating_add(worksite.base_duration_ticks)
        .saturating_add(weather_delay_ticks);

    let consumed_qty = worksite.required_input_qty;
    let from_custodian = lot.custodian_id.clone();
    lot.qty = lot.qty.saturating_sub(consumed_qty);
    lot.rev = lot.rev.saturating_add(1);

    worksite.completed_orders = worksite.completed_orders.saturating_add(1);
    worksite.rev = worksite.rev.saturating_add(1);

    let output_lot_id = format!(
        "lot:{}:{}:{}",
        worksite.worksite_id, order_id, worksite.completed_orders
    );
    let output_lot = TrackedLot::new(
        output_lot_id,
        worksite.output_item_id.clone(),
        worksite.output_qty,
        worksite.output_unit_weight_g,
        worksite.owner_id.clone(),
        worksite.output_shelf_life_ticks,
        completed_tick,
        worksite.output_temp_c_tenths,
        worksite.output_min_safe_temp_c_tenths,
        worksite.output_max_safe_temp_c_tenths,
        format!("{}<-{}", worksite.worksite_id, lot.source_id),
        lead_worker_id.clone(),
    );

    let transfer = Transfer {
        lot: lot.lot_id.clone(),
        qty: consumed_qty,
        from: from_custodian,
        to: worksite.worksite_id.clone(),
        reason: format!("schedule_work:{order_id}"),
        rev: worksite.rev,
    };

    Ok(WorkOrderReceipt {
        order_id,
        worksite_id: worksite.worksite_id.clone(),
        kind: worksite.kind,
        lead_worker_id,
        crew_ids: crew.assigned_worker_ids.clone(),
        input_lot_id: lot.lot_id.clone(),
        substituted_from_lot_id,
        output_lot,
        power_consumed_j: worksite.required_power_j,
        weather_delay_ticks,
        started_tick: now_tick,
        completed_tick,
        transfer,
        offline_settled,
    })
}

/// Outcome of a once-only offline/dormant work settlement attempt.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OfflineWorkOutcome {
    pub settled: bool,
    pub was_duplicate: bool,
    pub receipt: Option<WorkOrderReceipt>,
}

/// Idempotency ledger ensuring offline/dormant worksites settle strictly once per cycle.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct OfflineWorkLedger {
    settled_keys: BTreeSet<String>,
}

impl OfflineWorkLedger {
    /// Create a new empty offline work ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Number of unique offline work orders settled.
    pub fn settled_count(&self) -> usize {
        self.settled_keys.len()
    }

    /// Settle a worksite order offline strictly once for `(worksite_id, order_id, cycle_id)`.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_offline_work_once(
        &mut self,
        cycle_id: u64,
        worksite: &mut Worksite,
        crew: &mut CrewRoster,
        lot: &mut TrackedLot,
        order_id: impl Into<String>,
        power_events: &[PowerDeliveryEvent],
        weather: &WeatherCondition,
        now_tick: u64,
    ) -> Result<OfflineWorkOutcome, WorldLifeError> {
        let order_id = order_id.into();
        if order_id.trim().is_empty() {
            return Err(WorldLifeError::EmptyOrderId);
        }
        let key = format!("{}:{}:{}", worksite.worksite_id, order_id, cycle_id);
        if self.settled_keys.contains(&key) {
            return Ok(OfflineWorkOutcome {
                settled: false,
                was_duplicate: true,
                receipt: None,
            });
        }
        let receipt = schedule_work_internal(
            worksite,
            crew,
            lot,
            order_id,
            power_events,
            weather,
            now_tick,
            None,
            true,
        )?;
        self.settled_keys.insert(key);
        Ok(OfflineWorkOutcome {
            settled: true,
            was_duplicate: false,
            receipt: Some(receipt),
        })
    }
}

// ============================================================================
// Authoritative Single-Spend Energy & Work-Order Claim Ledger (Fix 4)
// ============================================================================

/// Audit record of a single atomic energy deduction against a [`PowerTicket`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PowerClaimRecord {
    pub event_id: String,
    pub source_id: String,
    pub consumer_id: String,
    pub order_id: String,
    pub tick: u64,
    pub amount_j: u64,
}

/// Authoritative single-spend energy delivery ticket stored inside [`PowerLedger`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PowerTicket {
    pub event_id: String,
    pub source_id: String,
    pub tick: u64,
    pub issued_j: u64,
    pub remaining_j: u64,
    pub visual_wheel_angle_deg: i32,
    #[serde(default)]
    pub claims: Vec<PowerClaimRecord>,
}

/// Outcome of crediting a [`PowerDeliveryEvent`] into [`PowerLedger`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum PowerCreditOutcome {
    Credited { event_id: String, credited_j: u64 },
    ZeroWorkIgnored { event_id: String },
    DuplicateIgnored { event_id: String },
}

/// Structured errors returned by [`PowerLedger`] operations.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum PowerLedgerError {
    #[error("power delivery event_id must not be empty")]
    EmptyEventId,
    #[error("conflicting payload for already-credited power event '{event_id}'")]
    ConflictingEvent { event_id: String },
    #[error("duplicate order '{order_id}' for worksite '{worksite_id}'")]
    DuplicateOrder {
        worksite_id: String,
        order_id: String,
    },
    #[error("insufficient unspent power for '{consumer_id}': required {required_j} J, available {available_j} J")]
    InsufficientPower {
        consumer_id: String,
        required_j: u64,
        available_j: u64,
    },
    #[error("worksite order failed: {0}")]
    WorkLife(#[from] WorldLifeError),
}

/// Deterministic batch settlement outcome returned by [`PowerLedger::settle_batch_deterministic`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PowerBatchSettlement {
    pub credited_j: u64,
    pub duplicate_events_ignored: usize,
    pub accepted_receipts: Vec<WorkOrderReceipt>,
    pub rejected_orders: Vec<(String, String)>,
    pub consumed_j: u64,
    pub remaining_j: u64,
}

/// Global single-spend mechanical energy ledger with sub-joule remainder carry and
/// atomic work-order settlement.
///
/// Guarantees:
/// - Every `event_id` is credited at most once across ticks; conflicting replays fail closed.
/// - Real `WaterwheelStepReport::load_work_delta_j` carries sub-joule fractions across ticks
///   without losing energy or synthesizing power from `angle_delta_rad`.
/// - Failed orders (wrong item, spoiled lot, deceased worker, duplicate order, insufficient
///   power) deduct `0 J`.
/// - Strict conservation invariant: `total_credited_j == total_consumed_j + available_j`.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct PowerLedger {
    tickets: BTreeMap<String, PowerTicket>,
    #[serde(default)]
    sub_joule_carry_j: BTreeMap<String, f64>,
    #[serde(default)]
    settled_orders: BTreeSet<String>,
    total_credited_j: u64,
    total_consumed_j: u64,
    #[serde(default)]
    next_auto_event_seq: u64,
}

impl PowerLedger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn total_credited_j(&self) -> u64 {
        self.total_credited_j
    }

    pub fn total_consumed_j(&self) -> u64 {
        self.total_consumed_j
    }

    pub fn available_j(&self) -> u64 {
        self.tickets
            .values()
            .fold(0u64, |acc, t| acc.saturating_add(t.remaining_j))
    }

    pub fn available_j_for_sources(&self, allowed_sources: Option<&[&str]>) -> u64 {
        self.tickets
            .values()
            .filter(|t| {
                t.remaining_j > 0
                    && match allowed_sources {
                        Some(srcs) => srcs.iter().any(|&s| s == t.source_id),
                        None => true,
                    }
            })
            .fold(0u64, |acc, t| acc.saturating_add(t.remaining_j))
    }

    pub fn sub_joule_carry(&self, source_id: &str) -> f64 {
        self.sub_joule_carry_j
            .get(source_id)
            .copied()
            .filter(|v| v.is_finite() && *v >= 0.0)
            .unwrap_or(0.0)
    }

    pub fn total_sub_joule_carry(&self) -> f64 {
        self.sub_joule_carry_j
            .values()
            .copied()
            .filter(|v| v.is_finite() && *v >= 0.0)
            .sum()
    }

    pub fn tickets(&self) -> &BTreeMap<String, PowerTicket> {
        &self.tickets
    }

    pub fn settled_order_count(&self) -> usize {
        self.settled_orders.len()
    }

    /// Strict energy conservation discrepancy (`|total_credited - (total_consumed + available)|`).
    /// Must always equal `0`.
    pub fn conservation_error_j(&self) -> u64 {
        let accounted = self.total_consumed_j.saturating_add(self.available_j());
        self.total_credited_j.abs_diff(accounted)
    }

    /// Credit a [`PowerDeliveryEvent`] into the single-spend ledger.
    /// Identical `(event_id, source_id, tick, delivered_work_j)` replays are ignored idempotently;
    /// same `event_id` with conflicting content fails closed with [`PowerLedgerError::ConflictingEvent`].
    pub fn credit_delivery(
        &mut self,
        event: &PowerDeliveryEvent,
    ) -> Result<PowerCreditOutcome, PowerLedgerError> {
        let id = event.event_id.trim();
        if id.is_empty() {
            return Err(PowerLedgerError::EmptyEventId);
        }

        if let Some(existing) = self.tickets.get(id) {
            if existing.source_id != event.source_id
                || existing.tick != event.tick
                || existing.issued_j != event.delivered_work_j
            {
                return Err(PowerLedgerError::ConflictingEvent {
                    event_id: id.to_string(),
                });
            }
            return Ok(PowerCreditOutcome::DuplicateIgnored {
                event_id: id.to_string(),
            });
        }

        let ticket = PowerTicket {
            event_id: id.to_string(),
            source_id: event.source_id.clone(),
            tick: event.tick,
            issued_j: event.delivered_work_j,
            remaining_j: event.delivered_work_j,
            visual_wheel_angle_deg: event.visual_wheel_angle_deg,
            claims: Vec::new(),
        };
        self.tickets.insert(id.to_string(), ticket);

        if event.delivered_work_j == 0 {
            return Ok(PowerCreditOutcome::ZeroWorkIgnored {
                event_id: id.to_string(),
            });
        }

        self.total_credited_j = self
            .total_credited_j
            .saturating_add(event.delivered_work_j);
        Ok(PowerCreditOutcome::Credited {
            event_id: id.to_string(),
            credited_j: event.delivered_work_j,
        })
    }

    /// Accumulate real mechanical load work (`report.load_work_delta_j`) from
    /// [`crate::rigid_exchange::step_waterwheel_coupling`] with exact sub-joule remainder carry.
    ///
    /// Strictly ignores `report.angle_delta_rad` (zero-fake-spin invariant).
    pub fn credit_waterwheel_step(
        &mut self,
        source_id: &str,
        tick: u64,
        report: &WaterwheelStepReport,
    ) -> Result<Option<PowerDeliveryEvent>, PowerLedgerError> {
        let delta_j = if report.load_work_delta_j.is_finite() && report.load_work_delta_j > 0.0 {
            report.load_work_delta_j
        } else {
            0.0
        };
        let visual_deg = if report.angle_delta_rad.is_finite() {
            report
                .angle_delta_rad
                .to_degrees()
                .round()
                .clamp(f64::from(i32::MIN), f64::from(i32::MAX)) as i32
        } else {
            0
        };
        self.credit_continuous_work(source_id, tick, delta_j, visual_deg)
    }

    /// Accumulate real mechanical work from [`crate::hydro::HydroStepOutput`] with sub-joule carry.
    pub fn credit_hydro_rotor_step(
        &mut self,
        source_id: &str,
        tick: u64,
        output: &crate::hydro::HydroStepOutput,
    ) -> Result<Option<PowerDeliveryEvent>, PowerLedgerError> {
        let delta_j = if output.signed_work_delta_j.is_finite() && output.signed_work_delta_j > 0.0 {
            output.signed_work_delta_j
        } else {
            0.0
        };
        let visual_deg = if output.accumulated_angle_rad.is_finite() {
            output
                .accumulated_angle_rad
                .to_degrees()
                .round()
                .clamp(i32::MIN as f32, i32::MAX as f32) as i32
        } else {
            0
        };
        self.credit_continuous_work(source_id, tick, delta_j, visual_deg)
    }

    fn credit_continuous_work(
        &mut self,
        source_id: &str,
        tick: u64,
        delta_j: f64,
        visual_deg: i32,
    ) -> Result<Option<PowerDeliveryEvent>, PowerLedgerError> {
        if !delta_j.is_finite() || delta_j <= 0.0 {
            return Ok(None);
        }
        let carry_entry = self
            .sub_joule_carry_j
            .entry(source_id.to_string())
            .or_insert(0.0);
        if !carry_entry.is_finite() || *carry_entry < 0.0 {
            *carry_entry = 0.0;
        }
        let combined = *carry_entry + delta_j;
        let whole_j = combined.floor().min(u64::MAX as f64) as u64;
        *carry_entry = (combined - (whole_j as f64)).max(0.0);

        if whole_j == 0 {
            return Ok(None);
        }

        self.next_auto_event_seq = self.next_auto_event_seq.saturating_add(1);
        let event = PowerDeliveryEvent {
            event_id: format!(
                "hydro:{}:t{}:s{}",
                source_id, tick, self.next_auto_event_seq
            ),
            source_id: source_id.to_string(),
            tick,
            delivered_work_j: whole_j,
            visual_wheel_angle_deg: visual_deg,
        };
        self.credit_delivery(&event)?;
        Ok(Some(event))
    }

    /// Atomically claim and deduct `required_j` from unspent tickets ordered deterministically
    /// by `(tick, event_id)`. Fails closed with zero deductions if insufficient energy remains.
    pub fn claim_energy_atomic(
        &mut self,
        consumer_id: &str,
        order_id: &str,
        required_j: u64,
        tick: u64,
        allowed_sources: Option<&[&str]>,
    ) -> Result<Vec<PowerClaimRecord>, PowerLedgerError> {
        if required_j == 0 {
            return Ok(Vec::new());
        }
        let available = self.available_j_for_sources(allowed_sources);
        if available < required_j {
            return Err(PowerLedgerError::InsufficientPower {
                consumer_id: consumer_id.to_string(),
                required_j,
                available_j: available,
            });
        }

        let mut candidate_keys: Vec<(u64, String)> = self
            .tickets
            .values()
            .filter(|t| {
                t.remaining_j > 0
                    && match allowed_sources {
                        Some(srcs) => srcs.iter().any(|&s| s == t.source_id),
                        None => true,
                    }
            })
            .map(|t| (t.tick, t.event_id.clone()))
            .collect();
        candidate_keys.sort();

        let mut remaining_need = required_j;
        let mut claims = Vec::new();
        for (_, event_id) in candidate_keys {
            if remaining_need == 0 {
                break;
            }
            if let Some(ticket) = self.tickets.get_mut(&event_id) {
                let take = ticket.remaining_j.min(remaining_need);
                if take > 0 {
                    ticket.remaining_j = ticket.remaining_j.saturating_sub(take);
                    remaining_need = remaining_need.saturating_sub(take);
                    let claim = PowerClaimRecord {
                        event_id: ticket.event_id.clone(),
                        source_id: ticket.source_id.clone(),
                        consumer_id: consumer_id.to_string(),
                        order_id: order_id.to_string(),
                        tick,
                        amount_j: take,
                    };
                    ticket.claims.push(claim.clone());
                    claims.push(claim);
                }
            }
        }

        self.total_consumed_j = self.total_consumed_j.saturating_add(required_j);
        Ok(claims)
    }

    /// Execute a worksite order atomically against the single-spend [`PowerLedger`].
    ///
    /// Rejects duplicate `(worksite_id, order_id)`, dead crew, invalid/spoiled/short lots,
    /// or insufficient unspent energy WITHOUT deducting a single Joule or mutating input stock.
    #[allow(clippy::too_many_arguments)]
    pub fn schedule_work_atomic(
        &mut self,
        worksite: &mut Worksite,
        crew: &mut CrewRoster,
        lot: &mut TrackedLot,
        order_id: impl Into<String>,
        weather: &WeatherCondition,
        now_tick: u64,
        allowed_sources: Option<&[&str]>,
    ) -> Result<WorkOrderReceipt, PowerLedgerError> {
        let order_id = order_id.into();
        if order_id.trim().is_empty() {
            return Err(PowerLedgerError::WorkLife(WorldLifeError::EmptyOrderId));
        }

        let order_key = format!("{}:{}", worksite.worksite_id, order_id);
        if self.settled_orders.contains(&order_key) {
            return Err(PowerLedgerError::DuplicateOrder {
                worksite_id: worksite.worksite_id.clone(),
                order_id,
            });
        }

        // Snapshot available unspent tickets matching allowed_sources for pre-validation.
        let avail_events: Vec<PowerDeliveryEvent> = self
            .tickets
            .values()
            .filter(|t| {
                t.remaining_j > 0
                    && match allowed_sources {
                        Some(srcs) => srcs.iter().any(|&s| s == t.source_id),
                        None => true,
                    }
            })
            .map(|t| PowerDeliveryEvent {
                event_id: t.event_id.clone(),
                source_id: t.source_id.clone(),
                tick: t.tick,
                delivered_work_j: t.remaining_j,
                visual_wheel_angle_deg: t.visual_wheel_angle_deg,
            })
            .collect();

        // Execute fail-closed validation and commit on worksite/lot only if ALL checks pass.
        let receipt = schedule_work_internal(
            worksite,
            crew,
            lot,
            order_id.clone(),
            &avail_events,
            weather,
            now_tick,
            None,
            false,
        )?;

        // Deduct the exact consumed energy atomically from single-spend tickets.
        let _ = self.claim_energy_atomic(
            &worksite.worksite_id,
            &order_id,
            receipt.power_consumed_j,
            now_tick,
            allowed_sources,
        )?;
        self.settled_orders.insert(order_key);
        Ok(receipt)
    }

    /// Deterministically credit `events` and settle `requests` (`(order_id, lot_id)`) in
    /// canonical sorted order so permuting supply events or work orders yields identical results.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_batch_deterministic(
        &mut self,
        events: &[PowerDeliveryEvent],
        worksite: &mut Worksite,
        crew: &mut CrewRoster,
        lots: &mut BTreeMap<String, TrackedLot>,
        requests: &[(String, String)],
        weather: &WeatherCondition,
        now_tick: u64,
        allowed_sources: Option<&[&str]>,
    ) -> Result<PowerBatchSettlement, PowerLedgerError> {
        let mut sorted_events = events.to_vec();
        sorted_events.sort_by(|a, b| a.event_id.cmp(&b.event_id));

        let mut batch_credited_j: u64 = 0;
        let mut dup_ignored: usize = 0;
        for ev in &sorted_events {
            if ev.event_id.trim().is_empty() {
                continue;
            }
            match self.credit_delivery(ev)? {
                PowerCreditOutcome::Credited { credited_j, .. } => {
                    batch_credited_j = batch_credited_j.saturating_add(credited_j);
                }
                PowerCreditOutcome::DuplicateIgnored { .. } => {
                    dup_ignored = dup_ignored.saturating_add(1);
                }
                PowerCreditOutcome::ZeroWorkIgnored { .. } => {}
            }
        }

        let mut ordered_reqs = requests.to_vec();
        ordered_reqs.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(&b.1)));

        let mut accepted_receipts = Vec::new();
        let mut rejected_orders = Vec::new();
        let mut batch_consumed_j: u64 = 0;

        for (order_id, lot_id) in ordered_reqs {
            let Some(lot) = lots.get_mut(&lot_id) else {
                rejected_orders.push((order_id, format!("MissingLot:{lot_id}")));
                continue;
            };
            match self.schedule_work_atomic(
                worksite,
                crew,
                lot,
                order_id.clone(),
                weather,
                now_tick,
                allowed_sources,
            ) {
                Ok(receipt) => {
                    batch_consumed_j = batch_consumed_j.saturating_add(receipt.power_consumed_j);
                    accepted_receipts.push(receipt);
                }
                Err(err) => {
                    rejected_orders.push((order_id, err.to_string()));
                }
            }
        }

        Ok(PowerBatchSettlement {
            credited_j: batch_credited_j,
            duplicate_events_ignored: dup_ignored,
            accepted_receipts,
            rejected_orders,
            consumed_j: batch_consumed_j,
            remaining_j: self.available_j_for_sources(allowed_sources),
        })
    }
}

