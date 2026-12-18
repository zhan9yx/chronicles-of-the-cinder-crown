//! Deterministic tick-based port leases and rejection taxonomy for M3 Wave 302 (Seat 302A).
//!
//! Deterministic tick-driven implementation with explicit error returns.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Structured rejection reasons for port leasing, scene verification, and inventory transfers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize, Error)]
pub enum LeaseRejectReason {
    #[error("port is already leased by another actor")]
    AlreadyLeased,
    #[error("port revision mismatch")]
    RevisionMismatch,
    #[error("port lease has expired")]
    LeaseExpired,
    #[error("actor is out of interaction range")]
    OutOfRange,
    #[error("interaction sweep path is blocked")]
    SweepBlocked,
    #[error("container slot capacity exceeded")]
    CapacityExceeded,
    #[error("container weight limit exceeded")]
    WeightExceeded,
    #[error("seat or rest anchor forbids item placement")]
    SeatAnchorForbidsItem,
    #[error("actor posture does not allow this interaction")]
    BadPosture,
    #[error("actor disconnected and lease was revoked")]
    Disconnected,
    #[error("insufficient stock available in container")]
    InsufficientStock,
    #[error("unknown port identifier")]
    UnknownPort,
    #[error("unknown lease identifier")]
    UnknownLease,
}

/// Exclusive deterministic lease guarding a 2-phase atomic port interaction.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PortLease {
    pub lease_id: u64,
    pub port_id: String,
    pub actor_id: String,
    pub expected_rev: u64,
    pub expires_tick: u64,
    pub active: bool,
}

/// Deterministic table managing exclusive port leases, revision verification,
/// expiry purging, and disconnect revocation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LeaseTable {
    next_lease_id: u64,
    leases: BTreeMap<u64, PortLease>,
    active_by_port: BTreeMap<String, u64>,
    disconnected_leases: BTreeSet<u64>,
}

impl Default for LeaseTable {
    fn default() -> Self {
        Self::new()
    }
}

impl LeaseTable {
    /// Creates an empty lease table with `lease_id` starting at 1.
    pub fn new() -> Self {
        Self {
            next_lease_id: 1,
            leases: BTreeMap::new(),
            active_by_port: BTreeMap::new(),
            disconnected_leases: BTreeSet::new(),
        }
    }

    /// Reserves an exclusive lease on `port_id` for `actor_id` bound to `rev`
    /// until `expires_tick` (strictly greater than `now_tick`).
    pub fn reserve(
        &mut self,
        port_id: impl Into<String>,
        actor_id: impl Into<String>,
        rev: u64,
        expires_tick: u64,
        now_tick: u64,
    ) -> Result<PortLease, LeaseRejectReason> {
        let port_id = port_id.into();
        let actor_id = actor_id.into();

        if port_id.trim().is_empty() {
            return Err(LeaseRejectReason::UnknownPort);
        }
        if actor_id.trim().is_empty() {
            return Err(LeaseRejectReason::Disconnected);
        }
        if expires_tick <= now_tick {
            return Err(LeaseRejectReason::LeaseExpired);
        }

        if let Some(&existing_id) = self.active_by_port.get(&port_id) {
            let expired = match self.leases.get(&existing_id) {
                Some(existing) if existing.active => existing.expires_tick <= now_tick,
                _ => true,
            };
            if expired {
                if let Some(existing) = self.leases.get_mut(&existing_id) {
                    existing.active = false;
                }
                self.active_by_port.remove(&port_id);
            } else {
                return Err(LeaseRejectReason::AlreadyLeased);
            }
        }

        let lease_id = self.next_lease_id;
        self.next_lease_id = self.next_lease_id.saturating_add(1);
        let lease = PortLease {
            lease_id,
            port_id: port_id.clone(),
            actor_id,
            expected_rev: rev,
            expires_tick,
            active: true,
        };
        self.leases.insert(lease_id, lease.clone());
        self.active_by_port.insert(port_id, lease_id);
        Ok(lease)
    }

    /// Validates that `lease_id` belongs to `actor_id`, is still active, has not expired
    /// at `now_tick`, and matches `current_rev`, without consuming the lease yet.
    pub fn verify(
        &mut self,
        lease_id: u64,
        actor_id: &str,
        current_rev: u64,
        now_tick: u64,
    ) -> Result<PortLease, LeaseRejectReason> {
        if self.disconnected_leases.contains(&lease_id) {
            return Err(LeaseRejectReason::Disconnected);
        }
        let Some(lease) = self.leases.get_mut(&lease_id) else {
            return Err(LeaseRejectReason::UnknownLease);
        };
        if lease.actor_id != actor_id {
            return Err(LeaseRejectReason::UnknownLease);
        }
        if lease.expires_tick <= now_tick {
            let port_id = lease.port_id.clone();
            lease.active = false;
            if self.active_by_port.get(&port_id) == Some(&lease_id) {
                self.active_by_port.remove(&port_id);
            }
            return Err(LeaseRejectReason::LeaseExpired);
        }
        if !lease.active {
            return Err(LeaseRejectReason::UnknownLease);
        }
        if lease.expected_rev != current_rev {
            return Err(LeaseRejectReason::RevisionMismatch);
        }
        Ok(lease.clone())
    }

