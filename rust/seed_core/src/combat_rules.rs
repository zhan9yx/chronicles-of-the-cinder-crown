//! Unified combat adjudication rules: checks, advantage/disadvantage, saving throws,
//! resources, cover, defense/parry/dodge windows, reactions, interrupts, threat,
//! impact projection, and elemental surface chains for M3 Wave 309 (Seat 309A).
//!
//! Aligns with `src/combat/hybrid/CombatImpact.js` and `combat.rs` elemental multipliers.
//! Zero `.unwrap()`, zero `.expect()`, zero `unsafe`, and zero wall-clock dependencies.

use crate::rng::SeedRng;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Default maximum elemental surface chain hops (matches `CombatPresentationDirector.js`).
pub const MAX_ELEMENTAL_CHAIN_DEPTH: usize = 4;

/// Perfect parry / guard window duration in milliseconds (matches `CombatImpact.js`).
pub const PARRY_WINDOW_MS: u64 = 180;

/// Dodge invulnerability window duration in milliseconds (matches `CombatImpact.js`).
pub const DODGE_WINDOW_MS: u64 = 280;

/// Roll advantage/disadvantage mode for d20 attack checks and saving throws.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum RollMode {
    Normal,
    Advantage,
    Disadvantage,
}

impl RollMode {
    /// Combine advantage and disadvantage flags using standard cancellation rules:
    /// having both Advantage and Disadvantage cancels out to `Normal`.
    pub const fn combine(has_advantage: bool, has_disadvantage: bool) -> Self {
        match (has_advantage, has_disadvantage) {
            (true, false) => Self::Advantage,
            (false, true) => Self::Disadvantage,
            _ => Self::Normal,
        }
    }
}

/// Cover degree protecting a target against attacks and Dexterity saving throws.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum CoverKind {
    None,
    Half,
    ThreeQuarters,
    Full,
}

impl CoverKind {
    /// Armor Class and Dexterity save bonus granted by cover.
    pub const fn ac_and_save_bonus(self) -> i32 {
        match self {
            Self::None => 0,
            Self::Half => 2,
            Self::ThreeQuarters => 5,
            Self::Full => 0,
        }
    }

    /// Returns `true` when direct targeting is blocked by total cover.
    pub const fn blocks_direct_targeting(self) -> bool {
        matches!(self, Self::Full)
    }
}

/// Active defensive stance evaluated at a specific simulation timestamp.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DefenseKind {
    None,
    Dodge,
    Guard,
    Parry,
}

/// Timed defense window matching `CombatImpact.js::defenseAt`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DefenseWindow {
    pub kind: DefenseKind,
    pub start_ms: u64,
    #[serde(default)]
    pub end_ms: Option<u64>,
}

/// Evaluate active defense at `sim_ms` matching `CombatImpact.js::defenseAt`:
/// - `Dodge`: `elapsed < 280` -> `Dodge`, else `None`.
/// - `Guard`: `elapsed < 180` -> `Parry`, else `Guard`.
/// - `Parry`: `elapsed < 180` -> `Parry`, else `None`.
pub fn defense_at(defense: Option<&DefenseWindow>, sim_ms: u64) -> DefenseKind {
    let Some(def) = defense else {
        return DefenseKind::None;
    };
    if sim_ms < def.start_ms {
        return DefenseKind::None;
    }
    if let Some(end_ms) = def.end_ms {
        if sim_ms >= end_ms {
            return DefenseKind::None;
        }
    }
    let elapsed = sim_ms - def.start_ms;
    match def.kind {
        DefenseKind::Dodge => {
            if elapsed < DODGE_WINDOW_MS {
                DefenseKind::Dodge
            } else {
                DefenseKind::None
            }
        }
        DefenseKind::Guard => {
            if elapsed < PARRY_WINDOW_MS {
                DefenseKind::Parry
            } else {
                DefenseKind::Guard
            }
        }
        DefenseKind::Parry => {
            if elapsed < PARRY_WINDOW_MS {
                DefenseKind::Parry
            } else {
                DefenseKind::None
            }
        }
        DefenseKind::None => DefenseKind::None,
    }
}

