//! Scene-level enforcement tying 20-class `AtomicPortKind`, `LeaseTable`, and
//! `ContainerInventory` into a 2-phase reserve -> verify -> commit/release flow
//! for M3 Wave 302 (Seat 302A).
//!
//! Deterministic tick-driven implementation with explicit error returns.

use crate::atomic::AtomicPortKind;
use crate::inventory::{ContainerInventory, ItemLot, Transfer};
use crate::leases::{LeaseRejectReason, LeaseTable, PortLease};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Physical posture of an actor at the moment of commit verification.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ActorPosture {
    Standing,
    Crouching,
    Seated,
    Resting,
    Prone,
    Stunned,
}

impl ActorPosture {
    /// Returns true if the actor is in a posture capable of manipulating items on a port.
    pub fn allows_item_transfer(&self) -> bool {
        matches!(self, Self::Standing | Self::Crouching)
    }
}

/// Direction of an atomic inventory transfer across a leased port.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum TransferDirection {
    HarvestPortToActor,
    PlaceActorToPort,
}

/// Re-verification snapshot evaluated atomically at commit time.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct CommitContext {
    pub distance_m: f32,
    pub max_reach_m: f32,
    pub sweep_clear: bool,
    pub posture: ActorPosture,
}

impl CommitContext {
    /// Convenience constructor for a valid standing actor within reach and clear sweep.
    pub fn clear_standing(distance_m: f32, max_reach_m: f32) -> Self {
        Self {
            distance_m,
            max_reach_m,
            sweep_clear: true,
            posture: ActorPosture::Standing,
        }
    }
}

/// A registered port inside `AtomicScene`, pairing its canonical `AtomicPortKind`
/// with its authoritative `ContainerInventory`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ScenePort {
    pub port_id: String,
    pub kind: AtomicPortKind,
    pub inventory: ContainerInventory,
}

impl ScenePort {
    /// Creates a new scene port with explicit slot and weight limits.
    pub fn new(
        port_id: impl Into<String>,
        kind: AtomicPortKind,
        max_slots: usize,
        max_weight_g: u64,
    ) -> Self {
        let port_id = port_id.into();
        let inventory = ContainerInventory::new(port_id.clone(), max_slots, max_weight_g);
        Self {
            port_id,
            kind,
            inventory,
        }
    }
}

/// Unified scene coordinator enforcing 2-phase port leases, geometric/posture checks,
/// seat/rest placement bans, and conserved inventory transfers.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct AtomicScene {
    ports: BTreeMap<String, ScenePort>,
    actors: BTreeMap<String, ContainerInventory>,
    leases: LeaseTable,
}

impl AtomicScene {
    /// Creates an empty `AtomicScene`.
    pub fn new() -> Self {
        Self {
            ports: BTreeMap::new(),
            actors: BTreeMap::new(),
            leases: LeaseTable::new(),
        }
    }

    /// Registers a port in the scene.
    pub fn register_port(
        &mut self,
        port_id: impl Into<String>,
        kind: AtomicPortKind,
        max_slots: usize,
        max_weight_g: u64,
    ) -> Result<(), LeaseRejectReason> {
        let port_id = port_id.into();
        if port_id.trim().is_empty() {
            return Err(LeaseRejectReason::UnknownPort);
        }
        self.ports.insert(
            port_id.clone(),
            ScenePort::new(port_id, kind, max_slots, max_weight_g),
        );
        Ok(())
    }

    /// Registers an actor inventory container in the scene.
    pub fn register_actor(
        &mut self,
        actor_id: impl Into<String>,
        max_slots: usize,
        max_weight_g: u64,
    ) -> Result<(), LeaseRejectReason> {
        let actor_id = actor_id.into();
        if actor_id.trim().is_empty() {
            return Err(LeaseRejectReason::Disconnected);
        }
        self.actors.insert(
            actor_id.clone(),
            ContainerInventory::new(actor_id, max_slots, max_weight_g),
        );
        Ok(())
    }

