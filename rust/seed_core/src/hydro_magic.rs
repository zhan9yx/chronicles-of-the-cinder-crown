//! Mass-conserving hydro magic, swept occlusion, oblique impulse, fire extinguishing,
//! and framerate-invariant integer-milligram spell injection (`209B`).
//!
//! All authoritative fluid mass accounting delegates to `205A` [`WaterBudgetLedger`]
//! in exact `i64` milligrams. Zero `unwrap()`/`expect()`, zero `unsafe`, and zero
//! wall-clock dependencies.

use crate::kernel::{Reject, RejectCode};
use crate::water_budget::{
    LiquidKind, WATER_DENSITY_KG_M3, WaterBudgetError, WaterBudgetLedger, WaterStore, liters_to_mg,
};
use serde::{Deserialize, Serialize};
use std::collections::BTreeSet;
use std::f64::consts::PI;

const EPSILON: f64 = 1.0e-12;
const DEFAULT_FIRE_WATER_MG: i64 = 500_000; // 0.5 kg water per unit fire intensity
const SPELL_TRANSIT_STORE_CAP_MG: i64 = i64::MAX / 4;
const SPELL_CONJURE_STORE_ID: &str = "__hydro_magic_conjure__";

fn transit_store_id_for(kind: LiquidKind) -> String {
    format!("__hydro_magic_transit_{}__", kind.as_str())
}

fn finite_or_zero(v: f64) -> f64 {
    if v.is_finite() { v } else { 0.0 }
}

fn sanitize_vec3(v: [f64; 3]) -> [f64; 3] {
    [
        finite_or_zero(v[0]),
        finite_or_zero(v[1]),
        finite_or_zero(v[2]),
    ]
}

fn vec3_add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn vec3_sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn vec3_scale(v: [f64; 3], s: f64) -> [f64; 3] {
    let sf = finite_or_zero(s);
    [v[0] * sf, v[1] * sf, v[2] * sf]
}

fn vec3_dot(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn vec3_cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn vec3_len(v: [f64; 3]) -> f64 {
    let sq = vec3_dot(v, v);
    if sq.is_finite() && sq > 0.0 {
        sq.sqrt()
    } else {
        0.0
    }
}

fn vec3_normalize_or(v: [f64; 3], fallback: [f64; 3]) -> [f64; 3] {
    let clean = sanitize_vec3(v);
    let len = vec3_len(clean);
    if len > EPSILON {
        vec3_scale(clean, 1.0 / len)
    } else {
        fallback
    }
}

fn map_budget_err(err: WaterBudgetError, path: &str, scope_rev: u64) -> Reject {
    let (code, retryable) = match err {
        WaterBudgetError::StoreNotFound(_) | WaterBudgetError::TicketNotFound(_) => {
            (RejectCode::Unavailable, true)
        }
        WaterBudgetError::InsufficientLiquid { .. }
        | WaterBudgetError::InitialMassExceedsCapacity { .. } => (RejectCode::BudgetExceeded, true),
        WaterBudgetError::IncompatibleLiquid { .. }
        | WaterBudgetError::UnsupportedPhaseChange(_) => (RejectCode::PayloadConflict, false),
        _ => (RejectCode::InvalidSchema, false),
    };
    Reject::new(code, path, scope_rev, retryable)
}

fn ensure_internal_store(
    ledger: &mut WaterBudgetLedger,
    store_id: &str,
    kind: LiquidKind,
    scope_rev: u64,
) -> Result<(), Reject> {
    if ledger.get_store(store_id).is_none() {
        let store = WaterStore::new(store_id, kind, SPELL_TRANSIT_STORE_CAP_MG);
        ledger
            .register_store(store)
            .map_err(|e| map_budget_err(e, "hydro_magic.ledger.register_internal", scope_rev))?;
    }
    Ok(())
}

/// Hydro magic spell categories supported by Seat 209B.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SpellKind {
    DrawWater,
    RedirectStream,
    WaterOrb,
    Freeze,
    Thaw,
}