/// Reaction trigger category.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ReactionKind {
    OpportunityAttack,
    Counterspell,
    ParryRiposte,
    ShieldBlock,
}

/// Errors returned by unified combat rules validation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum CombatRuleError {
    #[error("target is behind full cover and cannot be directly targeted")]
    BlockedByFullCover,
    #[error("actor '{actor_id}' cannot spend reaction (remaining: {remaining}, incapacitated: {incapacitated})")]
    ReactionBlocked {
        actor_id: String,
        remaining: u32,
        incapacitated: bool,
    },
    #[error("insufficient {resource}: required {required}, available {available}")]
    InsufficientResource {
        resource: String,
        required: u32,
        available: u32,
    },
}

/// Per-round reaction budget enforcing `ReactionResolver` eligibility rules.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReactionBudget {
    pub reactions_remaining: u32,
    pub incapacitated: bool,
}

impl ReactionBudget {
    /// Standard 1-reaction-per-round living actor budget.
    pub const fn ready() -> Self {
        Self {
            reactions_remaining: 1,
            incapacitated: false,
        }
    }

    /// Returns `true` if the actor can currently spend a reaction.
    pub const fn can_spend(&self) -> bool {
        !self.incapacitated && self.reactions_remaining > 0
    }

    /// Consume one reaction atomically or return `ReactionBlocked`.
    pub fn spend(&mut self, actor_id: &str) -> Result<(), CombatRuleError> {
        if !self.can_spend() {
            return Err(CombatRuleError::ReactionBlocked {
                actor_id: actor_id.to_string(),
                remaining: self.reactions_remaining,
                incapacitated: self.incapacitated,
            });
        }
        self.reactions_remaining -= 1;
        Ok(())
    }
}

/// Integer combat resource pool and cost for atomic deduction.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ResourcePool {
    pub stamina: u32,
    pub mana: u32,
    pub action_points: u32,
}

impl ResourcePool {
    /// Atomically deduct `cost` from `self`, or return an error leaving `self` untouched.
    pub fn deduct(&mut self, cost: ResourcePool) -> Result<(), CombatRuleError> {
        if self.stamina < cost.stamina {
            return Err(CombatRuleError::InsufficientResource {
                resource: "stamina".to_string(),
                required: cost.stamina,
                available: self.stamina,
            });
        }
        if self.mana < cost.mana {
            return Err(CombatRuleError::InsufficientResource {
                resource: "mana".to_string(),
                required: cost.mana,
                available: self.mana,
            });
        }
        if self.action_points < cost.action_points {
            return Err(CombatRuleError::InsufficientResource {
                resource: "action_points".to_string(),
                required: cost.action_points,
                available: self.action_points,
            });
        }
        self.stamina -= cost.stamina;
        self.mana -= cost.mana;
        self.action_points -= cost.action_points;
        Ok(())
    }
}

/// Deterministic d20 roll helper using `SeedRng` (`1..=20`).
pub fn roll_d20(rng: &mut SeedRng) -> u8 {
    rng.range_i32(1, 20) as u8
}

/// Roll one or two d20 dice according to `RollMode`, returning `(chosen, roll_a, roll_b)`.
pub fn roll_d20_with_mode(rng: &mut SeedRng, mode: RollMode) -> (u8, u8, Option<u8>) {
    let a = roll_d20(rng);
    match mode {
        RollMode::Normal => (a, a, None),
        RollMode::Advantage => {
            let b = roll_d20(rng);
            (a.max(b), a, Some(b))
        }
        RollMode::Disadvantage => {
            let b = roll_d20(rng);
            (a.min(b), a, Some(b))
        }
    }
}

/// Inputs for a unified attack check (d20 + attack_bonus vs target_ac + cover).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct AttackCheckInput {
    pub attack_bonus: i32,
    pub target_ac: i32,
    pub cover: CoverKind,
    pub roll_mode: RollMode,
}

