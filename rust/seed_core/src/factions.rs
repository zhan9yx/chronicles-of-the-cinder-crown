//! Faction polity state, diplomacy & territorial claims, trade disruption,
//! requisition pressure, morale split, civil war & truce hysteresis, and
//! strict separation between private war contribution credits and public
//! polity territory ownership (M3 Wave 306 Seat 306B).

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Maximum permille value (1000 = 100.0%).
pub const MAX_PERMILLE: u32 = 1000;

/// Errors produced by faction diplomacy, hysteresis validation, or ledger operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum FactionError {
    #[error("identifier cannot be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("duplicate polity id '{0}'")]
    DuplicatePolity(String),
    #[error("unknown polity id '{0}'")]
    PolityNotFound(String),
    #[error("invalid hysteresis band for '{band}': enter ({enter}) must be strictly greater than exit ({exit})")]
    InvalidHysteresisBand {
        band: &'static str,
        enter: u32,
        exit: u32,
    },
    #[error("private contributor '{contributor_id}' cannot hold public polity territory tile '{tile_id}'")]
    PrivatePublicOwnershipViolation {
        contributor_id: String,
        tile_id: String,
    },
    #[error("unregistered polity '{0}' cannot own public territory")]
    UnregisteredPublicOwner(String),
}

/// Diplomatic stance of a polity, governed by hysteresis thresholds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum DiplomacyStance {
    Peace,
    Truce,
    Hostile,
    War,
    CivilWar,
}

/// Explicit enter/exit hysteresis bands preventing chatter between states.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HysteresisConfig {
    /// Tension permille required to enter `War`.
    pub war_enter_tension_pm: u32,
    /// Tension permille at or below which `War` may de-escalate to `Truce`/`Peace`.
    pub war_exit_tension_pm: u32,
    /// Morale split permille required to trigger `CivilWar`.
    pub civil_war_enter_split_pm: u32,
    /// Morale split permille at or below which `CivilWar` exits into `Truce`.
    pub civil_war_exit_split_pm: u32,
    /// War exhaustion permille required to force `War` -> `Truce`.
    pub truce_enter_exhaustion_pm: u32,
    /// War exhaustion permille at or below which `Truce` can exit to `Peace` or resume `War`.
    pub truce_exit_exhaustion_pm: u32,
    /// Trade disruption decay per cycle during `Truce`.
    pub truce_disruption_decay_pm: u32,
    /// Trade disruption decay per cycle during `Peace`.
    pub peace_disruption_decay_pm: u32,
    /// Extra supply recovery units granted per cycle during `Peace`.
    pub peace_supply_bonus: u64,
}

impl Default for HysteresisConfig {
    fn default() -> Self {
        Self {
            war_enter_tension_pm: 700,
            war_exit_tension_pm: 400,
            civil_war_enter_split_pm: 750,
            civil_war_exit_split_pm: 450,
            truce_enter_exhaustion_pm: 800,
            truce_exit_exhaustion_pm: 350,
            truce_disruption_decay_pm: 150,
            peace_disruption_decay_pm: 250,
            peace_supply_bonus: 40,
        }
    }
}

impl HysteresisConfig {
    /// Validates that every enter threshold is strictly greater than its exit threshold.
    pub fn validate(&self) -> Result<(), FactionError> {
        if self.war_enter_tension_pm <= self.war_exit_tension_pm {
            return Err(FactionError::InvalidHysteresisBand {
                band: "war_tension",
                enter: self.war_enter_tension_pm,
                exit: self.war_exit_tension_pm,
            });
        }
        if self.civil_war_enter_split_pm <= self.civil_war_exit_split_pm {
            return Err(FactionError::InvalidHysteresisBand {
                band: "civil_war_morale_split",
                enter: self.civil_war_enter_split_pm,
                exit: self.civil_war_exit_split_pm,
            });
        }
        if self.truce_enter_exhaustion_pm <= self.truce_exit_exhaustion_pm {
            return Err(FactionError::InvalidHysteresisBand {
                band: "truce_exhaustion",
                enter: self.truce_enter_exhaustion_pm,
                exit: self.truce_exit_exhaustion_pm,
            });
        }
        Ok(())
    }
}

