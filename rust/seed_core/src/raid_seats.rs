//! 24-seat (4 squads x 6 seats) shared NPC/player raid seat allocation,
//! full member lifecycle transitions, short-disconnect TTL holds, commander
//! seat authorization, idempotent reward settlement, and `CompanionSeatPort`
//! implementation (Blueprint §3.4 `305B`).
//!
//! Strictly single-player-complete (player + NPC companions/mercenaries) and
//! transport-agnostic (zero ENet/Steam coupling), while remaining future-ready
//! for mixed player/NPC parties.

use crate::kernel::{Reject, RejectCode};
use crate::party::{MAX_RAID_SEATS, MAX_RAID_TEAMS, MAX_SEATS_PER_TEAM};
use crate::session_tx::{CompanionSeatPort, CompanionSeatReceipt, CompanionSeatReservation};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

pub const SQUAD_COUNT: usize = MAX_RAID_TEAMS;
pub const SEATS_PER_SQUAD: usize = MAX_SEATS_PER_TEAM;
pub const MAX_SEATS: usize = MAX_RAID_SEATS;

/// Distinguishes human players from NPC companions and mercenaries sharing the
/// same 24-seat raid quota.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MemberKind {
    Player,
    NpcCompanion,
    NpcMercenary,
}

impl MemberKind {
    pub fn is_npc(self) -> bool {
        matches!(self, Self::NpcCompanion | Self::NpcMercenary)
    }
}

/// Full member lifecycle states for a raid party seat.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum SeatLifecycle {
    /// Free invitation pending individual consent until `expires_at_tick`.
    Invited { expires_at_tick: u64 },
    /// Following the party/commander in the field.
    Following,
    /// Actively participating in an encounter or raid.
    Active,
    /// Incapacitated in combat while retaining their seat.
    Downed { injured: bool },
    /// Fallen in combat; cannot command until returned/replaced.
    Dead,
    /// Short-disconnect seat hold that preserves exact seat index until TTL expiry.
    DisconnectedHold {
        expires_at_tick: u64,
        prior_following: bool,
    },
    /// Departed or declined (recorded in transition log; seat itself is vacated).
    Left,
}

impl SeatLifecycle {
    pub fn label(&self) -> &'static str {
        match self {
            Self::Invited { .. } => "Invited",
            Self::Following => "Following",
            Self::Active => "Active",
            Self::Downed { .. } => "Downed",
            Self::Dead => "Dead",
            Self::DisconnectedHold { .. } => "DisconnectedHold",
            Self::Left => "Left",
        }
    }

    pub fn can_command(&self) -> bool {
        matches!(self, Self::Following | Self::Active)
    }
}

/// Candidate member descriptor passed into `reserve_slot`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeatMember {
    pub member_id: String,
    pub kind: MemberKind,
    pub squad_hint: Option<usize>,
    pub willing: bool,
    pub injured: bool,
}

impl SeatMember {
    pub fn player(member_id: impl Into<String>, squad_hint: Option<usize>) -> Self {
        Self {
            member_id: member_id.into(),
            kind: MemberKind::Player,
            squad_hint,
            willing: true,
            injured: false,
        }
    }

    pub fn npc_companion(
        member_id: impl Into<String>,
        squad_hint: Option<usize>,
        willing: bool,
    ) -> Self {
        Self {
            member_id: member_id.into(),
            kind: MemberKind::NpcCompanion,
            squad_hint,
            willing,
            injured: false,
        }
    }

    pub fn npc_mercenary(
        member_id: impl Into<String>,
        squad_hint: Option<usize>,
        willing: bool,
    ) -> Self {
        Self {
            member_id: member_id.into(),
            kind: MemberKind::NpcMercenary,
            squad_hint,
            willing,
            injured: false,
        }
    }
}

/// Ticket returned by `reserve_slot` identifying a reserved seat and its TTL.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeatTicket {
    pub ticket_id: String,
    pub party_id: String,
    pub squad_index: usize,
    pub slot_in_squad: usize,
    pub seat_index: usize,
    pub member_id: String,
    pub kind: MemberKind,
    pub expires_at_tick: u64,
}

