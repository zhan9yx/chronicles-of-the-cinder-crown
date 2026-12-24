//! Authoritative resident registry, lifecycle/recruited-state cache manager,
//! time-bounded trade quote store, and private receipt isolation (Blueprint §3.4 305A).
//!
//! Fixes the legacy JS `ResidentAuthority` recruited cache invalidation bug by
//! immediately clearing recruited cache entries and stale quotes on disconnect,
//! death, or `sweep_expired(now_tick)`.

use crate::daily_jobs::{CraftDuty, DailyActivity, DutyHours, Occupation, ShopDuty};
use crate::resident_protocol::{ResidentPosition, sha256_hex};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Default session inactivity timeout in ticks before `sweep_expired` disconnects an actor.
pub const DEFAULT_SESSION_TIMEOUT_TICKS: u64 = 120;

/// Authoritative lifecycle state of a world resident.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ResidentLifecycle {
    Active,
    Disconnected,
    Dead,
    Recruited,
}

impl ResidentLifecycle {
    /// Returns the wire-friendly lowercase status label.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Active => "active",
            Self::Disconnected => "disconnected",
            Self::Dead => "dead",
            Self::Recruited => "recruited",
        }
    }

    /// Returns `true` if the resident cannot accept normal interactions.
    pub fn is_unavailable(self) -> bool {
        matches!(self, Self::Disconnected | Self::Dead)
    }
}

/// Persistent world placement, in the same coordinates as settlement lots.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentPlace {
    pub id: String,
    pub position: ResidentPosition,
}

impl ResidentPlace {
    /// Bind a dwelling, stall or station to an M2-05 lot. The lot ID and
    /// horizontal coordinates come from the settlement layout.
    pub fn from_plot(plot: &crate::settlements::Plot, floor_height_m: f64) -> Self {
        let [x, z] = plot.position;
        Self {
            id: plot.id.clone(),
            position: ResidentPosition {
                x,
                y: floor_height_m,
                z,
            },
        }
    }
}

/// Society assignment and accumulated state kept with the existing authority
/// record. A legacy record can enroll without changing its ID or stock.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentSociety {
    pub home_region: String,
    pub home: ResidentPlace,
    pub workplace: ResidentPlace,
    pub occupation: Occupation,
    pub profession: String,
    pub wardrobe_seed: u64,
    pub relationships: BTreeMap<String, i16>,
    pub duty_hours: DutyHours,
    pub shop: Option<ShopDuty>,
    pub craft: Option<CraftDuty>,
    /// A quest graph unlock flag and the local destination it activates.
    pub quest_duties: BTreeMap<String, ResidentPlace>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub duty_waypoints: Vec<ResidentPlace>,
    pub activity: DailyActivity,
    pub destination: ResidentPlace,
    pub known_rumors: BTreeMap<String, u16>,
}

impl ResidentSociety {
    pub fn new(
        world_seed: u64,
        npc_id: &str,
        home_region: impl Into<String>,
        home: ResidentPlace,
        workplace: ResidentPlace,
        occupation: Occupation,
        profession: impl Into<String>,
    ) -> Self {
        let wardrobe_seed = wardrobe_seed(world_seed, npc_id);
        Self {
            home_region: home_region.into(),
            destination: home.clone(),
            home,
            workplace,
            occupation,
            profession: profession.into(),
            wardrobe_seed,
            relationships: BTreeMap::new(),
            duty_hours: DutyHours::default(),
            shop: None,
            craft: None,
            quest_duties: BTreeMap::new(),
            duty_waypoints: Vec::new(),
            activity: DailyActivity::Sleep,
            known_rumors: BTreeMap::new(),
        }
    }

    pub fn hours(&self) -> DutyHours {
        if let Some(shop) = &self.shop {
            shop.hours
        } else if let Some(craft) = &self.craft {
            craft.hours
        } else {
            self.duty_hours
        }
    }
}

fn wardrobe_seed(world_seed: u64, npc_id: &str) -> u64 {
    let digest = sha256_hex(format!("{world_seed}|{npc_id}|wardrobe").as_bytes());
    u64::from_str_radix(&digest[..16], 16).expect("SHA-256 hex")
}