/// Territorial claim issued by a polity over a tile in a region.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TerritorialClaim {
    pub claim_id: String,
    pub claimant_polity_id: String,
    pub region_id: String,
    pub tile_id: String,
    pub priority: u32,
    pub issued_tick: u64,
}

impl TerritorialClaim {
    /// Deterministic canonical ordering for tie-breaking boundary disputes:
    /// `tile_id ASC`, `priority DESC`, `issued_tick ASC`, `claimant_polity_id ASC`, `claim_id ASC`.
    pub fn cmp_deterministic(&self, other: &Self) -> std::cmp::Ordering {
        self.tile_id
            .cmp(&other.tile_id)
            .then_with(|| other.priority.cmp(&self.priority))
            .then_with(|| self.issued_tick.cmp(&other.issued_tick))
            .then_with(|| self.claimant_polity_id.cmp(&other.claimant_polity_id))
            .then_with(|| self.claim_id.cmp(&other.claim_id))
    }
}

/// Authoritative state of a single polity / faction.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PolityState {
    pub polity_id: String,
    pub stance: DiplomacyStance,
    pub tension_pm: u32,
    pub trade_disruption_pm: u32,
    pub requisition_pressure_pm: u32,
    pub morale_pm: u32,
    pub morale_split_pm: u32,
    pub war_exhaustion_pm: u32,
    pub supply_stock: u64,
    pub supply_capacity: u64,
    pub base_supply_recovery: u64,
    pub claims: Vec<TerritorialClaim>,
    /// Public territory tiles owned by this polity (never private actor ownership).
    pub owned_tiles: BTreeSet<String>,
    pub rev: u64,
}