    /// Verifies an active lease against `actor_id`, `current_rev`, and `now_tick`,
    /// consuming (deactivating) the lease on commit or releasing it on revision/expiry failure.
    pub fn verify_and_commit(
        &mut self,
        lease_id: u64,
        actor_id: &str,
        current_rev: u64,
        now_tick: u64,
    ) -> Result<PortLease, LeaseRejectReason> {
        match self.verify(lease_id, actor_id, current_rev, now_tick) {
            Ok(_) => {}
            Err(LeaseRejectReason::RevisionMismatch) => {
                let _ = self.release(lease_id);
                return Err(LeaseRejectReason::RevisionMismatch);
            }
            Err(err) => return Err(err),
        }

        let Some(lease) = self.leases.get_mut(&lease_id) else {
            return Err(LeaseRejectReason::UnknownLease);
        };
        let port_id = lease.port_id.clone();
        lease.active = false;
        let committed = lease.clone();
        if self.active_by_port.get(&port_id) == Some(&lease_id) {
            self.active_by_port.remove(&port_id);
        }
        Ok(committed)
    }

    /// Releases an existing lease by `lease_id`.
    pub fn release(&mut self, lease_id: u64) -> Result<PortLease, LeaseRejectReason> {
        let Some(lease) = self.leases.get_mut(&lease_id) else {
            return Err(LeaseRejectReason::UnknownLease);
        };
        let port_id = lease.port_id.clone();
        lease.active = false;
        let released = lease.clone();
        if self.active_by_port.get(&port_id) == Some(&lease_id) {
            self.active_by_port.remove(&port_id);
        }
        Ok(released)
    }

    /// Revokes all active leases held by `actor_id` when the actor disconnects.
    /// Any subsequent commit attempt on those leases will fail with `Disconnected`.
    pub fn revoke_actor_on_disconnect(&mut self, actor_id: &str) -> Vec<PortLease> {
        let ids: Vec<u64> = self
            .leases
            .iter()
            .filter(|(_, lease)| lease.active && lease.actor_id == actor_id)
            .map(|(&id, _)| id)
            .collect();

        let mut revoked = Vec::with_capacity(ids.len());
        for id in ids {
            if let Some(lease) = self.leases.get_mut(&id) {
                lease.active = false;
                let port_id = lease.port_id.clone();
                if self.active_by_port.get(&port_id) == Some(&id) {
                    self.active_by_port.remove(&port_id);
                }
                self.disconnected_leases.insert(id);
                revoked.push(lease.clone());
            }
        }
        revoked
    }

    /// Deactivates and returns all active leases with `expires_tick <= now_tick`.
    pub fn purge_expired(&mut self, now_tick: u64) -> Vec<PortLease> {
        let ids: Vec<u64> = self
            .leases
            .iter()
            .filter(|(_, lease)| lease.active && lease.expires_tick <= now_tick)
            .map(|(&id, _)| id)
            .collect();

        let mut expired = Vec::with_capacity(ids.len());
        for id in ids {
            if let Some(lease) = self.leases.get_mut(&id) {
                lease.active = false;
                let port_id = lease.port_id.clone();
                if self.active_by_port.get(&port_id) == Some(&id) {
                    self.active_by_port.remove(&port_id);
                }
                expired.push(lease.clone());
            }
        }
        expired
    }

    /// Looks up a lease by `lease_id` (active or inactive).
    pub fn get(&self, lease_id: u64) -> Option<&PortLease> {
        self.leases.get(&lease_id)
    }

    /// Returns the currently active, non-expired lease on `port_id` at `now_tick`, if any.
    pub fn active_lease_for_port(&self, port_id: &str, now_tick: u64) -> Option<&PortLease> {
        let &lease_id = self.active_by_port.get(port_id)?;
        self.leases
            .get(&lease_id)
            .filter(|l| l.active && l.expires_tick > now_tick)
    }

    /// Returns the number of currently active port leases.
    pub fn active_count(&self) -> usize {
        self.active_by_port.len()
    }
}
