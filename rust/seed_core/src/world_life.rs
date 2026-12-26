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

// ============================================================================
// Species-Authentic Wild Monster AI Doctrines (Wave 9)
// ============================================================================

/// Canonical wild and camp monster species with dedicated behavioral doctrines.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum WildMonsterSpecies {
    Wolf,
    Bear,
    WildBoar,
    Slime,
    CaveSpider,
    GiantBat,
    Lizardfolk,
    Zombie,
    Ghoul,
    Ogre,
    Troll,
    Bandit,
    GiantRat,
    Goatman,
    Werewolf,
}

/// Complete ordered list of all 15 species with dedicated AI doctrines.
pub const ALL_WILD_MONSTER_SPECIES: [WildMonsterSpecies; 15] = [
    WildMonsterSpecies::Wolf,
    WildMonsterSpecies::Bear,
    WildMonsterSpecies::WildBoar,
    WildMonsterSpecies::Slime,
    WildMonsterSpecies::CaveSpider,
    WildMonsterSpecies::GiantBat,
    WildMonsterSpecies::Lizardfolk,
    WildMonsterSpecies::Zombie,
    WildMonsterSpecies::Ghoul,
    WildMonsterSpecies::Ogre,
    WildMonsterSpecies::Troll,
    WildMonsterSpecies::Bandit,
    WildMonsterSpecies::GiantRat,
    WildMonsterSpecies::Goatman,
    WildMonsterSpecies::Werewolf,
];

impl WildMonsterSpecies {
    /// Canonical snake_case family identifier shared with JS `SpeciesEcology.js` and Godot.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Wolf => "wolf",
            Self::Bear => "bear",
            Self::WildBoar => "wild_boar",
            Self::Slime => "slime",
            Self::CaveSpider => "cave_spider",
            Self::GiantBat => "giant_bat",
            Self::Lizardfolk => "lizardfolk",
            Self::Zombie => "zombie",
            Self::Ghoul => "ghoul",
            Self::Ogre => "ogre",
            Self::Troll => "troll",
            Self::Bandit => "bandit",
            Self::GiantRat => "giant_rat",
            Self::Goatman => "goatman",
            Self::Werewolf => "werewolf",
        }
    }

    /// Resolve a canonical species ID or common catalog/runtime alias into `WildMonsterSpecies`.
    pub fn from_id(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "wolf" | "grey_wolf" | "direwolf" | "tundra_wolf" | "frost_wolf_alpha"
            | "cfam_wolf_grey_pack" => Some(Self::Wolf),
            "bear" | "mossback_bear" | "grizzly" | "cfam_bear_mossback_wild" => Some(Self::Bear),
            "wild_boar" | "boar" | "cfam_boar_bramble_wild" | "ironmane_boar" => {
                Some(Self::WildBoar)
            }
            "slime" | "mire_slime" | "ooze" | "cfam_slime_mire_gel" => Some(Self::Slime),
            "cave_spider" | "spider" | "venomsilk_spider" | "cfam_spider_cave_weaver" => {
                Some(Self::CaveSpider)
            }
            "giant_bat" | "bat" | "cave_bat" | "cfam_bat_echo_giant" => Some(Self::GiantBat),
            "lizardfolk" | "lizardfolk_stalker" | "cfam_lizardfolk_marsh_stalker" => {
                Some(Self::Lizardfolk)
            }
            "zombie" | "cfam_zombie_crypt_shambler" => Some(Self::Zombie),
            "ghoul" | "cfam_ghoul_base" | "cfam_ghoul_elite" => Some(Self::Ghoul),
            "ogre" | "ogre_brute" | "cfam_ogre_crag_brute" => Some(Self::Ogre),
            "troll" | "crag_troll" | "slag_troll_chief" | "cfam_troll_base"
            | "cfam_troll_elite" => Some(Self::Troll),
            "bandit" | "bandit_lookout" | "bandit_ambusher" | "bandit_captain"
            | "cfam_bandit_base" | "cfam_bandit_elite" => Some(Self::Bandit),
            "giant_rat" | "rat" | "cfam_giant_rat_base" | "cfam_giant_rat_elite" => {
                Some(Self::GiantRat)
            }
            "goatman" | "cfam_goatman_base" | "cfam_goatman_elite" => Some(Self::Goatman),
            "werewolf" | "cfam_werewolf_base" | "cfam_werewolf_elite" => Some(Self::Werewolf),
            _ => None,
        }
    }
}

