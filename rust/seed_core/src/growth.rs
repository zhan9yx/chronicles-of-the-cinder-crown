//! M3 Wave 306A: Creature growth & maturity curves, temporary form overlay
//! with deterministic expiry restore, and injury-safe growth tracking.
//!
//! Auto-registered by `build.rs` under ticket `"306A"`.
//!
//! Core invariants:
//! - Temporary form overlays never mutate `base_species_id` and restore back
//!   to the exact base species/form deterministically at `expires_at_tick`.
//! - Injuries may attenuate growth XP rate temporarily, but NEVER mutate
//!   `permanent_role` or `base_species_id`.
//! - Dormant wild creature day advancement is deterministic and idempotent
//!   for zero days.

use crate::taxonomy::CombatRole;
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Errors returned by growth state initialization, overlay application, or tick advancement.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum GrowthError {
    #[error("required growth identifier '{field}' must not be empty")]
    EmptyIdentifier { field: &'static str },
    #[error(
        "temporary form overlay expiry tick ({expires_at_tick}) must be strictly greater than applied_at_tick ({applied_at_tick})"
    )]
    InvalidExpiryWindow {
        applied_at_tick: u64,
        expires_at_tick: u64,
    },
    #[error("target tick ({next_tick}) precedes last processed tick ({last_tick})")]
    NonMonotonicTick { last_tick: u64, next_tick: u64 },
}

/// Deterministic creature maturity stages along a [`GrowthCurve`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum MaturityStage {
    #[default]
    Juvenile,
    Adolescent,
    Adult,
    Elder,
    Apex,
}

/// Species-specific deterministic maturity thresholds and fixed-point body scaling
/// (in milli-units, where `1000` equals `1.000x`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GrowthCurve {
    pub species_id: String,
    pub adolescent_xp: u64,
    pub adult_xp: u64,
    pub elder_xp: u64,
    pub apex_xp: u64,
    pub base_scale_milli: u32,
    pub max_scale_milli: u32,
}

impl GrowthCurve {
    /// Construct a standard species growth curve.
    pub fn standard(species_id: impl Into<String>) -> Self {
        Self {
            species_id: species_id.into(),
            adolescent_xp: 100,
            adult_xp: 300,
            elder_xp: 800,
            apex_xp: 1500,
            base_scale_milli: 650,
            max_scale_milli: 1350,
        }
    }

    /// Deterministically classify `xp` into a [`MaturityStage`].
    pub fn stage_for_xp(&self, xp: u64) -> MaturityStage {
        if xp >= self.apex_xp {
            MaturityStage::Apex
        } else if xp >= self.elder_xp {
            MaturityStage::Elder
        } else if xp >= self.adult_xp {
            MaturityStage::Adult
        } else if xp >= self.adolescent_xp {
            MaturityStage::Adolescent
        } else {
            MaturityStage::Juvenile
        }
    }

    /// Deterministically interpolate fixed-point body scale in milli-units.
    pub fn scale_milli_for_xp(&self, xp: u64) -> u32 {
        if self.max_scale_milli <= self.base_scale_milli || self.apex_xp == 0 {
            return self.base_scale_milli;
        }
        let clamped_xp = xp.min(self.apex_xp);
        let span = u64::from(self.max_scale_milli - self.base_scale_milli);
        let delta = span.saturating_mul(clamped_xp) / self.apex_xp;
        self.base_scale_milli
            .saturating_add(u32::try_from(delta).unwrap_or(0))
            .min(self.max_scale_milli)
    }
}

/// Separate temporary form overlay that masks visual/active form until
/// `expires_at_tick`, then deterministically restores the exact `base_species_id`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TemporaryFormOverlay {
    pub form_id: String,
    pub base_species_id: String,
    pub applied_at_tick: u64,
    pub expires_at_tick: u64,
    pub scale_multiplier_milli: u32,
}

impl TemporaryFormOverlay {
    /// Return true while the overlay is active (`tick < expires_at_tick`).
    pub fn is_active_at(&self, tick: u64) -> bool {
        tick < self.expires_at_tick
    }

    /// Return true once the overlay has reached or passed expiry (`tick >= expires_at_tick`).
    pub fn is_expired_at(&self, tick: u64) -> bool {
        tick >= self.expires_at_tick
    }
}