impl SpellKind {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::DrawWater => "draw_water",
            Self::RedirectStream => "redirect_stream",
            Self::WaterOrb => "water_orb",
            Self::Freeze => "freeze",
            Self::Thaw => "thaw",
        }
    }

    pub fn is_phase_change(self) -> bool {
        matches!(self, Self::Freeze | Self::Thaw)
    }
}

/// Authorized fluid mass source for a hydro spell.
/// Free unbudgeted water is strictly prohibited.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SpellSource {
    /// Draws water mass from an existing `205A` [`WaterStore`] via a reserved [`WaterTicket`].
    WaterStoreSource { store_id: String },
    /// Explicitly conjures bounded water mass at mandatory positive mana cost and cooldown.
    ExplicitConjure {
        mana_cost: f32,
        cooldown_s: f32,
        max_mass_mg: i64,
    },
}

/// Geometric volume and kinematic profile of a hydro spell.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SpellShape {
    Orb {
        radius_m: f64,
        speed_mps: f64,
    },
    Jet {
        nozzle_radius_m: f64,
        speed_mps: f64,
        duration_s: f64,
    },
    Zone {
        center: [f64; 3],
        radius_m: f64,
    },
}

impl SpellShape {
    /// Validate shape parameters and compute geometric fluid volume in cubic meters.
    pub fn volume_m3(&self) -> Result<f64, RejectCode> {
        match *self {
            Self::Orb {
                radius_m,
                speed_mps,
            } => {
                if !radius_m.is_finite()
                    || radius_m <= 0.0
                    || !speed_mps.is_finite()
                    || speed_mps < 0.0
                {
                    return Err(RejectCode::InvalidSchema);
                }
                Ok((4.0 / 3.0) * PI * radius_m * radius_m * radius_m)
            }
            Self::Jet {
                nozzle_radius_m,
                speed_mps,
                duration_s,
            } => {
                if !nozzle_radius_m.is_finite()
                    || nozzle_radius_m <= 0.0
                    || !speed_mps.is_finite()
                    || speed_mps <= 0.0
                    || !duration_s.is_finite()
                    || duration_s <= 0.0
                {
                    return Err(RejectCode::InvalidSchema);
                }
                let area = PI * nozzle_radius_m * nozzle_radius_m;
                Ok(area * speed_mps * duration_s)
            }
            Self::Zone { center, radius_m } => {
                if !radius_m.is_finite()
                    || radius_m <= 0.0
                    || !center[0].is_finite()
                    || !center[1].is_finite()
                    || !center[2].is_finite()
                {
                    return Err(RejectCode::InvalidSchema);
                }
                Ok((4.0 / 3.0) * PI * radius_m * radius_m * radius_m)
            }
        }
    }

    /// Launch speed magnitude in meters per second.
    pub fn speed_mps(&self) -> f64 {
        match *self {
            Self::Orb { speed_mps, .. } => finite_or_zero(speed_mps).max(0.0),
            Self::Jet { speed_mps, .. } => finite_or_zero(speed_mps).max(0.0),
            Self::Zone { .. } => 0.0,
        }
    }
}

/// Mutable caster state checked and updated during spell preparation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CasterState {
    pub caster_id: u64,
    pub position: [f64; 3],
    pub aim_dir: [f64; 3],
    pub mana: f32,
    pub cooldown_remaining_s: f32,
    pub active_cast_seq: u64,
}

/// Authoritative mass-conserving spell injection state returned by [`prepare_spell`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpellInjection {
    pub cast_id: u64,
    pub ticket_id: Option<u64>,
    pub kind: SpellKind,
    pub total_mass_mg: i64,
    pub injected_mass_mg: i64,
    pub remaining_mass_mg: i64,
    pub velocity: [f64; 3],
    pub energy_j: f64,
    pub mana_spent: f32,
    pub cancelled: bool,
    /// Cumulative elapsed injection time (s) used for exact framerate-invariant stepping.
    #[serde(default)]
    pub elapsed_s: f64,
}

