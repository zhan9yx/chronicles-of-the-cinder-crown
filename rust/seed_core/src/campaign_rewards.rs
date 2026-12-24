//! Authoritative encounter reward settlement (`settle(encounter, proof)`),
//! kill-same-tick disconnect ClaimBox escrow, strict public-page full-field privacy
//! enforcement, and separate private contribution ledger (M3 Wave 308 Seat 308A).
//!
//! Hard invariants:
//! - `settle(encounter, proof)` is strictly once-only per encounter (`AlreadySettled`).
//! - Participants who disconnect on the exact kill tick (`disconnected_at_tick == Some(kill_tick)`)
//!   with positive contribution are deterministically escrowed into `ClaimBoxEscrow` rather than
//!   dropped or double-settled upon reconnect.
//! - Public settlement pages (`op`, `entity`, `path`, `text`, `encounter_id`, `reward_ids`,
//!   `origin_world_digest`) MUST contain ONLY identity-free `encounter`/`slot` references;
//!   [`audit_public_page_privacy`] inspects every field and fails closed on any identity leak.
//! - Private contribution credits live exclusively in [`PrivateContributionTable`].

use crate::rng::compute_deterministic_hash128;
use crate::rule_pack::{canonical_json, sha256_hex};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Banned identity token prefixes that must never appear in any public settlement field.
pub const BANNED_PUBLIC_IDENTITY_PREFIXES: [&str; 6] = [
    "player_",
    "passport_",
    "peer_",
    "acct_",
    "user_",
    "raw_seed_",
];

/// Reward delivery channel selected deterministically during settlement.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeliveryChannel {
    DirectInventory,
    ClaimBoxEscrow,
}

/// Errors returned by encounter settlement, privacy audits, and escrow claiming.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum CampaignRewardError {
    #[error("identifier must not be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("encounter '{0}' has already been settled")]
    AlreadySettled(String),
    #[error("proof encounter_id '{proof_id}' does not match encounter '{expected_id}'")]
    EncounterIdMismatch {
        expected_id: String,
        proof_id: String,
    },
    #[error("settlement proof must include at least one participant")]
    EmptyParticipants,
    #[error("duplicate participant slot_index {0} in settlement proof")]
    DuplicateSlot(u16),
    #[error("settlement proof digest mismatch: expected '{expected}', got '{actual}'")]
    InvalidProofDigest { expected: String, actual: String },
    #[error("public settlement field '{field}' leaked forbidden identity token '{leaked_token}'")]
    PrivacyLeak { field: String, leaked_token: String },
    #[error("no claimbox escrow entry for encounter '{encounter_id}' slot {slot_index}")]
    EscrowNotFound {
        encounter_id: String,
        slot_index: u16,
    },
    #[error("claimbox escrow for encounter '{encounter_id}' slot {slot_index} already claimed")]
    EscrowAlreadyClaimed {
        encounter_id: String,
        slot_index: u16,
    },
    #[error("unauthorized escrow claim for encounter '{encounter_id}' slot {slot_index}")]
    UnauthorizedClaim {
        encounter_id: String,
        slot_index: u16,
    },
}

/// Single participant record inside an encounter kill proof.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProofParticipant {
    pub slot_index: u16,
    pub private_identity_id: String,
    pub connected_at_kill_tick: bool,
    #[serde(default)]
    pub disconnected_at_tick: Option<u64>,
    pub contribution_points: u32,
    pub alive_at_kill_tick: bool,
    pub reward_id: String,
}

/// Authoritative kill/completion proof submitted to [`settle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EncounterProof {
    pub encounter_id: String,
    pub origin_world_digest: String,
    pub kill_tick: u64,
    pub participants: Vec<ProofParticipant>,
    pub proof_digest: String,
}

impl EncounterProof {
    /// Compute the canonical SHA-256 digest over an encounter proof's fields.
    pub fn compute_digest(
        encounter_id: &str,
        origin_world_digest: &str,
        kill_tick: u64,
        participants: &[ProofParticipant],
    ) -> String {
        let payload = serde_json::json!({
            "encounter_id": encounter_id,
            "origin_world_digest": origin_world_digest,
            "kill_tick": kill_tick,
            "participants": participants,
        });
        sha256_hex(canonical_json(&payload).as_bytes())
    }

