//! Deterministic world-scoped partial loot availability, unique single-copy drops,
//! relic provenance stamping, and once-only chest opening (M3 Wave 308 Seat 308A).
//!
//! Hard invariants:
//! - 100% of T0 and T1 essentials are always available in every world.
//! - Rare tiers (T2..T4) deterministically draw a partial subset per `world_seed`
//!   using `compute_deterministic_hash128`, never exposing raw `world_seed` in public
//!   provenance (only a 4-char uppercase `origin_world_digest`).
//! - `world_unique` relics mint strictly once per `(world_id, reward_id)`.
//! - Chests open strictly once per `(world_id, encounter_id, chest_id)` (`ChestAlreadyOpened`).

use crate::rng::compute_deterministic_hash128;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Canonical reward category mirrored from `RewardGrantService.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RewardCategory {
    Weapon,
    ArmorRelic,
    SkillArt,
    RareAffix,
    Title,
    SignatureAppearance,
    LifeMasterwork,
    Material,
}

/// Future cross-world trade eligibility mirrored from `WorldLootAvailability.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TradeEligibility {
    TradeableFuture,
    CharacterBound,
}

/// Provenance trust class mirrored from `RewardGrantService.js`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ProvenanceClass {
    Mundane,
    CraftedSigned,
    RegionalNotable,
    WorldUnique,
    LineageDescendant,
    SeasonVerified,
}

/// Errors returned by loot availability, unique minting, and chest operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum LootError {
    #[error("identifier must not be empty: {0}")]
    EmptyIdentifier(&'static str),
    #[error("reward tier {0} out of valid range 0..=4")]
    InvalidTier(u8),
    #[error("reward '{reward_id}' is not available in world '{world_id}'")]
    UnavailableInWorld { world_id: String, reward_id: String },
    #[error("world-unique reward '{reward_id}' has already been minted in world '{world_id}'")]
    WorldUniqueAlreadyMinted { world_id: String, reward_id: String },
    #[error("chest '{chest_id}' in encounter '{encounter_id}' was already opened at tick {first_opened_tick}")]
    ChestAlreadyOpened {
        encounter_id: String,
        chest_id: String,
        first_opened_tick: u64,
    },
}

/// Catalog specification for a single lootable item or relic.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LootItemSpec {
    pub reward_id: String,
    pub tier: u8,
    pub category: RewardCategory,
    pub provenance_class: ProvenanceClass,
    #[serde(default)]
    pub slow_life: bool,
    #[serde(default)]
    pub world_unique: bool,
}

impl LootItemSpec {
    /// Classify future cross-world trade eligibility.
    pub fn trade_eligibility(&self) -> TradeEligibility {
        match self.category {
            RewardCategory::Title | RewardCategory::SkillArt => TradeEligibility::CharacterBound,
            RewardCategory::Weapon
            | RewardCategory::ArmorRelic
            | RewardCategory::RareAffix
            | RewardCategory::SignatureAppearance
            | RewardCategory::LifeMasterwork
            | RewardCategory::Material => TradeEligibility::TradeableFuture,
        }
    }
}

/// Immutable provenance stamp attached to a minted relic or physical drop.
/// Never carries raw `world_seed` or player identity strings.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RelicProvenance {
    pub origin_world_digest: String,
    pub provenance_class: ProvenanceClass,
    pub encounter_id: String,
    pub source_entity_ref: String,
    pub minted_at_tick: u64,
    pub transfer_count: u32,
    pub trade_eligibility: TradeEligibility,
}

/// Physical minted relic or loot drop instance.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RelicDrop {
    pub instance_id: String,
    pub reward_id: String,
    pub slot_index: u16,
    pub provenance: RelicProvenance,
}

/// Public, identity-free receipt for a chest opening.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ChestOpenReceipt {
    pub encounter_id: String,
    pub chest_id: String,
    pub opener_slot_index: u16,
    pub opened_at_tick: u64,
    pub drop: RelicDrop,
}

