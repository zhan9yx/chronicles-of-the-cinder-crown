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

// ============================================================================
// M3-07 Unified Real-Time + Tactical Turn-Based Shared Rules & Environment
// ============================================================================

/// Default tactical Action Points granted per combatant turn.
pub const TACTICAL_AP_PER_TURN: u32 = 4;

/// Default movement distance (meters) per 1 tactical Action Point.
pub const TACTICAL_MOVE_METERS_PER_AP: f32 = 3.0;

/// Minimum vertical height advantage (meters) for high-ground bonuses.
pub const ELEVATION_ADVANTAGE_THRESHOLD_M: f32 = 1.5;

/// Minimum ledge drop (meters) that inflicts fall damage on push-off.
pub const LEDGE_FALL_MIN_DROP_M: f32 = 2.0;

/// Fall damage per meter dropped past the safe landing threshold.
pub const LEDGE_FALL_DAMAGE_PER_M: f32 = 12.0;

/// Elevation evaluation shared across Real-Time and Tactical Turn-Based combat.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ElevationDeltaOutcome {
    pub height_diff_m: f32,
    pub roll_mode: RollMode,
    /// Damage multiplier in permille (`1150` = high ground, `1000` = level, `900` = low ground).
    pub damage_multiplier_pm: u32,
    pub high_ground: bool,
    pub low_ground: bool,
}

/// Evaluate high-ground / low-ground advantage from attacker and target world Y coordinates.
pub fn evaluate_elevation_advantage(attacker_y: f32, target_y: f32) -> ElevationDeltaOutcome {
    let diff = if attacker_y.is_finite() && target_y.is_finite() {
        attacker_y - target_y
    } else {
        0.0
    };
    if diff >= ELEVATION_ADVANTAGE_THRESHOLD_M {
        ElevationDeltaOutcome {
            height_diff_m: diff,
            roll_mode: RollMode::Advantage,
            damage_multiplier_pm: 1_150,
            high_ground: true,
            low_ground: false,
        }
    } else if diff <= -ELEVATION_ADVANTAGE_THRESHOLD_M {
        ElevationDeltaOutcome {
            height_diff_m: diff,
            roll_mode: RollMode::Disadvantage,
            damage_multiplier_pm: 900,
            high_ground: false,
            low_ground: true,
        }
    } else {
        ElevationDeltaOutcome {
            height_diff_m: diff,
            roll_mode: RollMode::Normal,
            damage_multiplier_pm: 1_000,
            high_ground: false,
            low_ground: false,
        }
    }
}

/// Compute ledge fall damage from a vertical drop distance in meters.
pub fn compute_ledge_fall_damage(drop_height_m: f32) -> f32 {
    if !drop_height_m.is_finite() || drop_height_m < LEDGE_FALL_MIN_DROP_M {
        return 0.0;
    }
    ((drop_height_m - 1.0).max(0.0)) * LEDGE_FALL_DAMAGE_PER_M
}

/// Deterministically convert weapon/skill stamina, mana, and timeline duration into
/// tactical Action Points (`1..=TACTICAL_AP_PER_TURN`), shared identically across modes.
pub fn compute_skill_ap_cost(
    stamina_cost: f32,
    mana_cost: f32,
    windup_ms: u64,
    active_ms: u64,
    recovery_ms: u64,
) -> u32 {
    let stam = if stamina_cost.is_finite() {
        stamina_cost.max(0.0)
    } else {
        0.0
    };
    let mana = if mana_cost.is_finite() {
        mana_cost.max(0.0)
    } else {
        0.0
    };
    let total_ms = windup_ms
        .saturating_add(active_ms)
        .saturating_add(recovery_ms);
    let resource_weight = (stam + mana) / 22.0;
    let time_weight = (total_ms as f32) / 650.0;
    let raw = resource_weight.max(time_weight).ceil() as u32;
    raw.clamp(1, TACTICAL_AP_PER_TURN)
}