    /// Construct a validly signed deterministic proof.
    pub fn new_signed(
        encounter_id: &str,
        origin_world_digest: &str,
        kill_tick: u64,
        participants: Vec<ProofParticipant>,
    ) -> Self {
        let proof_digest =
            Self::compute_digest(encounter_id, origin_world_digest, kill_tick, &participants);
        Self {
            encounter_id: encounter_id.to_string(),
            origin_world_digest: origin_world_digest.to_string(),
            kill_tick,
            participants,
            proof_digest,
        }
    }
}

/// Public, identity-free settlement page emitted for broadcast / journal / chronicle display.
/// Every string field (`op`, `entity`, `path`, `text`, `encounter_id`, `reward_ids`,
/// `origin_world_digest`) MUST contain zero player/passport/peer/account identity tokens.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicSettlementRecord {
    pub op: String,
    pub entity: String,
    pub path: String,
    pub text: String,
    pub encounter_id: String,
    pub slot_indices: Vec<u16>,
    pub reward_ids: Vec<String>,
    pub origin_world_digest: String,
    pub settled_at_tick: u64,
}

/// Private per-slot contribution and payout entry stored strictly outside the public record.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PrivateContributionEntry {
    pub encounter_id: String,
    pub slot_index: u16,
    pub private_identity_id: String,
    pub contribution_points: u32,
    pub reward_id: String,
    pub delivery_channel: DeliveryChannel,
    pub claim_key: String,
    pub claimed: bool,
}

/// Separate private contribution ledger indexed deterministically by `slot_index`.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct PrivateContributionTable {
    pub entries: BTreeMap<u16, PrivateContributionEntry>,
}

/// Stateful encounter settlement coordinator passed into [`settle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EncounterSettlementState {
    pub encounter_id: String,
    pub settled: bool,
    pub public_record: Option<PublicSettlementRecord>,
    pub private_contributions: PrivateContributionTable,
}

impl EncounterSettlementState {
    /// Initialize an unsettled encounter settlement state.
    pub fn new(encounter_id: &str) -> Result<Self, CampaignRewardError> {
        if encounter_id.trim().is_empty() {
            return Err(CampaignRewardError::EmptyIdentifier("encounter_id"));
        }
        Ok(Self {
            encounter_id: encounter_id.to_string(),
            settled: false,
            public_record: None,
            private_contributions: PrivateContributionTable::default(),
        })
    }

    /// Claim a ClaimBox-escrowed reward once after a kill-same-tick disconnect reconnects.
    pub fn claim_escrowed_reward(
        &mut self,
        slot_index: u16,
        private_identity_id: &str,
    ) -> Result<String, CampaignRewardError> {
        let entry = self
            .private_contributions
            .entries
            .get_mut(&slot_index)
            .ok_or_else(|| CampaignRewardError::EscrowNotFound {
                encounter_id: self.encounter_id.clone(),
                slot_index,
            })?;

        if entry.delivery_channel != DeliveryChannel::ClaimBoxEscrow {
            return Err(CampaignRewardError::EscrowNotFound {
                encounter_id: self.encounter_id.clone(),
                slot_index,
            });
        }
        if entry.private_identity_id != private_identity_id {
            return Err(CampaignRewardError::UnauthorizedClaim {
                encounter_id: self.encounter_id.clone(),
                slot_index,
            });
        }
        if entry.claimed {
            return Err(CampaignRewardError::EscrowAlreadyClaimed {
                encounter_id: self.encounter_id.clone(),
                slot_index,
            });
        }
        entry.claimed = true;
        Ok(entry.reward_id.clone())
    }
}

/// Structured outcome returned by [`settle`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SettlementOutcome {
    pub public_record: PublicSettlementRecord,
    pub direct_delivery_slots: Vec<u16>,
    pub escrowed_disconnect_slots: Vec<u16>,
    pub total_contribution_points: u64,
}

