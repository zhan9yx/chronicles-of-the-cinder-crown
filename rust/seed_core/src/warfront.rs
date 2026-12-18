//! Warfront supply planning, conserved garrison/caravan/refugee population pools,
//! starvation retreat hysteresis, deterministic border claim arbitration, and
//! idempotent double-march settlement (M3 Wave 306 Seat 306B).

use crate::factions::{DiplomacyStance, PolityState, TerritorialClaim};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Errors produced by warfront pool transfers, conservation audits, or march settlement.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum WarfrontError {
    #[error("identifier cannot be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("insufficient pool '{pool}': requested {requested}, available {available}")]
    InsufficientPool {
        pool: &'static str,
        requested: u64,
        available: u64,
    },
    #[error("population conservation violated: expected total {expected}, actual total {actual}")]
    ConservationViolation { expected: u64, actual: u64 },
}

/// Strictly conserved integer population pools across a warfront region.
///
/// Every unit moving between `garrison`, `caravan`, `refugee`, and `casualty`
/// preserves `total() == garrison + caravan + refugee + casualty`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct PopulationPools {
    pub garrison: u64,
    pub caravan: u64,
    pub refugee: u64,
    pub casualty: u64,
}

impl PopulationPools {
    /// Create a conserved population pool snapshot.
    pub fn new(garrison: u64, caravan: u64, refugee: u64, casualty: u64) -> Self {
        Self {
            garrison,
            caravan,
            refugee,
            casualty,
        }
    }

    /// Total conserved headcount across all pools.
    pub fn total(&self) -> u64 {
        self.garrison
            .saturating_add(self.caravan)
            .saturating_add(self.refugee)
            .saturating_add(self.casualty)
    }

    /// Verify that total headcount equals `expected_total`.
    pub fn verify_conservation(&self, expected_total: u64) -> Result<(), WarfrontError> {
        let actual = self.total();
        if actual != expected_total {
            return Err(WarfrontError::ConservationViolation {
                expected: expected_total,
                actual,
            });
        }
        Ok(())
    }

    /// Move `units` from `garrison` to `caravan` with strict conservation.
    pub fn transfer_garrison_to_caravan(&mut self, units: u64) -> Result<(), WarfrontError> {
        if self.garrison < units {
            return Err(WarfrontError::InsufficientPool {
                pool: "garrison",
                requested: units,
                available: self.garrison,
            });
        }
        self.garrison -= units;
        self.caravan = self.caravan.saturating_add(units);
        Ok(())
    }

    /// Move `units` from `garrison` to `refugee` (e.g. ordered retreat / demobilization).
    pub fn transfer_garrison_to_refugee(&mut self, units: u64) -> Result<(), WarfrontError> {
        if self.garrison < units {
            return Err(WarfrontError::InsufficientPool {
                pool: "garrison",
                requested: units,
                available: self.garrison,
            });
        }
        self.garrison -= units;
        self.refugee = self.refugee.saturating_add(units);
        Ok(())
    }

    /// Move `units` from `caravan` to `refugee` (e.g. disrupted trade convoy).
    pub fn transfer_caravan_to_refugee(&mut self, units: u64) -> Result<(), WarfrontError> {
        if self.caravan < units {
            return Err(WarfrontError::InsufficientPool {
                pool: "caravan",
                requested: units,
                available: self.caravan,
            });
        }
        self.caravan -= units;
        self.refugee = self.refugee.saturating_add(units);
        Ok(())
    }

    /// Reintegrate `units` from `refugee` back into `caravan` during peace recovery.
    pub fn transfer_refugee_to_caravan(&mut self, units: u64) -> Result<(), WarfrontError> {
        if self.refugee < units {
            return Err(WarfrontError::InsufficientPool {
                pool: "refugee",
                requested: units,
                available: self.refugee,
            });
        }
        self.refugee -= units;
        self.caravan = self.caravan.saturating_add(units);
        Ok(())
    }

    /// Record `units` of garrison casualties with strict conservation.
    pub fn record_garrison_casualties(&mut self, units: u64) -> Result<(), WarfrontError> {
        if self.garrison < units {
            return Err(WarfrontError::InsufficientPool {
                pool: "garrison",
                requested: units,
                available: self.garrison,
            });
        }
        self.garrison -= units;
        self.casualty = self.casualty.saturating_add(units);
        Ok(())
    }
}