/// Deterministically compute tactical Action Point cost for moving `distance_m` meters.
pub fn compute_movement_ap_cost(distance_m: f32) -> u32 {
    if !distance_m.is_finite() || distance_m <= 0.05 {
        return 0;
    }
    let steps = (distance_m / TACTICAL_MOVE_METERS_PER_AP).ceil() as u32;
    steps.max(1)
}

/// Authoritative weapon/skill profile shared identically by Real-Time and Tactical Turn-Based modes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct UnifiedWeaponProfile {
    pub weapon_id: String,
    pub skill_id: String,
    pub name: String,
    pub range_m: f32,
    pub stamina_cost: f32,
    pub mana_cost: f32,
    pub ap_cost: u32,
    pub cooldown_ms: u64,
    pub windup_ms: u64,
    pub active_ms: u64,
    pub recovery_ms: u64,
    #[serde(default)]
    pub is_projectile: bool,
    #[serde(default)]
    pub projectile_flight_ms: u64,
    pub base_damage: f32,
    pub poise_damage: f32,
    #[serde(default)]
    pub knockback_m: f32,
    pub element: String,
    #[serde(default = "default_hitstop_ms")]
    pub hitstop_ms: u64,
    #[serde(default)]
    pub destructible_power: f32,
    #[serde(default = "default_true_rule")]
    pub can_be_blocked_by_cover: bool,
    #[serde(default = "default_true_rule")]
    pub interruptible_during_windup: bool,
    #[serde(default)]
    pub swing_archetype: String,
    #[serde(default)]
    pub vfx_school: String,
    #[serde(default)]
    pub delivery_shape: String,
}

fn default_hitstop_ms() -> u64 {
    60
}

fn default_true_rule() -> bool {
    true
}

impl UnifiedWeaponProfile {
    /// Ensure `ap_cost` matches the canonical resource/timeline conversion if left as zero.
    pub fn effective_ap_cost(&self) -> u32 {
        if self.ap_cost > 0 {
            self.ap_cost.min(TACTICAL_AP_PER_TURN)
        } else {
            compute_skill_ap_cost(
                self.stamina_cost,
                self.mana_cost,
                self.windup_ms,
                self.active_ms,
                self.recovery_ms,
            )
        }
    }
}

/// Extended elemental reaction resolver including oil ignition alongside water/ice/fire/lightning.
/// Returns `(multiplier_pm, reaction_name, applied_status_id)`.
pub fn resolve_elemental_reaction_full(
    element: &str,
    was_wet: bool,
    was_chilled: bool,
    was_frozen: bool,
    was_burning: bool,
    was_oiled: bool,
) -> (u32, Option<&'static str>, Option<&'static str>) {
    let norm = element.trim().to_ascii_lowercase();
    if norm == "fire" && was_oiled {
        return (1_600, Some("oil_ignition"), Some("burning"));
    }
    if norm == "oil" {
        if was_burning {
            return (1_400, Some("oil_ignition"), Some("burning"));
        }
        return (1_000, None, None);
    }
    let (mult_pm, reaction) =
        resolve_elemental_multiplier_pm(&norm, was_wet, was_chilled, was_frozen, was_burning);
    let status = match norm.as_str() {
        "lightning" | "electric" | "shock" => Some("shocked"),
        "fire" => Some("burning"),
        "water" => Some("wet"),
        "ice" | "frost" | "cold" => {
            if was_wet || was_chilled {
                Some("frozen")
            } else {
                Some("chilled")
            }
        }
        _ => None,
    };
    (mult_pm, reaction, status)
}

/// Shared inputs for mode-agnostic weapon damage and displacement resolution.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct UnifiedDamageInput {
    pub base_damage: f32,
    pub attack_power: f32,
    pub target_defense: f32,
    pub is_crit: bool,
    pub cover: CoverKind,
    pub elevation_diff_m: f32,
    pub element: String,
    pub was_wet: bool,
    pub was_chilled: bool,
    pub was_frozen: bool,
    pub was_burning: bool,
    pub was_oiled: bool,
    pub active_defense: DefenseKind,
    pub poise_damage: f32,
    pub knockback_m: f32,
}