/// Audit EVERY field of a [`PublicSettlementRecord`] to guarantee zero identity leakage.
/// Checks both caller-provided `forbidden_identities` and canonical banned identity prefixes.
pub fn audit_public_page_privacy(
    record: &PublicSettlementRecord,
    forbidden_identities: &[&str],
) -> Result<(), CampaignRewardError> {
    let mut fields: Vec<(&str, &str)> = vec![
        ("op", &record.op),
        ("entity", &record.entity),
        ("path", &record.path),
        ("text", &record.text),
        ("encounter_id", &record.encounter_id),
        ("origin_world_digest", &record.origin_world_digest),
    ];
    for reward_id in &record.reward_ids {
        fields.push(("reward_ids", reward_id.as_str()));
    }

    for (field_name, value) in fields {
        let lower = value.to_ascii_lowercase();
        for prefix in BANNED_PUBLIC_IDENTITY_PREFIXES {
            if lower.contains(prefix) {
                return Err(CampaignRewardError::PrivacyLeak {
                    field: field_name.to_string(),
                    leaked_token: prefix.to_string(),
                });
            }
        }
        for forbidden in forbidden_identities {
            let trimmed = forbidden.trim();
            if !trimmed.is_empty() && value.contains(trimmed) {
                return Err(CampaignRewardError::PrivacyLeak {
                    field: field_name.to_string(),
                    leaked_token: trimmed.to_string(),
                });
            }
        }
    }

    Ok(())
}

/// Settle an encounter deterministically from an authoritative [`EncounterProof`]
/// (`settle(encounter, proof)`).
///
/// - Rejects duplicate settlement (`AlreadySettled`).
/// - Verifies proof digest and unique participant slots.
/// - Routes kill-same-tick disconnected contributors (`disconnected_at_tick == Some(kill_tick)`
///   or `!connected_at_kill_tick` with `contribution_points > 0`) to `ClaimBoxEscrow` so
///   rewards are never lost or double-granted on reconnect.
/// - Emits an identity-free [`PublicSettlementRecord`] audited across every field via
///   [`audit_public_page_privacy`], keeping all private identities strictly inside
///   `encounter.private_contributions`.
pub fn settle(
    encounter: &mut EncounterSettlementState,
    proof: &EncounterProof,
) -> Result<SettlementOutcome, CampaignRewardError> {
    if encounter.settled {
        return Err(CampaignRewardError::AlreadySettled(
            encounter.encounter_id.clone(),
        ));
    }
    if proof.encounter_id != encounter.encounter_id {
        return Err(CampaignRewardError::EncounterIdMismatch {
            expected_id: encounter.encounter_id.clone(),
            proof_id: proof.encounter_id.clone(),
        });
    }
    if proof.origin_world_digest.trim().is_empty() {
        return Err(CampaignRewardError::EmptyIdentifier("origin_world_digest"));
    }
    if proof.participants.is_empty() {
        return Err(CampaignRewardError::EmptyParticipants);
    }

    let expected_digest = EncounterProof::compute_digest(
        &proof.encounter_id,
        &proof.origin_world_digest,
        proof.kill_tick,
        &proof.participants,
    );
    if proof.proof_digest != expected_digest {
        return Err(CampaignRewardError::InvalidProofDigest {
            expected: expected_digest,
            actual: proof.proof_digest.clone(),
        });
    }

    let mut seen_slots = BTreeSet::new();
    let mut ordered_participants = proof.participants.clone();
    ordered_participants.sort_by_key(|p| p.slot_index);

    for participant in &ordered_participants {
        if participant.private_identity_id.trim().is_empty() {
            return Err(CampaignRewardError::EmptyIdentifier("private_identity_id"));
        }
        if participant.reward_id.trim().is_empty() {
            return Err(CampaignRewardError::EmptyIdentifier("reward_id"));
        }
        if !seen_slots.insert(participant.slot_index) {
            return Err(CampaignRewardError::DuplicateSlot(participant.slot_index));
        }
    }

    let mut private_entries = BTreeMap::new();
    let mut direct_delivery_slots = Vec::new();
    let mut escrowed_disconnect_slots = Vec::new();
    let mut slot_indices = Vec::new();
    let mut reward_ids = Vec::new();
    let mut total_contribution_points = 0u64;

    for p in &ordered_participants {
        let same_tick_disconnect =
            p.disconnected_at_tick == Some(proof.kill_tick) || !p.connected_at_kill_tick;
        let eligible = p.contribution_points > 0;
        if !eligible {
            continue;
        }

        let delivery_channel = if same_tick_disconnect {
            escrowed_disconnect_slots.push(p.slot_index);
            DeliveryChannel::ClaimBoxEscrow
        } else {
            direct_delivery_slots.push(p.slot_index);
            DeliveryChannel::DirectInventory
        };

        let claim_hash = compute_deterministic_hash128(&format!(
            "claim::{}::slot::{}::{}",
            proof.encounter_id, p.slot_index, p.reward_id
        ));
        let claim_key = format!("clm_{}", &claim_hash[..12]);

        private_entries.insert(
            p.slot_index,
            PrivateContributionEntry {
                encounter_id: proof.encounter_id.clone(),
                slot_index: p.slot_index,
                private_identity_id: p.private_identity_id.clone(),
                contribution_points: p.contribution_points,
                reward_id: p.reward_id.clone(),
                delivery_channel,
                claim_key,
                claimed: delivery_channel == DeliveryChannel::DirectInventory,
            },
        );

        slot_indices.push(p.slot_index);
        reward_ids.push(p.reward_id.clone());
        total_contribution_points =
            total_contribution_points.saturating_add(u64::from(p.contribution_points));
    }

    let slot_summary: Vec<String> = slot_indices.iter().map(|s| format!("slot_{s}")).collect();
    let public_record = PublicSettlementRecord {
        op: "custom.campaign.encounter.settled".to_string(),
        entity: format!("enc_{}", proof.encounter_id),
        path: format!("/encounters/{}/settlement", proof.encounter_id),
        text: format!(
            "Encounter {} settled for [{}] at tick {}",
            proof.encounter_id,
            slot_summary.join(","),
            proof.kill_tick
        ),
        encounter_id: proof.encounter_id.clone(),
        slot_indices,
        reward_ids,
        origin_world_digest: proof.origin_world_digest.clone(),
        settled_at_tick: proof.kill_tick,
    };

    let forbidden: Vec<&str> = ordered_participants
        .iter()
        .map(|p| p.private_identity_id.as_str())
        .collect();
    audit_public_page_privacy(&public_record, &forbidden)?;

    encounter.settled = true;
    encounter.public_record = Some(public_record.clone());
    encounter.private_contributions = PrivateContributionTable {
        entries: private_entries,
    };

    Ok(SettlementOutcome {
        public_record,
        direct_delivery_slots,
        escrowed_disconnect_slots,
        total_contribution_points,
    })
}