/// Supply state for a warfront region, separating retreat vs advance thresholds.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SupplyState {
    /// On-hand supply already stored in the region.
    pub available_supply: u64,
    /// Supply arriving via active caravans, settled BEFORE troop allocation.
    pub caravan_in_transit: u64,
    /// Critical threshold below which garrison must execute a starvation retreat.
    pub critical_retreat_threshold: u64,
    /// Minimum supply required to authorize offensive march orders (`> critical_retreat_threshold`).
    pub advance_min_supply: u64,
    /// Supply consumed per garrison unit per cycle.
    pub consumption_per_garrison: u64,
}

impl SupplyState {
    /// Effective supply after settling in-transit caravan deliveries first.
    pub fn effective_supply_after_transport(&self) -> u64 {
        self.available_supply
            .saturating_add(self.caravan_in_transit)
    }
}

/// Region context passed into `plan_front`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WarfrontRegion {
    pub region_id: String,
    pub cycle_id: u64,
    pub fallback_tile_id: String,
    pub contested_tiles: Vec<String>,
    pub pools: PopulationPools,
}

/// Kind of tactical front order emitted by `plan_front`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum FrontOrderKind {
    /// Settle in-transit caravan supply before force allocation.
    SettleCaravanSupply,
    /// Advance/march onto a contested tile backed by a winning territorial claim.
    MarchCapture,
    /// Hold current perimeter when supply is between retreat and advance hysteresis thresholds.
    HoldLine,
    /// Ordered withdrawal when supply drops below `critical_retreat_threshold`.
    StarvationRetreat,
    /// Restore supply lines and demobilize refugees during Peace / Truce.
    PeaceSupplyRecovery,
}

/// Individual deterministic warfront order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FrontOrder {
    pub order_id: String,
    pub polity_id: String,
    pub region_id: String,
    pub cycle_id: u64,
    pub tile_id: String,
    pub kind: FrontOrderKind,
    pub committed_units: u64,
    pub supply_allocated: u64,
}

/// Complete ordered plan returned by `plan_front(polity, region, supply, claims) -> Orders`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Orders {
    pub polity_id: String,
    pub region_id: String,
    pub cycle_id: u64,
    pub settled_supply: u64,
    pub starvation_retreat_triggered: bool,
    pub orders: Vec<FrontOrder>,
    pub projected_pools: PopulationPools,
}

/// Resolve competing territorial claims deterministically per tile regardless of input order.
pub fn resolve_border_claims(claims: &[TerritorialClaim]) -> BTreeMap<String, TerritorialClaim> {
    let mut sorted: Vec<TerritorialClaim> = claims.to_vec();
    sorted.sort_by(TerritorialClaim::cmp_deterministic);

    let mut winners: BTreeMap<String, TerritorialClaim> = BTreeMap::new();
    for claim in sorted {
        winners.entry(claim.tile_id.clone()).or_insert(claim);
    }
    winners
}