/// Deterministic per-world partial loot availability subset.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorldLootSubset {
    pub world_id: String,
    pub origin_world_digest: String,
    pub available_reward_ids: BTreeSet<String>,
}

/// Compute a 4-character uppercase hex digest of `world_seed` without exposing the raw seed.
pub fn compute_origin_world_digest(world_seed: &str) -> String {
    let hash = compute_deterministic_hash128(&format!("origin_world_digest::{world_seed}"));
    hash.chars().take(4).collect::<String>().to_ascii_uppercase()
}

/// Generate a deterministic per-world partial loot subset from a master catalog.
///
/// - 100% of T0 and T1 items are always included.
/// - T2 (42%), T3 (28%), and T4 (22%) select a deterministic subset ranked by
///   `compute_deterministic_hash128("{world_seed}::loot_subset::{reward_id}")`,
///   guaranteeing at least 1 entry per populated rare tier and dual-line (slow-life +
///   adventure) coverage in T4 when both exist, while capping below 100% when a rare tier
///   has >= 3 entries.
pub fn generate_world_loot_subset(
    world_id: &str,
    world_seed: &str,
    master_catalog: &[LootItemSpec],
) -> Result<WorldLootSubset, LootError> {
    if world_id.trim().is_empty() {
        return Err(LootError::EmptyIdentifier("world_id"));
    }
    if world_seed.trim().is_empty() {
        return Err(LootError::EmptyIdentifier("world_seed"));
    }

    let mut by_tier: BTreeMap<u8, Vec<&LootItemSpec>> = BTreeMap::new();
    for item in master_catalog {
        if item.reward_id.trim().is_empty() {
            return Err(LootError::EmptyIdentifier("reward_id"));
        }
        if item.tier > 4 {
            return Err(LootError::InvalidTier(item.tier));
        }
        by_tier.entry(item.tier).or_default().push(item);
    }

    let mut available_reward_ids = BTreeSet::new();

    for tier in [0u8, 1u8] {
        if let Some(items) = by_tier.get(&tier) {
            for item in items {
                available_reward_ids.insert(item.reward_id.clone());
            }
        }
    }

    for (tier, ratio_num, ratio_den) in [(2u8, 42usize, 100usize), (3u8, 28, 100), (4u8, 22, 100)] {
        let Some(items) = by_tier.get(&tier) else {
            continue;
        };
        if items.is_empty() {
            continue;
        }

        let mut ranked: Vec<(String, &LootItemSpec)> = items
            .iter()
            .map(|item| {
                let key = format!("{world_seed}::loot_subset::{}", item.reward_id);
                (compute_deterministic_hash128(&key), *item)
            })
            .collect();
        ranked.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.reward_id.cmp(&b.1.reward_id)));

        let mut target_count = (ranked.len().saturating_mul(ratio_num)).div_ceil(ratio_den);
        if target_count == 0 {
            target_count = 1;
        }
        if ranked.len() >= 3 && target_count >= ranked.len() {
            target_count = ranked.len().saturating_sub(1);
        }

        let mut picked: Vec<&LootItemSpec> = ranked
            .iter()
            .take(target_count)
            .map(|(_, item)| *item)
            .collect();

        // T4 dual-line guarantee: >= 1 slow-life and >= 1 adventure entry when both exist.
        if tier == 4 {
            let has_slow_life = picked.iter().any(|i| i.slow_life);
            let has_adventure = picked.iter().any(|i| !i.slow_life);
            if !has_slow_life {
                if let Some((_, sl)) = ranked.iter().find(|(_, i)| i.slow_life) {
                    if ranked.len() >= 3 && picked.len().saturating_add(1) >= ranked.len() {
                        if let Some(last) = picked.last_mut() {
                            *last = *sl;
                        }
                    } else {
                        picked.push(*sl);
                    }
                }
            }
            if !has_adventure {
                if let Some((_, adv)) = ranked.iter().find(|(_, i)| !i.slow_life) {
                    if ranked.len() >= 3 && picked.len().saturating_add(1) >= ranked.len() {
                        if let Some(last) = picked.last_mut() {
                            *last = *adv;
                        }
                    } else {
                        picked.push(*adv);
                    }
                }
            }
        }

        for item in picked {
            available_reward_ids.insert(item.reward_id.clone());
        }
    }

    Ok(WorldLootSubset {
        world_id: world_id.to_string(),
        origin_world_digest: compute_origin_world_digest(world_seed),
        available_reward_ids,
    })
}