/// Active occupant or pending invitation stored in one of the 24 seats.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeatOccupant {
    pub seat_index: usize,
    pub squad_index: usize,
    pub slot_in_squad: usize,
    pub ticket_id: String,
    pub member_id: String,
    pub kind: MemberKind,
    pub lifecycle: SeatLifecycle,
    pub injured: bool,
    pub epoch: u64,
}

/// Record emitted when `sweep_expired` releases an expired invite or disconnect hold.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExpiredSeatRelease {
    pub seat_index: usize,
    pub member_id: String,
    pub prior_state: String,
    pub expired_at_tick: u64,
}

/// Lifecycle transition record appended for auditability and deterministic replay.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SeatTransitionRecord {
    pub seq: u64,
    pub tick: u64,
    pub member_id: String,
    pub seat_index: usize,
    pub from_state: String,
    pub to_state: String,
}

/// Deterministic reward payout receipt returned by `settle_raid_reward`.
/// Repeat calls with the same `settlement_id` return `total_awarded_units == 0`
/// and `was_duplicate == true` (strictly idempotent, zero additional payout).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RewardPayout {
    pub settlement_id: String,
    pub settled_tick: u64,
    pub recipient_ids: Vec<String>,
    pub total_awarded_units: u64,
    pub per_member_units: BTreeMap<String, u64>,
    pub was_duplicate: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum SeatError {
    #[error("raid party is full (all 24 seats across 4 squads occupied or reserved)")]
    RaidFull,
    #[error("squad {squad_index} has no available seats")]
    SquadFull { squad_index: usize },
    #[error("invalid squad index {squad_index} (expected 0..4)")]
    InvalidSquad { squad_index: usize },
    #[error("invalid seat index {seat_index} (expected 0..24)")]
    InvalidSeat { seat_index: usize },
    #[error("identifier field '{field}' must not be empty")]
    EmptyIdentifier { field: &'static str },
    #[error("member '{member_id}' already holds seat {seat_index}")]
    MemberAlreadySeated { member_id: String, seat_index: usize },
    #[error("member '{0}' not found in raid seats")]
    MemberNotFound(String),
    #[error("member '{member_id}' refused party recruitment consent")]
    ConsentRefused { member_id: String },
    #[error("reservation or hold on seat {seat_index} expired at tick {expires_at_tick} (now: {now_tick})")]
    ReservationExpired {
        seat_index: usize,
        expires_at_tick: u64,
        now_tick: u64,
    },
    #[error("unknown or mismatched seat ticket '{ticket_id}'")]
    TicketMismatch { ticket_id: String },
    #[error("invalid lifecycle transition for '{member_id}': {from} -> {to}")]
    InvalidTransition {
        member_id: String,
        from: String,
        to: String,
    },
    #[error("member '{member_id}' does not hold an active seat eligible for command authority")]
    NotAuthorizedCommander { member_id: String },
}

/// Deterministic 24-seat (4 squads x 6 seats) Raid party seat controller.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RaidPartySeats {
    party_id: String,
    rev: u64,
    current_tick: u64,
    next_ticket_seq: u64,
    next_transition_seq: u64,
    seats: Vec<Option<SeatOccupant>>,
    commander_seat: Option<usize>,
    settlements: BTreeMap<String, RewardPayout>,
    cumulative_awarded_units: u64,
    transition_log: Vec<SeatTransitionRecord>,
}

impl RaidPartySeats {
    pub fn new(party_id: impl Into<String>) -> Self {
        let raw = party_id.into();
        let clean = if raw.trim().is_empty() {
            "party_default".to_string()
        } else {
            raw
        };
        Self {
            party_id: clean,
            rev: 0,
            current_tick: 0,
            next_ticket_seq: 1,
            next_transition_seq: 1,
            seats: vec![None; MAX_SEATS],
            commander_seat: None,
            settlements: BTreeMap::new(),
            cumulative_awarded_units: 0,
            transition_log: Vec::new(),
        }
    }

    pub fn party_id(&self) -> &str {
        &self.party_id
    }

    pub fn rev(&self) -> u64 {
        self.rev
    }

    pub fn current_tick(&self) -> u64 {
        self.current_tick
    }