/// Social grouping structure used by species AI doctrines.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterSocialStructure {
    Pack,
    Solitary,
    Herd,
    Colony,
    Camp,
}

/// Circadian rhythm of a wild monster species.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterCircadian {
    Diurnal,
    Nocturnal,
    Crepuscular,
    Tireless,
}

/// Observable species-authentic combat or ecological behavior emitted by the planner.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterBehaviorKind {
    WolfPackHowlRally,
    WolfEncircleFlank,
    WolfScentTrack,
    WolfAlphaFallRetreat,
    BearTerritorialRearRoar,
    BearRiverBerryForage,
    BearSolitaryMaul,
    BoarMudWallow,
    BoarSnoutRootSoil,
    BoarCorneredTuskCharge,
    SlimeSplitPulse,
    SlimeScavengeAbsorb,
    SlimeFireSaltRetreat,
    SlimePuddleAmbush,
    SpiderWebWeave,
    SpiderOverheadWebDrop,
    SpiderThreatRear,
    SpiderVenomBite,
    SpiderFireRetreat,
    BatDiurnalRoostFold,
    BatEchoScreech,
    BatSwoopDive,
    BatFlashScatter,
    LizardSunBaskFlat,
    LizardSwimAmbush,
    LizardTailLashDisengage,
    LizardRangedSkirmish,
    UndeadShambleLunge,
    UndeadCorpseFeast,
    BruteBoulderHeave,
    BruteHeavySlam,
    TrollRegenCrouch,
    BanditWhistleAlert,
    BanditParleyRansom,
    BanditLootStealRetreat,
    BanditTacticalFlank,
    RatBurrowScurry,
    RatPackSwarmAttack,
    RatIsolatedPanicScatter,
    GoatmanCliffRamButt,
    GoatmanHerdHornRally,
    WerewolfLunarHowlFrenzy,
    WerewolfBleedPounce,
    WerewolfFrenzyStalk,
    WerewolfDaylightStalk,
    PatrolTerritory,
}

/// Pure-data species AI doctrine mirrored across Rust `seed_core`, JS `SpeciesEcology.js`, and Godot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SpeciesAiDoctrine {
    pub species: WildMonsterSpecies,
    pub social: MonsterSocialStructure,
    pub circadian: MonsterCircadian,
    pub fearless: bool,
    pub needs_food: bool,
    pub needs_sleep: bool,
    pub combat_style: String,
    pub preferred_role: String,
    pub primary_clip: String,
    pub secondary_clip: String,
    pub fallback_clip: String,
    pub alert_radius_m: f32,
    pub split_hp_threshold: f32,
    pub regen_hp_threshold: f32,
    pub fire_blocks_regen_sec: f32,
    pub swarm_courage_min: u32,
    pub aversion_fire: bool,
    pub aversion_light: bool,
    pub aversion_salt: bool,
}