/// Authoritative state for a single resident NPC tracked by [`ResidentAuthority`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ResidentRecord {
    pub npc_id: String,
    pub lifecycle: ResidentLifecycle,
    pub faction: String,
    pub position: ResidentPosition,
    pub revision: u64,
    pub inventory_revision: u64,
    pub inventory: BTreeMap<String, u64>,
    pub prices_cp: BTreeMap<String, u64>,
    pub hostile_to_factions: BTreeSet<String>,
    pub willing_to_recruit: bool,
    pub recruited_by: Option<String>,
    pub lease_holder: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub society: Option<ResidentSociety>,
}

impl ResidentRecord {
    /// Creates an active resident record with deterministic defaults.
    pub fn new(
        npc_id: impl Into<String>,
        faction: impl Into<String>,
        position: ResidentPosition,
    ) -> Self {
        Self {
            npc_id: npc_id.into(),
            lifecycle: ResidentLifecycle::Active,
            faction: faction.into(),
            position,
            revision: 1,
            inventory_revision: 1,
            inventory: BTreeMap::new(),
            prices_cp: BTreeMap::new(),
            hostile_to_factions: BTreeSet::new(),
            willing_to_recruit: true,
            recruited_by: None,
            lease_holder: None,
            society: None,
        }
    }

    pub fn with_society(mut self, society: ResidentSociety) -> Self {
        self.society = Some(society);
        self
    }

    pub fn wardrobe_seed(&self) -> u64 {
        self.society.as_ref().map_or_else(
            || wardrobe_seed(0, &self.npc_id),
            |society| society.wardrobe_seed,
        )
    }

    /// Unassigned legacy merchants retain their original interaction behavior.
    pub fn shop_is_open(&self) -> bool {
        self.lifecycle == ResidentLifecycle::Active
            && self.society.as_ref().is_none_or(|society| {
                society.shop.is_some() && society.activity == DailyActivity::Shop
            })
    }

    /// Sets stock and unit price (in copper pieces) for `item_id`.
    pub fn with_stock(
        mut self,
        item_id: impl Into<String>,
        quantity: u64,
        unit_price_cp: u64,
    ) -> Self {
        let key = item_id.into();
        self.inventory.insert(key.clone(), quantity);
        self.prices_cp.insert(key, unit_price_cp);
        self
    }

    /// Marks `faction` as hostile to this resident.
    pub fn with_hostile_faction(mut self, faction: impl Into<String>) -> Self {
        self.hostile_to_factions.insert(faction.into());
        self
    }
}

/// Time-bounded trade quote stored in [`ResidentAuthority`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ActiveQuote {
    pub quote_id: String,
    pub requester_peer_id: String,
    pub requester_actor_id: String,
    pub npc_id: String,
    pub item_id: String,
    pub side: String,
    pub quantity: u64,
    pub unit_price_cp: u64,
    pub total_price_cp: u64,
    pub stock_revision: u64,
    pub issued_at_tick: u64,
    pub expires_at_tick: u64,
}

impl ActiveQuote {
    /// Returns `true` if this quote has expired at `now_tick`.
    pub fn is_expired(&self, now_tick: u64) -> bool {
        now_tick >= self.expires_at_tick
    }
}

/// Private interaction receipt delivered strictly to `recipient_peer_id`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PrivateReceipt {
    pub receipt_id: String,
    pub recipient_peer_id: String,
    pub recipient_actor_id: String,
    pub npc_id: String,
    pub verb: String,
    pub tick: u64,
    pub accepted: bool,
    pub reason: String,
    pub quote_id: Option<String>,
    pub balance_delta_cp: i64,
}

/// Summary of cache invalidations performed on disconnect or death.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct InvalidationReport {
    pub released_npcs: Vec<String>,
    pub invalidated_quotes: Vec<String>,
}

/// Summary of expirations swept during [`ResidentAuthority::sweep_expired`].
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct SweepReport {
    pub expired_actors: Vec<String>,
    pub released_npcs: Vec<String>,
    pub expired_quotes: Vec<String>,
}