    pub fn set_current_tick(&mut self, tick: u64) {
        self.current_tick = tick;
    }

    pub fn cumulative_awarded_units(&self) -> u64 {
        self.cumulative_awarded_units
    }

    pub fn transition_log(&self) -> &[SeatTransitionRecord] {
        &self.transition_log
    }

    pub fn seat(&self, seat_index: usize) -> Option<&SeatOccupant> {
        self.seats.get(seat_index).and_then(|s| s.as_ref())
    }

    pub fn occupied_or_reserved_count(&self) -> usize {
        self.seats.iter().filter(|s| s.is_some()).count()
    }

    pub fn vacant_count(&self) -> usize {
        MAX_SEATS.saturating_sub(self.occupied_or_reserved_count())
    }

    pub fn squad_occupied_count(&self, squad_index: usize) -> usize {
        if squad_index >= SQUAD_COUNT {
            return 0;
        }
        let start = squad_index * SEATS_PER_SQUAD;
        let end = start + SEATS_PER_SQUAD;
        self.seats
            .get(start..end)
            .map(|slice| slice.iter().filter(|s| s.is_some()).count())
            .unwrap_or(0)
    }

    pub fn find_member_seat(&self, member_id: &str) -> Option<usize> {
        self.seats.iter().position(|slot| {
            slot.as_ref()
                .map(|occ| occ.member_id == member_id)
                .unwrap_or(false)
        })
    }

    pub fn find_member(&self, member_id: &str) -> Option<&SeatOccupant> {
        let idx = self.find_member_seat(member_id)?;
        self.seat(idx)
    }

    pub fn find_ticket_seat(&self, ticket_id: &str) -> Option<usize> {
        self.seats.iter().position(|slot| {
            slot.as_ref()
                .map(|occ| occ.ticket_id == ticket_id)
                .unwrap_or(false)
        })
    }