    /// Seeds an initial item lot into a port (rejects `seat` / `rest` anchors).
    pub fn seed_port_lot(&mut self, port_id: &str, lot: ItemLot) -> Result<(), LeaseRejectReason> {
        let Some(port) = self.ports.get_mut(port_id) else {
            return Err(LeaseRejectReason::UnknownPort);
        };
        if port.kind.is_seat_or_rest_anchor() {
            return Err(LeaseRejectReason::SeatAnchorForbidsItem);
        }
        port.inventory.insert_lot(lot)
    }

    /// Seeds an initial item lot into an actor inventory.
    pub fn seed_actor_lot(&mut self, actor_id: &str, lot: ItemLot) -> Result<(), LeaseRejectReason> {
        let Some(inv) = self.actors.get_mut(actor_id) else {
            return Err(LeaseRejectReason::Disconnected);
        };
        inv.insert_lot(lot)
    }

    /// Returns an immutable reference to a registered port.
    pub fn port(&self, port_id: &str) -> Option<&ScenePort> {
        self.ports.get(port_id)
    }

    /// Returns the current revision number of a registered port.
    pub fn port_rev(&self, port_id: &str) -> Option<u64> {
        self.ports.get(port_id).map(|p| p.inventory.rev)
    }

    /// Returns an immutable reference to an actor's inventory.
    pub fn actor_inventory(&self, actor_id: &str) -> Option<&ContainerInventory> {
        self.actors.get(actor_id)
    }

    /// Immutable access to the underlying `LeaseTable`.
    pub fn leases(&self) -> &LeaseTable {
        &self.leases
    }

    /// Phase 1: reserves an exclusive lease on `port_id` for `actor_id` bound to `rev`.
    /// Rejects unknown ports, revision mismatches, expired TTLs, or already-leased ports.
    pub fn reserve(
        &mut self,
        port_id: &str,
        actor_id: &str,
        rev: u64,
        expires_tick: u64,
        now_tick: u64,
    ) -> Result<PortLease, LeaseRejectReason> {
        let Some(port) = self.ports.get(port_id) else {
            return Err(LeaseRejectReason::UnknownPort);
        };
        if !self.actors.contains_key(actor_id) {
            return Err(LeaseRejectReason::Disconnected);
        }
        if port.inventory.rev != rev {
            return Err(LeaseRejectReason::RevisionMismatch);
        }
        self.leases
            .reserve(port_id, actor_id, rev, expires_tick, now_tick)
    }