/// Errors produced by [`ResidentAuthority`] operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum AuthorityError {
    #[error("resident not found: {0}")]
    ResidentNotFound(String),
    #[error("resident '{npc_id}' is unavailable ({lifecycle:?})")]
    ResidentUnavailable {
        npc_id: String,
        lifecycle: ResidentLifecycle,
    },
    #[error("resident '{npc_id}' is already recruited by '{owner_actor_id}'")]
    AlreadyRecruited {
        npc_id: String,
        owner_actor_id: String,
    },
    #[error("resident '{npc_id}' is not recruited by '{actor_id}'")]
    NotRecruitedByActor { npc_id: String, actor_id: String },
    #[error("quote not found: {0}")]
    QuoteNotFound(String),
    #[error("quote '{quote_id}' expired at tick {expires_at_tick} (now_tick {now_tick})")]
    QuoteExpired {
        quote_id: String,
        expires_at_tick: u64,
        now_tick: u64,
    },
    #[error("unauthorized private receipt access by peer '{peer_id}' for receipt '{receipt_id}'")]
    UnauthorizedReceiptAccess { peer_id: String, receipt_id: String },
    #[error("receipt not found: {0}")]
    ReceiptNotFound(String),
    #[error("invalid identifier for {0}")]
    InvalidId(String),
}

/// Authoritative resident registry, recruited-state cache manager, quote store,
/// and per-peer private receipt router.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ResidentAuthority {
    residents: BTreeMap<String, ResidentRecord>,
    recruited_by_actor: BTreeMap<String, BTreeSet<String>>,
    npc_owner: BTreeMap<String, String>,
    active_sessions: BTreeMap<String, u64>,
    active_quotes: BTreeMap<String, ActiveQuote>,
    private_mailboxes: BTreeMap<String, Vec<PrivateReceipt>>,
    committed_receipts: BTreeMap<String, PrivateReceipt>,
    session_timeout_ticks: u64,
    receipt_seq: u64,
}

impl Default for ResidentAuthority {
    fn default() -> Self {
        Self::new(DEFAULT_SESSION_TIMEOUT_TICKS)
    }
}

impl ResidentAuthority {
    /// Creates a new authoritative resident registry with `session_timeout_ticks`.
    pub fn new(session_timeout_ticks: u64) -> Self {
        Self {
            residents: BTreeMap::new(),
            recruited_by_actor: BTreeMap::new(),
            npc_owner: BTreeMap::new(),
            active_sessions: BTreeMap::new(),
            active_quotes: BTreeMap::new(),
            private_mailboxes: BTreeMap::new(),
            committed_receipts: BTreeMap::new(),
            session_timeout_ticks: session_timeout_ticks.max(1),
            receipt_seq: 0,
        }
    }

    /// Registers or replaces a resident record in the authority table.
    pub fn register_resident(&mut self, record: ResidentRecord) -> Result<(), AuthorityError> {
        if record.npc_id.is_empty() {
            return Err(AuthorityError::InvalidId("npc_id".to_string()));
        }
        let npc_id = record.npc_id.clone();
        let lifecycle = record.lifecycle;
        let recruited_by = record.recruited_by.clone();
        self.residents.insert(npc_id.clone(), record);

        if lifecycle == ResidentLifecycle::Recruited {
            if let Some(owner) = recruited_by {
                self.recruited_by_actor
                    .entry(owner.clone())
                    .or_default()
                    .insert(npc_id.clone());
                self.npc_owner.insert(npc_id, owner);
            }
        } else {
            self.purge_recruited_npc(&npc_id);
        }
        Ok(())
    }

    /// Returns an immutable reference to a resident record.
    pub fn resident(&self, npc_id: &str) -> Option<&ResidentRecord> {
        self.residents.get(npc_id)
    }

    /// Returns a mutable reference to a resident record.
    pub fn resident_mut(&mut self, npc_id: &str) -> Option<&mut ResidentRecord> {
        self.residents.get_mut(npc_id)
    }

    /// Records a session heartbeat for `actor_id` at `now_tick`.
    pub fn heartbeat(&mut self, actor_id: impl Into<String>, now_tick: u64) {
        self.active_sessions.insert(actor_id.into(), now_tick);
    }

    /// Acquires an interaction lease on `npc_id` for `actor_id`.
    pub fn acquire_lease(&mut self, npc_id: &str, actor_id: &str) -> Result<(), AuthorityError> {
        let resident = self
            .residents
            .get_mut(npc_id)
            .ok_or_else(|| AuthorityError::ResidentNotFound(npc_id.to_string()))?;
        if resident.lifecycle.is_unavailable() {
            return Err(AuthorityError::ResidentUnavailable {
                npc_id: npc_id.to_string(),
                lifecycle: resident.lifecycle,
            });
        }
        resident.lease_holder = Some(actor_id.to_string());
        Ok(())
    }

    /// Releases any interaction lease held on `npc_id`.
    pub fn release_lease(&mut self, npc_id: &str) {
        if let Some(resident) = self.residents.get_mut(npc_id) {
            resident.lease_holder = None;
        }
    }