    /// Reserve a seat at `now_tick` for `member` with `ttl_ticks`.
    /// Rejects the 25th seat with `SeatError::RaidFull` and rejects duplicate
    /// members (including members currently in `Invited` or `DisconnectedHold`).
    pub fn reserve_slot_at(
        &mut self,
        member: SeatMember,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<SeatTicket, SeatError> {
        if member.member_id.trim().is_empty() {
            return Err(SeatError::EmptyIdentifier { field: "member_id" });
        }
        if let Some(squad_idx) = member.squad_hint {
            if squad_idx >= SQUAD_COUNT {
                return Err(SeatError::InvalidSquad {
                    squad_index: squad_idx,
                });
            }
        }

        self.current_tick = now_tick;
        let _ = self.sweep_expired(now_tick);

        if let Some(existing_seat) = self.find_member_seat(&member.member_id) {
            return Err(SeatError::MemberAlreadySeated {
                member_id: member.member_id,
                seat_index: existing_seat,
            });
        }

        if self.vacant_count() == 0 {
            return Err(SeatError::RaidFull);
        }

        let target_seat = if let Some(squad_idx) = member.squad_hint {
            let start = squad_idx * SEATS_PER_SQUAD;
            let end = start + SEATS_PER_SQUAD;
            let mut found = None;
            for idx in start..end {
                if self.seats.get(idx).map(|s| s.is_none()).unwrap_or(false) {
                    found = Some(idx);
                    break;
                }
            }
            match found {
                Some(idx) => idx,
                None => {
                    return Err(SeatError::SquadFull {
                        squad_index: squad_idx,
                    });
                }
            }
        } else {
            let mut found = None;
            for idx in 0..MAX_SEATS {
                if self.seats.get(idx).map(|s| s.is_none()).unwrap_or(false) {
                    found = Some(idx);
                    break;
                }
            }
            match found {
                Some(idx) => idx,
                None => return Err(SeatError::RaidFull),
            }
        };

        self.insert_invitation_at_seat(target_seat, member, 0, now_tick, ttl_ticks)
    }

    fn insert_invitation_at_seat(
        &mut self,
        seat_index: usize,
        member: SeatMember,
        epoch: u64,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<SeatTicket, SeatError> {
        let squad_index = seat_index / SEATS_PER_SQUAD;
        let slot_in_squad = seat_index % SEATS_PER_SQUAD;
        let seq = self.next_ticket_seq;
        self.next_ticket_seq = self.next_ticket_seq.saturating_add(1);
        let ticket_id = format!("ticket:{}:{seat_index}:{seq}", self.party_id);
        let expires_at_tick = now_tick.saturating_add(ttl_ticks.max(1));

        let occupant = SeatOccupant {
            seat_index,
            squad_index,
            slot_in_squad,
            ticket_id: ticket_id.clone(),
            member_id: member.member_id.clone(),
            kind: member.kind,
            lifecycle: SeatLifecycle::Invited { expires_at_tick },
            injured: member.injured,
            epoch,
        };

        if let Some(slot) = self.seats.get_mut(seat_index) {
            *slot = Some(occupant);
        } else {
            return Err(SeatError::InvalidSeat { seat_index });
        }

        self.record_transition(now_tick, &member.member_id, seat_index, "Vacant", "Invited");

        Ok(SeatTicket {
            ticket_id,
            party_id: self.party_id.clone(),
            squad_index,
            slot_in_squad,
            seat_index,
            member_id: member.member_id,
            kind: member.kind,
            expires_at_tick,
        })
    }

    /// Accept a pending invitation ticket. Enforces individual consent (`willing`)
    /// and TTL deadline. On refusal or expiry, vacates the seat cleanly.
    pub fn accept_invite(
        &mut self,
        ticket_id: &str,
        willing: bool,
        as_following: bool,
        now_tick: u64,
    ) -> Result<usize, SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_ticket_seat(ticket_id) else {
            return Err(SeatError::TicketMismatch {
                ticket_id: ticket_id.to_string(),
            });
        };

        let (member_id, expires_at_tick) = match self.seat(seat_index) {
            Some(SeatOccupant {
                member_id,
                lifecycle: SeatLifecycle::Invited { expires_at_tick },
                ..
            }) => (member_id.clone(), *expires_at_tick),
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: occ.member_id.clone(),
                    from: occ.lifecycle.label().to_string(),
                    to: if as_following { "Following" } else { "Active" }.to_string(),
                });
            }
            None => {
                return Err(SeatError::TicketMismatch {
                    ticket_id: ticket_id.to_string(),
                });
            }
        };

        if now_tick >= expires_at_tick {
            if let Some(slot) = self.seats.get_mut(seat_index) {
                *slot = None;
            }
            self.record_transition(now_tick, &member_id, seat_index, "Invited", "Left");
            return Err(SeatError::ReservationExpired {
                seat_index,
                expires_at_tick,
                now_tick,
            });
        }

        if !willing {
            if let Some(slot) = self.seats.get_mut(seat_index) {
                *slot = None;
            }
            self.record_transition(now_tick, &member_id, seat_index, "Invited", "Left");
            return Err(SeatError::ConsentRefused { member_id });
        }

        let next_state = if as_following {
            SeatLifecycle::Following
        } else {
            SeatLifecycle::Active
        };
        let next_label = next_state.label();
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = next_state;
        }
        self.rev = self.rev.saturating_add(1);
        self.record_transition(now_tick, &member_id, seat_index, "Invited", next_label);
        Ok(seat_index)
    }

    /// Decline a pending invitation freely, vacating the seat and recording `Left`.
    pub fn decline_invite(&mut self, ticket_id: &str, now_tick: u64) -> Result<usize, SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_ticket_seat(ticket_id) else {
            return Err(SeatError::TicketMismatch {
                ticket_id: ticket_id.to_string(),
            });
        };

        let member_id = match self.seat(seat_index) {
            Some(SeatOccupant {
                member_id,
                lifecycle: SeatLifecycle::Invited { .. },
                ..
            }) => member_id.clone(),
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: occ.member_id.clone(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Left".to_string(),
                });
            }
            None => {
                return Err(SeatError::TicketMismatch {
                    ticket_id: ticket_id.to_string(),
                });
            }
        };

        if let Some(slot) = self.seats.get_mut(seat_index) {
            *slot = None;
        }
        self.record_transition(now_tick, &member_id, seat_index, "Invited", "Left");
        Ok(seat_index)
    }

    /// Transition an active member to `Following`.
    pub fn set_following(&mut self, member_id: &str, now_tick: u64) -> Result<(), SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let from_label = match self.seat(seat_index) {
            Some(occ) if matches!(occ.lifecycle, SeatLifecycle::Active | SeatLifecycle::Following) => {
                occ.lifecycle.label()
            }
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Following".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::Following;
        }
        self.record_transition(now_tick, member_id, seat_index, from_label, "Following");
        Ok(())
    }

    /// Transition a following member to `Active`.
    pub fn set_active(&mut self, member_id: &str, now_tick: u64) -> Result<(), SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let from_label = match self.seat(seat_index) {
            Some(occ) if matches!(occ.lifecycle, SeatLifecycle::Following | SeatLifecycle::Active) => {
                occ.lifecycle.label()
            }
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Active".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::Active;
        }
        self.record_transition(now_tick, member_id, seat_index, from_label, "Active");
        Ok(())
    }

    /// Mark an active or following member as `Downed` (optionally recording injury).
    pub fn mark_downed(
        &mut self,
        member_id: &str,
        injured: bool,
        now_tick: u64,
    ) -> Result<(), SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let from_label = match self.seat(seat_index) {
            Some(occ)
                if matches!(
                    occ.lifecycle,
                    SeatLifecycle::Active | SeatLifecycle::Following | SeatLifecycle::Downed { .. }
                ) =>
            {
                occ.lifecycle.label()
            }
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Downed".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::Downed { injured };
            if injured {
                occ.injured = true;
            }
        }
        if self.commander_seat == Some(seat_index) {
            self.commander_seat = None;
        }
        self.record_transition(now_tick, member_id, seat_index, from_label, "Downed");
        Ok(())
    }

    /// Revive a `Downed` member back to `Active` (supports injured return / 带伤归队).
    /// `Dead` members cannot be revived through field recovery.
    pub fn revive_member(
        &mut self,
        member_id: &str,
        injured_return: bool,
        now_tick: u64,
    ) -> Result<(), SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        match self.seat(seat_index) {
            Some(occ) if matches!(occ.lifecycle, SeatLifecycle::Downed { .. }) => {}
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Active".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        }
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::Active;
            occ.injured = injured_return;
        }
        self.record_transition(now_tick, member_id, seat_index, "Downed", "Active");
        Ok(())
    }

    /// Mark a seated member as `Dead` and revoke commander authority if held.
    pub fn mark_dead(&mut self, member_id: &str, now_tick: u64) -> Result<(), SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let from_label = match self.seat(seat_index) {
            Some(occ) if !matches!(occ.lifecycle, SeatLifecycle::Invited { .. }) => {
                occ.lifecycle.label()
            }
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Dead".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::Dead;
        }
        if self.commander_seat == Some(seat_index) {
            self.commander_seat = None;
        }
        self.record_transition(now_tick, member_id, seat_index, from_label, "Dead");
        Ok(())
    }

    /// Remove a seated member cleanly, recording `Left` and vacating their seat.
    pub fn leave_party(&mut self, member_id: &str, now_tick: u64) -> Result<usize, SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let from_label = self
            .seat(seat_index)
            .map(|occ| occ.lifecycle.label())
            .unwrap_or("Vacant");
        if let Some(slot) = self.seats.get_mut(seat_index) {
            *slot = None;
        }
        if self.commander_seat == Some(seat_index) {
            self.commander_seat = None;
        }
        self.rev = self.rev.saturating_add(1);
        self.record_transition(now_tick, member_id, seat_index, from_label, "Left");
        Ok(seat_index)
    }

    /// Place an active or following member into a short-disconnect hold that
    /// preserves their exact seat until `now_tick + hold_ttl`.
    pub fn begin_disconnect_hold(
        &mut self,
        member_id: &str,
        now_tick: u64,
        hold_ttl: u64,
    ) -> Result<u64, SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let (from_label, prior_following) = match self.seat(seat_index) {
            Some(occ) => match occ.lifecycle {
                SeatLifecycle::Following => ("Following", true),
                SeatLifecycle::Active => ("Active", false),
                SeatLifecycle::Downed { .. } => ("Downed", false),
                _ => {
                    return Err(SeatError::InvalidTransition {
                        member_id: member_id.to_string(),
                        from: occ.lifecycle.label().to_string(),
                        to: "DisconnectedHold".to_string(),
                    });
                }
            },
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };
        let expires_at_tick = now_tick.saturating_add(hold_ttl.max(1));
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = SeatLifecycle::DisconnectedHold {
                expires_at_tick,
                prior_following,
            };
        }
        if self.commander_seat == Some(seat_index) {
            self.commander_seat = None;
        }
        self.record_transition(
            now_tick,
            member_id,
            seat_index,
            from_label,
            "DisconnectedHold",
        );
        Ok(expires_at_tick)
    }

    /// Reconnect a member from `DisconnectedHold` before TTL expiry, restoring
    /// their exact seat and prior active/following state.
    pub fn reconnect_from_hold(
        &mut self,
        member_id: &str,
        now_tick: u64,
    ) -> Result<usize, SeatError> {
        self.current_tick = now_tick;
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::MemberNotFound(member_id.to_string()));
        };
        let (expires_at_tick, prior_following) = match self.seat(seat_index) {
            Some(SeatOccupant {
                lifecycle:
                    SeatLifecycle::DisconnectedHold {
                        expires_at_tick,
                        prior_following,
                    },
                ..
            }) => (*expires_at_tick, *prior_following),
            Some(occ) => {
                return Err(SeatError::InvalidTransition {
                    member_id: member_id.to_string(),
                    from: occ.lifecycle.label().to_string(),
                    to: "Active".to_string(),
                });
            }
            None => return Err(SeatError::MemberNotFound(member_id.to_string())),
        };

        if now_tick >= expires_at_tick {
            if let Some(slot) = self.seats.get_mut(seat_index) {
                *slot = None;
            }
            self.record_transition(now_tick, member_id, seat_index, "DisconnectedHold", "Left");
            return Err(SeatError::ReservationExpired {
                seat_index,
                expires_at_tick,
                now_tick,
            });
        }

        let restored = if prior_following {
            SeatLifecycle::Following
        } else {
            SeatLifecycle::Active
        };
        let restored_label = restored.label();
        if let Some(Some(occ)) = self.seats.get_mut(seat_index) {
            occ.lifecycle = restored;
        }
        self.record_transition(
            now_tick,
            member_id,
            seat_index,
            "DisconnectedHold",
            restored_label,
        );
        Ok(seat_index)
    }

    /// Release all expired `Invited` tickets and expired `DisconnectedHold` seats at `now_tick`.
    pub fn sweep_expired(&mut self, now_tick: u64) -> Vec<ExpiredSeatRelease> {
        self.current_tick = now_tick;
        let mut released = Vec::new();
        for seat_index in 0..MAX_SEATS {
            let release_info = self.seats.get(seat_index).and_then(|slot| {
                slot.as_ref().and_then(|occ| match occ.lifecycle {
                    SeatLifecycle::Invited { expires_at_tick } if now_tick >= expires_at_tick => {
                        Some((occ.member_id.clone(), "Invited".to_string(), expires_at_tick))
                    }
                    SeatLifecycle::DisconnectedHold {
                        expires_at_tick, ..
                    } if now_tick >= expires_at_tick => Some((
                        occ.member_id.clone(),
                        "DisconnectedHold".to_string(),
                        expires_at_tick,
                    )),
                    _ => None,
                })
            });

            if let Some((member_id, prior_state, expired_at_tick)) = release_info {
                if let Some(slot) = self.seats.get_mut(seat_index) {
                    *slot = None;
                }
                if self.commander_seat == Some(seat_index) {
                    self.commander_seat = None;
                }
                self.record_transition(now_tick, &member_id, seat_index, &prior_state, "Left");
                released.push(ExpiredSeatRelease {
                    seat_index,
                    member_id,
                    prior_state,
                    expired_at_tick,
                });
            }
        }
        released
    }

    /// Authorize a commander strictly from a real, active/following seat.
    pub fn authorize_commander(&mut self, member_id: &str) -> Result<usize, SeatError> {
        let Some(seat_index) = self.find_member_seat(member_id) else {
            return Err(SeatError::NotAuthorizedCommander {
                member_id: member_id.to_string(),
            });
        };
        let eligible = self
            .seat(seat_index)
            .map(|occ| occ.lifecycle.can_command())
            .unwrap_or(false);
        if !eligible {
            return Err(SeatError::NotAuthorizedCommander {
                member_id: member_id.to_string(),
            });
        }
        self.commander_seat = Some(seat_index);
        Ok(seat_index)
    }

    /// Returns the authorized commander's `member_id` only if they still hold an active seat.
    pub fn commander_id(&self) -> Option<&str> {
        let idx = self.commander_seat?;
        let occ = self.seat(idx)?;
        if occ.lifecycle.can_command() {
            Some(occ.member_id.as_str())
        } else {
            None
        }
    }

    /// Idempotent raid reward/loot settlement tracker keyed by `settlement_id`.
    /// First settlement distributes `total_reward_units` deterministically across
    /// all eligible seated participants (excluding unconfirmed `Invited` slots).
    /// Any duplicate call with the same `settlement_id` strictly produces **0**
    /// additional payout (`total_awarded_units == 0`, `was_duplicate == true`).
    pub fn settle_raid_reward(
        &mut self,
        settlement_id: &str,
        total_reward_units: u64,
        now_tick: u64,
    ) -> Result<RewardPayout, SeatError> {
        if settlement_id.trim().is_empty() {
            return Err(SeatError::EmptyIdentifier {
                field: "settlement_id",
            });
        }

        if let Some(existing) = self.settlements.get(settlement_id) {
            return Ok(RewardPayout {
                settlement_id: existing.settlement_id.clone(),
                settled_tick: existing.settled_tick,
                recipient_ids: Vec::new(),
                total_awarded_units: 0,
                per_member_units: BTreeMap::new(),
                was_duplicate: true,
            });
        }

        self.current_tick = now_tick;
        let _ = self.sweep_expired(now_tick);

        let mut recipient_ids = Vec::new();
        for occ in self.seats.iter().flatten() {
            if !matches!(occ.lifecycle, SeatLifecycle::Invited { .. } | SeatLifecycle::Left) {
                recipient_ids.push(occ.member_id.clone());
            }
        }

        let mut per_member_units = BTreeMap::new();
        let awarded_total = if recipient_ids.is_empty() {
            0
        } else {
            let count = recipient_ids.len() as u64;
            let base_share = total_reward_units / count;
            let remainder = (total_reward_units % count) as usize;
            for (idx, member_id) in recipient_ids.iter().enumerate() {
                let extra = if idx < remainder { 1 } else { 0 };
                per_member_units.insert(member_id.clone(), base_share.saturating_add(extra));
            }
            total_reward_units
        };

        self.cumulative_awarded_units = self
            .cumulative_awarded_units
            .saturating_add(awarded_total);

        let payout = RewardPayout {
            settlement_id: settlement_id.to_string(),
            settled_tick: now_tick,
            recipient_ids,
            total_awarded_units: awarded_total,
            per_member_units,
            was_duplicate: false,
        };
        self.settlements
            .insert(settlement_id.to_string(), payout.clone());
        Ok(payout)
    }

    pub fn settlement_record(&self, settlement_id: &str) -> Option<&RewardPayout> {
        self.settlements.get(settlement_id)
    }

    fn record_transition(
        &mut self,
        tick: u64,
        member_id: &str,
        seat_index: usize,
        from_state: &str,
        to_state: &str,
    ) {
        let seq = self.next_transition_seq;
        self.next_transition_seq = self.next_transition_seq.saturating_add(1);
        self.transition_log.push(SeatTransitionRecord {
            seq,
            tick,
            member_id: member_id.to_string(),
            seat_index,
            from_state: from_state.to_string(),
            to_state: to_state.to_string(),
        });
    }
}