/// Deterministic reward payout specification for quest endings and campaign milestones.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct RewardPayoutSpec {
    pub reward_id: String,
    #[serde(default)]
    pub gold: u32,
    #[serde(default)]
    pub xp: u32,
    #[serde(default)]
    pub items: Vec<(String, u32)>,
    #[serde(default)]
    pub faction_standing: BTreeMap<String, i32>,
    #[serde(default)]
    pub unlock_flags: Vec<String>,
    #[serde(default)]
    pub growth_track: Option<String>,
}

/// Auditable payout receipt emitted by [`IdempotentRewardLedger::payout_once`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RewardPayoutReceipt {
    pub payout_key: String,
    pub quest_id: String,
    pub ending_id: String,
    pub reward_id: String,
    pub actor_id: u64,
    pub paid_at_tick: u64,
    pub gold: u32,
    pub xp: u32,
    pub items: Vec<(String, u32)>,
    pub faction_standing: BTreeMap<String, i32>,
    pub unlock_flags: Vec<String>,
    /// `true` on initial payout, `false` when replayed idempotently.
    pub newly_paid: bool,
}

/// Strictly idempotent reward & faction-standing ledger shared by unified quest/campaign
/// runtimes. Replaying completion events or restoring from save JSON NEVER duplicates
/// gold/xp/items or alters faction standing a second time.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct IdempotentRewardLedger {
    #[serde(default)]
    payouts_by_key: BTreeMap<String, RewardPayoutReceipt>,
    #[serde(default)]
    applied_faction_keys: BTreeSet<String>,
    #[serde(default)]
    cumulative_gold: u64,
    #[serde(default)]
    cumulative_xp: u64,
    #[serde(default)]
    cumulative_items: BTreeMap<String, u64>,
    #[serde(default)]
    cumulative_faction_standing: BTreeMap<String, i32>,
}

