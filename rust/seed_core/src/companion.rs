//! Single-identity companion binding backed by the authoritative world resident pool
//! (Blueprint §3.4 `305B`).
//!
//! Core invariant: a recruited companion IS the exact same `resident_id` in the world
//! (never a shadow clone or duplicate entity). Follow/hold/dismiss orders, downed/dead
//! health transitions, and clean return to the world resident pool all mutate the
//! single authoritative `WorldResidentRecord` in place and stay synchronized with
//! `RaidPartySeats`.

use crate::raid_seats::{RaidPartySeats, SeatError, SeatLifecycle, SeatMember};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Authoritative health state shared between the world resident record and party seat.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ResidentHealthState {
    Healthy,
    Injured,
    Downed,
    Dead,
}

/// Tactical order issued to a party-bound companion.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum CompanionOrder {
    Follow,
    HoldPosition { region_id: String },
    Dismiss,
}

/// Where the single world resident currently resides: either in the world pool
/// or bound to a specific party seat. Never both simultaneously.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ResidentPresence {
    WorldPool,
    PartyBound {
        party_id: String,
        seat_index: usize,
        order: CompanionOrder,
    },
}

/// Authoritative single-identity record for a resident/companion in the world.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldResidentRecord {
    pub resident_id: String,
    pub display_name: String,
    pub home_region_id: String,
    pub current_region_id: String,
    pub health_state: ResidentHealthState,
    pub willing_to_join: bool,
    pub presence: ResidentPresence,
}

impl WorldResidentRecord {
    pub fn new(
        resident_id: impl Into<String>,
        display_name: impl Into<String>,
        home_region_id: impl Into<String>,
        willing_to_join: bool,
    ) -> Self {
        let home = home_region_id.into();
        Self {
            resident_id: resident_id.into(),
            display_name: display_name.into(),
            current_region_id: home.clone(),
            home_region_id: home,
            health_state: ResidentHealthState::Healthy,
            willing_to_join,
            presence: ResidentPresence::WorldPool,
        }
    }

    pub fn is_party_bound(&self) -> bool {
        matches!(self.presence, ResidentPresence::PartyBound { .. })
    }

    pub fn is_in_world_pool(&self) -> bool {
        matches!(self.presence, ResidentPresence::WorldPool)
    }
}

/// Receipt returned when a world resident is bound as a companion in a party seat.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompanionBinding {
    pub resident_id: String,
    pub party_id: String,
    pub seat_index: usize,
    pub order: CompanionOrder,
    pub health_state: ResidentHealthState,
}

/// Receipt returned when a companion is dismissed back to the world resident pool.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DismissReceipt {
    pub resident_id: String,
    pub vacated_seat_index: usize,
    pub return_region_id: String,
    pub health_state: ResidentHealthState,
}