/// Prepare and authorize a hydro spell against the `205A` [`WaterBudgetLedger`].
///
/// Guarantees:
/// - Duplicate `cast_id` in `seen_casts` is rejected without double-deducting water or mana.
/// - `WaterStoreSource` reserves exact integer-mg water via a [`WaterTicket`] (or performs
///   mass-conserving `Freeze`/`Thaw` phase-change accounting on the store).
/// - `ExplicitConjure` rejects zero/negative mana cost, cooldown, or max mass (never free water),
///   deducts caster mana & sets cooldown, and credits `approved_conjure_mg` on `ledger`.
#[allow(clippy::too_many_arguments)]
pub fn prepare_spell(
    ledger: &mut WaterBudgetLedger,
    caster: &mut CasterState,
    source: &SpellSource,
    kind: SpellKind,
    shape: SpellShape,
    energy_j: f64,
    cast_id: u64,
    seen_casts: &mut BTreeSet<u64>,
) -> Result<SpellInjection, Reject> {
    let seq = caster.active_cast_seq;

    // 1. Idempotent cast guard: duplicate cast_id MUST NOT double-deduct water or mana.
    if seen_casts.contains(&cast_id) {
        return Err(Reject::new(
            RejectCode::PayloadConflict,
            "hydro_magic.cast_id.duplicate",
            seq,
            false,
        ));
    }

    // 2. Basic parameter & caster state validation.
    if !energy_j.is_finite() || energy_j < 0.0 {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "hydro_magic.energy_j",
            seq,
            false,
        ));
    }
    if !caster.cooldown_remaining_s.is_finite() || caster.cooldown_remaining_s > 0.0 {
        return Err(Reject::new(
            RejectCode::Unavailable,
            "hydro_magic.caster.cooldown",
            seq,
            true,
        ));
    }
    if !caster.mana.is_finite() || caster.mana < 0.0 {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "hydro_magic.caster.mana",
            seq,
            false,
        ));
    }

    let volume_m3 = shape
        .volume_m3()
        .map_err(|code| Reject::new(code, "hydro_magic.shape", seq, false))?;
    let aim = vec3_normalize_or(caster.aim_dir, [0.0, 0.0, -1.0]);
    let velocity = vec3_scale(aim, shape.speed_mps());

    match source {
        SpellSource::WaterStoreSource { store_id } => {
            let (store_kind, avail_liquid_mg, avail_ice_mg) = {
                let store = ledger.get_store(store_id).ok_or_else(|| {
                    Reject::new(
                        RejectCode::Unavailable,
                        "hydro_magic.source.store_not_found",
                        seq,
                        true,
                    )
                })?;
                (store.kind, store.mass_mg, store.ice_mg)
            };

            let density = store_kind.default_density_kg_m3();
            let requested_mg = liters_to_mg((volume_m3 * 1000.0) as f32, density).max(1);

            match kind {
                SpellKind::Freeze => {
                    if avail_liquid_mg <= 0 {
                        return Err(Reject::new(
                            RejectCode::BudgetExceeded,
                            "hydro_magic.freeze.empty_liquid",
                            seq,
                            true,
                        ));
                    }
                    let amount = requested_mg.min(avail_liquid_mg);
                    let frozen = ledger
                        .freeze(store_id, amount)
                        .map_err(|e| map_budget_err(e, "hydro_magic.freeze", seq))?;
                    seen_casts.insert(cast_id);
                    caster.active_cast_seq = caster.active_cast_seq.saturating_add(1);
                    Ok(SpellInjection {
                        cast_id,
                        ticket_id: None,
                        kind,
                        total_mass_mg: frozen,
                        injected_mass_mg: frozen,
                        remaining_mass_mg: 0,
                        velocity: [0.0, 0.0, 0.0],
                        energy_j,
                        mana_spent: 0.0,
                        cancelled: false,
                        elapsed_s: 0.0,
                    })
                }
                SpellKind::Thaw => {
                    if avail_ice_mg <= 0 {
                        return Err(Reject::new(
                            RejectCode::BudgetExceeded,
                            "hydro_magic.thaw.empty_ice",
                            seq,
                            true,
                        ));
                    }
                    let amount = requested_mg.min(avail_ice_mg);
                    let thawed = ledger
                        .thaw(store_id, amount)
                        .map_err(|e| map_budget_err(e, "hydro_magic.thaw", seq))?;
                    seen_casts.insert(cast_id);
                    caster.active_cast_seq = caster.active_cast_seq.saturating_add(1);
                    Ok(SpellInjection {
                        cast_id,
                        ticket_id: None,
                        kind,
                        total_mass_mg: thawed,
                        injected_mass_mg: thawed,
                        remaining_mass_mg: 0,
                        velocity: [0.0, 0.0, 0.0],
                        energy_j,
                        mana_spent: 0.0,
                        cancelled: false,
                        elapsed_s: 0.0,
                    })
                }
                SpellKind::DrawWater | SpellKind::RedirectStream | SpellKind::WaterOrb => {
                    if avail_liquid_mg < requested_mg {
                        return Err(Reject::new(
                            RejectCode::BudgetExceeded,
                            "hydro_magic.source.insufficient_water",
                            seq,
                            true,
                        ));
                    }
                    let transit_id = transit_store_id_for(store_kind);
                    ensure_internal_store(ledger, &transit_id, store_kind, seq)?;
                    let edge_id = format!("hydro_spell_{}", cast_id);
                    let ticket = ledger
                        .reserve(edge_id, store_id, &transit_id, requested_mg, seq + 1)
                        .map_err(|e| map_budget_err(e, "hydro_magic.reserve", seq))?;

                    seen_casts.insert(cast_id);
                    caster.active_cast_seq = caster.active_cast_seq.saturating_add(1);
                    Ok(SpellInjection {
                        cast_id,
                        ticket_id: Some(ticket.ticket_id),
                        kind,
                        total_mass_mg: requested_mg,
                        injected_mass_mg: 0,
                        remaining_mass_mg: requested_mg,
                        velocity,
                        energy_j,
                        mana_spent: 0.0,
                        cancelled: false,
                        elapsed_s: 0.0,
                    })
                }
            }
        }
        SpellSource::ExplicitConjure {
            mana_cost,
            cooldown_s,
            max_mass_mg,
        } => {
            if kind.is_phase_change() {
                return Err(Reject::new(
                    RejectCode::InvalidSchema,
                    "hydro_magic.conjure.phase_change_requires_store",
                    seq,
                    false,
                ));
            }
            if !mana_cost.is_finite()
                || *mana_cost <= 0.0
                || !cooldown_s.is_finite()
                || *cooldown_s <= 0.0
                || *max_mass_mg <= 0
            {
                return Err(Reject::new(
                    RejectCode::NotAuthorized,
                    "hydro_magic.conjure.unbudgeted_rejected",
                    seq,
                    false,
                ));
            }
            if caster.mana < *mana_cost {
                return Err(Reject::new(
                    RejectCode::BudgetExceeded,
                    "hydro_magic.conjure.insufficient_mana",
                    seq,
                    true,
                ));
            }

            let shape_mg = liters_to_mg((volume_m3 * 1000.0) as f32, WATER_DENSITY_KG_M3).max(1);
            let mass_mg = shape_mg.min(*max_mass_mg);

            let transit_id = transit_store_id_for(LiquidKind::Water);
            ensure_internal_store(ledger, SPELL_CONJURE_STORE_ID, LiquidKind::Water, seq)?;
            ensure_internal_store(ledger, &transit_id, LiquidKind::Water, seq)?;

            ledger
                .inject_conjure(SPELL_CONJURE_STORE_ID, LiquidKind::Water, mass_mg, None)
                .map_err(|e| map_budget_err(e, "hydro_magic.conjure.inject", seq))?;

            let edge_id = format!("hydro_conjure_{}", cast_id);
            let ticket = ledger
                .reserve(
                    edge_id,
                    SPELL_CONJURE_STORE_ID,
                    &transit_id,
                    mass_mg,
                    seq + 1,
                )
                .map_err(|e| map_budget_err(e, "hydro_magic.conjure.reserve", seq))?;

            caster.mana -= *mana_cost;
            caster.cooldown_remaining_s = *cooldown_s;
            caster.active_cast_seq = caster.active_cast_seq.saturating_add(1);
            seen_casts.insert(cast_id);

            Ok(SpellInjection {
                cast_id,
                ticket_id: Some(ticket.ticket_id),
                kind,
                total_mass_mg: mass_mg,
                injected_mass_mg: 0,
                remaining_mass_mg: mass_mg,
                velocity,
                energy_j,
                mana_spent: *mana_cost,
                cancelled: false,
                elapsed_s: 0.0,
            })
        }
    }
}

