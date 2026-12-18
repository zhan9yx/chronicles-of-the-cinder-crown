//! 24-seat, 4-team deterministic Raid roster and resident party port with
//! seat reservation TTLs, disconnect grace windows, and single-settlement idempotency.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

pub const MAX_RAID_TEAMS: usize = 4;
pub const MAX_SEATS_PER_TEAM: usize = 6;
pub const MAX_RAID_SEATS: usize = MAX_RAID_TEAMS * MAX_SEATS_PER_TEAM;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum SeatState {
    Empty,
    Reserved {
        holder_id: String,
        expires_tick: u64,
    },
    Occupied {
        member_id: String,
        is_npc: bool,
        disconnected_until_tick: Option<u64>,
    },
}

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum PartyError {
    #[error("invalid team index {team_idx} (max teams: {max_teams})")]
    InvalidTeamIndex { team_idx: usize, max_teams: usize },
    #[error("invalid seat index {seat_idx} (max seats: {max_seats})")]
    InvalidSeatIndex { seat_idx: usize, max_seats: usize },
    #[error("identifier field '{field}' must not be empty")]
    EmptyIdentifier { field: &'static str },
    #[error("team {team_idx} has no available seats")]
    TeamFull { team_idx: usize },
    #[error("raid roster is full (24 seats occupied or reserved)")]
    RaidFull,
    #[error("seat {seat_idx} is not available for confirmation")]
    SeatNotAvailable { seat_idx: usize },
    #[error("seat {seat_idx} is reserved for '{expected_holder}', not '{actual_member}'")]
    ReservationMismatch {
        seat_idx: usize,
        expected_holder: String,
        actual_member: String,
    },
    #[error("reservation on seat {seat_idx} expired at tick {expires_tick} (now: {now_tick})")]
    ReservationExpired {
        seat_idx: usize,
        expires_tick: u64,
        now_tick: u64,
    },
    #[error("member '{member_id}' already holds seat {seat_idx}")]
    MemberAlreadySeated { member_id: String, seat_idx: usize },
    #[error("member '{0}' not found in raid roster")]
    MemberNotFound(String),
    #[error("member '{0}' is not currently disconnected")]
    MemberNotDisconnected(String),
    #[error("disconnect grace window for '{member_id}' expired at tick {expired_tick} (now: {now_tick})")]
    DisconnectGraceExpired {
        member_id: String,
        expired_tick: u64,
        now_tick: u64,
    },
    #[error("raid settlement '{0}' has already been settled")]
    AlreadySettled(String),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SettlementReceipt {
    pub settlement_id: String,
    pub settled_tick: u64,
    pub participant_ids: Vec<String>,
    pub active_count: usize,
    pub disconnected_count: usize,
    pub npc_count: usize,
}

/// Port interface for deterministic 24-seat Raid party seat management and settlement.
pub trait ResidentPartyPort {
    fn reserve_seat(
        &mut self,
        team_idx: usize,
        holder_id: &str,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<usize, PartyError>;

    fn confirm_seat(
        &mut self,
        seat_idx: usize,
        member_id: &str,
        is_npc: bool,
        now_tick: u64,
    ) -> Result<(), PartyError>;

    fn mark_disconnected(
        &mut self,
        member_id: &str,
        now_tick: u64,
        grace_ticks: u64,
    ) -> Result<(), PartyError>;

    fn reconnect_member(&mut self, member_id: &str, now_tick: u64) -> Result<usize, PartyError>;

    fn sweep_expired(&mut self, now_tick: u64) -> Vec<usize>;

    fn settle_raid_once(
        &mut self,
        settlement_id: &str,
        now_tick: u64,
    ) -> Result<SettlementReceipt, PartyError>;
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RaidRoster {
    seats: Vec<SeatState>,
    settlements: BTreeMap<String, SettlementReceipt>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    commander_seat_idx: Option<usize>,
}

impl Default for RaidRoster {
    fn default() -> Self {
        Self::new()
    }
}

impl RaidRoster {
    pub fn new() -> Self {
        Self {
            seats: vec![SeatState::Empty; MAX_RAID_SEATS],
            settlements: BTreeMap::new(),
            commander_seat_idx: None,
        }
    }

    /// Reserve the first open seat in `team_idx` for `holder_id` until `now_tick + ttl_ticks`.
    pub fn reserve_seat(
        &mut self,
        team_idx: usize,
        holder_id: &str,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<usize, PartyError> {
        if team_idx >= MAX_RAID_TEAMS {
            return Err(PartyError::InvalidTeamIndex {
                team_idx,
                max_teams: MAX_RAID_TEAMS,
            });
        }
        if holder_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier { field: "holder_id" });
        }

        // Release any expired entries before checking duplicate holders or capacity.
        let _ = self.sweep_expired(now_tick);

        if let Some(existing_seat) = self.find_holder_or_member_seat(holder_id) {
            return Err(PartyError::MemberAlreadySeated {
                member_id: holder_id.to_string(),
                seat_idx: existing_seat,
            });
        }

        let start = team_idx * MAX_SEATS_PER_TEAM;
        let end = start + MAX_SEATS_PER_TEAM;
        for seat_idx in start..end {
            if let Some(slot) = self.seats.get_mut(seat_idx) {
                if matches!(slot, SeatState::Empty) {
                    *slot = SeatState::Reserved {
                        holder_id: holder_id.to_string(),
                        expires_tick: now_tick.saturating_add(ttl_ticks.max(1)),
                    };
                    return Ok(seat_idx);
                }
            }
        }

        if self.empty_count() == 0 {
            Err(PartyError::RaidFull)
        } else {
            Err(PartyError::TeamFull { team_idx })
        }
    }

    /// Confirm a previously reserved seat, transitioning it to `SeatState::Occupied`.
    pub fn confirm_seat(
        &mut self,
        seat_idx: usize,
        member_id: &str,
        is_npc: bool,
        now_tick: u64,
    ) -> Result<(), PartyError> {
        if seat_idx >= MAX_RAID_SEATS {
            return Err(PartyError::InvalidSeatIndex {
                seat_idx,
                max_seats: MAX_RAID_SEATS,
            });
        }
        if member_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier { field: "member_id" });
        }

        if let Some(existing_seat) = self.find_member_seat(member_id) {
            if existing_seat != seat_idx {
                return Err(PartyError::MemberAlreadySeated {
                    member_id: member_id.to_string(),
                    seat_idx: existing_seat,
                });
            }
        }

        let slot = self
            .seats
            .get_mut(seat_idx)
            .ok_or(PartyError::InvalidSeatIndex {
                seat_idx,
                max_seats: MAX_RAID_SEATS,
            })?;

        match slot {
            SeatState::Reserved {
                holder_id,
                expires_tick,
            } => {
                let deadline = *expires_tick;
                if now_tick >= deadline {
                    *slot = SeatState::Empty;
                    return Err(PartyError::ReservationExpired {
                        seat_idx,
                        expires_tick: deadline,
                        now_tick,
                    });
                }
                if holder_id != member_id {
                    return Err(PartyError::ReservationMismatch {
                        seat_idx,
                        expected_holder: holder_id.clone(),
                        actual_member: member_id.to_string(),
                    });
                }
                *slot = SeatState::Occupied {
                    member_id: member_id.to_string(),
                    is_npc,
                    disconnected_until_tick: None,
                };
                Ok(())
            }
            SeatState::Empty | SeatState::Occupied { .. } => {
                Err(PartyError::SeatNotAvailable { seat_idx })
            }
        }
    }

    /// Mark an occupied member as disconnected with a seat-retention grace window.
    pub fn mark_disconnected(
        &mut self,
        member_id: &str,
        now_tick: u64,
        grace_ticks: u64,
    ) -> Result<(), PartyError> {
        if member_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier { field: "member_id" });
        }
        for (seat_idx, seat) in self.seats.iter_mut().enumerate() {
            if let SeatState::Occupied {
                member_id: seated_id,
                disconnected_until_tick,
                ..
            } = seat
            {
                if seated_id == member_id {
                    *disconnected_until_tick = Some(now_tick.saturating_add(grace_ticks.max(1)));
                    if self.commander_seat_idx == Some(seat_idx) {
                        self.commander_seat_idx = None;
                    }
                    return Ok(());
                }
            }
        }
        Err(PartyError::MemberNotFound(member_id.to_string()))
    }

    /// Reconnect a disconnected member within their grace window, restoring their exact seat.
    pub fn reconnect_member(
        &mut self,
        member_id: &str,
        now_tick: u64,
    ) -> Result<usize, PartyError> {
        if member_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier { field: "member_id" });
        }
        for (seat_idx, seat) in self.seats.iter_mut().enumerate() {
            if let SeatState::Occupied {
                member_id: seated_id,
                disconnected_until_tick,
                ..
            } = seat
            {
                if seated_id == member_id {
                    let Some(deadline) = *disconnected_until_tick else {
                        return Err(PartyError::MemberNotDisconnected(member_id.to_string()));
                    };
                    if now_tick >= deadline {
                        *seat = SeatState::Empty;
                        if self.commander_seat_idx == Some(seat_idx) {
                            self.commander_seat_idx = None;
                        }
                        return Err(PartyError::DisconnectGraceExpired {
                            member_id: member_id.to_string(),
                            expired_tick: deadline,
                            now_tick,
                        });
                    }
                    *disconnected_until_tick = None;
                    return Ok(seat_idx);
                }
            }
        }
        Err(PartyError::MemberNotFound(member_id.to_string()))
    }

    /// Release all expired reservations and expired disconnected seats, returning their indices.
    pub fn sweep_expired(&mut self, now_tick: u64) -> Vec<usize> {
        let mut released = Vec::new();
        for (seat_idx, seat) in self.seats.iter_mut().enumerate() {
            let expired = match seat {
                SeatState::Empty => false,
                SeatState::Reserved { expires_tick, .. } => now_tick >= *expires_tick,
                SeatState::Occupied {
                    disconnected_until_tick: Some(deadline),
                    ..
                } => now_tick >= *deadline,
                SeatState::Occupied {
                    disconnected_until_tick: None,
                    ..
                } => false,
            };
            if expired {
                *seat = SeatState::Empty;
                if self.commander_seat_idx == Some(seat_idx) {
                    self.commander_seat_idx = None;
                }
                released.push(seat_idx);
            }
        }
        released
    }

    /// Perform strictly single-execution Raid settlement keyed by `settlement_id`.
    /// Duplicate calls with the same `settlement_id` return `Err(PartyError::AlreadySettled)`.
    pub fn settle_raid_once(
        &mut self,
        settlement_id: &str,
        now_tick: u64,
    ) -> Result<SettlementReceipt, PartyError> {
        if settlement_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier {
                field: "settlement_id",
            });
        }
        if self.settlements.contains_key(settlement_id) {
            return Err(PartyError::AlreadySettled(settlement_id.to_string()));
        }

        let _ = self.sweep_expired(now_tick);

        let mut participant_ids = Vec::new();
        let mut active_count = 0_usize;
        let mut disconnected_count = 0_usize;
        let mut npc_count = 0_usize;

        for seat in &self.seats {
            if let SeatState::Occupied {
                member_id,
                is_npc,
                disconnected_until_tick,
            } = seat
            {
                participant_ids.push(member_id.clone());
                if disconnected_until_tick.is_some() {
                    disconnected_count += 1;
                } else {
                    active_count += 1;
                }
                if *is_npc {
                    npc_count += 1;
                }
            }
        }

        let receipt = SettlementReceipt {
            settlement_id: settlement_id.to_string(),
            settled_tick: now_tick,
            participant_ids,
            active_count,
            disconnected_count,
            npc_count,
        };
        self.settlements
            .insert(settlement_id.to_string(), receipt.clone());
        Ok(receipt)
    }

    pub fn seat(&self, seat_idx: usize) -> Option<&SeatState> {
        self.seats.get(seat_idx)
    }

    pub fn team_seats(&self, team_idx: usize) -> Option<&[SeatState]> {
        if team_idx >= MAX_RAID_TEAMS {
            return None;
        }
        let start = team_idx * MAX_SEATS_PER_TEAM;
        let end = start + MAX_SEATS_PER_TEAM;
        self.seats.get(start..end)
    }

    pub fn seats(&self) -> &[SeatState] {
        &self.seats
    }

    pub fn occupied_count(&self) -> usize {
        self.seats
            .iter()
            .filter(|seat| matches!(seat, SeatState::Occupied { .. }))
            .count()
    }

    pub fn reserved_count(&self) -> usize {
        self.seats
            .iter()
            .filter(|seat| matches!(seat, SeatState::Reserved { .. }))
            .count()
    }

    pub fn empty_count(&self) -> usize {
        self.seats
            .iter()
            .filter(|seat| matches!(seat, SeatState::Empty))
            .count()
    }

    pub fn find_member_seat(&self, member_id: &str) -> Option<usize> {
        self.seats.iter().position(|seat| {
            matches!(
                seat,
                SeatState::Occupied {
                    member_id: seated_id,
                    ..
                } if seated_id == member_id
            )
        })
    }

    pub fn leave_seat(&mut self, member_id: &str) -> Result<usize, PartyError> {
        if let Some(seat_idx) = self.find_member_seat(member_id) {
            if let Some(slot) = self.seats.get_mut(seat_idx) {
                *slot = SeatState::Empty;
            }
            if self.commander_seat_idx == Some(seat_idx) {
                self.commander_seat_idx = None;
            }
            return Ok(seat_idx);
        }
        Err(PartyError::MemberNotFound(member_id.to_string()))
    }

    pub fn settlement(&self, settlement_id: &str) -> Option<&SettlementReceipt> {
        self.settlements.get(settlement_id)
    }

    pub fn state_json(&self) -> Result<String, serde_json::Error> {
        serde_json::to_string(self)
    }

    /// Map a global seat index (`0..24`) to `(team_idx, slot_in_team)`.
    pub fn squad_of_seat(seat_idx: usize) -> Option<(usize, usize)> {
        if seat_idx >= MAX_RAID_SEATS {
            return None;
        }
        Some((seat_idx / MAX_SEATS_PER_TEAM, seat_idx % MAX_SEATS_PER_TEAM))
    }

    /// Returns `true` when all 24 seats are either occupied or reserved.
    pub fn is_full(&self) -> bool {
        self.empty_count() == 0
    }

    /// Authorize a raid commander strictly from a real, active (non-disconnected) seat.
    pub fn assign_commander(&mut self, member_id: &str) -> Result<usize, PartyError> {
        if member_id.trim().is_empty() {
            return Err(PartyError::EmptyIdentifier { field: "member_id" });
        }
        for (seat_idx, seat) in self.seats.iter().enumerate() {
            if let SeatState::Occupied {
                member_id: seated_id,
                disconnected_until_tick: None,
                ..
            } = seat
            {
                if seated_id == member_id {
                    self.commander_seat_idx = Some(seat_idx);
                    return Ok(seat_idx);
                }
            }
        }
        Err(PartyError::MemberNotFound(member_id.to_string()))
    }

    /// Returns the currently authorized commander's seat index if still occupied and connected.
    pub fn commander_seat(&self) -> Option<usize> {
        let idx = self.commander_seat_idx?;
        match self.seats.get(idx) {
            Some(SeatState::Occupied {
                disconnected_until_tick: None,
                ..
            }) => Some(idx),
            _ => None,
        }
    }

    /// Returns the currently authorized commander's member identifier if still seated and connected.
    pub fn commander_id(&self) -> Option<&str> {
        let idx = self.commander_seat()?;
        match self.seats.get(idx) {
            Some(SeatState::Occupied {
                member_id,
                disconnected_until_tick: None,
                ..
            }) => Some(member_id.as_str()),
            _ => None,
        }
    }

    fn find_holder_or_member_seat(&self, id: &str) -> Option<usize> {
        self.seats.iter().position(|seat| match seat {
            SeatState::Empty => false,
            SeatState::Reserved { holder_id, .. } => holder_id == id,
            SeatState::Occupied { member_id, .. } => member_id == id,
        })
    }
}