impl WorldLootSubset {
    /// Check whether a reward ID is available for native drops in this world.
    pub fn is_available(&self, reward_id: &str) -> bool {
        self.available_reward_ids.contains(reward_id)
    }
}

/// Authoritative world-scoped ledger enforcing unique relic minting and once-only chest opening.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct LootLedger {
    minted_world_uniques: BTreeSet<(String, String)>,
    opened_chests: BTreeMap<(String, String, String), ChestOpenReceipt>,
    mint_seq: u64,
}

impl LootLedger {
    /// Create an empty deterministic loot ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Check whether a world-unique reward has already been minted in `world_id`.
    pub fn is_world_unique_minted(&self, world_id: &str, reward_id: &str) -> bool {
        self.minted_world_uniques
            .contains(&(world_id.to_string(), reward_id.to_string()))
    }

    /// Check whether a chest has already been opened.
    pub fn is_chest_opened(&self, world_id: &str, encounter_id: &str, chest_id: &str) -> bool {
        self.opened_chests.contains_key(&(
            world_id.to_string(),
            encounter_id.to_string(),
            chest_id.to_string(),
        ))
    }

    /// Mint a relic/item drop with provenance stamp, enforcing world loot availability and
    /// single-copy `world_unique` minting.
    pub fn mint_drop(
        &mut self,
        subset: &WorldLootSubset,
        encounter_id: &str,
        source_entity_ref: &str,
        slot_index: u16,
        tick: u64,
        spec: &LootItemSpec,
        cross_world_exempt: bool,
    ) -> Result<RelicDrop, LootError> {
        if encounter_id.trim().is_empty() {
            return Err(LootError::EmptyIdentifier("encounter_id"));
        }
        if source_entity_ref.trim().is_empty() {
            return Err(LootError::EmptyIdentifier("source_entity_ref"));
        }
        if spec.reward_id.trim().is_empty() {
            return Err(LootError::EmptyIdentifier("reward_id"));
        }
        if !cross_world_exempt && !subset.is_available(&spec.reward_id) {
            return Err(LootError::UnavailableInWorld {
                world_id: subset.world_id.clone(),
                reward_id: spec.reward_id.clone(),
            });
        }

        let unique_key = (subset.world_id.clone(), spec.reward_id.clone());
        if spec.world_unique && self.minted_world_uniques.contains(&unique_key) {
            return Err(LootError::WorldUniqueAlreadyMinted {
                world_id: subset.world_id.clone(),
                reward_id: spec.reward_id.clone(),
            });
        }

        if spec.world_unique {
            self.minted_world_uniques.insert(unique_key);
        }

        self.mint_seq = self.mint_seq.saturating_add(1);
        let hash = compute_deterministic_hash128(&format!(
            "inst::{}::{}::{}::{}::{}",
            subset.world_id, encounter_id, spec.reward_id, slot_index, self.mint_seq
        ));
        let short_hash: String = hash.chars().take(12).collect();

        Ok(RelicDrop {
            instance_id: format!("inst_{short_hash}"),
            reward_id: spec.reward_id.clone(),
            slot_index,
            provenance: RelicProvenance {
                origin_world_digest: subset.origin_world_digest.clone(),
                provenance_class: spec.provenance_class,
                encounter_id: encounter_id.to_string(),
                source_entity_ref: source_entity_ref.to_string(),
                minted_at_tick: tick,
                transfer_count: 0,
                trade_eligibility: spec.trade_eligibility(),
            },
        })
    }