    /// Recruits `npc_id` under `actor_id` at `now_tick`.
    pub fn recruit(
        &mut self,
        actor_id: &str,
        npc_id: &str,
        now_tick: u64,
    ) -> Result<(), AuthorityError> {
        if actor_id.is_empty() {
            return Err(AuthorityError::InvalidId("actor_id".to_string()));
        }
        let resident = self
            .residents
            .get(npc_id)
            .ok_or_else(|| AuthorityError::ResidentNotFound(npc_id.to_string()))?;

        if resident.lifecycle.is_unavailable() {
            return Err(AuthorityError::ResidentUnavailable {
                npc_id: npc_id.to_string(),
                lifecycle: resident.lifecycle,
            });
        }
        if let Some(owner) = self.npc_owner.get(npc_id) {
            if owner != actor_id {
                return Err(AuthorityError::AlreadyRecruited {
                    npc_id: npc_id.to_string(),
                    owner_actor_id: owner.clone(),
                });
            }
        }

        self.active_sessions.insert(actor_id.to_string(), now_tick);
        self.recruited_by_actor
            .entry(actor_id.to_string())
            .or_default()
            .insert(npc_id.to_string());
        self.npc_owner
            .insert(npc_id.to_string(), actor_id.to_string());

        if let Some(res_mut) = self.residents.get_mut(npc_id) {
            res_mut.lifecycle = ResidentLifecycle::Recruited;
            res_mut.recruited_by = Some(actor_id.to_string());
            res_mut.revision = res_mut.revision.saturating_add(1);
        }
        Ok(())
    }

    /// Releases a recruited resident owned by `actor_id` back to `Active`.
    pub fn release_recruited(
        &mut self,
        actor_id: &str,
        npc_id: &str,
    ) -> Result<(), AuthorityError> {
        let Some(owner) = self.npc_owner.get(npc_id) else {
            return Err(AuthorityError::NotRecruitedByActor {
                npc_id: npc_id.to_string(),
                actor_id: actor_id.to_string(),
            });
        };
        if owner != actor_id {
            return Err(AuthorityError::NotRecruitedByActor {
                npc_id: npc_id.to_string(),
                actor_id: actor_id.to_string(),
            });
        }

        self.purge_recruited_npc(npc_id);
        if let Some(res_mut) = self.residents.get_mut(npc_id) {
            if !res_mut.lifecycle.is_unavailable() {
                res_mut.lifecycle = ResidentLifecycle::Active;
            }
            res_mut.recruited_by = None;
            res_mut.revision = res_mut.revision.saturating_add(1);
        }
        Ok(())
    }

    /// Returns the sorted list of resident NPC IDs currently cached as recruited by `actor_id`.
    pub fn recruited_for_actor(&self, actor_id: &str) -> Vec<String> {
        self.recruited_by_actor
            .get(actor_id)
            .map(|set| set.iter().cloned().collect())
            .unwrap_or_default()
    }

    /// Returns the actor ID currently owning `npc_id`, if recruited.
    pub fn owner_of(&self, npc_id: &str) -> Option<&str> {
        self.npc_owner.get(npc_id).map(String::as_str)
    }

    /// Returns the total number of cached recruited resident entries across all actors.
    pub fn recruited_cache_len(&self) -> usize {
        self.npc_owner.len()
    }

    /// Registers a time-bounded trade quote without mutating resident inventory or lifecycle.
    pub fn register_quote(&mut self, quote: ActiveQuote) {
        self.active_quotes.insert(quote.quote_id.clone(), quote);
    }

    /// Looks up an active quote by `quote_id`.
    pub fn get_quote(&self, quote_id: &str) -> Option<&ActiveQuote> {
        self.active_quotes.get(quote_id)
    }

    /// Removes and returns an active quote by `quote_id`.
    pub fn take_quote(&mut self, quote_id: &str) -> Option<ActiveQuote> {
        self.active_quotes.remove(quote_id)
    }

    /// Returns the number of active quotes currently stored.
    pub fn active_quote_count(&self) -> usize {
        self.active_quotes.len()
    }

