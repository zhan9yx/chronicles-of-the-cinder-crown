//! Deterministic production execution, 7-field completion receipts, and atomic
//! input/fuel/tool-wear rollback for M3 Wave 303 (Seat 303A).
//!
//! Enforces strict anti-exploit invariants:
//! - Rejects free recipes (zero input AND zero fuel).
//! - Rejects same-ID conflicting source records.
//! - Deducts inputs, fuel, and tool wear atomically; on any error, both
//!   `ToolState` and `InputLot` slices remain completely unchanged.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors returned by deterministic production execution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum ProductionError {
    #[error("free recipe rejected: a production job must require non-zero input or non-zero fuel")]
    FreeRecipeRejected,
    #[error("conflicting source_id detected for the same id")]
    ConflictingSourceForSameId,
    #[error("insufficient input material to complete production job")]
    InsufficientInput,
    #[error("insufficient fuel to complete production job")]
    InsufficientFuel,
    #[error("tool is broken or lacks durability for required wear")]
    ToolBroken,
    #[error("actor is currently busy and cannot complete production job")]
    ActorBusy,
    #[error("production rollback triggered; all mutations reverted")]
    RollbackTriggered,
}

/// A single material requirement for a production recipe.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RecipeRequirement {
    pub item_id: String,
    pub qty: u64,
}

impl RecipeRequirement {
    /// Creates a new `RecipeRequirement`.
    pub fn new(item_id: impl Into<String>, qty: u64) -> Self {
        Self {
            item_id: item_id.into(),
            qty,
        }
    }
}

/// A discrete input or fuel lot supplied to a production job.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InputLot {
    pub lot_id: String,
    pub item_id: String,
    pub source_id: String,
    pub qty: u64,
    #[serde(default)]
    pub is_fuel: bool,
}

impl InputLot {
    /// Creates a new non-fuel input lot.
    pub fn new(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        source_id: impl Into<String>,
        qty: u64,
    ) -> Self {
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            source_id: source_id.into(),
            qty,
            is_fuel: false,
        }
    }

    /// Creates a new fuel lot.
    pub fn fuel(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        source_id: impl Into<String>,
        qty: u64,
    ) -> Self {
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            source_id: source_id.into(),
            qty,
            is_fuel: true,
        }
    }
}

/// Mutable durability and wear state of a crafting or production tool.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ToolState {
    pub tool_id: String,
    pub durability: u64,
    pub max_durability: u64,
    pub wear_per_use: u64,
}

impl ToolState {
    /// Creates a new `ToolState` clamping `durability` to `max_durability`.
    pub fn new(
        tool_id: impl Into<String>,
        durability: u64,
        max_durability: u64,
        wear_per_use: u64,
    ) -> Self {
        Self {
            tool_id: tool_id.into(),
            durability: durability.min(max_durability),
            max_durability,
            wear_per_use,
        }
    }

    /// Returns true if the tool has zero remaining durability.
    pub fn is_broken(&self) -> bool {
        self.durability == 0
    }

    /// Returns true if the tool is intact and can absorb `wear` durability loss.
    pub fn can_absorb_wear(&self, wear: u64) -> bool {
        !self.is_broken() && self.durability >= wear
    }
}

/// Deterministic specification of a production job to execute.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProductionJob {
    pub job_id: String,
    pub recipe_id: String,
    pub share_id: String,
    pub source_id: String,
    #[serde(default)]
    pub required_inputs: Vec<RecipeRequirement>,
    #[serde(default)]
    pub required_fuel: u64,
    #[serde(default)]
    pub tool_wear: u64,
    pub output_qty: u64,
    #[serde(default)]
    pub waste_qty: u64,
    #[serde(default)]
    pub actor_busy: bool,
    #[serde(default)]
    pub force_rollback: bool,
}

impl ProductionJob {
    /// Total required input quantity summed across `required_inputs`.
    pub fn total_required_input_qty(&self) -> u64 {
        self.required_inputs
            .iter()
            .fold(0u64, |acc, req| acc.saturating_add(req.qty))
    }