impl IdempotentRewardLedger {
    /// Create an empty idempotent reward ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Pay out a reward strictly once per `payout_key`.
    /// Subsequent replays with the same `payout_key` return the original receipt with
    /// `newly_paid = false` and perform zero mutations.
    #[allow(clippy::too_many_arguments)]
    pub fn payout_once(
        &mut self,
        payout_key: impl Into<String>,
        quest_id: impl Into<String>,
        ending_id: impl Into<String>,
        actor_id: u64,
        tick: u64,
        spec: &RewardPayoutSpec,
    ) -> RewardPayoutReceipt {
        let key = payout_key.into();
        if let Some(existing) = self.payouts_by_key.get(&key) {
            let mut replay = existing.clone();
            replay.newly_paid = false;
            return replay;
        }

        self.cumulative_gold = self.cumulative_gold.saturating_add(u64::from(spec.gold));
        self.cumulative_xp = self.cumulative_xp.saturating_add(u64::from(spec.xp));
        for (item_id, qty) in &spec.items {
            if *qty == 0 {
                continue;
            }
            let entry = self.cumulative_items.entry(item_id.clone()).or_insert(0);
            *entry = entry.saturating_add(u64::from(*qty));
        }
        for (faction_id, delta) in &spec.faction_standing {
            let standing_key = format!("payout::{key}::faction::{faction_id}");
            self.apply_faction_delta_once(standing_key, faction_id, *delta);
        }

        let receipt = RewardPayoutReceipt {
            payout_key: key.clone(),
            quest_id: quest_id.into(),
            ending_id: ending_id.into(),
            reward_id: spec.reward_id.clone(),
            actor_id,
            paid_at_tick: tick,
            gold: spec.gold,
            xp: spec.xp,
            items: spec.items.clone(),
            faction_standing: spec.faction_standing.clone(),
            unlock_flags: spec.unlock_flags.clone(),
            newly_paid: true,
        };
        self.payouts_by_key.insert(key, receipt.clone());
        receipt
    }

    /// Apply a signed faction standing delta strictly once per deterministic `mutation_key`.
    /// Returns `true` if applied, `false` if already applied (idempotent replay).
    pub fn apply_faction_delta_once(
        &mut self,
        mutation_key: impl Into<String>,
        faction_id: &str,
        delta: i32,
    ) -> bool {
        let key = mutation_key.into();
        if faction_id.trim().is_empty() || delta == 0 {
            return false;
        }
        if !self.applied_faction_keys.insert(key) {
            return false;
        }
        let entry = self
            .cumulative_faction_standing
            .entry(faction_id.to_string())
            .or_insert(0);
        *entry = entry.saturating_add(delta);
        true
    }

    pub fn has_payout(&self, payout_key: &str) -> bool {
        self.payouts_by_key.contains_key(payout_key)
    }

    pub fn receipt(&self, payout_key: &str) -> Option<&RewardPayoutReceipt> {
        self.payouts_by_key.get(payout_key)
    }

    pub fn payouts(&self) -> &BTreeMap<String, RewardPayoutReceipt> {
        &self.payouts_by_key
    }

    pub fn payout_count(&self) -> usize {
        self.payouts_by_key.len()
    }

    pub fn cumulative_gold(&self) -> u64 {
        self.cumulative_gold
    }

    pub fn cumulative_xp(&self) -> u64 {
        self.cumulative_xp
    }

    pub fn cumulative_items(&self) -> &BTreeMap<String, u64> {
        &self.cumulative_items
    }

    pub fn faction_standing(&self, faction_id: &str) -> i32 {
        self.cumulative_faction_standing
            .get(faction_id)
            .copied()
            .unwrap_or(0)
    }

    pub fn all_faction_standings(&self) -> &BTreeMap<String, i32> {
        &self.cumulative_faction_standing
    }
}
