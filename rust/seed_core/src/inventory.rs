//! Deterministic container inventory, atomic reserve/commit/rollback, and
//! strict mass/quantity conservation for M3 Wave 302 (Seat 302A).
//!
//! Deterministic tick-driven implementation with explicit error returns.

use crate::leases::LeaseRejectReason;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Exact Blueprint §3.4 domain handoff record emitted on every committed inventory transfer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Transfer {
    pub lot: String,
    pub qty: u64,
    pub from: String,
    pub to: String,
    pub reason: String,
    pub rev: u64,
}

/// A discrete stackable item lot stored inside a `ContainerInventory`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ItemLot {
    pub lot_id: String,
    pub item_id: String,
    pub qty: u64,
    pub unit_weight_g: u64,
    pub quality_01: f32,
}

impl ItemLot {
    /// Creates a new `ItemLot` with `quality_01` clamped into `0.0..=1.0`.
    pub fn new(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        qty: u64,
        unit_weight_g: u64,
        quality_01: f32,
    ) -> Self {
        let clamped_quality = if quality_01.is_finite() {
            quality_01.clamp(0.0, 1.0)
        } else {
            0.0
        };
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            qty,
            unit_weight_g,
            quality_01: clamped_quality,
        }
    }

    /// Total mass of this lot in grams.
    pub fn total_weight_g(&self) -> u64 {
        self.qty.saturating_mul(self.unit_weight_g)
    }
}

/// Pending outbound reservation against a lot in `ContainerInventory`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LotReservation {
    pub reservation_id: u64,
    pub lot_id: String,
    pub qty: u64,
    pub actor_id: String,
}

/// Deterministic container enforcing slot capacity, weight limits, monotonic revisions,
/// and 2-phase reserve/commit/rollback with zero duplication.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ContainerInventory {
    pub container_id: String,
    pub max_slots: usize,
    pub max_weight_g: u64,
    pub rev: u64,
    lots: BTreeMap<String, ItemLot>,
    reservations: BTreeMap<u64, LotReservation>,
    next_reservation_id: u64,
}

impl ContainerInventory {
    /// Creates an empty container with explicit slot and weight ceilings.
    pub fn new(container_id: impl Into<String>, max_slots: usize, max_weight_g: u64) -> Self {
        Self {
            container_id: container_id.into(),
            max_slots,
            max_weight_g,
            rev: 1,
            lots: BTreeMap::new(),
            reservations: BTreeMap::new(),
            next_reservation_id: 1,
        }
    }

    /// Returns an immutable reference to a lot by `lot_id`.
    pub fn lot(&self, lot_id: &str) -> Option<&ItemLot> {
        self.lots.get(lot_id)
    }

    /// Returns all stored lots in deterministic `lot_id` order.
    pub fn lots(&self) -> &BTreeMap<String, ItemLot> {
        &self.lots
    }

    /// Number of occupied slots.
    pub fn slot_count(&self) -> usize {
        self.lots.len()
    }

    /// Total weight in grams across all lots in this container.
    pub fn total_weight_g(&self) -> u64 {
        self.lots
            .values()
            .fold(0u64, |acc, lot| acc.saturating_add(lot.total_weight_g()))
    }

    /// Total item quantity across all lots in this container.
    pub fn total_qty(&self) -> u64 {
        self.lots
            .values()
            .fold(0u64, |acc, lot| acc.saturating_add(lot.qty))
    }

    /// Quantity of a specific `lot_id` currently stored.
    pub fn qty_of(&self, lot_id: &str) -> u64 {
        self.lots.get(lot_id).map(|l| l.qty).unwrap_or(0)
    }

    /// Quantity of `lot_id` currently held by pending reservations.
    pub fn reserved_qty(&self, lot_id: &str) -> u64 {
        self.reservations
            .values()
            .filter(|r| r.lot_id == lot_id)
            .fold(0u64, |acc, r| acc.saturating_add(r.qty))
    }

    /// Unreserved quantity of `lot_id` available for a new outbound transfer.
    pub fn available_qty(&self, lot_id: &str) -> u64 {
        self.qty_of(lot_id).saturating_sub(self.reserved_qty(lot_id))
    }

    /// Checks whether adding `qty` units of `lot_id` (`unit_weight_g` each) fits
    /// within this container's slot capacity and weight limit.
    pub fn can_accept(
        &self,
        lot_id: &str,
        qty: u64,
        unit_weight_g: u64,
    ) -> Result<(), LeaseRejectReason> {
        if qty == 0 {
            return Err(LeaseRejectReason::InsufficientStock);
        }
        let needs_new_slot = !self.lots.contains_key(lot_id);
        if needs_new_slot && self.lots.len() >= self.max_slots {
            return Err(LeaseRejectReason::CapacityExceeded);
        }
        let added_weight = qty
            .checked_mul(unit_weight_g)
            .ok_or(LeaseRejectReason::WeightExceeded)?;
        let projected_weight = self
            .total_weight_g()
            .checked_add(added_weight)
            .ok_or(LeaseRejectReason::WeightExceeded)?;
        if projected_weight > self.max_weight_g {
            return Err(LeaseRejectReason::WeightExceeded);
        }
        Ok(())
    }