    /// Phase 2: re-verifies lease validity, revision, port placement rules, range,
    /// sweep clearance, posture, capacity, and weight, then atomically commits the
    /// transfer (producing `Transfer`) or releases the lease on any failure.
    #[allow(clippy::too_many_arguments)]
    pub fn commit(
        &mut self,
        lease_id: u64,
        actor_id: &str,
        lot_id: &str,
        qty: u64,
        direction: TransferDirection,
        ctx: CommitContext,
        now_tick: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        let lease_port_id = match self.leases.get(lease_id) {
            Some(l) => l.port_id.clone(),
            None => return Err(LeaseRejectReason::UnknownLease),
        };

        let current_rev = match self.ports.get(&lease_port_id) {
            Some(port) => port.inventory.rev,
            None => {
                let _ = self.leases.release(lease_id);
                return Err(LeaseRejectReason::UnknownPort);
            }
        };

        // Step 1: verify lease active, actor ownership, not disconnected, not expired, rev matches.
        if let Err(err) = self.leases.verify(lease_id, actor_id, current_rev, now_tick) {
            if err == LeaseRejectReason::RevisionMismatch {
                let _ = self.leases.release(lease_id);
            }
            return Err(err);
        }

        // Step 2: check port kind policy (explicitly reject item placement on seat/rest anchors).
        let port_kind = match self.ports.get(&lease_port_id) {
            Some(port) => port.kind.clone(),
            None => {
                let _ = self.leases.release(lease_id);
                return Err(LeaseRejectReason::UnknownPort);
            }
        };
        match direction {
            TransferDirection::PlaceActorToPort => {
                if port_kind.forbids_item_placement() {
                    let _ = self.leases.release(lease_id);
                    return Err(LeaseRejectReason::SeatAnchorForbidsItem);
                }
            }
            TransferDirection::HarvestPortToActor => {
                if !port_kind.supports_harvest() {
                    let _ = self.leases.release(lease_id);
                    return Err(LeaseRejectReason::InsufficientStock);
                }
            }
        }

        // Step 3: re-verify range, sweep clearance, and posture.
        if !ctx.distance_m.is_finite()
            || !ctx.max_reach_m.is_finite()
            || ctx.distance_m < 0.0
            || ctx.max_reach_m < 0.0
            || ctx.distance_m > ctx.max_reach_m
        {
            let _ = self.leases.release(lease_id);
            return Err(LeaseRejectReason::OutOfRange);
        }
        if !ctx.sweep_clear {
            let _ = self.leases.release(lease_id);
            return Err(LeaseRejectReason::SweepBlocked);
        }
        if !ctx.posture.allows_item_transfer() {
            let _ = self.leases.release(lease_id);
            return Err(LeaseRejectReason::BadPosture);
        }

        // Step 4: execute atomic inventory transfer with capacity/weight/stock checks.
        let (Some(port), Some(actor_inv)) = (
            self.ports.get_mut(&lease_port_id),
            self.actors.get_mut(actor_id),
        ) else {
            let _ = self.leases.release(lease_id);
            return Err(LeaseRejectReason::UnknownPort);
        };

        let transfer_res = match direction {
            TransferDirection::HarvestPortToActor => ContainerInventory::harvest_port_to_actor(
                &mut port.inventory,
                actor_inv,
                lot_id,
                qty,
                reason,
            ),
            TransferDirection::PlaceActorToPort => ContainerInventory::place_actor_to_port(
                actor_inv,
                &mut port.inventory,
                lot_id,
                qty,
                reason,
            ),
        };

        match transfer_res {
            Ok(mut transfer) => {
                // Report the post-transfer port revision in the domain handoff record.
                transfer.rev = port.inventory.rev;
                let _ = self
                    .leases
                    .verify_and_commit(lease_id, actor_id, current_rev, now_tick);
                Ok(transfer)
            }
            Err(err) => {
                let _ = self.leases.release(lease_id);
                Err(err)
            }
        }
    }

    /// Convenience helper for 2-phase commit harvesting from port -> actor.
    #[allow(clippy::too_many_arguments)]
    pub fn commit_harvest(
        &mut self,
        lease_id: u64,
        actor_id: &str,
        lot_id: &str,
        qty: u64,
        ctx: CommitContext,
        now_tick: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        self.commit(
            lease_id,
            actor_id,
            lot_id,
            qty,
            TransferDirection::HarvestPortToActor,
            ctx,
            now_tick,
            reason,
        )
    }

    /// Convenience helper for 2-phase commit placing from actor -> port.
    #[allow(clippy::too_many_arguments)]
    pub fn commit_place(
        &mut self,
        lease_id: u64,
        actor_id: &str,
        lot_id: &str,
        qty: u64,
        ctx: CommitContext,
        now_tick: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        self.commit(
            lease_id,
            actor_id,
            lot_id,
            qty,
            TransferDirection::PlaceActorToPort,
            ctx,
            now_tick,
            reason,
        )
    }

    /// Explicitly releases a lease without mutating inventory.
    pub fn release(&mut self, lease_id: u64) -> Result<PortLease, LeaseRejectReason> {
        self.leases.release(lease_id)
    }

    /// Revokes all active leases held by `actor_id` on disconnect.
    pub fn disconnect_actor(&mut self, actor_id: &str) -> Vec<PortLease> {
        self.leases.revoke_actor_on_disconnect(actor_id)
    }

    /// Purges all leases expired at or before `now_tick`.
    pub fn purge_expired(&mut self, now_tick: u64) -> Vec<PortLease> {
        self.leases.purge_expired(now_tick)
    }

    /// Total conserved quantity of `lot_id` across all ports and all actors in the scene.
    pub fn total_conserved_qty(&self, lot_id: &str) -> u64 {
        let port_qty = self
            .ports
            .values()
            .fold(0u64, |acc, p| acc.saturating_add(p.inventory.qty_of(lot_id)));
        let actor_qty = self
            .actors
            .values()
            .fold(0u64, |acc, a| acc.saturating_add(a.qty_of(lot_id)));
        port_qty.saturating_add(actor_qty)
    }
}