impl ResidentPartyPort for RaidRoster {
    fn reserve_seat(
        &mut self,
        team_idx: usize,
        holder_id: &str,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<usize, PartyError> {
        RaidRoster::reserve_seat(self, team_idx, holder_id, now_tick, ttl_ticks)
    }

    fn confirm_seat(
        &mut self,
        seat_idx: usize,
        member_id: &str,
        is_npc: bool,
        now_tick: u64,
    ) -> Result<(), PartyError> {
        RaidRoster::confirm_seat(self, seat_idx, member_id, is_npc, now_tick)
    }

    fn mark_disconnected(
        &mut self,
        member_id: &str,
        now_tick: u64,
        grace_ticks: u64,
    ) -> Result<(), PartyError> {
        RaidRoster::mark_disconnected(self, member_id, now_tick, grace_ticks)
    }

    fn reconnect_member(&mut self, member_id: &str, now_tick: u64) -> Result<usize, PartyError> {
        RaidRoster::reconnect_member(self, member_id, now_tick)
    }

    fn sweep_expired(&mut self, now_tick: u64) -> Vec<usize> {
        RaidRoster::sweep_expired(self, now_tick)
    }

    fn settle_raid_once(
        &mut self,
        settlement_id: &str,
        now_tick: u64,
    ) -> Result<SettlementReceipt, PartyError> {
        RaidRoster::settle_raid_once(self, settlement_id, now_tick)
    }
}
