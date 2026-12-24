//! Cross-region campaign annexation, dormant-region zero-duplicate capture
//! resolution, `RegionDeltaStore` replay emission, and truce/annexation
//! reconciliation of private contribution credits vs public polity ownership
//! (M3 Wave 306 Seat 306B).

use crate::dormant_region::DormantRegionState;
use crate::factions::{
    DiplomacyStance, FactionError, FactionRegistry, TerritorialClaim,
};
use crate::warfront::{resolve_border_claims, WarfrontError};
use crate::world_delta::{DeltaError, RegionDeltaOp, RegionDeltaStore};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors produced by cross-region campaign resolution and annexation.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum CampaignError {
    #[error("identifier cannot be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("faction error: {0}")]
    Faction(#[from] FactionError),
    #[error("warfront error: {0}")]
    Warfront(#[from] WarfrontError),
    #[error("region delta error: {0}")]
    Delta(#[from] DeltaError),
    #[error("unknown campaign region '{0}'")]
    RegionNotFound(String),
}

/// Activity state of a campaign region.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RegionActivity {
    Active,
    Dormant,
}

/// Tracked campaign region metadata (may be active or dormant).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CampaignRegion {
    pub region_id: String,
    pub activity: RegionActivity,
    pub tile_ids: BTreeSet<String>,
    pub dormant_state: Option<DormantRegionState>,
    pub next_delta_seq: u64,
}

impl CampaignRegion {
    /// Create an active campaign region.
    pub fn active(region_id: impl Into<String>, tile_ids: impl IntoIterator<Item = String>) -> Self {
        Self {
            region_id: region_id.into(),
            activity: RegionActivity::Active,
            tile_ids: tile_ids.into_iter().collect(),
            dormant_state: None,
            next_delta_seq: 1,
        }
    }

    /// Create a dormant campaign region backed by `DormantRegionState`.
    pub fn dormant(
        region_id: impl Into<String>,
        tile_ids: impl IntoIterator<Item = String>,
        last_active_tick: u64,
    ) -> Self {
        let id = region_id.into();
        Self {
            region_id: id.clone(),
            activity: RegionActivity::Dormant,
            tile_ids: tile_ids.into_iter().collect(),
            dormant_state: Some(DormantRegionState::new(id, last_active_tick)),
            next_delta_seq: 1,
        }
    }
}

/// Single deterministic capture claim submitted across active or dormant regions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CaptureClaim {
    pub campaign_id: String,
    pub cycle_id: u64,
    pub claim: TerritorialClaim,
    /// Optional private contributor who participated in the capture action.
    /// Their credit goes ONLY to `PrivateContributionLedger`, never to public tile ownership.
    pub contributor_id: Option<String>,
    pub contribution_credit: u64,
}

/// Single tile annexation record emitted during campaign resolution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AnnexationRecord {
    pub campaign_id: String,
    pub cycle_id: u64,
    pub region_id: String,
    pub tile_id: String,
    pub previous_polity_id: Option<String>,
    pub new_polity_id: String,
    pub was_dormant_region: bool,
    pub delta_op_id: String,
}

/// Summary report of resolving a campaign pass across active and dormant regions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampaignResolutionReport {
    pub campaign_id: String,
    pub cycle_id: u64,
    pub newly_annexed: Vec<AnnexationRecord>,
    pub duplicate_captures_skipped: usize,
    pub private_credits_recorded: u64,
}

/// Reconciliation receipt emitted when a campaign settles into Truce or Annexation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampaignReconciliationReceipt {
    pub campaign_id: String,
    pub settled_tick: u64,
    pub public_tiles_by_polity: BTreeMap<String, usize>,
    pub private_credits_by_contributor: BTreeMap<String, u64>,
    pub private_public_separation_verified: bool,
    pub peace_supply_restored_polities: Vec<String>,
}

/// Deterministic record linking a completed or failed quest arc to regional campaign state.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampaignArcOutcome {
    pub idempotency_key: String,
    pub quest_id: String,
    pub region_id: String,
    pub ending_id: String,
    #[serde(default)]
    pub polity_id: Option<String>,
    #[serde(default)]
    pub standing_delta: i32,
    pub resolved_tick: u64,
}

/// Cross-region campaign coordinator enforcing single-pass capture claims across
/// active and dormant regions so waking a dormant region NEVER double-captures
/// or double-awards any tile.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct CampaignEngine {
    pub regions: BTreeMap<String, CampaignRegion>,
    /// Canonical settled capture keys `(campaign_id, cycle_id, tile_id)`.
    /// Guarantees single-pass settlement even when a dormant region wakes and replays.
    settled_captures: BTreeSet<(String, u64, String)>,
    annexation_history: Vec<AnnexationRecord>,
    /// Idempotent quest/campaign arc resolution ledger indexed by `idempotency_key`.
    #[serde(default)]
    quest_arc_outcomes: BTreeMap<String, CampaignArcOutcome>,
}