    /// Returns true when the job specifies zero input AND zero fuel.
    pub fn is_free_recipe(&self) -> bool {
        self.total_required_input_qty() == 0 && self.required_fuel == 0
    }
}

/// Canonical 7-field completion receipt emitted by Blueprint §3.4 `303A`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CompletionReceipt {
    pub event_id: String,
    pub job_id: String,
    pub share_id: String,
    pub source_id: String,
    pub completed_tick: u64,
    pub output_qty: u64,
    pub waste_qty: u64,
}

/// Validates that no two lots share the same `lot_id` with conflicting `source_id`
/// or `item_id`, and that no lot with `lot_id == job.job_id` contradicts `job.source_id`.
fn validate_source_consistency(
    job: &ProductionJob,
    input_lots: &[InputLot],
) -> Result<(), ProductionError> {
    let mut seen_lots: BTreeMap<&str, (&str, &str)> = BTreeMap::new();
    for lot in input_lots {
        if lot.lot_id == job.job_id
            && !job.source_id.is_empty()
            && !lot.source_id.is_empty()
            && lot.source_id != job.source_id
        {
            return Err(ProductionError::ConflictingSourceForSameId);
        }
        if let Some(&(prev_source, prev_item)) = seen_lots.get(lot.lot_id.as_str()) {
            if prev_source != lot.source_id.as_str() || prev_item != lot.item_id.as_str() {
                return Err(ProductionError::ConflictingSourceForSameId);
            }
        } else {
            seen_lots.insert(
                lot.lot_id.as_str(),
                (lot.source_id.as_str(), lot.item_id.as_str()),
            );
        }
    }
    Ok(())
}