impl PolityState {
    /// Construct a new polity in `Peace` with healthy morale and zero disruption.
    pub fn new(
        polity_id: impl Into<String>,
        supply_stock: u64,
        supply_capacity: u64,
        base_supply_recovery: u64,
    ) -> Result<Self, FactionError> {
        let id = polity_id.into();
        if id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("polity_id"));
        }
        let cap = supply_capacity.max(supply_stock);
        Ok(Self {
            polity_id: id,
            stance: DiplomacyStance::Peace,
            tension_pm: 100,
            trade_disruption_pm: 0,
            requisition_pressure_pm: 0,
            morale_pm: 800,
            morale_split_pm: 100,
            war_exhaustion_pm: 0,
            supply_stock,
            supply_capacity: cap,
            base_supply_recovery,
            claims: Vec::new(),
            owned_tiles: BTreeSet::new(),
            rev: 0,
        })
    }

    /// Apply trade route disruption, cascading into requisition pressure and morale split.
    pub fn apply_trade_disruption(&mut self, delta_pm: u32) {
        self.trade_disruption_pm = self
            .trade_disruption_pm
            .saturating_add(delta_pm)
            .min(MAX_PERMILLE);
        // Trade disruption increases requisition pressure by half the delta and widens morale split by a quarter.
        let req_bump = delta_pm / 2;
        let split_bump = delta_pm / 4;
        self.requisition_pressure_pm = self
            .requisition_pressure_pm
            .saturating_add(req_bump)
            .min(MAX_PERMILLE);
        self.morale_split_pm = self
            .morale_split_pm
            .saturating_add(split_bump)
            .min(MAX_PERMILLE);
        self.rev = self.rev.saturating_add(1);
    }

    /// Apply grain/supply requisition: yields supply stock at the cost of morale and internal split.
    pub fn apply_requisition(&mut self, pressure_delta_pm: u32, supply_extracted: u64) {
        self.requisition_pressure_pm = self
            .requisition_pressure_pm
            .saturating_add(pressure_delta_pm)
            .min(MAX_PERMILLE);
        self.morale_pm = self.morale_pm.saturating_sub(pressure_delta_pm / 2);
        self.morale_split_pm = self
            .morale_split_pm
            .saturating_add((pressure_delta_pm * 3) / 4)
            .min(MAX_PERMILLE);
        self.supply_stock = self
            .supply_stock
            .saturating_add(supply_extracted)
            .min(self.supply_capacity);
        self.rev = self.rev.saturating_add(1);
    }

    /// Add a territorial claim to this polity's claim list.
    pub fn add_claim(&mut self, claim: TerritorialClaim) -> Result<(), FactionError> {
        if claim.claim_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("claim_id"));
        }
        if claim.tile_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("tile_id"));
        }
        self.claims.push(claim);
        self.rev = self.rev.saturating_add(1);
        Ok(())
    }

    /// Advance one diplomatic & supply cycle using hysteresis bands.
    pub fn advance_cycle(
        &mut self,
        config: &HysteresisConfig,
        tick: u64,
    ) -> Result<PolityTransitionReceipt, FactionError> {
        config.validate()?;
        let from_stance = self.stance;

        let next_stance = match self.stance {
            DiplomacyStance::CivilWar => {
                if self.morale_split_pm <= config.civil_war_exit_split_pm {
                    DiplomacyStance::Truce
                } else {
                    DiplomacyStance::CivilWar
                }
            }
            DiplomacyStance::War => {
                if self.morale_split_pm >= config.civil_war_enter_split_pm {
                    DiplomacyStance::CivilWar
                } else if self.war_exhaustion_pm >= config.truce_enter_exhaustion_pm
                    || self.tension_pm <= config.war_exit_tension_pm
                {
                    DiplomacyStance::Truce
                } else {
                    DiplomacyStance::War
                }
            }
            DiplomacyStance::Truce => {
                if self.morale_split_pm >= config.civil_war_enter_split_pm {
                    DiplomacyStance::CivilWar
                } else if self.tension_pm >= config.war_enter_tension_pm
                    && self.war_exhaustion_pm <= config.truce_exit_exhaustion_pm
                {
                    DiplomacyStance::War
                } else if self.tension_pm <= config.war_exit_tension_pm
                    && self.war_exhaustion_pm <= config.truce_exit_exhaustion_pm
                {
                    DiplomacyStance::Peace
                } else {
                    DiplomacyStance::Truce
                }
            }
            DiplomacyStance::Hostile => {
                if self.morale_split_pm >= config.civil_war_enter_split_pm {
                    DiplomacyStance::CivilWar
                } else if self.tension_pm >= config.war_enter_tension_pm {
                    DiplomacyStance::War
                } else if self.tension_pm <= config.war_exit_tension_pm {
                    DiplomacyStance::Peace
                } else {
                    DiplomacyStance::Hostile
                }
            }
            DiplomacyStance::Peace => {
                if self.morale_split_pm >= config.civil_war_enter_split_pm {
                    DiplomacyStance::CivilWar
                } else if self.tension_pm >= config.war_enter_tension_pm {
                    DiplomacyStance::War
                } else if self.tension_pm > config.war_exit_tension_pm {
                    DiplomacyStance::Hostile
                } else {
                    DiplomacyStance::Peace
                }
            }
        };

        self.stance = next_stance;

        // Supply & trade disruption recovery on Peace / Truce.
        let prev_supply = self.supply_stock;
        match self.stance {
            DiplomacyStance::Peace => {
                self.trade_disruption_pm = self
                    .trade_disruption_pm
                    .saturating_sub(config.peace_disruption_decay_pm);
                self.requisition_pressure_pm = self.requisition_pressure_pm.saturating_sub(150);
                self.war_exhaustion_pm = self.war_exhaustion_pm.saturating_sub(120);
                let intact_ratio = MAX_PERMILLE.saturating_sub(self.trade_disruption_pm) as u64;
                let scaled_base = (self.base_supply_recovery.saturating_mul(intact_ratio)) / 1000;
                let recovery = scaled_base.saturating_add(config.peace_supply_bonus);
                self.supply_stock = self
                    .supply_stock
                    .saturating_add(recovery)
                    .min(self.supply_capacity);
            }
            DiplomacyStance::Truce => {
                self.trade_disruption_pm = self
                    .trade_disruption_pm
                    .saturating_sub(config.truce_disruption_decay_pm);
                self.requisition_pressure_pm = self.requisition_pressure_pm.saturating_sub(80);
                self.war_exhaustion_pm = self.war_exhaustion_pm.saturating_sub(80);
                let intact_ratio = MAX_PERMILLE.saturating_sub(self.trade_disruption_pm) as u64;
                let recovery = (self.base_supply_recovery.saturating_mul(intact_ratio)) / 1000;
                self.supply_stock = self
                    .supply_stock
                    .saturating_add(recovery)
                    .min(self.supply_capacity);
            }
            DiplomacyStance::Hostile => {
                let intact_ratio = MAX_PERMILLE.saturating_sub(self.trade_disruption_pm) as u64;
                let recovery = (self.base_supply_recovery.saturating_mul(intact_ratio)) / 1000;
                self.supply_stock = self
                    .supply_stock
                    .saturating_add(recovery)
                    .min(self.supply_capacity);
            }
            DiplomacyStance::War | DiplomacyStance::CivilWar => {
                let intact_ratio = MAX_PERMILLE.saturating_sub(self.trade_disruption_pm) as u64;
                let recovery =
                    ((self.base_supply_recovery / 2).saturating_mul(intact_ratio)) / 1000;
                self.supply_stock = self
                    .supply_stock
                    .saturating_add(recovery)
                    .min(self.supply_capacity);
            }
        }

        let supply_recovered = self.supply_stock.saturating_sub(prev_supply);
        self.rev = self.rev.saturating_add(1);

        Ok(PolityTransitionReceipt {
            polity_id: self.polity_id.clone(),
            tick,
            from_stance,
            to_stance: self.stance,
            supply_recovered,
            supply_stock: self.supply_stock,
            trade_disruption_pm: self.trade_disruption_pm,
            morale_split_pm: self.morale_split_pm,
            war_exhaustion_pm: self.war_exhaustion_pm,
        })
    }
}