/// Mode-agnostic output of [`resolve_unified_damage`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct UnifiedDamageOutput {
    pub damage_dealt: f32,
    pub poise_damage: f32,
    pub knockback_m: f32,
    pub element_multiplier: f32,
    pub elevation_multiplier: f32,
    pub cover_multiplier: f32,
    pub defense_multiplier: f32,
    pub elemental_reaction: Option<String>,
    pub applied_status_id: Option<String>,
    pub negated_by_defense: bool,
    pub parried: bool,
}

/// Single-truth damage, poise, elemental reaction, cover, elevation, defense, and knockback
/// calculation shared verbatim by Real-Time and Tactical Turn-Based combat.
pub fn resolve_unified_damage(input: &UnifiedDamageInput) -> UnifiedDamageOutput {
    let base = if input.base_damage.is_finite() {
        input.base_damage.max(0.0)
    } else {
        0.0
    };
    let atk = if input.attack_power.is_finite() {
        input.attack_power.max(0.0)
    } else {
        0.0
    };
    let def = if input.target_defense.is_finite() {
        input.target_defense.max(0.0)
    } else {
        0.0
    };
    let poise_in = if input.poise_damage.is_finite() {
        input.poise_damage.max(0.0)
    } else {
        0.0
    };
    let kb_in = if input.knockback_m.is_finite() {
        input.knockback_m.max(0.0)
    } else {
        0.0
    };

    let (elem_pm, reaction, status_id) = resolve_elemental_reaction_full(
        &input.element,
        input.was_wet,
        input.was_chilled,
        input.was_frozen,
        input.was_burning,
        input.was_oiled,
    );
    let element_multiplier = (elem_pm as f32) / 1_000.0;

    let elev = evaluate_elevation_advantage(input.elevation_diff_m, 0.0);
    let elevation_multiplier = (elev.damage_multiplier_pm as f32) / 1_000.0;

    let cover_multiplier = match input.cover {
        CoverKind::None => 1.0,
        CoverKind::Half => 0.85,
        CoverKind::ThreeQuarters => 0.65,
        CoverKind::Full => 0.0,
    };

    let (defense_multiplier, poise_mult, kb_mult, negated, parried) = match input.active_defense {
        DefenseKind::None => (1.0, 1.0, 1.0, false, false),
        DefenseKind::Dodge => (0.0, 0.0, 0.0, true, false),
        DefenseKind::Parry => (0.0, 0.0, 0.0, true, true),
        DefenseKind::Guard => (0.45, 0.50, 0.35, false, false),
    };

    let crit_multiplier = if input.is_crit { 1.5_f32 } else { 1.0_f32 };

    let damage_dealt = if base <= 0.0 || negated || cover_multiplier <= 0.0 {
        0.0
    } else {
        let mitigated = (base + atk - def * 0.5).max(1.0);
        round_combat_f32(
            mitigated
                * crit_multiplier
                * element_multiplier
                * elevation_multiplier
                * cover_multiplier
                * defense_multiplier,
        )
    };

    let poise_damage = if negated || cover_multiplier <= 0.0 {
        0.0
    } else {
        round_combat_f32(poise_in * poise_mult * elevation_multiplier)
    };

    let knockback_m = if negated || cover_multiplier <= 0.0 {
        0.0
    } else {
        round_combat_f32(kb_in * kb_mult)
    };

    UnifiedDamageOutput {
        damage_dealt,
        poise_damage,
        knockback_m,
        element_multiplier,
        elevation_multiplier,
        cover_multiplier,
        defense_multiplier,
        elemental_reaction: reaction.map(str::to_string),
        applied_status_id: if negated || cover_multiplier <= 0.0 {
            None
        } else {
            status_id.map(str::to_string)
        },
        negated_by_defense: negated,
        parried,
    }
}