    /// Disconnects either an actor session or a resident NPC and IMMEDIATELY invalidates
    /// all affected recruited cache entries and stale quotes.
    pub fn disconnect(&mut self, entity_id: &str) -> InvalidationReport {
        let mut report = InvalidationReport::default();

        // 1. If entity_id is a connected/recruiting actor, release all their recruited residents.
        self.active_sessions.remove(entity_id);
        if let Some(npcs) = self.recruited_by_actor.remove(entity_id) {
            for npc_id in npcs {
                self.npc_owner.remove(&npc_id);
                if let Some(res) = self.residents.get_mut(&npc_id) {
                    if res.lifecycle == ResidentLifecycle::Recruited {
                        res.lifecycle = ResidentLifecycle::Active;
                    }
                    res.recruited_by = None;
                    if res.lease_holder.as_deref() == Some(entity_id) {
                        res.lease_holder = None;
                    }
                    res.revision = res.revision.saturating_add(1);
                }
                report.released_npcs.push(npc_id);
            }
        }

        // Release any leases held by this actor on non-recruited residents.
        for res in self.residents.values_mut() {
            if res.lease_holder.as_deref() == Some(entity_id) {
                res.lease_holder = None;
            }
        }

        // 2. If entity_id is itself a resident NPC, mark Disconnected and purge recruited cache.
        let mut was_resident = false;
        if let Some(res) = self.residents.get_mut(entity_id) {
            res.lifecycle = ResidentLifecycle::Disconnected;
            res.recruited_by = None;
            res.lease_holder = None;
            res.revision = res.revision.saturating_add(1);
            was_resident = true;
        }
        if was_resident && self.purge_recruited_npc(entity_id) {
            report.released_npcs.push(entity_id.to_string());
        }

        // 3. Invalidate all quotes requested by or targeting entity_id.
        report.invalidated_quotes = self.invalidate_quotes_for(entity_id);
        report.released_npcs.sort();
        report.released_npcs.dedup();
        report
    }

    /// Marks resident `npc_id` as permanently `Dead` and IMMEDIATELY invalidates
    /// its recruited cache entries and any active quotes targeting it.
    pub fn death(&mut self, npc_id: &str) -> InvalidationReport {
        let mut report = InvalidationReport::default();
        if let Some(res) = self.residents.get_mut(npc_id) {
            res.lifecycle = ResidentLifecycle::Dead;
            res.recruited_by = None;
            res.lease_holder = None;
            res.revision = res.revision.saturating_add(1);
        }
        if self.purge_recruited_npc(npc_id) {
            report.released_npcs.push(npc_id.to_string());
        }
        report.invalidated_quotes = self.invalidate_quotes_for(npc_id);
        report
    }

    /// Sweeps expired sessions and expired quotes at `now_tick`, immediately invalidating
    /// recruited cache entries for timed-out actors and dead/disconnected residents.
    pub fn sweep_expired(&mut self, now_tick: u64) -> SweepReport {
        let mut report = SweepReport::default();

        // 1. Identify timed-out actor sessions.
        let expired_actors: Vec<String> = self
            .active_sessions
            .iter()
            .filter_map(|(actor_id, last_tick)| {
                if now_tick.saturating_sub(*last_tick) >= self.session_timeout_ticks {
                    Some(actor_id.clone())
                } else {
                    None
                }
            })
            .collect();

        for actor_id in expired_actors {
            let inv = self.disconnect(&actor_id);
            report.expired_actors.push(actor_id);
            report.released_npcs.extend(inv.released_npcs);
            report.expired_quotes.extend(inv.invalidated_quotes);
        }

        // 2. Defensively purge any dead or disconnected residents from recruited cache.
        let unavailable_npcs: Vec<String> = self
            .residents
            .iter()
            .filter_map(|(npc_id, res)| {
                if res.lifecycle.is_unavailable() && self.npc_owner.contains_key(npc_id) {
                    Some(npc_id.clone())
                } else {
                    None
                }
            })
            .collect();
        for npc_id in unavailable_npcs {
            if self.purge_recruited_npc(&npc_id) {
                report.released_npcs.push(npc_id);
            }
        }

        // 3. Remove all expired quotes (now_tick >= expires_at_tick).
        let stale_quote_ids: Vec<String> = self
            .active_quotes
            .iter()
            .filter_map(|(qid, quote)| {
                if quote.is_expired(now_tick) {
                    Some(qid.clone())
                } else {
                    None
                }
            })
            .collect();
        for qid in stale_quote_ids {
            self.active_quotes.remove(&qid);
            report.expired_quotes.push(qid);
        }

        report.expired_actors.sort();
        report.expired_actors.dedup();
        report.released_npcs.sort();
        report.released_npcs.dedup();
        report.expired_quotes.sort();
        report.expired_quotes.dedup();
        report
    }