/// Blueprint §3.4 `306B` entrypoint: `plan_front(polity, region, supply, claims) -> Orders`.
///
/// Enforces:
/// 1. Transport settlement precedes troop allocation.
/// 2. Starvation retreat when effective supply falls below `critical_retreat_threshold`.
/// 3. Advance vs retreat hysteresis (`advance_min_supply > critical_retreat_threshold`).
/// 4. Strict integer conservation across `garrison`, `caravan`, `refugee`, and `casualty`.
/// 5. Deterministic border claim ordering independent of input claim slice order.
pub fn plan_front(
    polity: &PolityState,
    region: &WarfrontRegion,
    supply: &SupplyState,
    claims: &[TerritorialClaim],
) -> Orders {
    let mut orders = Vec::new();
    let mut projected_pools = region.pools;

    // Step 1: Settle caravan supply before force allocation.
    let settled_supply = supply.effective_supply_after_transport();
    if supply.caravan_in_transit > 0 {
        orders.push(FrontOrder {
            order_id: format!(
                "ord:{}:{}:{}:caravan",
                polity.polity_id, region.region_id, region.cycle_id
            ),
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            tile_id: region.fallback_tile_id.clone(),
            kind: FrontOrderKind::SettleCaravanSupply,
            committed_units: projected_pools.caravan,
            supply_allocated: supply.caravan_in_transit,
        });
    }

    // Step 2: Peace / Truce restores supply and reintegrates displaced refugees into caravans.
    if matches!(polity.stance, DiplomacyStance::Peace | DiplomacyStance::Truce) {
        let reintegrate = projected_pools.refugee / 2;
        if reintegrate > 0 {
            let _ = projected_pools.transfer_refugee_to_caravan(reintegrate);
        }
        orders.push(FrontOrder {
            order_id: format!(
                "ord:{}:{}:{}:peace_recovery",
                polity.polity_id, region.region_id, region.cycle_id
            ),
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            tile_id: region.fallback_tile_id.clone(),
            kind: FrontOrderKind::PeaceSupplyRecovery,
            committed_units: reintegrate,
            supply_allocated: settled_supply,
        });
        return Orders {
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            settled_supply,
            starvation_retreat_triggered: false,
            orders,
            projected_pools,
        };
    }

    // Step 3: Starvation retreat rule — when supply drops below critical threshold,
    // garrison executes an ordered retreat rather than fighting indefinitely at zero supply.
    let required_upkeep = projected_pools
        .garrison
        .saturating_mul(supply.consumption_per_garrison);
    let starving = settled_supply < supply.critical_retreat_threshold
        || (projected_pools.garrison > 0 && settled_supply == 0);

    if starving {
        // Ordered retreat moves half of garrison (at least 1 if non-zero) to fallback/refugee pool.
        let withdraw_units = if projected_pools.garrison == 0 {
            0
        } else {
            (projected_pools.garrison / 2).max(1)
        };
        if withdraw_units > 0 {
            let _ = projected_pools.transfer_garrison_to_refugee(withdraw_units);
        }
        orders.push(FrontOrder {
            order_id: format!(
                "ord:{}:{}:{}:starvation_retreat",
                polity.polity_id, region.region_id, region.cycle_id
            ),
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            tile_id: region.fallback_tile_id.clone(),
            kind: FrontOrderKind::StarvationRetreat,
            committed_units: withdraw_units,
            supply_allocated: settled_supply,
        });
        return Orders {
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            settled_supply,
            starvation_retreat_triggered: true,
            orders,
            projected_pools,
        };
    }

    // Step 4: Hysteresis hold zone — between critical_retreat_threshold and advance_min_supply.
    if settled_supply < supply.advance_min_supply || settled_supply < required_upkeep {
        orders.push(FrontOrder {
            order_id: format!(
                "ord:{}:{}:{}:hold",
                polity.polity_id, region.region_id, region.cycle_id
            ),
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            tile_id: region.fallback_tile_id.clone(),
            kind: FrontOrderKind::HoldLine,
            committed_units: projected_pools.garrison,
            supply_allocated: settled_supply.min(required_upkeep),
        });
        return Orders {
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            settled_supply,
            starvation_retreat_triggered: false,
            orders,
            projected_pools,
        };
    }

    // Step 5: Offensive march orders for tiles where this polity holds the winning claim.
    let winning_claims = resolve_border_claims(claims);
    let mut eligible_tiles: Vec<String> = region
        .contested_tiles
        .iter()
        .filter(|tile_id| {
            winning_claims
                .get(*tile_id)
                .map(|c| c.claimant_polity_id == polity.polity_id && c.region_id == region.region_id)
                .unwrap_or(false)
        })
        .cloned()
        .collect();
    eligible_tiles.sort();
    eligible_tiles.dedup();

    if eligible_tiles.is_empty() || projected_pools.garrison == 0 {
        orders.push(FrontOrder {
            order_id: format!(
                "ord:{}:{}:{}:hold_idle",
                polity.polity_id, region.region_id, region.cycle_id
            ),
            polity_id: polity.polity_id.clone(),
            region_id: region.region_id.clone(),
            cycle_id: region.cycle_id,
            tile_id: region.fallback_tile_id.clone(),
            kind: FrontOrderKind::HoldLine,
            committed_units: projected_pools.garrison,
            supply_allocated: settled_supply.min(required_upkeep),
        });
    } else {
        let target_count = eligible_tiles.len() as u64;
        let units_per_tile = (projected_pools.garrison / target_count).max(1);
        let supply_per_tile = settled_supply / target_count;
        let mut remaining_garrison = projected_pools.garrison;

        for tile_id in eligible_tiles {
            if remaining_garrison == 0 {
                break;
            }
            let committed = units_per_tile.min(remaining_garrison);
            remaining_garrison = remaining_garrison.saturating_sub(committed);
            orders.push(FrontOrder {
                order_id: format!(
                    "ord:{}:{}:{}:march:{}",
                    polity.polity_id, region.region_id, region.cycle_id, tile_id
                ),
                polity_id: polity.polity_id.clone(),
                region_id: region.region_id.clone(),
                cycle_id: region.cycle_id,
                tile_id,
                kind: FrontOrderKind::MarchCapture,
                committed_units: committed,
                supply_allocated: supply_per_tile,
            });
        }
    }

    Orders {
        polity_id: polity.polity_id.clone(),
        region_id: region.region_id.clone(),
        cycle_id: region.cycle_id,
        settled_supply,
        starvation_retreat_triggered: false,
        orders,
        projected_pools,
    }
}