/// Elevated terrain platform / cliff edge for ledge push-off resolution.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TerrainLedge {
    pub id: String,
    pub min_xz: [f32; 2],
    pub max_xz: [f32; 2],
    pub top_y: f32,
    pub drop_y: f32,
}

impl TerrainLedge {
    /// Returns `true` if world `(x, z)` lies within this elevated platform footprint.
    pub fn contains_xz(&self, x: f32, z: f32) -> bool {
        x >= self.min_xz[0] && x <= self.max_xz[0] && z >= self.min_xz[1] && z <= self.max_xz[1]
    }
}

/// Destructible or solid battlefield cover obstacle.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CoverObstacle {
    pub id: String,
    pub center: [f32; 3],
    pub radius_m: f32,
    pub cover: CoverKind,
    pub hp: f32,
    pub max_hp: f32,
    pub destructible: bool,
}

impl CoverObstacle {
    /// Returns `true` while this obstacle is intact (`hp > 0` or indestructible).
    pub fn is_intact(&self) -> bool {
        !self.destructible || self.hp > 0.0
    }
}

/// Elemental ground surface patch (water puddle, oil slick, fire pool, ice sheet, etc.).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SurfacePatch {
    pub id: String,
    pub center: [f32; 3],
    pub radius_m: f32,
    pub element: String,
    #[serde(default)]
    pub neighbors: Vec<String>,
}

/// Result of pushing a combatant across a terrain ledge boundary.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LedgeFallOutcome {
    pub ledge_id: String,
    pub drop_height_m: f32,
    pub fall_damage: f32,
    pub landing_position: [f32; 3],
}

/// Result of triggering an elemental surface chain on the shared battlefield.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ElementalChainOutcome {
    pub seed_patch_id: Option<String>,
    pub reaction: Option<String>,
    pub affected_patch_ids: Vec<String>,
    pub resulting_surface_element: Option<String>,
    pub chain_damage: f32,
    pub chain_status_id: Option<String>,
}

/// Authoritative shared battlefield environment state consumed identically by both
/// Real-Time and Tactical Turn-Based combat modes.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
pub struct CombatEnvironment {
    #[serde(default)]
    pub covers: BTreeMap<String, CoverObstacle>,
    #[serde(default)]
    pub ledges: Vec<TerrainLedge>,
    #[serde(default)]
    pub surfaces: BTreeMap<String, SurfacePatch>,
    #[serde(default)]
    pub destroyed_cover_ids: Vec<String>,
}

impl CombatEnvironment {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_cover(&mut self, obstacle: CoverObstacle) {
        self.covers.insert(obstacle.id.clone(), obstacle);
    }

    pub fn add_ledge(&mut self, ledge: TerrainLedge) {
        self.ledges.push(ledge);
    }

    pub fn add_surface(&mut self, patch: SurfacePatch) {
        self.surfaces.insert(patch.id.clone(), patch);
    }

    /// Evaluate the highest intact cover occluding the 2D XZ line segment from `from` to `to`.
    /// Elevated attackers looking significantly above low cover bypass `Half` cover.
    pub fn evaluate_cover_and_los(&self, from: [f32; 3], to: [f32; 3]) -> CoverKind {
        let mut strongest = CoverKind::None;
        let elev_advantage = (from[1] - to[1]) >= ELEVATION_ADVANTAGE_THRESHOLD_M;
        for obstacle in self.covers.values() {
            if !obstacle.is_intact() || obstacle.radius_m <= 0.0 {
                continue;
            }
            if segment_intersects_circle_xz(from, to, obstacle.center, obstacle.radius_m) {
                let effective = if elev_advantage && obstacle.cover == CoverKind::Half {
                    CoverKind::None
                } else {
                    obstacle.cover
                };
                if effective > strongest {
                    strongest = effective;
                }
            }
        }
        strongest
    }