/// Top-level Blueprint §3.4 (`305B`) seat reservation entry point:
/// `reserve_slot(party, member, ttl) -> Result<SeatTicket, SeatError>`.
pub fn reserve_slot(
    party: &mut RaidPartySeats,
    member: SeatMember,
    ttl: u64,
) -> Result<SeatTicket, SeatError> {
    let now_tick = party.current_tick();
    party.reserve_slot_at(member, now_tick, ttl)
}

impl CompanionSeatPort for RaidPartySeats {
    fn reserve(
        &mut self,
        party_id: &str,
        companion_id: &str,
        seat_index: u32,
        epoch: u64,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<CompanionSeatReservation, Reject> {
        if party_id != self.party_id {
            return Err(Reject::new(
                RejectCode::ScopeMismatch,
                "raid_seats.party_id",
                self.rev,
                false,
            ));
        }
        if companion_id.trim().is_empty() {
            return Err(Reject::new(
                RejectCode::InvalidSchema,
                "raid_seats.companion_id",
                self.rev,
                false,
            ));
        }
        let idx = seat_index as usize;
        if idx >= MAX_SEATS {
            return Err(Reject::new(
                RejectCode::BudgetExceeded,
                "raid_seats.seat_index",
                self.rev,
                false,
            ));
        }

        self.current_tick = now_tick;
        let _ = self.sweep_expired(now_tick);

        if self.find_member_seat(companion_id).is_some() {
            return Err(Reject::new(
                RejectCode::PayloadConflict,
                "raid_seats.companion_id",
                self.rev,
                false,
            ));
        }
        if self.seat(idx).is_some() {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "raid_seats.seat_index",
                self.rev,
                true,
            ));
        }