/// Advance spell fluid injection by `dt_s` over `total_duration_s` using an exact
/// integer-milligram cumulative accumulator.
///
/// Guarantees that stepping the same spell across any framerate or substep cadence
/// (e.g. 30 Hz, 60 Hz, 120 Hz) injects the exact same total mass (`sum == total_mass_mg`,
/// `0 mg` error) with monotonic non-negative deltas.
pub fn step_spell_injection(
    injection: &mut SpellInjection,
    dt_s: f64,
    total_duration_s: f64,
) -> i64 {
    if injection.cancelled || injection.remaining_mass_mg <= 0 || injection.total_mass_mg <= 0 {
        return 0;
    }
    if !dt_s.is_finite() || dt_s <= 0.0 {
        return 0;
    }
    if !total_duration_s.is_finite() || total_duration_s <= 0.0 {
        let delta = injection.remaining_mass_mg;
        injection.injected_mass_mg = injection.injected_mass_mg.saturating_add(delta);
        injection.remaining_mass_mg = 0;
        return delta;
    }

    let next_elapsed = injection.elapsed_s + dt_s;
    let completion_tol = 1.0e-9 * total_duration_s.max(1.0);
    let reached_end = next_elapsed + completion_tol >= total_duration_s;

    injection.elapsed_s = if reached_end {
        total_duration_s
    } else {
        next_elapsed
    };

    let target_injected = if reached_end {
        injection.total_mass_mg
    } else {
        let frac = (injection.elapsed_s / total_duration_s).clamp(0.0, 1.0);
        ((injection.total_mass_mg as f64) * frac).floor() as i64
    };

    let clamped_target = target_injected.clamp(injection.injected_mass_mg, injection.total_mass_mg);
    let delta = (clamped_target - injection.injected_mass_mg)
        .min(injection.remaining_mass_mg)
        .max(0);

    injection.injected_mass_mg = injection.injected_mass_mg.saturating_add(delta);
    injection.remaining_mass_mg = injection.remaining_mass_mg.saturating_sub(delta);
    delta
}