/// Deterministic outcome of an attack check.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct AttackCheckOutcome {
    pub natural_roll: u8,
    pub roll_a: u8,
    pub roll_b: Option<u8>,
    pub total: i32,
    pub effective_ac: i32,
    pub hit: bool,
    pub is_crit: bool,
    pub is_fumble: bool,
}

/// Evaluate an attack check under unified rules, rejecting direct targeting behind `CoverKind::Full`.
pub fn roll_attack_check(
    input: AttackCheckInput,
    rng: &mut SeedRng,
) -> Result<AttackCheckOutcome, CombatRuleError> {
    if input.cover.blocks_direct_targeting() {
        return Err(CombatRuleError::BlockedByFullCover);
    }
    let (natural_roll, roll_a, roll_b) = roll_d20_with_mode(rng, input.roll_mode);
    let effective_ac = input.target_ac.saturating_add(input.cover.ac_and_save_bonus());
    let total = i32::from(natural_roll).saturating_add(input.attack_bonus);
    let is_crit = natural_roll == 20;
    let is_fumble = natural_roll == 1;
    let hit = is_crit || (!is_fumble && total >= effective_ac);
    Ok(AttackCheckOutcome {
        natural_roll,
        roll_a,
        roll_b,
        total,
        effective_ac,
        hit,
        is_crit,
        is_fumble,
    })
}

/// Inputs for a unified saving throw (d20 + save_bonus + cover vs difficulty_class).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavingThrowInput {
    pub save_bonus: i32,
    pub difficulty_class: i32,
    pub cover: CoverKind,
    pub roll_mode: RollMode,
    pub half_damage_on_save: bool,
}

/// Deterministic outcome of a saving throw.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavingThrowOutcome {
    pub natural_roll: u8,
    pub roll_a: u8,
    pub roll_b: Option<u8>,
    pub total: i32,
    pub difficulty_class: i32,
    pub succeeded: bool,
    /// Damage multiplier in permille (`1000` = full, `500` = half, `0` = negated).
    pub damage_multiplier_pm: u32,
}

/// Evaluate a saving throw under unified rules.
pub fn roll_saving_throw(input: SavingThrowInput, rng: &mut SeedRng) -> SavingThrowOutcome {
    let (natural_roll, roll_a, roll_b) = roll_d20_with_mode(rng, input.roll_mode);
    let cover_bonus = input.cover.ac_and_save_bonus();
    let total = i32::from(natural_roll)
        .saturating_add(input.save_bonus)
        .saturating_add(cover_bonus);
    let succeeded = total >= input.difficulty_class;
    let damage_multiplier_pm = if !succeeded {
        1_000
    } else if input.half_damage_on_save {
        500
    } else {
        0
    };
    SavingThrowOutcome {
        natural_roll,
        roll_a,
        roll_b,
        total,
        difficulty_class: input.difficulty_class,
        succeeded,
        damage_multiplier_pm,
    }
}

/// Target poise/part/link state projected by [`project_impact`] (mirrors `CombatImpact.js`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImpactState {
    pub actor_id: String,
    pub poise: u32,
    pub link: u32,
    pub parts: BTreeMap<String, u32>,
    pub broken_parts: Vec<String>,
}

/// Immutable receipt summary fed into [`project_impact`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImpactReceiptInput {
    pub ok: bool,
    pub hit: bool,
    pub total_damage: u32,
    #[serde(default)]
    pub part_id: Option<String>,
}

/// Skill impact parameters fed into [`project_impact`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SkillImpactSpec {
    pub poise: u32,
    pub part: u32,
    pub link: u32,
    #[serde(default)]
    pub part_id: Option<String>,
}

/// Output of [`project_impact`], matching `CombatImpact.js::projectImpact`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImpactProjection {
    pub state: ImpactState,
    pub broken_parts: Vec<String>,
    pub staggered: bool,
    pub link_delta: u32,
}