/// Authoritative input context for evaluating a wild/camp monster's species AI doctrine.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WildMonsterContext {
    pub day_phase01: f32,
    pub is_night: bool,
    pub is_moonlight: bool,
    pub hp_ratio: f32,
    pub morale: u32,
    pub target_distance_m: Option<f32>,
    pub target_hp_ratio: f32,
    pub pack_count: u32,
    pub enemy_count: u32,
    pub alpha_alive: bool,
    pub has_warned: bool,
    pub has_rallied: bool,
    pub provoked: bool,
    pub cornered: bool,
    pub protecting_young: bool,
    pub fire_nearby: bool,
    pub torch_nearby: bool,
    pub salt_nearby: bool,
    pub bright_flash: bool,
    pub recent_fire_hit_sec: Option<f32>,
    pub in_water_or_marsh: bool,
    pub in_puddle: bool,
    pub on_ceiling_or_web: bool,
    pub ambush_spent: bool,
    pub has_high_ground: bool,
    pub ram_spent: bool,
    pub has_fallen_corpse: bool,
    pub scavenge_item_nearby: bool,
    pub mud_nearby: bool,
    pub soil_nearby: bool,
    pub river_or_berry_nearby: bool,
    pub flat_rock_nearby: bool,
    pub scent_trail_active: bool,
    pub target_disoriented: bool,
    pub is_lookout: bool,
    pub camp_alarmed: bool,
    pub can_parley_ransom: bool,
    pub damaged: bool,
    pub carrying_loot: bool,
    pub can_split: bool,
}

impl Default for WildMonsterContext {
    fn default() -> Self {
        Self {
            day_phase01: 0.5,
            is_night: false,
            is_moonlight: false,
            hp_ratio: 1.0,
            morale: 100,
            target_distance_m: None,
            target_hp_ratio: 1.0,
            pack_count: 1,
            enemy_count: 0,
            alpha_alive: true,
            has_warned: false,
            has_rallied: false,
            provoked: false,
            cornered: false,
            protecting_young: false,
            fire_nearby: false,
            torch_nearby: false,
            salt_nearby: false,
            bright_flash: false,
            recent_fire_hit_sec: None,
            in_water_or_marsh: false,
            in_puddle: false,
            on_ceiling_or_web: false,
            ambush_spent: false,
            has_high_ground: false,
            ram_spent: false,
            has_fallen_corpse: false,
            scavenge_item_nearby: false,
            mud_nearby: false,
            soil_nearby: false,
            river_or_berry_nearby: false,
            flat_rock_nearby: false,
            scent_trail_active: false,
            target_disoriented: false,
            is_lookout: false,
            camp_alarmed: false,
            can_parley_ransom: false,
            damaged: false,
            carrying_loot: false,
            can_split: true,
        }
    }
}

/// Deterministic decision returned by [`decide_wild_monster_behavior`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WildMonsterDecision {
    pub species: WildMonsterSpecies,
    pub behavior: MonsterBehaviorKind,
    pub clip: String,
    pub fallback_clip: String,
    pub habit: String,
    pub alert_radius_m: f32,
    pub rally_allies: bool,
    pub triggers_split: bool,
    pub triggers_regen: bool,
    pub regen_blocked_by_fire: bool,
    pub aversion_retreat: bool,
    pub morale_break_immune: bool,
    pub knockback: bool,
    pub disorient: bool,
    pub bleed: bool,
    pub parley_ransom: bool,
    pub swarm_courage: bool,
    pub frenzy: bool,
    pub cautious: bool,
    pub reason: String,
}

impl WildMonsterDecision {
    fn base(
        doctrine: &SpeciesAiDoctrine,
        behavior: MonsterBehaviorKind,
        clip: &str,
        fallback_clip: &str,
        habit: &str,
        reason: &str,
    ) -> Self {
        Self {
            species: doctrine.species,
            behavior,
            clip: clip.to_string(),
            fallback_clip: fallback_clip.to_string(),
            habit: habit.to_string(),
            alert_radius_m: doctrine.alert_radius_m,
            rally_allies: false,
            triggers_split: false,
            triggers_regen: false,
            regen_blocked_by_fire: false,
            aversion_retreat: false,
            morale_break_immune: doctrine.fearless,
            knockback: false,
            disorient: false,
            bleed: false,
            parley_ransom: false,
            swarm_courage: false,
            frenzy: false,
            cautious: false,
            reason: reason.to_string(),
        }
    }
}