/// Stages all deductions on cloned `lots` and `tool` so that any error leaves
/// caller state completely untouched.
fn stage_completion(
    job: &ProductionJob,
    input_lots: &[InputLot],
    tool: &ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<(Vec<InputLot>, ToolState, CompletionReceipt), ProductionError> {
    if job.is_free_recipe() {
        return Err(ProductionError::FreeRecipeRejected);
    }

    if job.actor_busy || actor_id.trim().is_empty() {
        return Err(ProductionError::ActorBusy);
    }

    validate_source_consistency(job, input_lots)?;

    let effective_wear = if job.tool_wear > 0 {
        job.tool_wear
    } else {
        tool.wear_per_use
    };
    if !tool.can_absorb_wear(effective_wear) {
        return Err(ProductionError::ToolBroken);
    }

    let mut staged_lots = input_lots.to_vec();
    let mut staged_tool = tool.clone();

    // Deduct required non-fuel inputs deterministically in slice order.
    for req in &job.required_inputs {
        let mut remaining = req.qty;
        for lot in &mut staged_lots {
            if remaining == 0 {
                break;
            }
            if !lot.is_fuel && lot.item_id == req.item_id && lot.qty > 0 {
                let take = lot.qty.min(remaining);
                lot.qty -= take;
                remaining -= take;
            }
        }
        if remaining > 0 {
            return Err(ProductionError::InsufficientInput);
        }
    }

    // Deduct required fuel deterministically from fuel lots in slice order.
    if job.required_fuel > 0 {
        let mut remaining_fuel = job.required_fuel;
        for lot in &mut staged_lots {
            if remaining_fuel == 0 {
                break;
            }
            if lot.is_fuel && lot.qty > 0 {
                let take = lot.qty.min(remaining_fuel);
                lot.qty -= take;
                remaining_fuel -= take;
            }
        }
        if remaining_fuel > 0 {
            return Err(ProductionError::InsufficientFuel);
        }
    }

    // Apply tool wear on staged tool.
    staged_tool.durability = staged_tool.durability.saturating_sub(effective_wear);

    // Explicit rollback hook verifies full zero-mutation rollback on commit failure.
    if job.force_rollback {
        return Err(ProductionError::RollbackTriggered);
    }

    let receipt = CompletionReceipt {
        event_id: format!("evt_prod_{}_{}_{}", job.job_id, actor_id, tick),
        job_id: job.job_id.clone(),
        share_id: job.share_id.clone(),
        source_id: job.source_id.clone(),
        completed_tick: tick,
        output_qty: job.output_qty,
        waste_qty: job.waste_qty,
    };

    Ok((staged_lots, staged_tool, receipt))
}

/// Executes a production job against immutable `input_lots` and mutable `tool`,
/// returning the canonical 7-field [`CompletionReceipt`].
///
/// Rejects free recipes, same-ID conflicting sources, busy actors, broken tools,
/// insufficient inputs/fuel, and rollback triggers. On any error, `tool` is left
/// completely unchanged.
pub fn complete(
    job: &ProductionJob,
    input_lots: &[InputLot],
    tool: &mut ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<CompletionReceipt, ProductionError> {
    let (_staged_lots, staged_tool, receipt) =
        stage_completion(job, input_lots, tool, actor_id, tick)?;
    *tool = staged_tool;
    Ok(receipt)
}

/// Executes a production job and commits deductions to BOTH `input_lots` and `tool`
/// atomically. On any error, neither `input_lots` nor `tool` is modified.
pub fn complete_atomic(
    job: &ProductionJob,
    input_lots: &mut [InputLot],
    tool: &mut ToolState,
    actor_id: &str,
    tick: u64,
) -> Result<CompletionReceipt, ProductionError> {
    let (staged_lots, staged_tool, receipt) =
        stage_completion(job, input_lots, tool, actor_id, tick)?;
    for (dst, src) in input_lots.iter_mut().zip(staged_lots.into_iter()) {
        *dst = src;
    }
    *tool = staged_tool;
    Ok(receipt)
}

/// Stateful production ledger tracking completed jobs and busy actors to enforce
/// cross-job same-ID source consistency and actor exclusivity.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProductionLedger {
    pub receipts_by_job_id: BTreeMap<String, CompletionReceipt>,
    pub busy_actors: BTreeSet<String>,
}

impl ProductionLedger {
    /// Creates an empty `ProductionLedger`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Marks an actor as busy or idle.
    pub fn set_actor_busy(&mut self, actor_id: impl Into<String>, busy: bool) {
        let id = actor_id.into();
        if busy {
            self.busy_actors.insert(id);
        } else {
            self.busy_actors.remove(&id);
        }
    }

    /// Looks up a previously emitted receipt by `job_id`.
    pub fn get_receipt(&self, job_id: &str) -> Option<&CompletionReceipt> {
        self.receipts_by_job_id.get(job_id)
    }

    /// Completes a production job atomically with ledger-level same-ID source conflict
    /// detection and actor-busy gating.
    ///
    /// On any error, `input_lots`, `tool`, and `self` remain completely unchanged.
    pub fn complete_job(
        &mut self,
        job: &ProductionJob,
        input_lots: &mut [InputLot],
        tool: &mut ToolState,
        actor_id: &str,
        tick: u64,
    ) -> Result<CompletionReceipt, ProductionError> {
        if self.busy_actors.contains(actor_id) {
            return Err(ProductionError::ActorBusy);
        }

        if let Some(existing) = self.receipts_by_job_id.get(&job.job_id) {
            if existing.source_id != job.source_id {
                return Err(ProductionError::ConflictingSourceForSameId);
            }
            return Ok(existing.clone());
        }

        let receipt = complete_atomic(job, input_lots, tool, actor_id, tick)?;
        self.receipts_by_job_id
            .insert(job.job_id.clone(), receipt.clone());
        Ok(receipt)
    }
}

use crate::loot::{regional_trophy_catalog, BEAST_SINEW};
use crate::settlements::{FacilityKind, Settlement};
use crate::status::StatusProposal;
use crate::trophy::{TrophyItemRecord, TrophyKind, TrophyStack, TrophyStation};
use crate::TargetRef;
use std::sync::OnceLock;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Workstation {
    Forge,
    Alchemy,
    Cooking,
    Tailoring,
    Carpentry,
    HuntingLodge,
    HarvestBench,
    Market,
}

impl Workstation {
    pub fn count_at(self, settlement: &Settlement) -> u32 {
        use FacilityKind::*;
        let (facilities, shops): (&[FacilityKind], &[&str]) = match self {
            Self::Forge => (&[Smithy, Smelter], &["blacksmith"]),
            Self::Alchemy => (&[Healer], &["apothecary"]),
            Self::Cooking => (&[Inn, Campfire], &["bakery", "tavern"]),
            Self::Tailoring => (&[Guildhall], &["tailor"]),
            Self::Carpentry => (&[Lumberyard, Guildhall], &["cartwright"]),
            Self::HuntingLodge => (&[HuntingLodge], &[]),
            Self::HarvestBench => (&[Granary, Lumberyard, FishingDock], &[]),
            Self::Market => (&[Market], &["general_store"]),
        };
        let facility_count: u32 = facilities
            .iter()
            .map(|&kind| settlement.facility_count(kind))
            .sum();
        let shop_count = settlement
            .layout
            .shop_mix
            .iter()
            .filter(|shop| shops.contains(&shop.kind))
            .map(|shop| shop.count)
            .sum();
        facility_count.max(shop_count)
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RegionalRecipe {
    pub id: String,
    pub station: Workstation,
    pub inputs: Vec<TrophyStack>,
    pub output: TrophyStack,
    pub trophy: Option<TrophyItemRecord>,
    pub min_rank: u32,
    pub xp: u64,
    pub consumable: Option<ConsumableEffect>,
}

impl RegionalRecipe {
    pub fn profession(&self) -> &'static str {
        match self.station {
            Workstation::Forge => "blacksmith",
            Workstation::Alchemy => "alchemist",
            Workstation::Cooking => "cook",
            Workstation::Tailoring => "tailor",
            Workstation::Carpentry => "carpenter",
            Workstation::HuntingLodge => "hunter",
            Workstation::HarvestBench => "harvester",
            Workstation::Market => "merchant",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct ConsumableEffect {
    pub healing: u32,
    pub warmth_ticks: u64,
}

impl ConsumableEffect {
    pub fn status_proposal(self, target: TargetRef, item_id: &str) -> Option<StatusProposal> {
        (self.warmth_ticks > 0).then(|| StatusProposal {
            target,
            status_id: "warm_meal".into(),
            duration_ticks: Some(self.warmth_ticks),
            potency: 1.0,
            source_key: "regional_meal".into(),
            reason: item_id.into(),
        })
    }
}

pub fn regional_recipes() -> &'static BTreeMap<String, RegionalRecipe> {
    static RECIPES: OnceLock<BTreeMap<String, RegionalRecipe>> = OnceLock::new();
    RECIPES.get_or_init(|| {
        use Workstation::*;
        let mut recipes = BTreeMap::new();
        let stack = |(id, quantity): (&str, u32)| TrophyStack {
            item_id: id.into(),
            quantity,
        };
        let mut add = |id: &str, station, inputs: &[(&str, u32)], output, rank, consumable| {
            recipes.insert(
                id.into(),
                RegionalRecipe {
                    id: id.into(),
                    station,
                    inputs: inputs.iter().copied().map(stack).collect(),
                    output: stack(output),
                    min_rank: rank,
                    xp: 35,
                    trophy: None,
                    consumable,
                },
            );
        };

        add(
            "recipe_iron_ingot",
            Forge,
            &[("iron_ore", 2), ("coal", 1)],
            ("iron_ingot", 1),
            0,
            None,
        );
        add(
            "recipe_tempered_blade",
            Forge,
            &[("iron_ingot", 2), ("coal", 1)],
            ("quenched_blade", 1),
            1,
            None,
        );
        add(
            "recipe_pickaxe",
            Forge,
            &[("iron_ingot", 1), ("timber", 1)],
            ("pickaxe", 1),
            0,
            None,
        );
        add(
            "recipe_healing_draught",
            Alchemy,
            &[("herb", 2)],
            ("healing_draught", 1),
            0,
            Some(ConsumableEffect {
                healing: 12,
                warmth_ticks: 0,
            }),
        );
        add(
            "recipe_silver_oil",
            Alchemy,
            &[("silver_ore", 1), ("drop_gland_venom_vial", 1)],
            ("silver_oil", 1),
            1,
            None,
        );
        add(
            "recipe_trail_ration",
            Cooking,
            &[("grain", 2), ("sea_salt", 1)],
            ("trail_ration", 2),
            0,
            Some(ConsumableEffect {
                healing: 4,
                warmth_ticks: 0,
            }),
        );
        for (recipe, input, output, healing, warmth) in [
            (
                "recipe_hearth_stew",
                "drop_meat_raw_cut",
                "hearth_stew",
                8,
                300,
            ),
            (
                "recipe_marbled_stew",
                "drop_meat_prime_marbled",
                "marbled_stew",
                14,
                450,
            ),
            (
                "recipe_gourmet_stew",
                "drop_meat_gourmet_roastcut",
                "gourmet_stew",
                24,
                600,
            ),
        ] {
            add(
                recipe,
                Cooking,
                &[(input, 1)],
                (output, 1),
                0,
                Some(ConsumableEffect {
                    healing,
                    warmth_ticks: warmth,
                }),
            );
        }
        add(
            "recipe_leather_armor",
            Tailoring,
            &[("drop_hide_rough_bundle", 1), (BEAST_SINEW, 1)],
            ("leather_armor", 1),
            0,
            None,
        );
        add(
            "recipe_leather_backpack",
            Tailoring,
            &[("drop_pelt_thick_fur_roll", 1), (BEAST_SINEW, 1)],
            ("leather_backpack", 1),
            0,
            None,
        );
        add(
            "recipe_wooden_crate",
            Carpentry,
            &[("timber", 2)],
            ("wooden_crate", 1),
            0,
            None,
        );
        add(
            "recipe_wooden_shield",
            Carpentry,
            &[("timber", 2), ("drop_carapace_chitin_shard", 1)],
            ("wooden_shield", 1),
            0,
            None,
        );
        add(
            "recipe_snare_trap",
            HuntingLodge,
            &[("timber", 1), (BEAST_SINEW, 1)],
            ("hunting_trap", 1),
            0,
            None,
        );
        add(
            "recipe_oak_plank",
            Carpentry,
            &[("timber", 1)],
            ("oak_plank", 1),
            0,
            None,
        );
        add(
            "recipe_timber_frame",
            Carpentry,
            &[("oak_plank", 3)],
            ("timber_frame", 1),
            1,
            None,
        );
        add(
            "recipe_bundle_herbs",
            HarvestBench,
            &[("herb", 2)],
            ("herb_bundle", 1),
            0,
            None,
        );
        add(
            "recipe_pack_trade_rations",
            Market,
            &[("wooden_crate", 1), ("trail_ration", 4)],
            ("rations", 4),
            0,
            Some(ConsumableEffect {
                healing: 4,
                warmth_ticks: 0,
            }),
        );
        for spec in regional_trophy_catalog().recipes() {
            let trophy = spec.item_record(spec.output.quantity);
            recipes.insert(
                spec.id.clone(),
                RegionalRecipe {
                    id: spec.id.clone(),
                    station: match spec.station {
                        TrophyStation::Forge => Forge,
                        TrophyStation::Cooking => Cooking,
                    },
                    inputs: spec.inputs.clone(),
                    output: spec.output.clone(),
                    min_rank: 0,
                    xp: 35,
                    consumable: (spec.kind == TrophyKind::Dish).then_some(ConsumableEffect {
                        healing: trophy.effects.healing,
                        warmth_ticks: 300,
                    }),
                    trophy: Some(trophy),
                },
            );
        }
        recipes
    })
}

/// An identified material deficit from a workshop's daily production order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct WorkshopShortage {
    pub settlement_id: String,
    pub recipe_id: String,
    pub item_id: String,
    pub missing: u32,
}