/// Receipt emitted by `PolityState::advance_cycle`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PolityTransitionReceipt {
    pub polity_id: String,
    pub tick: u64,
    pub from_stance: DiplomacyStance,
    pub to_stance: DiplomacyStance,
    pub supply_recovered: u64,
    pub supply_stock: u64,
    pub trade_disruption_pm: u32,
    pub morale_split_pm: u32,
    pub war_exhaustion_pm: u32,
}

/// Private war contribution credit entry for a player or NPC actor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PrivateContributionEntry {
    pub receipt_id: String,
    pub contributor_id: String,
    pub polity_id: String,
    pub campaign_id: String,
    pub credit_points: u64,
    pub recorded_tick: u64,
}

/// Strictly private war contribution ledger.
///
/// Tracks player/NPC private contribution credit separately from public polity
/// territory ownership. Recording a contribution never grants territory title.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct PrivateContributionLedger {
    seen_receipts: BTreeSet<String>,
    credits_by_pair: BTreeMap<(String, String), u64>,
    entries: Vec<PrivateContributionEntry>,
}

impl PrivateContributionLedger {
    /// Construct an empty private contribution ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Record a private contribution credit idempotently by `receipt_id`.
    ///
    /// Returns `Ok(true)` if newly recorded, or `Ok(false)` if `receipt_id` was already settled.
    pub fn record_contribution(
        &mut self,
        receipt_id: impl Into<String>,
        contributor_id: impl Into<String>,
        polity_id: impl Into<String>,
        campaign_id: impl Into<String>,
        credit_points: u64,
        recorded_tick: u64,
    ) -> Result<bool, FactionError> {
        let receipt_id = receipt_id.into();
        let contributor_id = contributor_id.into();
        let polity_id = polity_id.into();
        let campaign_id = campaign_id.into();

        if receipt_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("receipt_id"));
        }
        if contributor_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("contributor_id"));
        }
        if polity_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("polity_id"));
        }
        if campaign_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("campaign_id"));
        }

        if !self.seen_receipts.insert(receipt_id.clone()) {
            return Ok(false);
        }

        let key = (contributor_id.clone(), polity_id.clone());
        let entry = self.credits_by_pair.entry(key).or_insert(0);
        *entry = entry.saturating_add(credit_points);

        self.entries.push(PrivateContributionEntry {
            receipt_id,
            contributor_id,
            polity_id,
            campaign_id,
            credit_points,
            recorded_tick,
        });
        Ok(true)
    }

    /// Total private contribution credit for `(contributor_id, polity_id)`.
    pub fn contributor_credit(&self, contributor_id: &str, polity_id: &str) -> u64 {
        self.credits_by_pair
            .get(&(contributor_id.to_string(), polity_id.to_string()))
            .copied()
            .unwrap_or(0)
    }

    /// All unique private contributor IDs recorded in this ledger.
    pub fn contributor_ids(&self) -> BTreeSet<String> {
        self.credits_by_pair
            .keys()
            .map(|(contributor, _)| contributor.clone())
            .collect()
    }

    /// Sum of all private contribution credit points across all actors.
    pub fn total_private_credits(&self) -> u64 {
        self.credits_by_pair
            .values()
            .copied()
            .fold(0u64, u64::saturating_add)
    }

    /// Read-only view of all private contribution entries.
    pub fn entries(&self) -> &[PrivateContributionEntry] {
        &self.entries
    }
}