/// Temporary injury tracked during growth.
///
/// `severity_bps` is expressed in basis points (`0..=10_000`, where `5_000` is a
/// 50% temporary XP-rate reduction). Injuries NEVER alter permanent role or species.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GrowthInjuryRecord {
    pub injury_id: String,
    pub severity_bps: u16,
    #[serde(default)]
    pub expires_at_tick: Option<u64>,
}

/// Output summary produced when advancing [`CreatureGrowthState`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GrowthAdvanceReport {
    pub tick: u64,
    pub xp_gained: u64,
    pub total_xp: u64,
    pub stage: MaturityStage,
    pub scale_milli: u32,
    pub active_form_id: String,
    pub base_species_id: String,
    pub permanent_role: CombatRole,
    pub restored_from_overlay: Option<String>,
    pub cleared_injuries: Vec<String>,
}

/// Authoritative growth, overlay, and injury-safe runtime state for a creature.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CreatureGrowthState {
    pub entity_id: String,
    pub base_species_id: String,
    pub permanent_role: CombatRole,
    pub growth_xp: u64,
    pub stage: MaturityStage,
    pub last_tick: u64,
    #[serde(default)]
    pub temporary_overlay: Option<TemporaryFormOverlay>,
    #[serde(default)]
    pub active_injuries: Vec<GrowthInjuryRecord>,
    #[serde(default)]
    pub dormant_days_accumulated: u64,
}

impl CreatureGrowthState {
    /// Create a new creature growth state anchored at `initial_tick`.
    pub fn new(
        entity_id: impl Into<String>,
        base_species_id: impl Into<String>,
        permanent_role: CombatRole,
        initial_tick: u64,
    ) -> Result<Self, GrowthError> {
        let entity_id_str = entity_id.into();
        let species_str = base_species_id.into();
        if entity_id_str.trim().is_empty() {
            return Err(GrowthError::EmptyIdentifier { field: "entity_id" });
        }
        if species_str.trim().is_empty() {
            return Err(GrowthError::EmptyIdentifier {
                field: "base_species_id",
            });
        }
        Ok(Self {
            entity_id: entity_id_str,
            base_species_id: species_str,
            permanent_role,
            growth_xp: 0,
            stage: MaturityStage::Juvenile,
            last_tick: initial_tick,
            temporary_overlay: None,
            active_injuries: Vec::new(),
            dormant_days_accumulated: 0,
        })
    }

    /// Apply a temporary form overlay without mutating `base_species_id` or `permanent_role`.
    pub fn apply_temporary_overlay(
        &mut self,
        form_id: impl Into<String>,
        applied_at_tick: u64,
        expires_at_tick: u64,
        scale_multiplier_milli: u32,
    ) -> Result<&TemporaryFormOverlay, GrowthError> {
        let form_str = form_id.into();
        if form_str.trim().is_empty() {
            return Err(GrowthError::EmptyIdentifier { field: "form_id" });
        }
        if expires_at_tick <= applied_at_tick {
            return Err(GrowthError::InvalidExpiryWindow {
                applied_at_tick,
                expires_at_tick,
            });
        }
        self.temporary_overlay = Some(TemporaryFormOverlay {
            form_id: form_str,
            base_species_id: self.base_species_id.clone(),
            applied_at_tick,
            expires_at_tick,
            scale_multiplier_milli: if scale_multiplier_milli == 0 {
                1000
            } else {
                scale_multiplier_milli
            },
        });
        self.temporary_overlay
            .as_ref()
            .ok_or(GrowthError::EmptyIdentifier { field: "form_id" })
    }

    /// Record a temporary injury. Never alters `permanent_role` or `base_species_id`.
    pub fn apply_injury(&mut self, injury: GrowthInjuryRecord) -> Result<(), GrowthError> {
        if injury.injury_id.trim().is_empty() {
            return Err(GrowthError::EmptyIdentifier { field: "injury_id" });
        }
        self.active_injuries.push(injury);
        Ok(())
    }