    /// Open a chest strictly once per `(world_id, encounter_id, chest_id)`.
    /// Reopening the same chest fails closed with [`LootError::ChestAlreadyOpened`].
    pub fn open_chest(
        &mut self,
        subset: &WorldLootSubset,
        encounter_id: &str,
        chest_id: &str,
        opener_slot_index: u16,
        tick: u64,
        spec: &LootItemSpec,
    ) -> Result<ChestOpenReceipt, LootError> {
        if chest_id.trim().is_empty() {
            return Err(LootError::EmptyIdentifier("chest_id"));
        }
        let chest_key = (
            subset.world_id.clone(),
            encounter_id.to_string(),
            chest_id.to_string(),
        );
        if let Some(existing) = self.opened_chests.get(&chest_key) {
            return Err(LootError::ChestAlreadyOpened {
                encounter_id: encounter_id.to_string(),
                chest_id: chest_id.to_string(),
                first_opened_tick: existing.opened_at_tick,
            });
        }

        let source_entity_ref = format!("enc_{encounter_id}_chest_{chest_id}");
        let drop = self.mint_drop(
            subset,
            encounter_id,
            &source_entity_ref,
            opener_slot_index,
            tick,
            spec,
            false,
        )?;

        let receipt = ChestOpenReceipt {
            encounter_id: encounter_id.to_string(),
            chest_id: chest_id.to_string(),
            opener_slot_index,
            opened_at_tick: tick,
            drop,
        };
        self.opened_chests.insert(chest_key, receipt.clone());
        Ok(receipt)
    }

    /// Inspect all opened chest receipts in deterministic key order.
    pub fn opened_chests(&self) -> &BTreeMap<(String, String, String), ChestOpenReceipt> {
        &self.opened_chests
    }
}

// Regional materials use the same species profiles and per-death rolls as
// the Godot trophy system, so aliases and authored recipe inputs stay aligned.
use crate::trophy::{
    TrophyCatalog, TrophyDeath, TrophyElement, TrophyError, TrophyLedger, TrophyTaxonomy,
};
use std::sync::OnceLock;

pub const BEAST_SINEW: &str = "beast_sinew";
pub const TIERED_ORES: [&str; 3] = ["copper_ore", "silver_ore", "mithril_ore"];

pub fn regional_trophy_catalog() -> &'static TrophyCatalog {
    static CATALOG: OnceLock<TrophyCatalog> = OnceLock::new();
    CATALOG.get_or_init(|| {
        TrophyCatalog::from_json(include_str!("../../../godot/data/trophy_catalog_v1.json"))
            .expect("bundled trophy catalog is valid")
    })
}

/// Resolve a verified combat death. The caller owns claiming/custody of the drop.
/// Legacy trophy rolls and journals retain their original item sets.
pub fn resolve_regional_death(
    seed: u64,
    death_id: &str,
    species_id: &str,
) -> Result<TrophyDeath, TrophyError> {
    use crate::trophy::TrophyDrop;

    let mut ledger = TrophyLedger::new(regional_trophy_catalog().clone(), seed as i64);
    let mut death = ledger.record_death(death_id, species_id)?;
    let supplemental = match death.taxonomy {
        TrophyTaxonomy::Mammal | TrophyTaxonomy::Drake | TrophyTaxonomy::Avian => {
            Some((BEAST_SINEW, u32::from(death.tier).div_ceil(2)))
        }
        TrophyTaxonomy::Construct | TrophyTaxonomy::Elemental
            if death.element == TrophyElement::Earth =>
        {
            let ore = TIERED_ORES[usize::from(death.tier.saturating_sub(2))];
            Some((ore, 1))
        }
        _ => None,
    };
    if let Some((item_id, quantity)) = supplemental {
        death.items.push(TrophyDrop {
            item_id: item_id.into(),
            quantity,
            taxonomy: death.taxonomy,
            tier: death.tier,
            element: death.element,
        });
        death
            .items
            .sort_by(|left, right| left.item_id.cmp(&right.item_id));
    }
    Ok(death)
}