/// Public territory ownership ledger mapping `tile_id -> polity_id`.
///
/// Public territory ownership belongs strictly to registered polities, never to
/// private player or NPC contributor identities.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct PublicTerritoryLedger {
    tile_owners: BTreeMap<String, String>,
}

impl PublicTerritoryLedger {
    /// Construct an empty public territory ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Assign public ownership of `tile_id` to a registered `polity_id`.
    pub fn assign_public_tile(
        &mut self,
        tile_id: impl Into<String>,
        polity_id: impl Into<String>,
        registered_polities: &BTreeSet<String>,
    ) -> Result<(), FactionError> {
        let tile_id = tile_id.into();
        let polity_id = polity_id.into();
        if tile_id.trim().is_empty() {
            return Err(FactionError::EmptyIdentifier("tile_id"));
        }
        if !registered_polities.contains(&polity_id) {
            return Err(FactionError::UnregisteredPublicOwner(polity_id));
        }
        self.tile_owners.insert(tile_id, polity_id);
        Ok(())
    }

    /// Look up the public owning polity for `tile_id`.
    pub fn owner_of(&self, tile_id: &str) -> Option<&str> {
        self.tile_owners.get(tile_id).map(String::as_str)
    }

    /// Count all tiles publicly owned by `polity_id`.
    pub fn tile_count_for_polity(&self, polity_id: &str) -> usize {
        self.tile_owners
            .values()
            .filter(|owner| owner.as_str() == polity_id)
            .count()
    }

    /// Read-only view of the full public tile-to-polity map.
    pub fn tile_owners(&self) -> &BTreeMap<String, String> {
        &self.tile_owners
    }

    /// Verify that no private contributor identity holds public territory ownership.
    pub fn verify_private_public_separation(
        &self,
        private_ledger: &PrivateContributionLedger,
    ) -> Result<(), FactionError> {
        let contributors = private_ledger.contributor_ids();
        for (tile_id, owner_id) in &self.tile_owners {
            if contributors.contains(owner_id) {
                return Err(FactionError::PrivatePublicOwnershipViolation {
                    contributor_id: owner_id.clone(),
                    tile_id: tile_id.clone(),
                });
            }
        }
        Ok(())
    }
}