    /// Return the currently active form identifier at `tick` (temporary overlay
    /// if active, otherwise exact `base_species_id`).
    pub fn effective_form_id(&self, tick: u64) -> &str {
        match &self.temporary_overlay {
            Some(overlay) if overlay.is_active_at(tick) => overlay.form_id.as_str(),
            _ => self.base_species_id.as_str(),
        }
    }

    /// Compute the total injury attenuation in basis points (`0..=8_000`), capped
    /// so injured creatures still retain deterministic non-corrupting state.
    pub fn total_injury_penalty_bps(&self) -> u16 {
        let sum: u32 = self
            .active_injuries
            .iter()
            .map(|inj| u32::from(inj.severity_bps.min(10_000)))
            .sum();
        u16::try_from(sum.min(8_000)).unwrap_or(8_000)
    }

    /// Advance growth state deterministically to `target_tick`.
    ///
    /// - Expired temporary overlays are removed and restore exact `base_species_id`.
    /// - Expired injuries are cleared cleanly.
    /// - Active injuries attenuate `raw_xp_delta` without ever mutating
    ///   `permanent_role` or `base_species_id`.
    pub fn advance_to_tick(
        &mut self,
        curve: &GrowthCurve,
        target_tick: u64,
        raw_xp_delta: u64,
    ) -> Result<GrowthAdvanceReport, GrowthError> {
        if target_tick < self.last_tick {
            return Err(GrowthError::NonMonotonicTick {
                last_tick: self.last_tick,
                next_tick: target_tick,
            });
        }

        let mut cleared_injuries = Vec::new();
        let mut remaining_injuries = Vec::with_capacity(self.active_injuries.len());
        for inj in self.active_injuries.drain(..) {
            if inj
                .expires_at_tick
                .is_some_and(|exp| target_tick >= exp)
            {
                cleared_injuries.push(inj.injury_id);
            } else {
                remaining_injuries.push(inj);
            }
        }
        self.active_injuries = remaining_injuries;

        let mut restored_from_overlay = None;
        if let Some(overlay) = &self.temporary_overlay {
            if overlay.is_expired_at(target_tick) {
                let exact_base = overlay.base_species_id.clone();
                restored_from_overlay = Some(overlay.form_id.clone());
                self.base_species_id = exact_base;
                self.temporary_overlay = None;
            }
        }

        let penalty_bps = u64::from(self.total_injury_penalty_bps());
        let effective_factor_bps = 10_000u64.saturating_sub(penalty_bps);
        let xp_gained = raw_xp_delta.saturating_mul(effective_factor_bps) / 10_000u64;

        self.growth_xp = self.growth_xp.saturating_add(xp_gained);
        self.stage = curve.stage_for_xp(self.growth_xp);
        self.last_tick = target_tick;

        let base_scale = curve.scale_milli_for_xp(self.growth_xp);
        let scale_milli = match &self.temporary_overlay {
            Some(overlay) if overlay.is_active_at(target_tick) => {
                let scaled = u64::from(base_scale)
                    .saturating_mul(u64::from(overlay.scale_multiplier_milli))
                    / 1000u64;
                u32::try_from(scaled).unwrap_or(base_scale)
            }
            _ => base_scale,
        };

        let active_form_id = self.effective_form_id(target_tick).to_string();

        Ok(GrowthAdvanceReport {
            tick: target_tick,
            xp_gained,
            total_xp: self.growth_xp,
            stage: self.stage,
            scale_milli,
            active_form_id,
            base_species_id: self.base_species_id.clone(),
            permanent_role: self.permanent_role.clone(),
            restored_from_overlay,
            cleared_injuries,
        })
    }

    /// Deterministically advance a dormant wild creature across `days` offline days.
    ///
    /// Zero-day advancement is a strict idempotent no-op.
    pub fn advance_dormant_days(
        &mut self,
        curve: &GrowthCurve,
        days: u64,
        xp_per_day: u64,
        ticks_per_day: u64,
    ) -> Result<GrowthAdvanceReport, GrowthError> {
        let delta_ticks = days.saturating_mul(ticks_per_day);
        let target_tick = self.last_tick.saturating_add(delta_ticks);
        let raw_xp = days.saturating_mul(xp_per_day);
        self.dormant_days_accumulated = self.dormant_days_accumulated.saturating_add(days);
        self.advance_to_tick(curve, target_tick, raw_xp)
    }
}