impl CampaignEngine {
    /// Construct an empty `CampaignEngine`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register a region (active or dormant) into the campaign theatre.
    pub fn register_region(&mut self, region: CampaignRegion) -> Result<(), CampaignError> {
        if region.region_id.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("region_id"));
        }
        self.regions.insert(region.region_id.clone(), region);
        Ok(())
    }

    /// Wake a dormant region after `elapsed_days`, advancing its `DormantRegionState`
    /// without clearing `settled_captures` so already-annexed tiles can never be double-captured.
    pub fn wake_dormant_region(
        &mut self,
        region_id: &str,
        elapsed_days: u64,
    ) -> Result<bool, CampaignError> {
        let Some(region) = self.regions.get_mut(region_id) else {
            return Err(CampaignError::RegionNotFound(region_id.to_string()));
        };
        let was_dormant = region.activity == RegionActivity::Dormant;
        if let Some(ref mut dormant) = region.dormant_state {
            let _ = dormant.rest_days(elapsed_days);
        }
        region.activity = RegionActivity::Active;
        Ok(was_dormant)
    }

    /// Resolve cross-region capture claims in a single deterministic pass.
    ///
    /// - Resolves competing border claims in canonical order (`resolve_border_claims`).
    /// - Skips any `(campaign_id, cycle_id, tile_id)` already settled (dormant wake zero-duplicate capture).
    /// - Updates public territory ownership ONLY in `factions.public_territory` (to `polity_id`).
    /// - Records private contributor credit ONLY in `factions.private_contributions` (never public ownership).
    /// - Emits a public `RegionDeltaOp` into `delta_store` containing strictly public polity fields.
    pub fn resolve_cross_region_captures(
        &mut self,
        campaign_id: &str,
        cycle_id: u64,
        tick: u64,
        claims: &[CaptureClaim],
        factions: &mut FactionRegistry,
        delta_store: &mut RegionDeltaStore,
    ) -> Result<CampaignResolutionReport, CampaignError> {
        if campaign_id.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("campaign_id"));
        }

        // Extract territorial claims for deterministic arbitration.
        let raw_claims: Vec<TerritorialClaim> = claims
            .iter()
            .filter(|c| c.campaign_id == campaign_id && c.cycle_id == cycle_id)
            .map(|c| c.claim.clone())
            .collect();
        let winners = resolve_border_claims(&raw_claims);

        // Map winning claim_id -> original CaptureClaim for optional private credit attribution.
        let mut by_claim_id: BTreeMap<&str, &CaptureClaim> = BTreeMap::new();
        for c in claims {
            if c.campaign_id == campaign_id && c.cycle_id == cycle_id {
                by_claim_id.insert(c.claim.claim_id.as_str(), c);
            }
        }

        let mut newly_annexed = Vec::new();
        let mut duplicate_captures_skipped = 0usize;
        let mut private_credits_recorded = 0u64;

        for (tile_id, winning_claim) in winners {
            let capture_key = (campaign_id.to_string(), cycle_id, tile_id.clone());
            if self.settled_captures.contains(&capture_key) {
                duplicate_captures_skipped = duplicate_captures_skipped.saturating_add(1);
                continue;
            }

            let Some(region) = self.regions.get_mut(&winning_claim.region_id) else {
                return Err(CampaignError::RegionNotFound(
                    winning_claim.region_id.clone(),
                ));
            };
            let was_dormant = region.activity == RegionActivity::Dormant;

            // Public territory ownership belongs strictly to the winning polity.
            let prev_owner =
                factions.transfer_public_tile(&tile_id, &winning_claim.claimant_polity_id)?;

            // Mark settled in single-pass ledger BEFORE emitting delta or private credit.
            self.settled_captures.insert(capture_key);

            // Emit public RegionDeltaOp (strictly public polity IDs, zero private contributor data).
            let seq = region.next_delta_seq;
            region.next_delta_seq = region.next_delta_seq.saturating_add(1);
            let op_id = format!(
                "warfront:annex:{}:{}:{}:{}",
                campaign_id, cycle_id, winning_claim.region_id, tile_id
            );
            let delta_op = RegionDeltaOp {
                op_id: op_id.clone(),
                region_id: winning_claim.region_id.clone(),
                seq,
                kind: "warfront_annexation".to_string(),
                entity_id: tile_id.clone(),
                actor_role: "host".to_string(),
                payload: json!({
                    "campaign_id": campaign_id,
                    "cycle_id": cycle_id,
                    "tile_id": tile_id,
                    "previous_polity_id": prev_owner,
                    "new_polity_id": winning_claim.claimant_polity_id,
                    "was_dormant_region": was_dormant,
                }),
            };
            delta_store.append_op(delta_op)?;

            // Attribute private war contribution credit separately (idempotent receipt_id).
            if let Some(orig) = by_claim_id.get(winning_claim.claim_id.as_str()) {
                if let Some(ref contributor_id) = orig.contributor_id {
                    if orig.contribution_credit > 0 {
                        let receipt_id = format!(
                            "contrib:{}:{}:{}:{}",
                            campaign_id, cycle_id, tile_id, contributor_id
                        );
                        let recorded = factions.record_private_contribution(
                            receipt_id,
                            contributor_id.clone(),
                            winning_claim.claimant_polity_id.clone(),
                            campaign_id.to_string(),
                            orig.contribution_credit,
                            tick,
                        )?;
                        if recorded {
                            private_credits_recorded = private_credits_recorded
                                .saturating_add(orig.contribution_credit);
                        }
                    }
                }
            }

            let record = AnnexationRecord {
                campaign_id: campaign_id.to_string(),
                cycle_id,
                region_id: winning_claim.region_id.clone(),
                tile_id,
                previous_polity_id: prev_owner,
                new_polity_id: winning_claim.claimant_polity_id,
                was_dormant_region: was_dormant,
                delta_op_id: op_id,
            };
            self.annexation_history.push(record.clone());
            newly_annexed.push(record);
        }

        Ok(CampaignResolutionReport {
            campaign_id: campaign_id.to_string(),
            cycle_id,
            newly_annexed,
            duplicate_captures_skipped,
            private_credits_recorded,
        })
    }

    /// Reconcile private contribution credits vs public polity territory ownership
    /// on truce/annexation, verifying strict separation and peace supply restoration.
    pub fn reconcile_truce_and_annexation(
        &self,
        campaign_id: &str,
        settled_tick: u64,
        factions: &mut FactionRegistry,
    ) -> Result<CampaignReconciliationReceipt, CampaignError> {
        if campaign_id.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("campaign_id"));
        }

        factions
            .public_territory
            .verify_private_public_separation(&factions.private_contributions)?;

        let mut public_tiles_by_polity: BTreeMap<String, usize> = BTreeMap::new();
        let mut peace_supply_restored_polities: Vec<String> = Vec::new();
        let polity_ids: Vec<String> = factions.polities.keys().cloned().collect();

        for polity_id in polity_ids {
            let count = factions.public_territory.tile_count_for_polity(&polity_id);
            public_tiles_by_polity.insert(polity_id.clone(), count);

            let receipt = factions.advance_polity_cycle(&polity_id, settled_tick)?;
            if matches!(
                receipt.to_stance,
                DiplomacyStance::Peace | DiplomacyStance::Truce
            ) && receipt.supply_recovered > 0
            {
                peace_supply_restored_polities.push(polity_id);
            }
        }

        let mut private_credits_by_contributor: BTreeMap<String, u64> = BTreeMap::new();
        for entry in factions.private_contributions.entries() {
            if entry.campaign_id == campaign_id {
                let total = private_credits_by_contributor
                    .entry(entry.contributor_id.clone())
                    .or_insert(0);
                *total = total.saturating_add(entry.credit_points);
            }
        }

        Ok(CampaignReconciliationReceipt {
            campaign_id: campaign_id.to_string(),
            settled_tick,
            public_tiles_by_polity,
            private_credits_by_contributor,
            private_public_separation_verified: true,
            peace_supply_restored_polities,
        })
    }

    /// Total number of unique tiles settled across all campaigns.
    pub fn settled_capture_count(&self) -> usize {
        self.settled_captures.len()
    }

    /// Read-only view of the annexation history.
    pub fn annexation_history(&self) -> &[AnnexationRecord] {
        &self.annexation_history
    }

    /// Check whether a campaign region is registered.
    pub fn has_region(&self, region_id: &str) -> bool {
        self.regions.contains_key(region_id)
    }

    /// Record a quest/campaign arc outcome idempotently by `outcome.idempotency_key`.
    /// Returns `Ok(true)` if newly recorded, `Ok(false)` on duplicate replay.
    pub fn record_quest_campaign_outcome(
        &mut self,
        outcome: CampaignArcOutcome,
    ) -> Result<bool, CampaignError> {
        if outcome.idempotency_key.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("idempotency_key"));
        }
        if outcome.quest_id.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("quest_id"));
        }
        if outcome.region_id.trim().is_empty() {
            return Err(CampaignError::EmptyIdentifier("region_id"));
        }
        if self
            .quest_arc_outcomes
            .contains_key(&outcome.idempotency_key)
        {
            return Ok(false);
        }
        self.quest_arc_outcomes
            .insert(outcome.idempotency_key.clone(), outcome);
        Ok(true)
    }

    /// Read-only view of all recorded campaign quest arc outcomes.
    pub fn quest_arc_outcomes(&self) -> &BTreeMap<String, CampaignArcOutcome> {
        &self.quest_arc_outcomes
    }
}