        let member = SeatMember::npc_companion(companion_id, Some(idx / SEATS_PER_SQUAD), true);
        match self.insert_invitation_at_seat(idx, member, epoch, now_tick, ttl_ticks) {
            Ok(ticket) => Ok(CompanionSeatReservation {
                reservation_id: ticket.ticket_id,
                party_id: ticket.party_id,
                companion_id: ticket.member_id,
                seat_index,
                epoch,
                expires_tick: ticket.expires_at_tick,
            }),
            Err(_) => Err(Reject::new(
                RejectCode::Unavailable,
                "raid_seats.reserve",
                self.rev,
                true,
            )),
        }
    }

    fn commit(
        &mut self,
        reservation_id: &str,
        expected_rev: u64,
    ) -> Result<CompanionSeatReceipt, Reject> {
        if expected_rev != self.rev {
            return Err(Reject::new(
                RejectCode::StaleRevision,
                "raid_seats.expected_rev",
                self.rev,
                true,
            ));
        }
        let Some(seat_index) = self.find_ticket_seat(reservation_id) else {
            return Err(Reject::new(
                RejectCode::Unavailable,
                "raid_seats.reservation_id",
                self.rev,
                false,
            ));
        };
        let companion_id = match self.seat(seat_index) {
            Some(occ) => occ.member_id.clone(),
            None => {
                return Err(Reject::new(
                    RejectCode::Unavailable,
                    "raid_seats.reservation_id",
                    self.rev,
                    false,
                ));
            }
        };
        let now_tick = self.current_tick;
        match self.accept_invite(reservation_id, true, true, now_tick) {
            Ok(_) => Ok(CompanionSeatReceipt {
                reservation_id: reservation_id.to_string(),
                party_id: self.party_id.clone(),
                companion_id,
                seat_index: seat_index as u32,
                committed_rev: self.rev,
            }),
            Err(SeatError::ReservationExpired { .. }) => Err(Reject::new(
                RejectCode::StaleEpoch,
                "raid_seats.expires_tick",
                self.rev,
                false,
            )),
            Err(_) => Err(Reject::new(
                RejectCode::Unavailable,
                "raid_seats.commit",
                self.rev,
                false,
            )),
        }
    }

    fn release(&mut self, reservation_id: &str) -> Result<(), Reject> {
        let now_tick = self.current_tick;
        match self.decline_invite(reservation_id, now_tick) {
            Ok(_) => Ok(()),
            Err(_) => Err(Reject::new(
                RejectCode::Unavailable,
                "raid_seats.release",
                self.rev,
                false,
            )),
        }
    }
}