/// Coordinated registry managing polities, hysteresis rules, and separated
/// public territory vs private contribution ledgers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FactionRegistry {
    pub config: HysteresisConfig,
    pub polities: BTreeMap<String, PolityState>,
    pub public_territory: PublicTerritoryLedger,
    pub private_contributions: PrivateContributionLedger,
}

impl FactionRegistry {
    /// Construct a new `FactionRegistry` after validating `config`.
    pub fn new(config: HysteresisConfig) -> Result<Self, FactionError> {
        config.validate()?;
        Ok(Self {
            config,
            polities: BTreeMap::new(),
            public_territory: PublicTerritoryLedger::new(),
            private_contributions: PrivateContributionLedger::new(),
        })
    }

    /// Register a polity.
    pub fn register_polity(&mut self, polity: PolityState) -> Result<(), FactionError> {
        if self.polities.contains_key(&polity.polity_id) {
            return Err(FactionError::DuplicatePolity(polity.polity_id));
        }
        let id = polity.polity_id.clone();
        let initial_tiles: Vec<String> = polity.owned_tiles.iter().cloned().collect();
        self.polities.insert(id.clone(), polity);
        let registered: BTreeSet<String> = self.polities.keys().cloned().collect();
        for tile_id in initial_tiles {
            self.public_territory
                .assign_public_tile(tile_id, id.clone(), &registered)?;
        }
        Ok(())
    }

    /// Assign public territory ownership of `tile_id` to `polity_id` and sync polity tile sets.
    pub fn transfer_public_tile(
        &mut self,
        tile_id: &str,
        new_polity_id: &str,
    ) -> Result<Option<String>, FactionError> {
        if !self.polities.contains_key(new_polity_id) {
            return Err(FactionError::UnregisteredPublicOwner(
                new_polity_id.to_string(),
            ));
        }
        let prev_owner = self.public_territory.owner_of(tile_id).map(str::to_string);
        if let Some(ref prev_id) = prev_owner {
            if let Some(prev_polity) = self.polities.get_mut(prev_id) {
                prev_polity.owned_tiles.remove(tile_id);
            }
        }
        let registered: BTreeSet<String> = self.polities.keys().cloned().collect();
        self.public_territory
            .assign_public_tile(tile_id, new_polity_id, &registered)?;
        if let Some(new_polity) = self.polities.get_mut(new_polity_id) {
            new_polity.owned_tiles.insert(tile_id.to_string());
        }
        Ok(prev_owner)
    }

    /// Record private war contribution credit without mutating public territory ownership.
    pub fn record_private_contribution(
        &mut self,
        receipt_id: impl Into<String>,
        contributor_id: impl Into<String>,
        polity_id: impl Into<String>,
        campaign_id: impl Into<String>,
        credit_points: u64,
        recorded_tick: u64,
    ) -> Result<bool, FactionError> {
        let polity_id = polity_id.into();
        if !self.polities.contains_key(&polity_id) {
            return Err(FactionError::PolityNotFound(polity_id));
        }
        self.private_contributions.record_contribution(
            receipt_id,
            contributor_id,
            polity_id,
            campaign_id,
            credit_points,
            recorded_tick,
        )
    }

    /// Advance a single polity's diplomatic & supply cycle.
    pub fn advance_polity_cycle(
        &mut self,
        polity_id: &str,
        tick: u64,
    ) -> Result<PolityTransitionReceipt, FactionError> {
        let Some(polity) = self.polities.get_mut(polity_id) else {
            return Err(FactionError::PolityNotFound(polity_id.to_string()));
        };
        polity.advance_cycle(&self.config, tick)
    }
}