/// Structural audit report proving zero duplicate clones across world + party.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct IdentityAudit {
    pub total_unique_residents: usize,
    pub world_pool_count: usize,
    pub party_bound_count: usize,
    pub duplicate_clone_count: usize,
}

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum CompanionError {
    #[error("identifier field '{field}' must not be empty")]
    EmptyIdentifier { field: &'static str },
    #[error("resident '{0}' already exists in world resident pool (duplicate clone forbidden)")]
    DuplicateResidentId(String),
    #[error("resident '{0}' not found in world resident pool")]
    ResidentNotFound(String),
    #[error("resident '{resident_id}' is already bound to party '{party_id}' seat {seat_index}")]
    AlreadyRecruited {
        resident_id: String,
        party_id: String,
        seat_index: usize,
    },
    #[error("resident '{0}' is not currently bound as a party companion")]
    NotRecruited(String),
    #[error("resident '{0}' refused companion recruitment")]
    ConsentRefused(String),
    #[error("resident '{0}' is dead and cannot accept this action")]
    ResidentDead(String),
    #[error("resident '{0}' is downed and cannot change tactical movement order")]
    ResidentDowned(String),
    #[error("duplicate party seat assignment detected for party '{party_id}' seat {seat_index}")]
    DuplicateSeatBinding { party_id: String, seat_index: usize },
    #[error("seat allocation failed: {0}")]
    Seat(#[from] SeatError),
}

/// Single-identity world resident and companion binding registry.
/// Every companion is an in-place state view of its unique `WorldResidentRecord`.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompanionRegistry {
    residents: BTreeMap<String, WorldResidentRecord>,
}

impl CompanionRegistry {
    pub fn new() -> Self {
        Self {
            residents: BTreeMap::new(),
        }
    }

    /// Register a resident into the authoritative world pool. Rejects duplicate IDs.
    pub fn register_resident(&mut self, record: WorldResidentRecord) -> Result<(), CompanionError> {
        if record.resident_id.trim().is_empty() {
            return Err(CompanionError::EmptyIdentifier {
                field: "resident_id",
            });
        }
        if self.residents.contains_key(&record.resident_id) {
            return Err(CompanionError::DuplicateResidentId(record.resident_id));
        }
        self.residents.insert(record.resident_id.clone(), record);
        Ok(())
    }

    pub fn resident(&self, resident_id: &str) -> Option<&WorldResidentRecord> {
        self.residents.get(resident_id)
    }

    pub fn total_residents(&self) -> usize {
        self.residents.len()
    }

    pub fn world_pool_ids(&self) -> Vec<String> {
        self.residents
            .values()
            .filter(|r| r.is_in_world_pool())
            .map(|r| r.resident_id.clone())
            .collect()
    }

    pub fn party_bound_ids(&self) -> Vec<String> {
        self.residents
            .values()
            .filter(|r| r.is_party_bound())
            .map(|r| r.resident_id.clone())
            .collect()
    }

    /// Recruit a world resident into `seats` as an NPC companion using their exact
    /// `resident_id` (zero clone creation). Respects individual willingness and
    /// leaves the resident cleanly in `WorldPool` if seat allocation fails.
    pub fn recruit_companion(
        &mut self,
        resident_id: &str,
        seats: &mut RaidPartySeats,
        squad_hint: Option<usize>,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<CompanionBinding, CompanionError> {
        let (willing, health_state) = {
            let rec = self
                .residents
                .get(resident_id)
                .ok_or_else(|| CompanionError::ResidentNotFound(resident_id.to_string()))?;
            if let ResidentPresence::PartyBound {
                party_id,
                seat_index,
                ..
            } = &rec.presence
            {
                return Err(CompanionError::AlreadyRecruited {
                    resident_id: resident_id.to_string(),
                    party_id: party_id.clone(),
                    seat_index: *seat_index,
                });
            }
            if rec.health_state == ResidentHealthState::Dead {
                return Err(CompanionError::ResidentDead(resident_id.to_string()));
            }
            if !rec.willing_to_join {
                return Err(CompanionError::ConsentRefused(resident_id.to_string()));
            }
            (rec.willing_to_join, rec.health_state)
        };

        let mut member = SeatMember::npc_companion(resident_id, squad_hint, willing);
        member.injured = health_state == ResidentHealthState::Injured;
        let ticket = seats.reserve_slot_at(member, now_tick, ttl_ticks)?;
        let seat_index = seats.accept_invite(&ticket.ticket_id, willing, true, now_tick)?;
        let party_id = seats.party_id().to_string();

        if let Some(rec) = self.residents.get_mut(resident_id) {
            rec.presence = ResidentPresence::PartyBound {
                party_id: party_id.clone(),
                seat_index,
                order: CompanionOrder::Follow,
            };
        }

        Ok(CompanionBinding {
            resident_id: resident_id.to_string(),
            party_id,
            seat_index,
            order: CompanionOrder::Follow,
            health_state,
        })
    }

    /// Issue a `Follow`, `HoldPosition`, or `Dismiss` order to a bound companion.
    pub fn issue_order(
        &mut self,
        resident_id: &str,
        order: CompanionOrder,
        seats: &mut RaidPartySeats,
        now_tick: u64,
    ) -> Result<(), CompanionError> {
        if matches!(order, CompanionOrder::Dismiss) {
            let _ = self.dismiss_companion(resident_id, seats, None, now_tick)?;
            return Ok(());
        }

        let (health_state, is_bound) = {
            let rec = self
                .residents
                .get(resident_id)
                .ok_or_else(|| CompanionError::ResidentNotFound(resident_id.to_string()))?;
            (rec.health_state, rec.is_party_bound())
        };

        if !is_bound {
            return Err(CompanionError::NotRecruited(resident_id.to_string()));
        }
        if health_state == ResidentHealthState::Dead {
            return Err(CompanionError::ResidentDead(resident_id.to_string()));
        }
        if health_state == ResidentHealthState::Downed {
            return Err(CompanionError::ResidentDowned(resident_id.to_string()));
        }

        match &order {
            CompanionOrder::Follow => {
                seats.set_following(resident_id, now_tick)?;
            }
            CompanionOrder::HoldPosition { .. } => {
                seats.set_active(resident_id, now_tick)?;
            }
            CompanionOrder::Dismiss => {}
        }

        if let Some(rec) = self.residents.get_mut(resident_id) {
            if let CompanionOrder::HoldPosition { region_id } = &order {
                if !region_id.trim().is_empty() {
                    rec.current_region_id = region_id.clone();
                }
            }
            if let ResidentPresence::PartyBound {
                order: stored_order,
                ..
            } = &mut rec.presence
            {
                *stored_order = order;
            }
        }
        Ok(())
    }

    /// Synchronize health state (`Healthy`, `Injured`, `Downed`, `Dead`) between
    /// the single world resident record and their party seat (if bound).
    pub fn sync_health_state(
        &mut self,
        resident_id: &str,
        new_state: ResidentHealthState,
        seats: &mut RaidPartySeats,
        now_tick: u64,
    ) -> Result<(), CompanionError> {
        let (prior_state, is_bound) = {
            let rec = self
                .residents
                .get(resident_id)
                .ok_or_else(|| CompanionError::ResidentNotFound(resident_id.to_string()))?;
            (rec.health_state, rec.is_party_bound())
        };

        if prior_state == ResidentHealthState::Dead && new_state != ResidentHealthState::Dead {
            return Err(CompanionError::ResidentDead(resident_id.to_string()));
        }

        if is_bound {
            match new_state {
                ResidentHealthState::Downed => {
                    seats.mark_downed(resident_id, true, now_tick)?;
                }
                ResidentHealthState::Dead => {
                    seats.mark_dead(resident_id, now_tick)?;
                }
                ResidentHealthState::Injured => {
                    if prior_state == ResidentHealthState::Downed {
                        seats.revive_member(resident_id, true, now_tick)?;
                    }
                }
                ResidentHealthState::Healthy => {
                    if prior_state == ResidentHealthState::Downed {
                        seats.revive_member(resident_id, false, now_tick)?;
                    }
                }
            }
        }

        if let Some(rec) = self.residents.get_mut(resident_id) {
            rec.health_state = new_state;
        }
        Ok(())
    }

    /// Dismiss a companion from the party, vacating their seat and returning the
    /// exact same `resident_id` cleanly to `ResidentPresence::WorldPool`.
    pub fn dismiss_companion(
        &mut self,
        resident_id: &str,
        seats: &mut RaidPartySeats,
        return_region_id: Option<&str>,
        now_tick: u64,
    ) -> Result<DismissReceipt, CompanionError> {
        let (seat_index, health_state, default_region) = {
            let rec = self
                .residents
                .get(resident_id)
                .ok_or_else(|| CompanionError::ResidentNotFound(resident_id.to_string()))?;
            match &rec.presence {
                ResidentPresence::PartyBound { seat_index, .. } => {
                    (*seat_index, rec.health_state, rec.current_region_id.clone())
                }
                ResidentPresence::WorldPool => {
                    return Err(CompanionError::NotRecruited(resident_id.to_string()));
                }
            }
        };

        if seats.find_member_seat(resident_id).is_some() {
            let _ = seats.leave_party(resident_id, now_tick)?;
        }

        let target_region = match return_region_id {
            Some(r) if !r.trim().is_empty() => r.to_string(),
            _ => default_region,
        };

        if let Some(rec) = self.residents.get_mut(resident_id) {
            rec.presence = ResidentPresence::WorldPool;
            rec.current_region_id = target_region.clone();
        }

        Ok(DismissReceipt {
            resident_id: resident_id.to_string(),
            vacated_seat_index: seat_index,
            return_region_id: target_region,
            health_state,
        })
    }

    /// Reconcile companion bindings after `seats.sweep_expired` or external seat release,
    /// returning any unseated companions cleanly to `ResidentPresence::WorldPool`.
    pub fn reconcile_with_seats(&mut self, seats: &RaidPartySeats) -> Vec<String> {
        let mut returned = Vec::new();
        for rec in self.residents.values_mut() {
            let needs_return = match &rec.presence {
                ResidentPresence::PartyBound { party_id, .. } if party_id == seats.party_id() => {
                    match seats.find_member(&rec.resident_id) {
                        None => true,
                        Some(occ) => matches!(occ.lifecycle, SeatLifecycle::Left),
                    }
                }
                _ => false,
            };
            if needs_return {
                rec.presence = ResidentPresence::WorldPool;
                returned.push(rec.resident_id.clone());
            }
        }
        returned
    }

    /// Audit the registry to guarantee single world resident identity (zero clones,
    /// zero duplicate seat bindings).
    pub fn verify_single_identity_invariant(&self) -> Result<IdentityAudit, CompanionError> {
        let mut world_pool_count = 0_usize;
        let mut party_bound_count = 0_usize;
        let mut bound_seats: BTreeSet<(String, usize)> = BTreeSet::new();

        for (key, rec) in &self.residents {
            if key != &rec.resident_id {
                return Err(CompanionError::DuplicateResidentId(rec.resident_id.clone()));
            }
            match &rec.presence {
                ResidentPresence::WorldPool => {
                    world_pool_count += 1;
                }
                ResidentPresence::PartyBound {
                    party_id,
                    seat_index,
                    ..
                } => {
                    if !bound_seats.insert((party_id.clone(), *seat_index)) {
                        return Err(CompanionError::DuplicateSeatBinding {
                            party_id: party_id.clone(),
                            seat_index: *seat_index,
                        });
                    }
                    party_bound_count += 1;
                }
            }
        }

        Ok(IdentityAudit {
            total_unique_residents: self.residents.len(),
            world_pool_count,
            party_bound_count,
            duplicate_clone_count: 0,
        })
    }
}
