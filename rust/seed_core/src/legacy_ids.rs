//! Deterministic bidirectional legacy ID remapping and quarantine table
//! for M4 Wave 4 Seat 411A (`legacy_ids`).
//!
//! Guarantees:
//! - Strictly deterministic ordering via `BTreeMap`.
//! - Unknown legacy IDs are quarantined with diagnostics and NEVER silently dropped or fabricated.
//! - Zero panicking unwraps, pure safe Rust, zero wall-clock dependencies.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Semantic domain of a remapped identifier.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum IdDomain {
    Species,
    Quest,
    Item,
    Zone,
    Companion,
}

/// Diagnostic record for a legacy ID that is not registered in the mapping table.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuarantinedId {
    pub domain: IdDomain,
    pub legacy_id: String,
    pub reason: String,
}

/// Outcome of resolving a legacy identifier to a canonical Seed native identifier.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum IdLookupOutcome {
    Mapped(String),
    Quarantined(QuarantinedId),
}

/// Errors produced while registering entries in `LegacyIdMap`.
#[derive(Debug, Error, Clone, PartialEq, Eq)]
pub enum LegacyIdError {
    #[error("legacy or canonical id cannot be empty")]
    EmptyIdentifier,
    #[error("conflicting forward mapping for {domain:?}:{legacy_id} (existing={existing}, new={attempted})")]
    ConflictingForwardMapping {
        domain: IdDomain,
        legacy_id: String,
        existing: String,
        attempted: String,
    },
    #[error("conflicting reverse mapping for {domain:?}:{canonical_id} (existing={existing}, new={attempted})")]
    ConflictingReverseMapping {
        domain: IdDomain,
        canonical_id: String,
        existing: String,
        attempted: String,
    },
}

/// Bidirectional deterministic ID mapping table between legacy web IDs and canonical Seed IDs.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct LegacyIdMap {
    forward: BTreeMap<(IdDomain, String), String>,
    reverse: BTreeMap<(IdDomain, String), String>,
}

impl LegacyIdMap {
    /// Creates an empty mapping table.
    pub fn new() -> Self {
        Self::default()
    }

    /// Creates the canonical default table covering known legacy web and pilot city IDs.
    pub fn with_canonical_defaults() -> Self {
        let mut map = Self::new();
        let defaults: &[(IdDomain, &str, &str)] = &[
            // Zones & locations
            (IdDomain::Zone, "harbor_town_v1", "zone_harbor_bay_a"),
            (
                IdDomain::Zone,
                "pilot_port_hydro_megacity",
                "zone_pilot_port_hydro_megacity",
            ),
            (IdDomain::Zone, "isle_ash_harbor", "zone_isle_ash_harbor"),
            (
                IdDomain::Zone,
                "guild_shop_tier2_04",
                "premises_guild_shop_tier2_04",
            ),
            (IdDomain::Zone, "upper_citadel_v1", "zone_acropolis_f"),
            // Companions
            (
                IdDomain::Companion,
                "wolf_grey_01",
                "companion_wolf_grey_01",
            ),
            (
                IdDomain::Companion,
                "hound_ember_01",
                "companion_hound_ember_01",
            ),
            // Species
            (IdDomain::Species, "slime_green_v1", "species_slime_gel_01"),
            (IdDomain::Species, "wolf_grey_v1", "species_wolf_grey_01"),
            (IdDomain::Species, "golem_ash_v1", "species_golem_ash_01"),
            // Quests
            (
                IdDomain::Quest,
                "q_harbor_intro_v1",
                "quest_harbor_arrival_01",
            ),
            (
                IdDomain::Quest,
                "q_customs_audit_v1",
                "quest_customs_audit_01",
            ),
            (
                IdDomain::Quest,
                "q_aqueduct_valve_v1",
                "quest_aqueduct_sluice_01",
            ),
            // Items, dyes, vessels, equipment slots
            (IdDomain::Item, "cloak", "item_slot_cloak"),
            (IdDomain::Item, "cinder_red", "dye_cinder_red"),
            (IdDomain::Item, "indigo_deep", "dye_indigo_deep"),
            (
                IdDomain::Item,
                "iron_sword_v1",
                "item_weapon_iron_sword_01",
            ),
            (IdDomain::Item, "brigantine_02", "vessel_brigantine_02"),
        ];

        for &(domain, legacy, canonical) in defaults {
            let _ = map.register(domain, legacy, canonical);
        }
        map
    }

    /// Registers a bidirectional mapping between a legacy ID and a canonical native ID.
    pub fn register(
        &mut self,
        domain: IdDomain,
        legacy_id: &str,
        canonical_id: &str,
    ) -> Result<(), LegacyIdError> {
        let leg = legacy_id.trim();
        let can = canonical_id.trim();
        if leg.is_empty() || can.is_empty() {
            return Err(LegacyIdError::EmptyIdentifier);
        }

        let fwd_key = (domain, leg.to_string());
        if let Some(existing) = self.forward.get(&fwd_key) {
            if existing != can {
                return Err(LegacyIdError::ConflictingForwardMapping {
                    domain,
                    legacy_id: leg.to_string(),
                    existing: existing.clone(),
                    attempted: can.to_string(),
                });
            }
        }

        let rev_key = (domain, can.to_string());
        if let Some(existing) = self.reverse.get(&rev_key) {
            if existing != leg {
                return Err(LegacyIdError::ConflictingReverseMapping {
                    domain,
                    canonical_id: can.to_string(),
                    existing: existing.clone(),
                    attempted: leg.to_string(),
                });
            }
        }

        self.forward.insert(fwd_key, can.to_string());
        self.reverse.insert(rev_key, leg.to_string());
        Ok(())
    }

    /// Resolves a legacy ID to its canonical native ID, or quarantines it if unknown.
    pub fn to_canonical(&self, domain: IdDomain, legacy_id: &str) -> IdLookupOutcome {
        let key = (domain, legacy_id.to_string());
        if let Some(canonical) = self.forward.get(&key) {
            return IdLookupOutcome::Mapped(canonical.clone());
        }
        if self.reverse.contains_key(&key) {
            return IdLookupOutcome::Mapped(legacy_id.to_string());
        }
        IdLookupOutcome::Quarantined(QuarantinedId {
            domain,
            legacy_id: legacy_id.to_string(),
            reason: "unmapped_legacy_id".to_string(),
        })
    }

    /// Resolves a canonical native ID back to its legacy ID if registered.
    pub fn to_legacy(&self, domain: IdDomain, canonical_id: &str) -> Option<&str> {
        self.reverse
            .get(&(domain, canonical_id.to_string()))
            .map(String::as_str)
    }

    /// Remaps a slice of legacy IDs in deterministic order.
    /// Unknown IDs are appended to `quarantine` and preserved verbatim in output so nothing is silently lost.
    pub fn remap_list(
        &self,
        domain: IdDomain,
        ids: &[String],
        quarantine: &mut Vec<QuarantinedId>,
    ) -> Vec<String> {
        let mut out = Vec::with_capacity(ids.len());
        for id in ids {
            match self.to_canonical(domain, id) {
                IdLookupOutcome::Mapped(canonical) => out.push(canonical),
                IdLookupOutcome::Quarantined(diag) => {
                    quarantine.push(diag);
                    out.push(id.clone());
                }
            }
        }
        out
    }

    /// Returns total registered bidirectional entries.
    pub fn len(&self) -> usize {
        self.forward.len()
    }

    /// Returns true if no mappings are registered.
    pub fn is_empty(&self) -> bool {
        self.forward.is_empty()
    }
}