/// Cancel or interrupt an active spell injection and refund exact unexecuted
/// `remaining_mass_mg` back to [`WaterBudgetLedger`] / source [`WaterStore`].
///
/// Idempotent: calling again on an already-cancelled injection returns `0`.
pub fn cancel_or_interrupt_spell(
    ledger: &mut WaterBudgetLedger,
    injection: &mut SpellInjection,
    source_store_id: Option<&str>,
) -> i64 {
    if injection.cancelled {
        return 0;
    }
    injection.cancelled = true;

    let unexecuted_mg = injection.remaining_mass_mg.max(0);
    let executed_mg = injection.injected_mass_mg.max(0);
    injection.remaining_mass_mg = 0;

    if let Some(ticket_id) = injection.ticket_id {
        if let Some(ticket) = ledger.get_ticket(ticket_id).cloned() {
            if !ticket.settled {
                if executed_mg == 0 {
                    if let Ok(released) = ledger.cancel_ticket(ticket_id) {
                        return released;
                    }
                } else {
                    let accepted = executed_mg.min(ticket.reserved_mg);
                    if let Ok(receipt) = ledger.settle(ticket_id, accepted, 0, None) {
                        return receipt.returned_mg;
                    }
                }
            }
        }
        return 0;
    }

    // Fallback when no ticket exists: if an explicit store was specified and unexecuted mass
    // remained, credit back via external injection only if conservation permits (phase-change
    // spells already have remaining_mass_mg == 0).
    if unexecuted_mg > 0 {
        if let Some(sid) = source_store_id {
            if let Some(store) = ledger.get_store(sid) {
                let kind = store.kind;
                if let Ok(receipt) = ledger.inject_external(sid, kind, unexecuted_mg, None) {
                    return receipt.accepted_mg;
                }
            }
        }
    }

    0
}