    /// Return IDs of intact destructible cover obstacles within `radius_m` of `point`.
    pub fn destructible_covers_near(&self, point: [f32; 3], radius_m: f32) -> Vec<String> {
        let r = if radius_m.is_finite() {
            radius_m.max(0.0)
        } else {
            0.0
        };
        self.covers
            .values()
            .filter(|c| {
                c.destructible
                    && c.is_intact()
                    && distance_xz(point, c.center) <= r + c.radius_m.max(0.0)
            })
            .map(|c| c.id.clone())
            .collect()
    }

    /// Apply structural damage to destructible cover near `point`, returning newly destroyed IDs.
    pub fn damage_cover_near(&mut self, point: [f32; 3], radius_m: f32, damage: f32) -> Vec<String> {
        if !damage.is_finite() || damage <= 0.0 {
            return Vec::new();
        }
        let r = if radius_m.is_finite() {
            radius_m.max(0.0)
        } else {
            0.0
        };
        let mut newly_destroyed = Vec::new();
        for cover in self.covers.values_mut() {
            if !cover.destructible || cover.hp <= 0.0 {
                continue;
            }
            if distance_xz(point, cover.center) <= r + cover.radius_m.max(0.0) {
                cover.hp = (cover.hp - damage).max(0.0);
                if cover.hp <= 0.0 {
                    newly_destroyed.push(cover.id.clone());
                    if !self.destroyed_cover_ids.contains(&cover.id) {
                        self.destroyed_cover_ids.push(cover.id.clone());
                    }
                }
            }
        }
        newly_destroyed
    }

    /// Apply horizontal displacement and detect whether the actor was pushed off an elevated ledge.
    pub fn evaluate_ledge_push(
        &self,
        start_pos: [f32; 3],
        displacement_xz: [f32; 2],
    ) -> ([f32; 3], Option<LedgeFallOutcome>) {
        let mut next = [
            start_pos[0] + displacement_xz[0],
            start_pos[1],
            start_pos[2] + displacement_xz[1],
        ];
        for ledge in &self.ledges {
            let started_on_ledge = ledge.contains_xz(start_pos[0], start_pos[2])
                && (start_pos[1] - ledge.top_y).abs() <= 0.75;
            if started_on_ledge && !ledge.contains_xz(next[0], next[2]) {
                let drop_height_m = (ledge.top_y - ledge.drop_y).max(0.0);
                next[1] = ledge.drop_y;
                let fall_damage = compute_ledge_fall_damage(drop_height_m);
                return (
                    next,
                    Some(LedgeFallOutcome {
                        ledge_id: ledge.id.clone(),
                        drop_height_m,
                        fall_damage,
                        landing_position: next,
                    }),
                );
            }
        }
        (next, None)
    }

    /// Return the surface patch ID covering `point`, if any.
    pub fn surface_at(&self, point: [f32; 3]) -> Option<&SurfacePatch> {
        self.surfaces
            .values()
            .find(|p| distance_xz(point, p.center) <= p.radius_m.max(0.0))
    }