/// Replayable warfront march/capture transaction (Blueprint §3.4 `WarfrontTransaction`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WarfrontTransaction {
    pub tx_id: String,
    pub cycle_id: u64,
    pub region_id: String,
    pub tile_id: String,
    pub polity_id: String,
    pub committed_garrison: u64,
    pub casualties: u64,
    pub displaced_refugees: u64,
}

/// Deterministic outcome of settling a `WarfrontTransaction`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MarchSettlement {
    pub tx_id: String,
    pub cycle_id: u64,
    pub tile_id: String,
    pub polity_id: String,
    pub settled: bool,
    pub was_duplicate: bool,
    pub applied_casualties: u64,
    pub applied_refugees: u64,
}

/// Idempotent warfront transaction ledger guaranteeing double-march on the same
/// `(cycle_id, tile_id)` settles strictly once and preserves population conservation.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct WarfrontLedger {
    settled_by_cycle_tile: BTreeMap<(u64, String), MarchSettlement>,
    settlement_log: Vec<MarchSettlement>,
}

impl WarfrontLedger {
    /// Create a fresh warfront transaction ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Settle a march/capture transaction idempotently per `(cycle_id, tile_id)`.
    ///
    /// If a march on `(tx.cycle_id, tx.tile_id)` has already settled, this is a
    /// strict no-op (`settled: false, was_duplicate: true`) with zero mutation to `pools`.
    pub fn settle_march(
        &mut self,
        tx: &WarfrontTransaction,
        pools: &mut PopulationPools,
    ) -> Result<MarchSettlement, WarfrontError> {
        if tx.tx_id.trim().is_empty() {
            return Err(WarfrontError::EmptyIdentifier("tx_id"));
        }
        if tx.tile_id.trim().is_empty() {
            return Err(WarfrontError::EmptyIdentifier("tile_id"));
        }
        if tx.polity_id.trim().is_empty() {
            return Err(WarfrontError::EmptyIdentifier("polity_id"));
        }

        let key = (tx.cycle_id, tx.tile_id.clone());
        if self.settled_by_cycle_tile.contains_key(&key) {
            return Ok(MarchSettlement {
                tx_id: tx.tx_id.clone(),
                cycle_id: tx.cycle_id,
                tile_id: tx.tile_id.clone(),
                polity_id: tx.polity_id.clone(),
                settled: false,
                was_duplicate: true,
                applied_casualties: 0,
                applied_refugees: 0,
            });
        }

        let total_before = pools.total();
        let needed = tx.casualties.saturating_add(tx.displaced_refugees);
        if pools.garrison < needed {
            return Err(WarfrontError::InsufficientPool {
                pool: "garrison",
                requested: needed,
                available: pools.garrison,
            });
        }

        if tx.casualties > 0 {
            pools.record_garrison_casualties(tx.casualties)?;
        }
        if tx.displaced_refugees > 0 {
            pools.transfer_garrison_to_refugee(tx.displaced_refugees)?;
        }
        pools.verify_conservation(total_before)?;

        let settlement = MarchSettlement {
            tx_id: tx.tx_id.clone(),
            cycle_id: tx.cycle_id,
            tile_id: tx.tile_id.clone(),
            polity_id: tx.polity_id.clone(),
            settled: true,
            was_duplicate: false,
            applied_casualties: tx.casualties,
            applied_refugees: tx.displaced_refugees,
        };
        self.settled_by_cycle_tile.insert(key, settlement.clone());
        self.settlement_log.push(settlement.clone());
        Ok(settlement)
    }

    /// Number of unique `(cycle_id, tile_id)` marches settled.
    pub fn settled_count(&self) -> usize {
        self.settled_by_cycle_tile.len()
    }

    /// Read-only settlement history.
    pub fn settlement_log(&self) -> &[MarchSettlement] {
        &self.settlement_log
    }
}