/// Return the canonical [`SpeciesAiDoctrine`] for a given [`WildMonsterSpecies`].
pub fn species_ai_doctrine(species: WildMonsterSpecies) -> SpeciesAiDoctrine {
    match species {
        WildMonsterSpecies::Wolf => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Pack,
            circadian: MonsterCircadian::Crepuscular,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "pack_encirclement".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "wolf_snarl_stalk".to_string(),
            secondary_clip: "roar".to_string(),
            fallback_clip: "prowl".to_string(),
            alert_radius_m: 44.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Bear => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Solitary,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "territorial_solitary".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "bear_rear_roar".to_string(),
            secondary_clip: "attack_claw_r".to_string(),
            fallback_clip: "roar".to_string(),
            alert_radius_m: 28.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::WildBoar => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Herd,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "cornered_tusk_charge".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "boar_mud_wallow".to_string(),
            secondary_clip: "attack_charge".to_string(),
            fallback_clip: "graze".to_string(),
            alert_radius_m: 24.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Slime => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Colony,
            circadian: MonsterCircadian::Tireless,
            fearless: false,
            needs_food: false,
            needs_sleep: false,
            combat_style: "mitotic_engulf".to_string(),
            preferred_role: "sapper".to_string(),
            primary_clip: "slime_absorb".to_string(),
            secondary_clip: "slime_split_pulse".to_string(),
            fallback_clip: "graze".to_string(),
            alert_radius_m: 18.0,
            split_hp_threshold: 0.45,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: true,
            aversion_light: false,
            aversion_salt: true,
        },
        WildMonsterSpecies::CaveSpider => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Solitary,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "nocturnal_web_ambush".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "spider_web_drop".to_string(),
            secondary_clip: "spider_threat_rear".to_string(),
            fallback_clip: "prowl".to_string(),
            alert_radius_m: 38.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: true,
            aversion_light: true,
            aversion_salt: false,
        },
        WildMonsterSpecies::GiantBat => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Colony,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "echolocation_swoop".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "bat_echo_screech".to_string(),
            secondary_clip: "bat_swoop_dive".to_string(),
            fallback_clip: "fly_flap".to_string(),
            alert_radius_m: 42.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: true,
            aversion_salt: false,
        },
        WildMonsterSpecies::Lizardfolk => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Camp,
            circadian: MonsterCircadian::Crepuscular,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "marsh_skirmish_ambush".to_string(),
            preferred_role: "cover".to_string(),
            primary_clip: "lizard_swim_ambush".to_string(),
            secondary_clip: "attack_tail_sweep".to_string(),
            fallback_clip: "swim".to_string(),
            alert_radius_m: 40.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Zombie => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Camp,
            circadian: MonsterCircadian::Tireless,
            fearless: true,
            needs_food: false,
            needs_sleep: false,
            combat_style: "relentless_undead_swarm".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "shamble_lunge".to_string(),
            secondary_clip: "corpse_feast".to_string(),
            fallback_clip: "attack_bite".to_string(),
            alert_radius_m: 26.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Ghoul => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Pack,
            circadian: MonsterCircadian::Nocturnal,
            fearless: true,
            needs_food: false,
            needs_sleep: false,
            combat_style: "relentless_undead_swarm".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "shamble_lunge".to_string(),
            secondary_clip: "corpse_feast".to_string(),
            fallback_clip: "attack_bite".to_string(),
            alert_radius_m: 32.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Ogre => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Camp,
            circadian: MonsterCircadian::Crepuscular,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "heavy_territorial_brute".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "boulder_heave".to_string(),
            secondary_clip: "attack_stomp".to_string(),
            fallback_clip: "attack_charge".to_string(),
            alert_radius_m: 46.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 1,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Troll => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Solitary,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "regenerating_brute".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "troll_regen_crouch".to_string(),
            secondary_clip: "boulder_heave".to_string(),
            fallback_clip: "attack_stomp".to_string(),
            alert_radius_m: 56.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.40,
            fire_blocks_regen_sec: 8.0,
            swarm_courage_min: 1,
            aversion_fire: true,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Bandit => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Camp,
            circadian: MonsterCircadian::Diurnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "roadblock_raider".to_string(),
            preferred_role: "cover".to_string(),
            primary_clip: "bandit_whistle_signal".to_string(),
            secondary_clip: "prowl".to_string(),
            fallback_clip: "roar".to_string(),
            alert_radius_m: 50.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::GiantRat => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Colony,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "swarm_rodent_raider".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "rat_burrow_scurry".to_string(),
            secondary_clip: "attack_bite".to_string(),
            fallback_clip: "prowl".to_string(),
            alert_radius_m: 22.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 4,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Goatman => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Camp,
            circadian: MonsterCircadian::Crepuscular,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "highground_ram_raider".to_string(),
            preferred_role: "pin".to_string(),
            primary_clip: "goatman_ram_butt".to_string(),
            secondary_clip: "roar".to_string(),
            fallback_clip: "attack_charge".to_string(),
            alert_radius_m: 44.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
        WildMonsterSpecies::Werewolf => SpeciesAiDoctrine {
            species,
            social: MonsterSocialStructure::Pack,
            circadian: MonsterCircadian::Nocturnal,
            fearless: false,
            needs_food: true,
            needs_sleep: true,
            combat_style: "lunar_frenzy_predator".to_string(),
            preferred_role: "flank".to_string(),
            primary_clip: "wolf_snarl_stalk".to_string(),
            secondary_clip: "attack_pounce".to_string(),
            fallback_clip: "prowl".to_string(),
            alert_radius_m: 48.0,
            split_hp_threshold: 0.0,
            regen_hp_threshold: 0.0,
            fire_blocks_regen_sec: 0.0,
            swarm_courage_min: 2,
            aversion_fire: false,
            aversion_light: false,
            aversion_salt: false,
        },
    }
}