    /// Preview elemental surface chain propagation without mutating environment state.
    pub fn preview_elemental_surface(
        &self,
        impact_point: [f32; 3],
        element: &str,
    ) -> ElementalChainOutcome {
        let Some(seed) = self.surface_at(impact_point) else {
            return ElementalChainOutcome {
                seed_patch_id: None,
                reaction: None,
                affected_patch_ids: Vec::new(),
                resulting_surface_element: None,
                chain_damage: 0.0,
                chain_status_id: None,
            };
        };
        let norm_in = element.trim().to_ascii_lowercase();
        let seed_elem = seed.element.trim().to_ascii_lowercase();
        let reaction_spec = match (norm_in.as_str(), seed_elem.as_str()) {
            ("lightning" | "electric" | "shock", "water") => Some((
                "electro_charged_surface",
                "electrified_water",
                14.0_f32,
                Some("shocked"),
            )),
            ("fire", "oil") => Some(("oil_ignition_chain", "fire", 18.0_f32, Some("burning"))),
            ("ice" | "frost" | "cold", "water") => {
                Some(("flash_freeze_surface", "ice", 10.0_f32, Some("frozen")))
            }
            ("water", "fire") => Some(("steam_extinguish", "steam", 6.0_f32, Some("wet"))),
            ("fire", "ice") => Some(("melt_surface", "water", 8.0_f32, Some("wet"))),
            _ => None,
        };
        let Some((reaction, next_elem, chain_damage, chain_status)) = reaction_spec else {
            return ElementalChainOutcome {
                seed_patch_id: Some(seed.id.clone()),
                reaction: None,
                affected_patch_ids: Vec::new(),
                resulting_surface_element: None,
                chain_damage: 0.0,
                chain_status_id: None,
            };
        };

        let mut neighbors_map: BTreeMap<String, Vec<String>> = BTreeMap::new();
        for patch in self.surfaces.values() {
            if patch.element.trim().eq_ignore_ascii_case(&seed_elem) {
                let compatible: Vec<String> = patch
                    .neighbors
                    .iter()
                    .filter(|nid| {
                        self.surfaces
                            .get(*nid)
                            .is_some_and(|n| n.element.trim().eq_ignore_ascii_case(&seed_elem))
                    })
                    .cloned()
                    .collect();
                neighbors_map.insert(patch.id.clone(), compatible);
            }
        }
        let mut affected = vec![seed.id.clone()];
        let chained = resolve_surface_chain(&seed.id, &neighbors_map, MAX_ELEMENTAL_CHAIN_DEPTH);
        affected.extend(chained);

        ElementalChainOutcome {
            seed_patch_id: Some(seed.id.clone()),
            reaction: Some(reaction.to_string()),
            affected_patch_ids: affected,
            resulting_surface_element: Some(next_elem.to_string()),
            chain_damage,
            chain_status_id: chain_status.map(str::to_string),
        }
    }

    /// Execute elemental surface chain propagation, mutating all reached compatible patches.
    pub fn propagate_elemental_surface(
        &mut self,
        impact_point: [f32; 3],
        element: &str,
    ) -> ElementalChainOutcome {
        let outcome = self.preview_elemental_surface(impact_point, element);
        if let Some(ref next_elem) = outcome.resulting_surface_element {
            for patch_id in &outcome.affected_patch_ids {
                if let Some(patch) = self.surfaces.get_mut(patch_id) {
                    patch.element = next_elem.clone();
                }
            }
        }
        outcome
    }
}

fn distance_xz(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dz = a[2] - b[2];
    (dx * dx + dz * dz).sqrt()
}

fn segment_intersects_circle_xz(
    a: [f32; 3],
    b: [f32; 3],
    center: [f32; 3],
    radius: f32,
) -> bool {
    let abx = b[0] - a[0];
    let abz = b[2] - a[2];
    let len_sq = abx * abx + abz * abz;
    if len_sq <= 1e-6 {
        return false;
    }
    let acx = center[0] - a[0];
    let acz = center[2] - a[2];
    let t = ((acx * abx + acz * abz) / len_sq).clamp(0.0, 1.0);
    // Exclude obstacles that are strictly behind endpoints if they merely contain the endpoint?
    // Keep strictly between endpoints unless target/caster is right beside cover:
    let closest_x = a[0] + abx * t;
    let closest_z = a[2] + abz * t;
    let dx = center[0] - closest_x;
    let dz = center[2] - closest_z;
    (dx * dx + dz * dz) <= radius * radius
}

fn round_combat_f32(value: f32) -> f32 {
    if value.is_finite() {
        (value * 100.0).round() / 100.0
    } else {
        0.0
    }
}