/// Axis-aligned solid occlusion wall that blocks hydro spell trajectories.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OcclusionWall {
    pub id: u64,
    pub min: [f64; 3],
    pub max: [f64; 3],
}

/// Rigid target box that can receive linear impulse `J` and angular impulse `r x J`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpellTargetBox {
    pub body_id: u64,
    pub center: [f64; 3],
    pub half_extents: [f64; 3],
    pub mass_kg: f64,
    pub restitution: f64,
}

/// Open fire volume that can be extinguished by hydro spells at explicit water mass cost.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenFireVolume {
    pub fire_id: u64,
    pub center: [f64; 3],
    pub radius_m: f64,
    pub intensity: f64,
    pub water_to_extinguish_mg: i64,
}

/// Per-target linear and angular impulse result from [`sweep_spell_impact`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TargetImpulseResult {
    pub body_id: u64,
    pub hit: bool,
    pub occluded_by_wall_id: Option<u64>,
    pub contact_point: [f64; 3],
    pub lever_arm_r: [f64; 3],
    pub linear_impulse_ns: [f64; 3],
    pub angular_impulse_nms: [f64; 3],
}

/// Per-fire extinguishing and evaporation mass accounting result from [`sweep_spell_impact`].
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FireExtinguishResult {
    pub fire_id: u64,
    pub hit: bool,
    pub initial_intensity: f64,
    pub remaining_intensity: f64,
    pub extinguished: bool,
    pub evaporated_mass_mg: i64,
}

/// Full report returned by [`sweep_spell_impact`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpellImpactReport {
    pub occluded: bool,
    pub blocking_wall_id: Option<u64>,
    pub blocking_t: Option<f64>,
    pub initial_mass_mg: i64,
    pub evaporated_mass_mg: i64,
    pub remaining_mass_mg: i64,
    pub target_impulses: Vec<TargetImpulseResult>,
    pub fire_results: Vec<FireExtinguishResult>,
}

/// Segment-vs-AABB intersection returning earliest entry parameter `t` in `[0.0, 1.0]`.
fn segment_aabb_hit_t(
    origin: [f64; 3],
    seg: [f64; 3],
    bmin: [f64; 3],
    bmax: [f64; 3],
) -> Option<f64> {
    let mut tmin = 0.0_f64;
    let mut tmax = 1.0_f64;

    for axis in 0..3 {
        let lo = bmin[axis].min(bmax[axis]);
        let hi = bmin[axis].max(bmax[axis]);
        let o = origin[axis];
        let d = seg[axis];

        if d.abs() <= EPSILON {
            if o < lo || o > hi {
                return None;
            }
        } else {
            let inv_d = 1.0 / d;
            let mut t1 = (lo - o) * inv_d;
            let mut t2 = (hi - o) * inv_d;
            if t1 > t2 {
                core::mem::swap(&mut t1, &mut t2);
            }
            tmin = tmin.max(t1);
            tmax = tmax.min(t2);
            if tmin > tmax {
                return None;
            }
        }
    }

    if (0.0..=1.0).contains(&tmin) {
        Some(tmin)
    } else {
        None
    }
}

/// Segment-vs-sphere intersection returning earliest entry parameter `t` in `[0.0, 1.0]`.
fn segment_sphere_hit_t(
    origin: [f64; 3],
    seg: [f64; 3],
    center: [f64; 3],
    radius: f64,
) -> Option<f64> {
    let r = finite_or_zero(radius).max(0.0);
    let oc = vec3_sub(origin, center);
    let a = vec3_dot(seg, seg);
    let c = vec3_dot(oc, oc) - r * r;

    if a <= EPSILON {
        return if c <= 0.0 { Some(0.0) } else { None };
    }
    if c <= 0.0 {
        return Some(0.0);
    }

    let half_b = vec3_dot(oc, seg);
    let disc = half_b * half_b - a * c;
    if disc < 0.0 {
        return None;
    }
    let sqrt_d = disc.sqrt();
    let t0 = (-half_b - sqrt_d) / a;
    let t1 = (-half_b + sqrt_d) / a;

    if (0.0..=1.0).contains(&t0) {
        Some(t0)
    } else if (0.0..=1.0).contains(&t1) {
        Some(t1)
    } else {
        None
    }
}