/// Return all 15 canonical species AI doctrines in deterministic order.
pub fn all_species_ai_doctrines() -> Vec<SpeciesAiDoctrine> {
    ALL_WILD_MONSTER_SPECIES
        .iter()
        .map(|&sp| species_ai_doctrine(sp))
        .collect()
}

/// Evaluate deterministic species-authentic behavior for `species` under `ctx`.
pub fn decide_wild_monster_behavior(
    species: WildMonsterSpecies,
    ctx: &WildMonsterContext,
) -> WildMonsterDecision {
    let doc = species_ai_doctrine(species);
    let hp = ctx.hp_ratio.clamp(0.0, 1.0);
    let has_target = ctx.target_distance_m.is_some();
    let d = ctx.target_distance_m.unwrap_or(f32::INFINITY);
    let night = ctx.is_night || ctx.is_moonlight || ctx.day_phase01 < 0.22 || ctx.day_phase01 >= 0.78;
    let pack = ctx.pack_count.max(1);
    let enemies = ctx.enemy_count.max(u32::from(has_target));

    match species {
        WildMonsterSpecies::Wolf => {
            if !ctx.alpha_alive && hp < 0.45 {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::WolfAlphaFallRetreat,
                    "run",
                    "run",
                    "retreat",
                    "alpha_fallen_low_hp",
                );
            }
            if has_target && !ctx.has_rallied && (pack >= 2 || ctx.target_hp_ratio <= 0.65) {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::WolfPackHowlRally,
                    "roar",
                    "roar",
                    "pack_howl",
                    if ctx.target_hp_ratio <= 0.65 {
                        "target_wounded_howl"
                    } else {
                        "pack_rally_howl"
                    },
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && pack >= 2 {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::WolfEncircleFlank,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "pack_encirclement_flank",
                );
            }
            if !has_target && ctx.scent_trail_active {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::WolfScentTrack,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "scent_trail_tracking",
                );
            }
        }
        WildMonsterSpecies::Bear => {
            if has_target && (5.0..=14.0).contains(&d) && !ctx.has_warned && !ctx.provoked {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BearTerritorialRearRoar,
                    "bear_rear_roar",
                    "roar",
                    "bear_rear_roar",
                    "territorial_medium_distance_warning",
                );
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BearSolitaryMaul,
                    "attack_claw_r",
                    "attack",
                    "attack_claw_r",
                    "solitary_territorial_engage",
                );
            }
            if ctx.river_or_berry_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BearRiverBerryForage,
                    "graze",
                    "graze",
                    "forage",
                    "river_berry_foraging",
                );
            }
        }
        WildMonsterSpecies::WildBoar => {
            if has_target && (ctx.cornered || ctx.protecting_young) {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BoarCorneredTuskCharge,
                    "attack_charge",
                    "attack_charge",
                    "attack_charge",
                    if ctx.protecting_young {
                        "protecting_piglets_tusk_charge"
                    } else {
                        "cornered_tusk_charge"
                    },
                );
                out.knockback = true;
                return out;
            }
            if !has_target && ctx.mud_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BoarMudWallow,
                    "boar_mud_wallow",
                    "graze",
                    "boar_mud_wallow",
                    "mud_wallow_routine",
                );
            }
            if !has_target && ctx.soil_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BoarSnoutRootSoil,
                    "graze",
                    "graze",
                    "snout_root_soil",
                    "snout_root_soil_routine",
                );
            }
        }
        WildMonsterSpecies::Slime => {
            if ctx.fire_nearby || ctx.salt_nearby {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SlimeFireSaltRetreat,
                    "backstep",
                    "run",
                    "aversion_retreat",
                    if ctx.salt_nearby {
                        "salt_aversion_retreat"
                    } else {
                        "fire_aversion_retreat"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if hp > 0.0 && hp < doc.split_hp_threshold && ctx.can_split {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SlimeSplitPulse,
                    "slime_split_pulse",
                    "special",
                    "slime_split_pulse",
                    "low_hp_mitotic_split",
                );
                out.triggers_split = true;
                return out;
            }
            if has_target && ctx.in_puddle && d <= 4.5 {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SlimePuddleAmbush,
                    "slime_absorb",
                    "attack",
                    "slime_absorb",
                    "translucent_puddle_ambush",
                );
            }
            if ctx.scavenge_item_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SlimeScavengeAbsorb,
                    "slime_absorb",
                    "graze",
                    "slime_absorb",
                    "scavenge_item_absorb",
                );
            }
        }
        WildMonsterSpecies::CaveSpider => {
            if ctx.fire_nearby || ctx.torch_nearby {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SpiderFireRetreat,
                    "run",
                    "backstep",
                    "aversion_retreat",
                    if ctx.torch_nearby {
                        "torch_light_aversion"
                    } else {
                        "fire_aversion"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && ctx.on_ceiling_or_web && !ctx.ambush_spent && (3.0..=9.0).contains(&d)
            {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SpiderOverheadWebDrop,
                    "spider_web_drop",
                    "prowl",
                    "spider_web_drop",
                    "overhead_web_drop_opener",
                );
            }
            if has_target && !ctx.has_warned && d <= 5.5 {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SpiderThreatRear,
                    "spider_threat_rear",
                    "roar",
                    "spider_threat_rear",
                    "threat_rear_before_venom_bite",
                );
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SpiderVenomBite,
                    "attack_bite",
                    "attack_bite",
                    "attack_bite",
                    "venomous_bite_followup",
                );
            }
            if night {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::SpiderWebWeave,
                    "spider_web_drop",
                    "prowl",
                    "web_weave",
                    "nocturnal_web_weave",
                );
            }
        }
        WildMonsterSpecies::GiantBat => {
            if ctx.bright_flash {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BatFlashScatter,
                    "fly_flap",
                    "takeoff",
                    "aversion_retreat",
                    "bright_flash_colony_scatter",
                );
                out.aversion_retreat = true;
                return out;
            }
            if !has_target && !night {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BatDiurnalRoostFold,
                    "sleep",
                    "sleep",
                    "roost_fold",
                    "diurnal_cavern_roost_fold",
                );
            }
            if has_target && !ctx.target_disoriented && (3.0..=14.0).contains(&d) {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BatEchoScreech,
                    "bat_echo_screech",
                    "roar",
                    "bat_echo_screech",
                    "nocturnal_echo_screech_disorient",
                );
                out.disorient = true;
                return out;
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BatSwoopDive,
                    "bat_swoop_dive",
                    "fly_flap",
                    "bat_swoop_dive",
                    "disoriented_swoop_dive_strike",
                );
            }
        }
        WildMonsterSpecies::Lizardfolk => {
            if has_target && ctx.in_water_or_marsh && d <= 8.5 {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::LizardSwimAmbush,
                    "lizard_swim_ambush",
                    "swim",
                    "lizard_swim_ambush",
                    "marsh_water_swim_ambush",
                );
            }
            if has_target && d <= 2.8 {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::LizardTailLashDisengage,
                    "attack_tail_sweep",
                    "backstep",
                    "tail_lash",
                    "close_range_tail_lash_disengage",
                );
                out.knockback = true;
                return out;
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::LizardRangedSkirmish,
                    "prowl",
                    "walk",
                    "ranged_skirmish",
                    "ranged_skirmish_spacing",
                );
            }
            if !night && ctx.flat_rock_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::LizardSunBaskFlat,
                    "sleep",
                    "sleep",
                    "sun_bask_flat",
                    "daytime_flat_rock_sun_bask",
                );
            }
        }
        WildMonsterSpecies::Zombie | WildMonsterSpecies::Ghoul => {
            if !has_target && ctx.has_fallen_corpse {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::UndeadCorpseFeast,
                    "corpse_feast",
                    "attack_bite",
                    "corpse_feast",
                    "corpse_feast_around_fallen",
                );
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::UndeadShambleLunge,
                    "shamble_lunge",
                    "attack_bite",
                    "shamble_lunge",
                    "fearless_relentless_swarm_lunge",
                );
            }
        }
        WildMonsterSpecies::Ogre | WildMonsterSpecies::Troll => {
            let mut regen_blocked = false;
            if species == WildMonsterSpecies::Troll && hp > 0.0 && hp < doc.regen_hp_threshold {
                let blocked = ctx
                    .recent_fire_hit_sec
                    .map(|sec| sec.is_finite() && sec < doc.fire_blocks_regen_sec)
                    .unwrap_or(false);
                if blocked {
                    regen_blocked = true;
                } else {
                    let mut out = WildMonsterDecision::base(
                        &doc,
                        MonsterBehaviorKind::TrollRegenCrouch,
                        "troll_regen_crouch",
                        "sleep",
                        "troll_regen_crouch",
                        "low_hp_regeneration_crouch",
                    );
                    out.triggers_regen = true;
                    return out;
                }
            }
            if has_target && (4.5..=14.0).contains(&d) {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BruteBoulderHeave,
                    "boulder_heave",
                    "attack_stomp",
                    "boulder_heave",
                    if regen_blocked {
                        "fire_blocked_regen_boulder_heave"
                    } else {
                        "mid_range_territorial_boulder_heave"
                    },
                );
                out.regen_blocked_by_fire = regen_blocked;
                out.knockback = true;
                return out;
            }
            if has_target {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BruteHeavySlam,
                    "attack_stomp",
                    "attack_charge",
                    "attack_stomp",
                    if regen_blocked {
                        "fire_blocked_regen_heavy_slam"
                    } else {
                        "heavy_territorial_slam"
                    },
                );
                out.regen_blocked_by_fire = regen_blocked;
                out.knockback = true;
                return out;
            }
        }
        WildMonsterSpecies::Bandit => {
            if ctx.is_lookout && has_target && !ctx.camp_alarmed {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BanditWhistleAlert,
                    "bandit_whistle_signal",
                    "roar",
                    "bandit_whistle_signal",
                    "roadblock_lookout_whistle_rally",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && (enemies as f32) >= (pack as f32) * 1.5 {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BanditLootStealRetreat,
                    "run",
                    "backstep",
                    "loot_retreat",
                    if ctx.carrying_loot {
                        "outnumbered_loot_steal_retreat"
                    } else {
                        "outnumbered_tactical_retreat"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && ctx.can_parley_ransom && !ctx.damaged {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BanditParleyRansom,
                    "special",
                    "special",
                    "parley",
                    "roadblock_parley_ransom",
                );
                out.parley_ransom = true;
                return out;
            }
            if has_target {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::BanditTacticalFlank,
                    "prowl",
                    "walk",
                    "flank",
                    "tactical_cover_flank",
                );
            }
        }
        WildMonsterSpecies::GiantRat => {
            if has_target && pack <= 1 {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::RatIsolatedPanicScatter,
                    "rat_burrow_scurry",
                    "run",
                    "rat_burrow_scurry",
                    "isolated_panic_scatter",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && pack >= doc.swarm_courage_min {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::RatPackSwarmAttack,
                    "attack_bite",
                    "attack_pounce",
                    "swarm_bite",
                    "swarm_courage_pack_attack",
                );
                out.swarm_courage = true;
                return out;
            }
            if !has_target && ctx.scavenge_item_nearby {
                return WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::RatBurrowScurry,
                    "rat_burrow_scurry",
                    "prowl",
                    "rat_burrow_scurry",
                    "burrow_scurry_food_raid",
                );
            }
        }
        WildMonsterSpecies::Goatman => {
            if has_target && (ctx.has_high_ground || (2.5..=9.0).contains(&d)) && !ctx.ram_spent {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::GoatmanCliffRamButt,
                    "goatman_ram_butt",
                    "attack_charge",
                    "goatman_ram_butt",
                    if ctx.has_high_ground {
                        "high_ground_cliff_leap_ram_butt"
                    } else {
                        "ram_butt_knockback_opener"
                    },
                );
                out.knockback = true;
                return out;
            }
            if has_target && pack >= 2 && !ctx.has_rallied {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::GoatmanHerdHornRally,
                    "roar",
                    "roar",
                    "horn",
                    "herd_horn_rally",
                );
                out.rally_allies = true;
                return out;
            }
        }
        WildMonsterSpecies::Werewolf => {
            if night {
                if has_target && !ctx.has_rallied {
                    let mut out = WildMonsterDecision::base(
                        &doc,
                        MonsterBehaviorKind::WerewolfLunarHowlFrenzy,
                        "roar",
                        "roar",
                        "pack_howl",
                        "nocturnal_moonlight_frenzy_howl",
                    );
                    out.rally_allies = true;
                    out.frenzy = true;
                    return out;
                }
                if has_target && d <= 7.5 {
                    let mut out = WildMonsterDecision::base(
                        &doc,
                        MonsterBehaviorKind::WerewolfBleedPounce,
                        "attack_pounce",
                        "attack_bite",
                        "bleed_pounce",
                        "nocturnal_frenzy_bleed_pounce",
                    );
                    out.frenzy = true;
                    out.bleed = true;
                    return out;
                }
                if has_target {
                    let mut out = WildMonsterDecision::base(
                        &doc,
                        MonsterBehaviorKind::WerewolfFrenzyStalk,
                        "wolf_snarl_stalk",
                        "prowl",
                        "wolf_snarl_stalk",
                        "nocturnal_high_aggression_stalk",
                    );
                    out.frenzy = true;
                    return out;
                }
            } else if has_target {
                let mut out = WildMonsterDecision::base(
                    &doc,
                    MonsterBehaviorKind::WerewolfDaylightStalk,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "daylight_cautious_stalk",
                );
                out.cautious = true;
                return out;
            }
        }
    }

    WildMonsterDecision::base(
        &doc,
        MonsterBehaviorKind::PatrolTerritory,
        &doc.fallback_clip,
        &doc.fallback_clip,
        "patrol",
        "baseline_territory_patrol",
    )
}