    /// Inserts or merges an `ItemLot` into this container, enforcing slot and weight limits.
    pub fn insert_lot(&mut self, lot: ItemLot) -> Result<(), LeaseRejectReason> {
        self.can_accept(&lot.lot_id, lot.qty, lot.unit_weight_g)?;
        if let Some(existing) = self.lots.get_mut(&lot.lot_id) {
            existing.qty = existing.qty.saturating_add(lot.qty);
        } else {
            self.lots.insert(lot.lot_id.clone(), lot);
        }
        self.rev = self.rev.saturating_add(1);
        Ok(())
    }

    /// Reserves `qty` units of `lot_id` for atomic withdrawal.
    pub fn reserve_out(
        &mut self,
        lot_id: &str,
        qty: u64,
        actor_id: impl Into<String>,
    ) -> Result<u64, LeaseRejectReason> {
        if qty == 0 || self.available_qty(lot_id) < qty {
            return Err(LeaseRejectReason::InsufficientStock);
        }
        let reservation_id = self.next_reservation_id;
        self.next_reservation_id = self.next_reservation_id.saturating_add(1);
        self.reservations.insert(
            reservation_id,
            LotReservation {
                reservation_id,
                lot_id: lot_id.to_string(),
                qty,
                actor_id: actor_id.into(),
            },
        );
        Ok(reservation_id)
    }

    /// Rolls back a pending reservation without mutating stock or revision.
    pub fn rollback_reservation(&mut self, reservation_id: u64) -> bool {
        self.reservations.remove(&reservation_id).is_some()
    }

    /// Commits a pending outbound reservation, subtracting `qty` from the lot and
    /// advancing `rev`. Removes empty lots cleanly.
    pub fn commit_out(&mut self, reservation_id: u64) -> Result<ItemLot, LeaseRejectReason> {
        let Some(res) = self.reservations.remove(&reservation_id) else {
            return Err(LeaseRejectReason::UnknownLease);
        };
        let extracted = {
            let Some(lot) = self.lots.get_mut(&res.lot_id) else {
                return Err(LeaseRejectReason::InsufficientStock);
            };
            if lot.qty < res.qty {
                return Err(LeaseRejectReason::InsufficientStock);
            }
            lot.qty -= res.qty;
            ItemLot {
                lot_id: lot.lot_id.clone(),
                item_id: lot.item_id.clone(),
                qty: res.qty,
                unit_weight_g: lot.unit_weight_g,
                quality_01: lot.quality_01,
            }
        };
        if self.lots.get(&res.lot_id).map(|l| l.qty) == Some(0) {
            self.lots.remove(&res.lot_id);
        }
        self.rev = self.rev.saturating_add(1);
        Ok(extracted)
    }

    /// Atomically transfers `qty` units of `lot_id` from `from` to `to` with strict
    /// quantity conservation (zero duplication, zero loss on any failure).
    pub fn transfer_to(
        from: &mut ContainerInventory,
        to: &mut ContainerInventory,
        lot_id: &str,
        qty: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        if qty == 0 || from.available_qty(lot_id) < qty {
            return Err(LeaseRejectReason::InsufficientStock);
        }
        let unit_weight_g = match from.lot(lot_id) {
            Some(l) => l.unit_weight_g,
            None => return Err(LeaseRejectReason::InsufficientStock),
        };
        to.can_accept(lot_id, qty, unit_weight_g)?;

        let res_id = from.reserve_out(lot_id, qty, to.container_id.clone())?;
        let extracted = match from.commit_out(res_id) {
            Ok(lot) => lot,
            Err(err) => {
                from.rollback_reservation(res_id);
                return Err(err);
            }
        };

        if let Err(err) = to.insert_lot(extracted.clone()) {
            // Defensive rollback if destination ever rejected after precheck.
            let _ = from.insert_lot(extracted);
            return Err(err);
        }

        Ok(Transfer {
            lot: lot_id.to_string(),
            qty,
            from: from.container_id.clone(),
            to: to.container_id.clone(),
            reason: reason.into(),
            rev: from.rev,
        })
    }

    /// Harvests `qty` units of `lot_id` from a port container into an actor inventory.
    pub fn harvest_port_to_actor(
        port_inv: &mut ContainerInventory,
        actor_inv: &mut ContainerInventory,
        lot_id: &str,
        qty: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        Self::transfer_to(port_inv, actor_inv, lot_id, qty, reason)
    }

    /// Places `qty` units of `lot_id` from an actor inventory into a port container.
    pub fn place_actor_to_port(
        actor_inv: &mut ContainerInventory,
        port_inv: &mut ContainerInventory,
        lot_id: &str,
        qty: u64,
        reason: impl Into<String>,
    ) -> Result<Transfer, LeaseRejectReason> {
        Self::transfer_to(actor_inv, port_inv, lot_id, qty, reason)
    }
}