/// Swept hydro spell impact evaluator:
/// 1. Evaluates swept wall occlusion first; any target box behind a blocking wall receives
///    strictly `[0, 0, 0]` linear and angular impulse.
/// 2. Evaluates open fire volumes along the unoccluded trajectory, reducing/extinguishing fire
///    intensity and explicitly deducting evaporated water mass (zero phantom water).
/// 3. Computes real linear impulse `J` and oblique angular impulse `r x J` on unoccluded target
///    boxes using the remaining water mass.
#[allow(clippy::too_many_arguments)]
pub fn sweep_spell_impact(
    origin: [f64; 3],
    target: [f64; 3],
    radius_m: f64,
    mass_mg: i64,
    velocity: [f64; 3],
    walls: &[OcclusionWall],
    targets: &[SpellTargetBox],
    fires: &[OpenFireVolume],
) -> SpellImpactReport {
    let o = sanitize_vec3(origin);
    let tgt = sanitize_vec3(target);
    let seg = vec3_sub(tgt, o);
    let r = finite_or_zero(radius_m).max(0.0);
    let vel = sanitize_vec3(velocity);
    let initial_mass_mg = mass_mg.max(0);

    // 1. Swept occlusion first: find earliest wall hit along [origin, target].
    let mut blocking_wall_id: Option<u64> = None;
    let mut blocking_t: Option<f64> = None;
    for wall in walls {
        let wmin = sanitize_vec3(wall.min);
        let wmax = sanitize_vec3(wall.max);
        if let Some(t_hit) = segment_aabb_hit_t(o, seg, wmin, wmax) {
            let is_earlier = match blocking_t {
                Some(best) => t_hit < best,
                None => true,
            };
            if is_earlier {
                blocking_t = Some(t_hit);
                blocking_wall_id = Some(wall.id);
            }
        }
    }

    let max_unoccluded_t = blocking_t.unwrap_or(1.0);
    let mut remaining_mass_mg = initial_mass_mg;
    let mut evaporated_mass_mg: i64 = 0;

    // 2. Open fire interaction along unoccluded segment (sorted by hit parameter t).
    let mut fire_hits: Vec<(usize, Option<f64>)> = fires
        .iter()
        .enumerate()
        .map(|(idx, f)| {
            let f_center = sanitize_vec3(f.center);
            let f_rad = finite_or_zero(f.radius_m).max(0.0) + r;
            let t_opt = segment_sphere_hit_t(o, seg, f_center, f_rad)
                .filter(|&t_hit| t_hit <= max_unoccluded_t);
            (idx, t_opt)
        })
        .collect();

    fire_hits.sort_by(|a, b| match (a.1, b.1) {
        (Some(ta), Some(tb)) => ta
            .total_cmp(&tb)
            .then_with(|| a.0.cmp(&b.0)),
        (Some(_), None) => core::cmp::Ordering::Less,
        (None, Some(_)) => core::cmp::Ordering::Greater,
        (None, None) => a.0.cmp(&b.0),
    });

    let mut fire_results: Vec<FireExtinguishResult> = fires
        .iter()
        .map(|f| {
            let init_int = finite_or_zero(f.intensity).max(0.0);
            FireExtinguishResult {
                fire_id: f.fire_id,
                hit: false,
                initial_intensity: init_int,
                remaining_intensity: init_int,
                extinguished: init_int <= 1.0e-6,
                evaporated_mass_mg: 0,
            }
        })
        .collect();

    for (idx, t_opt) in fire_hits {
        if t_opt.is_none() {
            continue;
        }
        let fire = fires[idx];
        let init_int = finite_or_zero(fire.intensity).max(0.0);
        let water_per_unit_mg = if fire.water_to_extinguish_mg > 0 {
            fire.water_to_extinguish_mg
        } else {
            DEFAULT_FIRE_WATER_MG
        };

        let needed_mg = if init_int > 0.0 {
            (init_int * (water_per_unit_mg as f64)).ceil() as i64
        } else {
            0
        };
        let evap_mg = remaining_mass_mg.min(needed_mg).max(0);
        remaining_mass_mg = remaining_mass_mg.saturating_sub(evap_mg);
        evaporated_mass_mg = evaporated_mass_mg.saturating_add(evap_mg);

        let reduction = (evap_mg as f64) / (water_per_unit_mg as f64);
        let rem_int = (init_int - reduction).max(0.0);

        if let Some(slot) = fire_results.get_mut(idx) {
            slot.hit = true;
            slot.remaining_intensity = rem_int;
            slot.extinguished = rem_int <= 1.0e-6;
            slot.evaporated_mass_mg = evap_mg;
        }
    }

    // 3. Target box impulses: wall occlusion strictly zeroes impulse behind wall.
    let mut target_impulses: Vec<TargetImpulseResult> = Vec::with_capacity(targets.len());
    let effective_mass_kg = (remaining_mass_mg as f64) * 1.0e-6;

    for box_tgt in targets {
        let center = sanitize_vec3(box_tgt.center);
        let he = [
            finite_or_zero(box_tgt.half_extents[0]).max(0.0),
            finite_or_zero(box_tgt.half_extents[1]).max(0.0),
            finite_or_zero(box_tgt.half_extents[2]).max(0.0),
        ];
        let bmin = [center[0] - he[0], center[1] - he[1], center[2] - he[2]];
        let bmax = [center[0] + he[0], center[1] + he[1], center[2] + he[2]];
        let emin = [bmin[0] - r, bmin[1] - r, bmin[2] - r];
        let emax = [bmax[0] + r, bmax[1] + r, bmax[2] + r];

        let t_box = segment_aabb_hit_t(o, seg, emin, emax);

        match t_box {
            Some(tb) => {
                if let Some(tw) = blocking_t {
                    if tw <= tb {
                        target_impulses.push(TargetImpulseResult {
                            body_id: box_tgt.body_id,
                            hit: false,
                            occluded_by_wall_id: blocking_wall_id,
                            contact_point: [0.0, 0.0, 0.0],
                            lever_arm_r: [0.0, 0.0, 0.0],
                            linear_impulse_ns: [0.0, 0.0, 0.0],
                            angular_impulse_nms: [0.0, 0.0, 0.0],
                        });
                        continue;
                    }
                }

                let raw_pt = vec3_add(o, vec3_scale(seg, tb));
                let contact_point = [
                    raw_pt[0].clamp(bmin[0], bmax[0]),
                    raw_pt[1].clamp(bmin[1], bmax[1]),
                    raw_pt[2].clamp(bmin[2], bmax[2]),
                ];
                let lever_arm_r = vec3_sub(contact_point, center);
                let restitution = finite_or_zero(box_tgt.restitution).clamp(0.0, 1.0);
                let linear_impulse_ns = vec3_scale(vel, (1.0 + restitution) * effective_mass_kg);
                let angular_impulse_nms = vec3_cross(lever_arm_r, linear_impulse_ns);

                target_impulses.push(TargetImpulseResult {
                    body_id: box_tgt.body_id,
                    hit: true,
                    occluded_by_wall_id: None,
                    contact_point,
                    lever_arm_r,
                    linear_impulse_ns,
                    angular_impulse_nms,
                });
            }
            None => {
                target_impulses.push(TargetImpulseResult {
                    body_id: box_tgt.body_id,
                    hit: false,
                    occluded_by_wall_id: blocking_wall_id,
                    contact_point: [0.0, 0.0, 0.0],
                    lever_arm_r: [0.0, 0.0, 0.0],
                    linear_impulse_ns: [0.0, 0.0, 0.0],
                    angular_impulse_nms: [0.0, 0.0, 0.0],
                });
            }
        }
    }

    SpellImpactReport {
        occluded: blocking_wall_id.is_some(),
        blocking_wall_id,
        blocking_t,
        initial_mass_mg,
        evaporated_mass_mg,
        remaining_mass_mg,
        target_impulses,
        fire_results,
    }
}