    /// Generates a deterministic receipt ID and delivers a [`PrivateReceipt`] strictly
    /// to `recipient_peer_id`'s private mailbox (never visible to any other peer).
    #[allow(clippy::too_many_arguments)]
    pub fn emit_private_receipt(
        &mut self,
        recipient_peer_id: impl Into<String>,
        recipient_actor_id: impl Into<String>,
        npc_id: impl Into<String>,
        verb: impl Into<String>,
        tick: u64,
        accepted: bool,
        reason: impl Into<String>,
        quote_id: Option<String>,
        balance_delta_cp: i64,
    ) -> PrivateReceipt {
        self.receipt_seq = self.receipt_seq.saturating_add(1);
        let peer_id = recipient_peer_id.into();
        let actor_id = recipient_actor_id.into();
        let npc = npc_id.into();
        let v = verb.into();
        let rsn = reason.into();
        let seed_str = format!(
            "rcpt:{}:{}:{}:{}:{}:{}",
            self.receipt_seq, peer_id, actor_id, npc, v, tick
        );
        let digest = sha256_hex(seed_str.as_bytes());
        let short_hex: String = digest.chars().take(16).collect();
        let receipt_id = format!("rcpt_{short_hex}");

        let receipt = PrivateReceipt {
            receipt_id: receipt_id.clone(),
            recipient_peer_id: peer_id.clone(),
            recipient_actor_id: actor_id,
            npc_id: npc,
            verb: v,
            tick,
            accepted,
            reason: rsn,
            quote_id,
            balance_delta_cp,
        };
        self.deliver_private_receipt(receipt.clone());
        receipt
    }

    /// Stores a [`PrivateReceipt`] strictly in its `recipient_peer_id` mailbox.
    pub fn deliver_private_receipt(&mut self, receipt: PrivateReceipt) {
        self.committed_receipts
            .insert(receipt.receipt_id.clone(), receipt.clone());
        self.private_mailboxes
            .entry(receipt.recipient_peer_id.clone())
            .or_default()
            .push(receipt);
    }

    /// Returns all pending private receipts for `peer_id` without exposing any other peer's receipts.
    pub fn peek_private_receipts(&self, peer_id: &str) -> &[PrivateReceipt] {
        self.private_mailboxes
            .get(peer_id)
            .map(Vec::as_slice)
            .unwrap_or(&[])
    }

    /// Drains and returns all pending private receipts strictly for `peer_id`.
    pub fn drain_private_receipts(&mut self, peer_id: &str) -> Vec<PrivateReceipt> {
        self.private_mailboxes.remove(peer_id).unwrap_or_default()
    }

    /// Re-fetches an already-committed private receipt for idempotent resend after a
    /// transport failure, strictly verifying that `peer_id == receipt.recipient_peer_id`.
    pub fn resend_private_receipt(
        &self,
        peer_id: &str,
        receipt_id: &str,
    ) -> Result<PrivateReceipt, AuthorityError> {
        let receipt = self
            .committed_receipts
            .get(receipt_id)
            .ok_or_else(|| AuthorityError::ReceiptNotFound(receipt_id.to_string()))?;
        if receipt.recipient_peer_id != peer_id {
            return Err(AuthorityError::UnauthorizedReceiptAccess {
                peer_id: peer_id.to_string(),
                receipt_id: receipt_id.to_string(),
            });
        }
        Ok(receipt.clone())
    }

    fn purge_recruited_npc(&mut self, npc_id: &str) -> bool {
        let Some(owner) = self.npc_owner.remove(npc_id) else {
            return false;
        };
        if let Some(set) = self.recruited_by_actor.get_mut(&owner) {
            set.remove(npc_id);
            if set.is_empty() {
                self.recruited_by_actor.remove(&owner);
            }
        }
        true
    }

    fn invalidate_quotes_for(&mut self, entity_id: &str) -> Vec<String> {
        let to_remove: Vec<String> = self
            .active_quotes
            .iter()
            .filter_map(|(qid, quote)| {
                if quote.npc_id == entity_id
                    || quote.requester_actor_id == entity_id
                    || quote.requester_peer_id == entity_id
                {
                    Some(qid.clone())
                } else {
                    None
                }
            })
            .collect();
        for qid in &to_remove {
            self.active_quotes.remove(qid);
        }
        to_remove
    }
}