/// Project poise break, part break, and link gain from a confirmed hit receipt,
/// matching `CombatImpact.js::projectImpact`.
pub fn project_impact(
    state: &ImpactState,
    receipt: &ImpactReceiptInput,
    skill: &SkillImpactSpec,
) -> ImpactProjection {
    let mut next = state.clone();
    let mut broken_parts = Vec::new();
    if !receipt.ok || !receipt.hit || receipt.total_damage == 0 {
        return ImpactProjection {
            state: next,
            broken_parts,
            staggered: false,
            link_delta: 0,
        };
    }

    let before_poise = next.poise;
    next.poise = before_poise.saturating_sub(skill.poise);
    let staggered = before_poise > 0 && next.poise == 0;

    let selected_part = skill.part_id.as_ref().or(receipt.part_id.as_ref());
    if let Some(part_id) = selected_part {
        if let Some(part_hp) = next.parts.get_mut(part_id) {
            if *part_hp > 0 {
                *part_hp = part_hp.saturating_sub(skill.part);
                if *part_hp == 0 {
                    broken_parts.push(part_id.clone());
                    let mut uniq: BTreeSet<String> = next.broken_parts.iter().cloned().collect();
                    uniq.insert(part_id.clone());
                    next.broken_parts = uniq.into_iter().collect();
                }
            }
        }
    }

    let initial_link = next.link;
    next.link = initial_link.saturating_add(skill.link).min(100);
    let link_delta = next.link.saturating_sub(initial_link);

    ImpactProjection {
        state: next,
        broken_parts,
        staggered,
        link_delta,
    }
}

/// Breadth-first elemental surface propagation matching `CombatImpact.js::resolveSurfaceChain`.
/// Returns sorted newly reached surface IDs excluding `seed`.
pub fn resolve_surface_chain(
    seed: &str,
    neighbors: &BTreeMap<String, Vec<String>>,
    max_depth: usize,
) -> Vec<String> {
    let mut seen: BTreeSet<String> = BTreeSet::new();
    seen.insert(seed.to_string());
    let mut frontier: Vec<String> = vec![seed.to_string()];

    for _hop in 0..max_depth {
        if frontier.is_empty() {
            break;
        }
        let mut next: Vec<String> = Vec::new();
        for id in &frontier {
            if let Some(adj_list) = neighbors.get(id) {
                for adj in adj_list {
                    if seen.insert(adj.clone()) {
                        next.push(adj.clone());
                    }
                }
            }
        }
        next.sort();
        frontier = next;
    }

    seen.remove(seed);
    seen.into_iter().collect()
}

/// Unified elemental multiplier (in permille, `1000` = 1.0x) and reaction name
/// aligned with `combat.rs::resolve_elemental_effect`.
pub fn resolve_elemental_multiplier_pm(
    element: &str,
    was_wet: bool,
    was_chilled: bool,
    was_frozen: bool,
    was_burning: bool,
) -> (u32, Option<&'static str>) {
    match element.trim().to_ascii_lowercase().as_str() {
        "lightning" | "electric" | "shock" => {
            if was_wet {
                (1_500, Some("electro_charged"))
            } else {
                (1_000, None)
            }
        }
        "fire" => {
            if was_frozen {
                (1_250, Some("melt"))
            } else if was_wet {
                (800, Some("vaporize_dampen"))
            } else {
                (1_000, None)
            }
        }
        "water" => {
            if was_burning {
                (1_200, Some("extinguish"))
            } else {
                (1_000, None)
            }
        }
        "ice" | "frost" | "cold" => {
            if was_wet || was_chilled {
                (1_250, Some("freeze"))
            } else {
                (1_000, None)
            }
        }
        _ => (1_000, None),
    }
}

/// Unified integer threat calculation (`damage + poise_damage / 2 + taunt_bonus`).
pub const fn compute_threat(damage: u32, poise_damage: u32, taunt_bonus: u32) -> u32 {
    damage
        .saturating_add(poise_damage / 2)
        .saturating_add(taunt_bonus)
}
