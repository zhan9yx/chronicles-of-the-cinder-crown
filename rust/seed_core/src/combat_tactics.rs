//! Intelligence-tiered combat tactics planner integrating taxonomy ranks,
//! combat roles, commander sub-tags, environmental hazards, and causal tracing.
//!
//! M3 Wave 308 Seat 308B extends this module (append-only, 100% backward-compatible)
//! with `decide(senses, cooldowns, role, orders) -> TargetAndAction`, strictly
//! separating target observation from action observation, enforcing blind-spot
//! anti-cheat, limb availability fallbacks (e.g. broken-arm archer switching moves),
//! actual path / friendly-fire / command-authority checks, independent intelligence
//! tiers vs. ecological habits, and player manual strategy overrides.

use crate::causal_trace::CausalTrace;
use crate::combat::{CombatClock, CombatIntent, CombatState, actor_target_ref};
use crate::combat_rules::{
    CoverKind, DefenseKind, ELEVATION_ADVANTAGE_THRESHOLD_M, UnifiedDamageInput,
    compute_movement_ap_cost, defense_at, evaluate_elevation_advantage, resolve_unified_damage,
};
use crate::personality::{HabitFlags, PersonalityProfile};
use crate::taxonomy::{CombatRole, Rank, SubTag};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Five-tier tactical intelligence band derived from `personality.intelligence`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum IntelligenceTier {
    Instinct,
    Low,
    Medium,
    High,
    Mastermind,
}

impl IntelligenceTier {
    /// Derives the intelligence tier from a normalized `0.0..=1.0` intelligence axis.
    pub fn from_intelligence(intelligence: f32) -> Self {
        let value = if intelligence.is_finite() {
            intelligence.clamp(0.0, 1.0)
        } else {
            0.0
        };
        if value < 0.20 {
            Self::Instinct
        } else if value < 0.40 {
            Self::Low
        } else if value < 0.65 {
            Self::Medium
        } else if value < 0.85 {
            Self::High
        } else {
            Self::Mastermind
        }
    }

    /// Canonical snake_case identifier for traces and diagnostics.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Instinct => "instinct",
            Self::Low => "low",
            Self::Medium => "medium",
            Self::High => "high",
            Self::Mastermind => "mastermind",
        }
    }
}

impl From<&PersonalityProfile> for IntelligenceTier {
    fn from(profile: &PersonalityProfile) -> Self {
        Self::from_intelligence(profile.intelligence)
    }
}

/// Snapshot of a single combatant used for tactical evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TacticalUnit {
    pub unit_id: String,
    pub team: u32,
    pub hp_ratio01: f32,
    pub rank: Rank,
    pub role: CombatRole,
    pub sub_tags: Vec<SubTag>,
    pub position: [f32; 3],
    pub is_wet: bool,
    pub near_oil: bool,
}

impl TacticalUnit {
    /// Returns `true` if the unit is alive (`hp_ratio01 > 0.0`).
    pub fn is_alive(&self) -> bool {
        self.hp_ratio01.is_finite() && self.hp_ratio01 > 0.0
    }

    /// Returns `true` if this unit carries the `SubTag::Commander` tactical tag.
    pub fn is_commander(&self) -> bool {
        self.sub_tags
            .iter()
            .any(|tag| matches!(tag, SubTag::Commander))
    }
}

/// High-level tactical orders emitted by [`TacticsPlanner`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum TacticsOrder {
    ChargeNearest,
    FocusHealer,
    FlankTarget,
    KiteBack,
    ProtectAlly,
    TriggerEnvTrap,
    CommanderRally,
}

impl TacticsOrder {
    /// Canonical snake_case identifier for traces and diagnostics.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::ChargeNearest => "charge_nearest",
            Self::FocusHealer => "focus_healer",
            Self::FlankTarget => "flank_target",
            Self::KiteBack => "kite_back",
            Self::ProtectAlly => "protect_ally",
            Self::TriggerEnvTrap => "trigger_env_trap",
            Self::CommanderRally => "commander_rally",
        }
    }
}

/// Output of a single tactical planning pass.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TacticsDecision {
    pub actor_id: String,
    pub tier: IntelligenceTier,
    pub order: TacticsOrder,
    pub target_unit_id: Option<String>,
    pub score: f32,
    pub score_breakdown: BTreeMap<String, f32>,
    pub reason_tags: Vec<String>,
}

/// Stateless intelligence-tiered combat tactics planner.
pub struct TacticsPlanner;

impl TacticsPlanner {
    /// Computes the tactical order for `self_unit` given its personality, allies,
    /// and enemies, optionally logging the decision to `trace`.
    pub fn plan(
        self_unit: &TacticalUnit,
        personality: &PersonalityProfile,
        allies: &[TacticalUnit],
        enemies: &[TacticalUnit],
        trace: Option<&mut CausalTrace>,
    ) -> TacticsDecision {
        Self::plan_at_tick(self_unit, personality, allies, enemies, 0, trace)
    }

    /// Same as [`Self::plan`] with an explicit simulation `tick` for causal tracing.
    pub fn plan_at_tick(
        self_unit: &TacticalUnit,
        personality: &PersonalityProfile,
        allies: &[TacticalUnit],
        enemies: &[TacticalUnit],
        tick: u64,
        trace: Option<&mut CausalTrace>,
    ) -> TacticsDecision {
        let p = personality.clamped();
        let tier = IntelligenceTier::from_intelligence(p.intelligence);
        let is_commander = self_unit.is_commander();
        let is_minion = is_minion_rank(&self_unit.rank);

        let living_enemies: Vec<&TacticalUnit> = enemies
            .iter()
            .filter(|u| u.team != self_unit.team && u.is_alive())
            .collect();
        let living_allies: Vec<&TacticalUnit> = allies
            .iter()
            .filter(|u| u.team == self_unit.team && u.unit_id != self_unit.unit_id && u.is_alive())
            .collect();

        let nearest_enemy = find_nearest(self_unit.position, &living_enemies);
        let nearest_enemy_id = nearest_enemy.map(|u| u.unit_id.clone());
        let nearest_enemy_dist = nearest_enemy
            .map(|u| distance(self_unit.position, u.position))
            .unwrap_or(f32::INFINITY);

        let mut score_breakdown = BTreeMap::new();
        let mut reason_tags = vec![format!("tier:{}", tier.as_str())];

        // Instinct/Low intelligence or non-commander minions always charge the nearest foe.
        if tier <= IntelligenceTier::Low || (is_minion && !is_commander) {
            if is_minion {
                reason_tags.push("minion_direct_charge".to_string());
            } else {
                reason_tags.push("low_int_direct_charge".to_string());
            }
            score_breakdown.insert(TacticsOrder::ChargeNearest.as_str().to_string(), 1.0);
            return finalize_decision(
                self_unit,
                tier,
                TacticsOrder::ChargeNearest,
                nearest_enemy_id,
                1.0,
                score_breakdown,
                reason_tags,
                tick,
                trace,
            );
        }

        // Candidate scoring for Medium / High / Mastermind tiers.
        let mut candidates: Vec<(TacticsOrder, f32, Option<String>, Option<&'static str>)> =
            Vec::with_capacity(7);

        // 1. ChargeNearest baseline
        let charge_score = 0.35 + p.aggression * 0.20 + p.courage * 0.10;
        candidates.push((
            TacticsOrder::ChargeNearest,
            charge_score,
            nearest_enemy_id.clone(),
            None,
        ));

        // 2. CommanderRally: unit with SubTag::Commander coordinates living allies.
        if is_commander && !living_allies.is_empty() {
            let wounded_allies = living_allies
                .iter()
                .filter(|a| a.hp_ratio01 < 0.65)
                .count();
            let rally_score = 0.88
                + if tier >= IntelligenceTier::High {
                    0.12
                } else {
                    0.0
                }
                + (wounded_allies.min(3) as f32) * 0.05
                + p.loyalty * 0.08;
            let rally_target = living_allies
                .first()
                .map(|a| a.unit_id.clone())
                .or_else(|| nearest_enemy_id.clone());
            candidates.push((
                TacticsOrder::CommanderRally,
                rally_score,
                rally_target,
                Some("commander_subtag"),
            ));
        }

        // 3. TriggerEnvTrap: exploit wet or oil-soaked enemies (High / Mastermind, or Medium opportunistic).
        let env_target = living_enemies
            .iter()
            .copied()
            .filter(|e| e.is_wet || e.near_oil)
            .min_by(|a, b| compare_units_by_dist(self_unit.position, a, b));
        if let Some(target) = env_target {
            let hazard_bonus = if target.near_oil { 0.14 } else { 0.08 }
                + if target.is_wet { 0.08 } else { 0.0 };
            let tier_bonus = match tier {
                IntelligenceTier::Mastermind => 0.22,
                IntelligenceTier::High => 0.16,
                _ => 0.02,
            };
            let env_score = 0.64 + hazard_bonus + tier_bonus + p.curiosity * 0.06;
            candidates.push((
                TacticsOrder::TriggerEnvTrap,
                env_score,
                Some(target.unit_id.clone()),
                Some("env_hazard_exploit"),
            ));
        }

        // 4. FocusHealer: prioritize enemy CombatRole::Healer at High / Mastermind.
        let enemy_healer = living_enemies
            .iter()
            .copied()
            .filter(|e| matches!(e.role, CombatRole::Healer))
            .min_by(|a, b| compare_units_by_dist(self_unit.position, a, b));
        if let Some(healer) = enemy_healer {
            let tier_bonus = match tier {
                IntelligenceTier::Mastermind => 0.25,
                IntelligenceTier::High => 0.20,
                IntelligenceTier::Medium => 0.08,
                _ => 0.0,
            };
            let focus_score = 0.66 + tier_bonus + p.intelligence * 0.10;
            candidates.push((
                TacticsOrder::FocusHealer,
                focus_score,
                Some(healer.unit_id.clone()),
                Some("focus_enemy_healer"),
            ));
        }

        // 5. ProtectAlly: defend a critically wounded ally (especially allied healer).
        let endangered_ally = living_allies
            .iter()
            .copied()
            .filter(|a| a.hp_ratio01 < 0.40)
            .min_by(|a, b| {
                a.hp_ratio01
                    .total_cmp(&b.hp_ratio01)
                    .then_with(|| a.unit_id.cmp(&b.unit_id))
            });
        if let Some(ally) = endangered_ally {
            let healer_bonus = if matches!(ally.role, CombatRole::Healer) {
                0.15
            } else {
                0.0
            };
            let protect_score = 0.58 + p.loyalty * 0.25 + healer_bonus + (0.40 - ally.hp_ratio01);
            candidates.push((
                TacticsOrder::ProtectAlly,
                protect_score,
                Some(ally.unit_id.clone()),
                Some("protect_low_hp_ally"),
            ));
        }

        // 6. KiteBack: pull back when low HP or ranged with a close enemy.
        let ranged = is_ranged_role(&self_unit.role);
        if (self_unit.hp_ratio01 < 0.45 || ranged) && nearest_enemy_dist < 5.0 {
            let low_hp_term = if self_unit.hp_ratio01 < 0.45 {
                0.45 + (0.45 - self_unit.hp_ratio01) * 0.6
            } else {
                0.28
            };
            let kite_score = low_hp_term
                + if ranged { 0.24 } else { 0.0 }
                + (1.0 - p.courage) * 0.20;
            candidates.push((
                TacticsOrder::KiteBack,
                kite_score,
                nearest_enemy_id.clone(),
                Some("kite_distance_control"),
            ));
        }

        // 7. FlankTarget: coordinate flank when allies are present or multiple enemies exist.
        if !living_enemies.is_empty() && (!living_allies.is_empty() || living_enemies.len() > 1) {
            let flank_target = living_enemies
                .iter()
                .copied()
                .min_by(|a, b| {
                    a.hp_ratio01
                        .total_cmp(&b.hp_ratio01)
                        .then_with(|| a.unit_id.cmp(&b.unit_id))
                })
                .map(|u| u.unit_id.clone());
            let flank_score = 0.52 + p.intelligence * 0.16 + p.aggression * 0.10;
            candidates.push((
                TacticsOrder::FlankTarget,
                flank_score,
                flank_target,
                Some("tactical_flank"),
            ));
        }

        let mut best_order = TacticsOrder::ChargeNearest;
        let mut best_score = f32::NEG_INFINITY;
        let mut best_target = nearest_enemy_id;
        let mut best_reason: Option<&'static str> = None;

        for (order, raw_score, target_id, reason) in candidates {
            let score = if raw_score.is_finite() {
                raw_score.max(0.0)
            } else {
                0.0
            };
            score_breakdown.insert(order.as_str().to_string(), round4(score));
            if score > best_score {
                best_score = score;
                best_order = order;
                best_target = target_id;
                best_reason = reason;
            }
        }

        if let Some(tag) = best_reason {
            reason_tags.push(tag.to_string());
        }

        finalize_decision(
            self_unit,
            tier,
            best_order,
            best_target,
            round4(best_score.max(0.0)),
            score_breakdown,
            reason_tags,
            tick,
            trace,
        )
    }

    /// M3 Wave 308B tactical decision entry point delegating to [`decide`].
    pub fn decide(
        senses: &TacticalSenses,
        cooldowns: &ActionCooldowns,
        role: &CombatRole,
        orders: &TacticalOrders,
    ) -> TargetAndAction {
        decide(senses, cooldowns, role, orders)
    }
}

#[allow(clippy::too_many_arguments)]
fn finalize_decision(
    self_unit: &TacticalUnit,
    tier: IntelligenceTier,
    order: TacticsOrder,
    target_unit_id: Option<String>,
    score: f32,
    score_breakdown: BTreeMap<String, f32>,
    reason_tags: Vec<String>,
    tick: u64,
    trace: Option<&mut CausalTrace>,
) -> TacticsDecision {
    if let Some(causal_trace) = trace {
        let outcome = match &target_unit_id {
            Some(tid) => format!("{}:{}", order.as_str(), tid),
            None => order.as_str().to_string(),
        };
        causal_trace.record(
            tick,
            self_unit.unit_id.as_str(),
            "combat_tactics",
            order.as_str(),
            score_breakdown.clone(),
            reason_tags.clone(),
            outcome,
        );
    }

    TacticsDecision {
        actor_id: self_unit.unit_id.clone(),
        tier,
        order,
        target_unit_id,
        score,
        score_breakdown,
        reason_tags,
    }
}

fn find_nearest<'a>(origin: [f32; 3], units: &[&'a TacticalUnit]) -> Option<&'a TacticalUnit> {
    units
        .iter()
        .copied()
        .min_by(|a, b| compare_units_by_dist(origin, a, b))
}

fn compare_units_by_dist(
    origin: [f32; 3],
    a: &TacticalUnit,
    b: &TacticalUnit,
) -> std::cmp::Ordering {
    let da = dist_sq(origin, a.position);
    let db = dist_sq(origin, b.position);
    da.total_cmp(&db).then_with(|| a.unit_id.cmp(&b.unit_id))
}

fn dist_sq(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    let dz = a[2] - b[2];
    dx * dx + dy * dy + dz * dz
}

fn distance(a: [f32; 3], b: [f32; 3]) -> f32 {
    dist_sq(a, b).sqrt()
}

fn is_minion_rank(rank: &Rank) -> bool {
    matches!(rank, Rank::Minion)
}

fn is_ranged_role(role: &CombatRole) -> bool {
    matches!(role, CombatRole::Ranger | CombatRole::Mage)
}

fn round4(value: f32) -> f32 {
    (value * 10000.0).round() / 10000.0
}

// ============================================================================
// M3 Wave 308 Seat 308B: decide(senses, cooldowns, role, orders) -> TargetAndAction
// ============================================================================

/// Physical limb availability of the acting unit.
///
/// Used to enforce limb-gated move selection (e.g., an archer with a broken arm
/// cannot draw a two-handed bow and must switch to a one-armed or leg-only move).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct LimbAvailability {
    pub left_arm_intact: bool,
    pub right_arm_intact: bool,
    pub legs_intact: bool,
    pub voice_intact: bool,
}

impl Default for LimbAvailability {
    fn default() -> Self {
        Self {
            left_arm_intact: true,
            right_arm_intact: true,
            legs_intact: true,
            voice_intact: true,
        }
    }
}

impl LimbAvailability {
    /// Returns the number of intact arms (`0`, `1`, or `2`).
    pub fn intact_arms(&self) -> u8 {
        u8::from(self.left_arm_intact) + u8::from(self.right_arm_intact)
    }

    /// Returns `true` if the unit satisfies `requirement`.
    pub fn satisfies(&self, requirement: LimbRequirement) -> bool {
        match requirement {
            LimbRequirement::None => true,
            LimbRequirement::OneArm => self.intact_arms() >= 1,
            LimbRequirement::TwoArms => self.left_arm_intact && self.right_arm_intact,
            LimbRequirement::Legs => self.legs_intact,
            LimbRequirement::Voice => self.voice_intact,
            LimbRequirement::OneArmAndLegs => self.intact_arms() >= 1 && self.legs_intact,
        }
    }
}

/// Limb requirement for executing a specific combat action.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub enum LimbRequirement {
    #[default]
    None,
    OneArm,
    TwoArms,
    Legs,
    Voice,
    OneArmAndLegs,
}

/// High-level combat action category decoupled from target sensing.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default, Serialize, Deserialize)]
pub enum CombatActionKind {
    MeleeStrike,
    RangedShot,
    CastSpell,
    HealAlly,
    GuardAlly,
    KiteMove,
    FlankStrike,
    EnvTrapTrigger,
    CommanderRally,
    Disengage,
    #[default]
    Idle,
}

impl CombatActionKind {
    /// Canonical snake_case label for diagnostics and replay parity.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::MeleeStrike => "melee_strike",
            Self::RangedShot => "ranged_shot",
            Self::CastSpell => "cast_spell",
            Self::HealAlly => "heal_ally",
            Self::GuardAlly => "guard_ally",
            Self::KiteMove => "kite_move",
            Self::FlankStrike => "flank_strike",
            Self::EnvTrapTrigger => "env_trap_trigger",
            Self::CommanderRally => "commander_rally",
            Self::Disengage => "disengage",
            Self::Idle => "idle",
        }
    }
}

/// Environmental hazard kind for water/oil trap evaluation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum EnvHazardKind {
    Water,
    Oil,
    WaterAndOil,
}

/// Pure target observation record (strictly separated from action observation).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TargetObservation {
    pub unit_id: String,
    pub team: u32,
    pub hp_ratio01: f32,
    pub rank: Rank,
    pub role: CombatRole,
    pub position: [f32; 3],
    pub visible: bool,
    pub in_line_of_sight: bool,
    #[serde(default)]
    pub in_blind_spot: bool,
    #[serde(default)]
    pub stealthed: bool,
    #[serde(default)]
    pub is_wet: bool,
    #[serde(default)]
    pub near_oil: bool,
    /// Actual navigable path length in meters (`None` means no valid path exists).
    #[serde(default)]
    pub reachable_path_m: Option<f32>,
    /// Whether a clear flanking corridor exists to this target.
    #[serde(default)]
    pub flank_path_clear: bool,
    /// Actual flanking path length in meters (`None` if no flanking path).
    #[serde(default)]
    pub flank_path_m: Option<f32>,
    /// True if attacking this target along current line-of-fire risks friendly fire.
    #[serde(default)]
    pub friendly_fire_risk: bool,
    #[serde(default)]
    pub casting_interruptible: bool,
}

impl TargetObservation {
    /// Returns `true` if this target is alive (`hp_ratio01 > 0.0`).
    pub fn is_alive(&self) -> bool {
        self.hp_ratio01.is_finite() && self.hp_ratio01 > 0.0
    }

    /// Blind-spot anti-cheat predicate: a target is perceivable ONLY if visible,
    /// in line of sight, not in a blind spot, and not stealthed.
    pub fn is_perceivable(&self) -> bool {
        self.visible && self.in_line_of_sight && !self.in_blind_spot && !self.stealthed
    }

    /// Returns `true` if a finite, non-negative navigable path exists to this target.
    pub fn has_valid_path(&self) -> bool {
        self.reachable_path_m
            .is_some_and(|d| d.is_finite() && d >= 0.0)
    }

    /// Returns `true` if a clear, finite flanking path exists to this target.
    pub fn has_valid_flank_path(&self) -> bool {
        self.flank_path_clear
            && self
                .flank_path_m
                .is_some_and(|d| d.is_finite() && d >= 0.0)
    }
}

/// Pure action/affordance observation record (strictly separated from target observation).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActionObservation {
    pub action_id: String,
    pub kind: CombatActionKind,
    #[serde(default)]
    pub min_range_m: f32,
    pub max_range_m: f32,
    #[serde(default = "default_true")]
    pub requires_line_of_sight: bool,
    #[serde(default)]
    pub required_limbs: LimbRequirement,
    #[serde(default)]
    pub causes_friendly_fire: bool,
    #[serde(default)]
    pub triggers_wet_or_oil: bool,
    #[serde(default)]
    pub is_fire_based: bool,
}

fn default_true() -> bool {
    true
}

/// Environmental trap observation (water/oil hazard zone with actual path and ally checks).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EnvTrapObservation {
    pub trap_id: String,
    pub position: [f32; 3],
    pub hazard_kind: EnvHazardKind,
    pub visible: bool,
    #[serde(default)]
    pub in_blind_spot: bool,
    /// Actual path distance to trigger/reach the trap (`None` means unreachable).
    #[serde(default)]
    pub trigger_path_m: Option<f32>,
    #[serde(default)]
    pub enemies_in_zone: Vec<String>,
    #[serde(default)]
    pub allies_in_zone: Vec<String>,
}

/// Self-state snapshot carried inside [`TacticalSenses`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SensedSelf {
    pub actor_id: String,
    pub team: u32,
    pub hp_ratio01: f32,
    pub rank: Rank,
    pub position: [f32; 3],
    pub personality: PersonalityProfile,
    /// Ecological habits evaluated independently of [`IntelligenceTier`].
    #[serde(default)]
    pub habits: HabitFlags,
    #[serde(default)]
    pub limbs: LimbAvailability,
    #[serde(default)]
    pub is_player_controlled: bool,
    #[serde(default)]
    pub can_issue_commands: bool,
    #[serde(default = "default_true")]
    pub is_alive: bool,
    #[serde(default)]
    pub is_incapacitated: bool,
    /// Whether a clear kiting retreat path exists.
    #[serde(default = "default_true")]
    pub kite_path_clear: bool,
}

/// Complete sensory input to [`decide`], keeping target observations and action
/// observations strictly separated.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TacticalSenses {
    pub tick: u64,
    pub self_unit: SensedSelf,
    #[serde(default)]
    pub target_observations: Vec<TargetObservation>,
    #[serde(default)]
    pub action_observations: Vec<ActionObservation>,
    #[serde(default)]
    pub env_traps: Vec<EnvTrapObservation>,
}

/// Action cooldown table mapping `action_id -> remaining_ticks`.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct ActionCooldowns {
    #[serde(default)]
    pub remaining_ticks: BTreeMap<String, u32>,
}

impl ActionCooldowns {
    /// Returns `true` if `action_id` has zero remaining cooldown ticks.
    pub fn is_ready(&self, action_id: &str) -> bool {
        self.remaining_ticks
            .get(action_id)
            .copied()
            .unwrap_or(0)
            == 0
    }

    /// Sets the remaining cooldown ticks for `action_id`.
    pub fn set_cooldown(&mut self, action_id: impl Into<String>, ticks: u32) {
        self.remaining_ticks.insert(action_id.into(), ticks);
    }
}

/// Player manual override allowing a player-controlled actor to override its own
/// automatic combat strategy without affecting NPCs.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PlayerStrategyOverride {
    pub action_id: String,
    pub target_unit_id: Option<String>,
    pub order: Option<TacticsOrder>,
}

/// Command-channel orders passed into [`decide`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TacticalOrders {
    pub commander_id: Option<String>,
    pub commander_present: bool,
    pub commander_alive: bool,
    pub commander_authorized: bool,
    pub assigned_order: Option<TacticsOrder>,
    pub focus_target_id: Option<String>,
    pub protect_ally_id: Option<String>,
    #[serde(default = "default_true")]
    pub avoid_friendly_fire: bool,
    #[serde(default)]
    pub player_override: Option<PlayerStrategyOverride>,
}

impl Default for TacticalOrders {
    fn default() -> Self {
        Self {
            commander_id: None,
            commander_present: false,
            commander_alive: false,
            commander_authorized: false,
            assigned_order: None,
            focus_target_id: None,
            protect_ally_id: None,
            avoid_friendly_fire: true,
            player_override: None,
        }
    }
}

impl TacticalOrders {
    /// Returns `true` only if a non-empty commander is present, alive, and authorized.
    /// Absent or dead commanders never issue valid orders.
    pub fn has_valid_commander(&self) -> bool {
        self.commander_id
            .as_deref()
            .is_some_and(|id| !id.trim().is_empty())
            && self.commander_present
            && self.commander_alive
            && self.commander_authorized
    }
}

/// Deterministic output of [`decide`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TargetAndAction {
    pub actor_id: String,
    pub intelligence_tier: IntelligenceTier,
    pub habits: HabitFlags,
    pub order: TacticsOrder,
    pub target_unit_id: Option<String>,
    pub action_id: String,
    pub action_kind: CombatActionKind,
    pub score: f32,
    pub override_applied: bool,
    pub commander_order_honored: bool,
    pub limb_fallback_triggered: bool,
    pub observed_targets_count: usize,
    pub observed_actions_count: usize,
    pub rejected_reasons: Vec<String>,
    pub reason_tags: Vec<String>,
}

/// Core 308B tactical decision function:
/// `decide(senses, cooldowns, role, orders) -> TargetAndAction`.
///
/// Guarantees:
/// - Target observations and action observations are evaluated independently.
/// - Blind-spot / non-visible / stealthed targets are strictly excluded (zero cheating).
/// - Intelligence tier (`IntelligenceTier`) and ecological habits (`HabitFlags`) remain independent.
/// - Focus, guard, kite, flank, and water/oil traps check actual navigable path,
///   friendly-fire safety, command authority, and available limbs.
/// - Injured limbs (e.g., broken-arm archer) disqualify limb-incompatible actions and
///   fall back to a legal move (`limb_fallback_triggered = true`).
/// - Absent/dead/unauthorized commanders never issue honored orders.
/// - A player-controlled actor may override its own automatic strategy via `orders.player_override`.
pub fn decide(
    senses: &TacticalSenses,
    cooldowns: &ActionCooldowns,
    role: &CombatRole,
    orders: &TacticalOrders,
) -> TargetAndAction {
    let self_u = &senses.self_unit;
    let p = self_u.personality.clamped();
    let tier = IntelligenceTier::from_intelligence(p.intelligence);
    let habits = self_u.habits;
    let mut rejected_reasons: Vec<String> = Vec::new();
    let mut reason_tags: Vec<String> = vec![format!("tier:{}", tier.as_str())];

    if habits.fire_fearing {
        reason_tags.push("habit:fire_fearing".to_string());
    }
    if habits.pack_social {
        reason_tags.push("habit:pack_social".to_string());
    }
    if habits.territorial {
        reason_tags.push("habit:territorial".to_string());
    }

    // 0. Dead or incapacitated actor cannot act.
    if !self_u.is_alive || self_u.hp_ratio01 <= 0.0 || self_u.is_incapacitated {
        reason_tags.push("actor_incapacitated".to_string());
        return TargetAndAction {
            actor_id: self_u.actor_id.clone(),
            intelligence_tier: tier,
            habits,
            order: TacticsOrder::KiteBack,
            target_unit_id: None,
            action_id: "idle".to_string(),
            action_kind: CombatActionKind::Idle,
            score: 0.0,
            override_applied: false,
            commander_order_honored: false,
            limb_fallback_triggered: false,
            observed_targets_count: 0,
            observed_actions_count: 0,
            rejected_reasons,
            reason_tags,
        };
    }

    // 1. Target observation pass (strictly blind-spot safe: never peek at hidden/occluded targets).
    let visible_enemies: Vec<&TargetObservation> = senses
        .target_observations
        .iter()
        .filter(|t| {
            if t.team == self_u.team || !t.is_alive() {
                return false;
            }
            if !t.is_perceivable() {
                rejected_reasons.push(format!("blind_spot_excluded:{}", t.unit_id));
                return false;
            }
            true
        })
        .collect();

    let visible_allies: Vec<&TargetObservation> = senses
        .target_observations
        .iter()
        .filter(|t| {
            t.team == self_u.team
                && t.unit_id != self_u.actor_id
                && t.is_alive()
                && t.visible
                && !t.in_blind_spot
        })
        .collect();

    let observed_targets_count = visible_enemies.len() + visible_allies.len();

    // 2. Action observation pass (strictly separate from targets: cooldown + limb legality).
    let mut limb_blocked_primary = false;
    let mut legal_actions: Vec<&ActionObservation> = Vec::new();
    for act in &senses.action_observations {
        if !cooldowns.is_ready(&act.action_id) {
            rejected_reasons.push(format!("cooldown_active:{}", act.action_id));
            continue;
        }
        if !self_u.limbs.satisfies(act.required_limbs) {
            rejected_reasons.push(format!("limb_blocked:{}", act.action_id));
            if matches!(role, CombatRole::Ranger) && matches!(act.kind, CombatActionKind::RangedShot) {
                limb_blocked_primary = true;
            } else if matches!(act.kind, CombatActionKind::MeleeStrike | CombatActionKind::RangedShot) {
                limb_blocked_primary = true;
            }
            continue;
        }
        legal_actions.push(act);
    }
    let observed_actions_count = legal_actions.len();

    // 3. Player manual strategy override (only applies to player-controlled self).
    if let Some(ov) = &orders.player_override {
        if self_u.is_player_controlled {
            if let Some(act) = legal_actions.iter().copied().find(|a| a.action_id == ov.action_id) {
                let target_ok = match &ov.target_unit_id {
                    None => true,
                    Some(tid) => {
                        visible_enemies.iter().any(|e| &e.unit_id == tid)
                            || visible_allies.iter().any(|a| &a.unit_id == tid)
                            || tid == &self_u.actor_id
                    }
                };
                if target_ok {
                    reason_tags.push("player_manual_override".to_string());
                    let chosen_order = ov.order.unwrap_or_else(|| order_for_action_kind(act.kind));
                    return TargetAndAction {
                        actor_id: self_u.actor_id.clone(),
                        intelligence_tier: tier,
                        habits,
                        order: chosen_order,
                        target_unit_id: ov.target_unit_id.clone(),
                        action_id: act.action_id.clone(),
                        action_kind: act.kind,
                        score: 1.0,
                        override_applied: true,
                        commander_order_honored: false,
                        limb_fallback_triggered: limb_blocked_primary,
                        observed_targets_count,
                        observed_actions_count,
                        rejected_reasons,
                        reason_tags,
                    };
                } else {
                    rejected_reasons.push(format!("override_target_unperceivable:{}", ov.action_id));
                }
            } else {
                rejected_reasons.push(format!("override_action_unavailable:{}", ov.action_id));
            }
        } else {
            rejected_reasons.push("player_override_ignored_for_npc".to_string());
        }
    }

    // 4. Commander authority check (absent/dead/unauthorized commanders never issue orders).
    let commander_valid = orders.has_valid_commander();
    if orders.commander_id.is_some() && !commander_valid {
        rejected_reasons.push("commander_absent_or_unauthorized".to_string());
    }

    // 5. Evaluate candidate (order, target, action, score, commander_honored, tag).
    struct Candidate {
        order: TacticsOrder,
        target_id: Option<String>,
        action_id: String,
        action_kind: CombatActionKind,
        score: f32,
        commander_honored: bool,
        tag: &'static str,
    }

    let mut candidates: Vec<Candidate> = Vec::new();



    // 5a. Low/Instinct tier or non-commander minion: direct charge on nearest reachable visible enemy.
    let is_minion = matches!(self_u.rank, Rank::Minion);
    if tier <= IntelligenceTier::Low || (is_minion && !self_u.can_issue_commands) {
        let nearest = visible_enemies
            .iter()
            .copied()
            .filter(|e| e.has_valid_path())
            .min_by(|a, b| {
                let da = a.reachable_path_m.unwrap_or(f32::INFINITY);
                let db = b.reachable_path_m.unwrap_or(f32::INFINITY);
                da.total_cmp(&db).then_with(|| a.unit_id.cmp(&b.unit_id))
            });
        if let Some(target) = nearest {
            if let Some(act) = pick_offensive_action(&legal_actions, role, &habits, orders.avoid_friendly_fire, target, false, &mut rejected_reasons) {
                reason_tags.push("low_int_direct_charge".to_string());
                if limb_blocked_primary {
                    reason_tags.push("limb_fallback_move".to_string());
                }
                return TargetAndAction {
                    actor_id: self_u.actor_id.clone(),
                    intelligence_tier: tier,
                    habits,
                    order: TacticsOrder::ChargeNearest,
                    target_unit_id: Some(target.unit_id.clone()),
                    action_id: act.action_id.clone(),
                    action_kind: act.kind,
                    score: 1.0,
                    override_applied: false,
                    commander_order_honored: false,
                    limb_fallback_triggered: limb_blocked_primary,
                    observed_targets_count,
                    observed_actions_count,
                    rejected_reasons,
                    reason_tags,
                };
            }
        }
    }

    // 5b. Commander-authorized focus order (only if commander is present, alive, and authorized).
    if commander_valid {
        if let Some(focus_id) = &orders.focus_target_id {
            if let Some(target) = visible_enemies.iter().copied().find(|e| &e.unit_id == focus_id) {
                if !target.has_valid_path() {
                    rejected_reasons.push(format!("focus_path_blocked:{}", target.unit_id));
                } else if let Some(act) = pick_offensive_action(&legal_actions, role, &habits, orders.avoid_friendly_fire, target, false, &mut rejected_reasons) {
                    let bonus = if habits.pack_social { 0.08 } else { 0.0 };
                    candidates.push(Candidate {
                        order: orders.assigned_order.unwrap_or(TacticsOrder::FocusHealer),
                        target_id: Some(target.unit_id.clone()),
                        action_id: act.action_id.clone(),
                        action_kind: act.kind,
                        score: 0.96 + p.loyalty * 0.12 + bonus,
                        commander_honored: true,
                        tag: "commander_focus_order",
                    });
                }
            } else {
                rejected_reasons.push(format!("focus_target_not_visible:{}", focus_id));
            }
        }

        if let Some(protect_id) = &orders.protect_ally_id {
            if let Some(ally) = visible_allies.iter().copied().find(|a| &a.unit_id == protect_id) {
                if !ally.has_valid_path() {
                    rejected_reasons.push(format!("protect_path_blocked:{}", ally.unit_id));
                } else if let Some(act) = legal_actions.iter().copied().find(|a| {
                    matches!(a.kind, CombatActionKind::GuardAlly | CombatActionKind::HealAlly)
                        && ally
                            .reachable_path_m
                            .is_some_and(|d| d >= a.min_range_m && d <= a.max_range_m)
                }) {
                    candidates.push(Candidate {
                        order: TacticsOrder::ProtectAlly,
                        target_id: Some(ally.unit_id.clone()),
                        action_id: act.action_id.clone(),
                        action_kind: act.kind,
                        score: 0.94 + p.loyalty * 0.14,
                        commander_honored: true,
                        tag: "commander_protect_order",
                    });
                }
            }
        }
    }

    // 5c. Self CommanderRally (only if self is authorized to command and has living allies).
    if self_u.can_issue_commands && !visible_allies.is_empty() {
        if let Some(rally_act) = legal_actions
            .iter()
            .copied()
            .find(|a| matches!(a.kind, CombatActionKind::CommanderRally))
        {
            let wounded = visible_allies.iter().filter(|a| a.hp_ratio01 < 0.65).count();
            let score = 0.85 + (wounded.min(3) as f32) * 0.06 + p.loyalty * 0.08;
            candidates.push(Candidate {
                order: TacticsOrder::CommanderRally,
                target_id: visible_allies.first().map(|a| a.unit_id.clone()),
                action_id: rally_act.action_id.clone(),
                action_kind: rally_act.kind,
                score,
                commander_honored: false,
                tag: "commander_self_rally",
            });
        }
    }

    // 5d. Water/Oil Environmental Trap (requires visible trap, valid path, visible enemies in zone,
    //     zero friendly fire when avoid_friendly_fire is set, and respects fire_fearing habit).
    if tier >= IntelligenceTier::Medium {
        if let Some(trap_act) = legal_actions
            .iter()
            .copied()
            .find(|a| matches!(a.kind, CombatActionKind::EnvTrapTrigger) || a.triggers_wet_or_oil)
        {
            for trap in &senses.env_traps {
                if !trap.visible || trap.in_blind_spot {
                    rejected_reasons.push(format!("trap_in_blind_spot:{}", trap.trap_id));
                    continue;
                }
                let Some(path_m) = trap.trigger_path_m else {
                    rejected_reasons.push(format!("trap_path_blocked:{}", trap.trap_id));
                    continue;
                };
                if !path_m.is_finite() || path_m > trap_act.max_range_m {
                    rejected_reasons.push(format!("trap_out_of_range:{}", trap.trap_id));
                    continue;
                }
                if orders.avoid_friendly_fire && !trap.allies_in_zone.is_empty() {
                    rejected_reasons.push(format!("trap_friendly_fire:{}", trap.trap_id));
                    continue;
                }
                if habits.fire_fearing
                    && matches!(trap.hazard_kind, EnvHazardKind::Oil | EnvHazardKind::WaterAndOil)
                {
                    rejected_reasons.push(format!("trap_habit_fire_fearing:{}", trap.trap_id));
                    continue;
                }
                // Only count enemies in the trap zone that are actually perceivable (anti-cheat!).
                let visible_trap_enemy = trap
                    .enemies_in_zone
                    .iter()
                    .find(|eid| visible_enemies.iter().any(|e| &e.unit_id == *eid));
                let Some(enemy_id) = visible_trap_enemy else {
                    rejected_reasons.push(format!("trap_no_visible_enemy:{}", trap.trap_id));
                    continue;
                };
                let tier_bonus = match tier {
                    IntelligenceTier::Mastermind => 0.24,
                    IntelligenceTier::High => 0.18,
                    _ => 0.04,
                };
                let hazard_bonus = match trap.hazard_kind {
                    EnvHazardKind::WaterAndOil => 0.18,
                    EnvHazardKind::Oil => 0.14,
                    EnvHazardKind::Water => 0.10,
                };
                candidates.push(Candidate {
                    order: TacticsOrder::TriggerEnvTrap,
                    target_id: Some(enemy_id.clone()),
                    action_id: trap_act.action_id.clone(),
                    action_kind: trap_act.kind,
                    score: 0.66 + tier_bonus + hazard_bonus + p.curiosity * 0.06,
                    commander_honored: false,
                    tag: "env_trap_exploit",
                });
            }
        }
    }

    // 5e. Focus enemy Healer (High/Mastermind, actual path & friendly-fire checked).
    if tier >= IntelligenceTier::Medium {
        let healer = visible_enemies
            .iter()
            .copied()
            .filter(|e| matches!(e.role, CombatRole::Healer) && e.has_valid_path())
            .min_by(|a, b| {
                a.reachable_path_m
                    .unwrap_or(f32::INFINITY)
                    .total_cmp(&b.reachable_path_m.unwrap_or(f32::INFINITY))
                    .then_with(|| a.unit_id.cmp(&b.unit_id))
            });
        if let Some(target) = healer {
            if let Some(act) = pick_offensive_action(&legal_actions, role, &habits, orders.avoid_friendly_fire, target, false, &mut rejected_reasons) {
                let tier_bonus = match tier {
                    IntelligenceTier::Mastermind => 0.22,
                    IntelligenceTier::High => 0.17,
                    _ => 0.06,
                };
                candidates.push(Candidate {
                    order: TacticsOrder::FocusHealer,
                    target_id: Some(target.unit_id.clone()),
                    action_id: act.action_id.clone(),
                    action_kind: act.kind,
                    score: 0.64 + tier_bonus + p.intelligence * 0.10,
                    commander_honored: false,
                    tag: "focus_visible_healer",
                });
            }
        }
    }

    // 5f. Protect critically wounded ally (checks actual path to ally).
    let endangered_ally = visible_allies
        .iter()
        .copied()
        .filter(|a| a.hp_ratio01 < 0.45 && a.has_valid_path())
        .min_by(|a, b| {
            a.hp_ratio01
                .total_cmp(&b.hp_ratio01)
                .then_with(|| a.unit_id.cmp(&b.unit_id))
        });
    if let Some(ally) = endangered_ally {
        if let Some(act) = legal_actions.iter().copied().find(|a| {
            matches!(a.kind, CombatActionKind::GuardAlly | CombatActionKind::HealAlly)
                && ally
                    .reachable_path_m
                    .is_some_and(|d| d >= a.min_range_m && d <= a.max_range_m)
        }) {
            let role_bonus = if matches!(role, CombatRole::Tank | CombatRole::Healer) {
                0.20
            } else {
                0.0
            };
            let social_bonus = if habits.pack_social { 0.08 } else { 0.0 };
            candidates.push(Candidate {
                order: TacticsOrder::ProtectAlly,
                target_id: Some(ally.unit_id.clone()),
                action_id: act.action_id.clone(),
                action_kind: act.kind,
                score: 0.60 + role_bonus + social_bonus + p.loyalty * 0.18 + (0.45 - ally.hp_ratio01),
                commander_honored: false,
                tag: "protect_wounded_ally",
            });
        }
    }

    // 5g. Flank maneuver (requires clear flank path and valid flank distance).
    if tier >= IntelligenceTier::Medium {
        let flankable = visible_enemies
            .iter()
            .copied()
            .filter(|e| e.has_valid_flank_path())
            .min_by(|a, b| {
                a.hp_ratio01
                    .total_cmp(&b.hp_ratio01)
                    .then_with(|| a.unit_id.cmp(&b.unit_id))
            });
        if let Some(target) = flankable {
            if let Some(act) = pick_offensive_action(&legal_actions, role, &habits, orders.avoid_friendly_fire, target, true, &mut rejected_reasons) {
                let assassin_bonus = if matches!(role, CombatRole::Assassin) {
                    0.18
                } else {
                    0.0
                };
                candidates.push(Candidate {
                    order: TacticsOrder::FlankTarget,
                    target_id: Some(target.unit_id.clone()),
                    action_id: act.action_id.clone(),
                    action_kind: act.kind,
                    score: 0.56 + assassin_bonus + p.intelligence * 0.14 + p.aggression * 0.08,
                    commander_honored: false,
                    tag: "flank_clear_corridor",
                });
            }
        }
    }

    // 5h. Kite back (requires intact legs + clear kite path + close visible enemy).
    let nearest_visible_enemy = visible_enemies
        .iter()
        .copied()
        .filter(|e| e.has_valid_path())
        .min_by(|a, b| {
            a.reachable_path_m
                .unwrap_or(f32::INFINITY)
                .total_cmp(&b.reachable_path_m.unwrap_or(f32::INFINITY))
                .then_with(|| a.unit_id.cmp(&b.unit_id))
        });
    if let Some(closest) = nearest_visible_enemy {
        let dist = closest.reachable_path_m.unwrap_or(f32::INFINITY);
        let ranged = is_ranged_role(role);
        if self_u.kite_path_clear && self_u.limbs.legs_intact && (self_u.hp_ratio01 < 0.45 || ranged) && dist < 4.0 {
            if let Some(kite_act) = legal_actions
                .iter()
                .copied()
                .find(|a| matches!(a.kind, CombatActionKind::KiteMove | CombatActionKind::Disengage))
            {
                let score = 0.54
                    + if ranged { 0.22 } else { 0.0 }
                    + if self_u.hp_ratio01 < 0.45 { 0.20 } else { 0.0 }
                    + (1.0 - p.courage) * 0.18;
                candidates.push(Candidate {
                    order: TacticsOrder::KiteBack,
                    target_id: Some(closest.unit_id.clone()),
                    action_id: kite_act.action_id.clone(),
                    action_kind: kite_act.kind,
                    score,
                    commander_honored: false,
                    tag: "kite_with_clear_path",
                });
            }
        }
        // 5i. Baseline ChargeNearest / attack nearest reachable visible enemy.
        if let Some(act) = pick_offensive_action(&legal_actions, role, &habits, orders.avoid_friendly_fire, closest, false, &mut rejected_reasons) {
            candidates.push(Candidate {
                order: TacticsOrder::ChargeNearest,
                target_id: Some(closest.unit_id.clone()),
                action_id: act.action_id.clone(),
                action_kind: act.kind,
                score: 0.42 + p.aggression * 0.18 + p.courage * 0.08,
                commander_honored: false,
                tag: "attack_nearest_reachable",
            });
        }
    }

    // 6. Pick highest-scoring legal candidate deterministically (tie-break by action_id, target_id).
    candidates.sort_by(|a, b| {
        b.score
            .total_cmp(&a.score)
            .then_with(|| a.action_id.cmp(&b.action_id))
            .then_with(|| a.target_id.cmp(&b.target_id))
    });

    if let Some(best) = candidates.into_iter().next() {
        reason_tags.push(best.tag.to_string());
        if limb_blocked_primary {
            reason_tags.push("limb_fallback_move".to_string());
        }
        return TargetAndAction {
            actor_id: self_u.actor_id.clone(),
            intelligence_tier: tier,
            habits,
            order: best.order,
            target_unit_id: best.target_id,
            action_id: best.action_id,
            action_kind: best.action_kind,
            score: round4(best.score.max(0.0)),
            override_applied: false,
            commander_order_honored: best.commander_honored,
            limb_fallback_triggered: limb_blocked_primary,
            observed_targets_count,
            observed_actions_count,
            rejected_reasons,
            reason_tags,
        };
    }

    // 7. No legal offensive/tactical move: check defensive disengage/idle without inventing actions.
    if let Some(disengage) = legal_actions
        .iter()
        .copied()
        .find(|a| matches!(a.kind, CombatActionKind::Disengage | CombatActionKind::KiteMove))
    {
        reason_tags.push("fallback_disengage".to_string());
        if limb_blocked_primary {
            reason_tags.push("limb_fallback_move".to_string());
        }
        return TargetAndAction {
            actor_id: self_u.actor_id.clone(),
            intelligence_tier: tier,
            habits,
            order: TacticsOrder::KiteBack,
            target_unit_id: None,
            action_id: disengage.action_id.clone(),
            action_kind: disengage.kind,
            score: 0.15,
            override_applied: false,
            commander_order_honored: false,
            limb_fallback_triggered: limb_blocked_primary,
            observed_targets_count,
            observed_actions_count,
            rejected_reasons,
            reason_tags,
        };
    }

    reason_tags.push("no_legal_action_idle".to_string());
    if limb_blocked_primary {
        reason_tags.push("limb_fallback_move".to_string());
    }
    TargetAndAction {
        actor_id: self_u.actor_id.clone(),
        intelligence_tier: tier,
        habits,
        order: TacticsOrder::KiteBack,
        target_unit_id: None,
        action_id: "idle".to_string(),
        action_kind: CombatActionKind::Idle,
        score: 0.0,
        override_applied: false,
        commander_order_honored: false,
        limb_fallback_triggered: limb_blocked_primary,
        observed_targets_count,
        observed_actions_count,
        rejected_reasons,
        reason_tags,
    }
}

fn order_for_action_kind(kind: CombatActionKind) -> TacticsOrder {
    match kind {
        CombatActionKind::GuardAlly | CombatActionKind::HealAlly => TacticsOrder::ProtectAlly,
        CombatActionKind::KiteMove | CombatActionKind::Disengage | CombatActionKind::Idle => {
            TacticsOrder::KiteBack
        }
        CombatActionKind::FlankStrike => TacticsOrder::FlankTarget,
        CombatActionKind::EnvTrapTrigger => TacticsOrder::TriggerEnvTrap,
        CombatActionKind::CommanderRally => TacticsOrder::CommanderRally,
        CombatActionKind::MeleeStrike
        | CombatActionKind::RangedShot
        | CombatActionKind::CastSpell => TacticsOrder::ChargeNearest,
    }
}

fn pick_offensive_action<'a>(
    legal_actions: &[&'a ActionObservation],
    role: &CombatRole,
    habits: &HabitFlags,
    avoid_friendly_fire: bool,
    target: &TargetObservation,
    prefer_flank: bool,
    rejected: &mut Vec<String>,
) -> Option<&'a ActionObservation> {
    let dist = target.reachable_path_m?;
    let mut best: Option<(&'a ActionObservation, f32)> = None;
    for &act in legal_actions {
        let is_off = matches!(
            act.kind,
            CombatActionKind::MeleeStrike
                | CombatActionKind::RangedShot
                | CombatActionKind::CastSpell
                | CombatActionKind::FlankStrike
        );
        if !is_off {
            continue;
        }
        if avoid_friendly_fire && (act.causes_friendly_fire || target.friendly_fire_risk) {
            rejected.push(format!(
                "friendly_fire_blocked:{}:{}",
                act.action_id, target.unit_id
            ));
            continue;
        }
        if habits.fire_fearing && act.is_fire_based {
            rejected.push(format!("habit_fire_fearing_blocked:{}", act.action_id));
            continue;
        }
        if dist < act.min_range_m || dist > act.max_range_m {
            continue;
        }
        let mut fit = 0.5_f32;
        if prefer_flank && matches!(act.kind, CombatActionKind::FlankStrike) {
            fit += 0.35;
        }
        if matches!(role, CombatRole::Ranger) && matches!(act.kind, CombatActionKind::RangedShot) {
            fit += 0.30;
        } else if matches!(role, CombatRole::Mage)
            && matches!(act.kind, CombatActionKind::CastSpell)
        {
            fit += 0.30;
        } else if matches!(
            role,
            CombatRole::Warrior | CombatRole::Tank | CombatRole::Assassin
        ) && matches!(
            act.kind,
            CombatActionKind::MeleeStrike | CombatActionKind::FlankStrike
        ) {
            fit += 0.25;
        }
        match best {
            Some((_, best_fit)) if best_fit >= fit => {}
            _ => best = Some((act, fit)),
        }
    }
    best.map(|(a, _)| a)
}

// ============================================================================
// M3-07 Astra §5.2: 8 Enemy Archetypes, Unified AI & Tactical Preview Metadata
// ============================================================================

/// All 8 authoritative Astra §5.2 enemy combat archetypes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EnemyArchetype {
    MeleeBruiser,
    ShieldWarden,
    RangedArcher,
    ElementalCaster,
    SkirmisherMobile,
    CrowdController,
    PackEcologySwarm,
    ApexBoss,
}

impl EnemyArchetype {
    /// Complete ordered slice of all 8 canonical combat archetypes.
    pub const fn all() -> &'static [Self] {
        &[
            Self::MeleeBruiser,
            Self::ShieldWarden,
            Self::RangedArcher,
            Self::ElementalCaster,
            Self::SkirmisherMobile,
            Self::CrowdController,
            Self::PackEcologySwarm,
            Self::ApexBoss,
        ]
    }

    /// Canonical snake_case archetype identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::MeleeBruiser => "melee_bruiser",
            Self::ShieldWarden => "shield_warden",
            Self::RangedArcher => "ranged_archer",
            Self::ElementalCaster => "elemental_caster",
            Self::SkirmisherMobile => "skirmisher_mobile",
            Self::CrowdController => "crowd_controller",
            Self::PackEcologySwarm => "pack_ecology_swarm",
            Self::ApexBoss => "apex_boss",
        }
    }

    /// Parse canonical snake_case archetype string.
    pub fn from_label(label: &str) -> Option<Self> {
        match label.trim().to_ascii_lowercase().as_str() {
            "melee_bruiser" => Some(Self::MeleeBruiser),
            "shield_warden" => Some(Self::ShieldWarden),
            "ranged_archer" => Some(Self::RangedArcher),
            "elemental_caster" => Some(Self::ElementalCaster),
            "skirmisher_mobile" => Some(Self::SkirmisherMobile),
            "crowd_controller" => Some(Self::CrowdController),
            "pack_ecology_swarm" => Some(Self::PackEcologySwarm),
            "apex_boss" => Some(Self::ApexBoss),
            _ => None,
        }
    }

    /// Corresponding baseline [`CombatRole`] for legacy taxonomy interoperability.
    pub const fn default_combat_role(self) -> CombatRole {
        match self {
            Self::MeleeBruiser => CombatRole::Warrior,
            Self::ShieldWarden => CombatRole::Tank,
            Self::RangedArcher => CombatRole::Ranger,
            Self::ElementalCaster => CombatRole::Mage,
            Self::SkirmisherMobile => CombatRole::Assassin,
            Self::CrowdController => CombatRole::Mage,
            Self::PackEcologySwarm => CombatRole::None,
            Self::ApexBoss => CombatRole::Warrior,
        }
    }
}

/// Distinct tactical and real-time behavioral profile for an [`EnemyArchetype`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArchetypeBehaviorProfile {
    pub archetype: EnemyArchetype,
    pub primary_weapon_id: String,
    pub secondary_weapon_id: String,
    pub preferred_min_range_m: f32,
    pub preferred_max_range_m: f32,
    pub prefers_high_ground: bool,
    pub prefers_flanking: bool,
    pub exploits_elemental_surfaces: bool,
    pub uses_guard_stance: bool,
    pub prioritizes_interrupts: bool,
    pub destroys_cover: bool,
    pub pack_focus_fire: bool,
    pub multi_phase_boss: bool,
    pub move_step_m: f32,
}

/// Return the canonical behavior profile for any of the 8 Astra §5.2 archetypes.
pub fn archetype_behavior_profile(archetype: EnemyArchetype) -> ArchetypeBehaviorProfile {
    match archetype {
        EnemyArchetype::MeleeBruiser => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "bruiser_cleave".to_string(),
            secondary_weapon_id: "iron_shove".to_string(),
            preferred_min_range_m: 0.0,
            preferred_max_range_m: 3.2,
            prefers_high_ground: false,
            prefers_flanking: false,
            exploits_elemental_surfaces: false,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: true,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 3.0,
        },
        EnemyArchetype::ShieldWarden => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "warden_bash".to_string(),
            secondary_weapon_id: "iron_shove".to_string(),
            preferred_min_range_m: 0.0,
            preferred_max_range_m: 2.8,
            prefers_high_ground: false,
            prefers_flanking: false,
            exploits_elemental_surfaces: false,
            uses_guard_stance: true,
            prioritizes_interrupts: false,
            destroys_cover: false,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 2.4,
        },
        EnemyArchetype::RangedArcher => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "longbow_shot".to_string(),
            secondary_weapon_id: "skirmish_fang".to_string(),
            preferred_min_range_m: 5.0,
            preferred_max_range_m: 18.0,
            prefers_high_ground: true,
            prefers_flanking: false,
            exploits_elemental_surfaces: false,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: false,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 3.5,
        },
        EnemyArchetype::ElementalCaster => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "storm_arc".to_string(),
            secondary_weapon_id: "cinder_bolt".to_string(),
            preferred_min_range_m: 4.5,
            preferred_max_range_m: 15.0,
            prefers_high_ground: true,
            prefers_flanking: false,
            exploits_elemental_surfaces: true,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: false,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 2.8,
        },
        EnemyArchetype::SkirmisherMobile => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "skirmish_fang".to_string(),
            secondary_weapon_id: "longbow_shot".to_string(),
            preferred_min_range_m: 0.0,
            preferred_max_range_m: 3.0,
            prefers_high_ground: false,
            prefers_flanking: true,
            exploits_elemental_surfaces: false,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: false,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 4.5,
        },
        EnemyArchetype::CrowdController => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "frost_snare".to_string(),
            secondary_weapon_id: "gale_push".to_string(),
            preferred_min_range_m: 3.5,
            preferred_max_range_m: 13.0,
            prefers_high_ground: false,
            prefers_flanking: false,
            exploits_elemental_surfaces: true,
            uses_guard_stance: false,
            prioritizes_interrupts: true,
            destroys_cover: false,
            pack_focus_fire: false,
            multi_phase_boss: false,
            move_step_m: 3.0,
        },
        EnemyArchetype::PackEcologySwarm => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "pack_bite".to_string(),
            secondary_weapon_id: "skirmish_fang".to_string(),
            preferred_min_range_m: 0.0,
            preferred_max_range_m: 2.6,
            prefers_high_ground: false,
            prefers_flanking: true,
            exploits_elemental_surfaces: false,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: false,
            pack_focus_fire: true,
            multi_phase_boss: false,
            move_step_m: 4.0,
        },
        EnemyArchetype::ApexBoss => ArchetypeBehaviorProfile {
            archetype,
            primary_weapon_id: "boss_halberd_sweep".to_string(),
            secondary_weapon_id: "boss_cataclysm_slam".to_string(),
            preferred_min_range_m: 0.0,
            preferred_max_range_m: 4.5,
            prefers_high_ground: false,
            prefers_flanking: false,
            exploits_elemental_surfaces: true,
            uses_guard_stance: false,
            prioritizes_interrupts: false,
            destroys_cover: true,
            pack_focus_fire: false,
            multi_phase_boss: true,
            move_step_m: 3.2,
        },
    }
}

/// Choose a deterministic [`CombatIntent`] for `actor_id` using its [`EnemyArchetype`]
/// and the shared [`CombatState`] (works identically in `RealTime` and `TacticalTurns`).
pub fn choose_archetype_intent(state: &CombatState, actor_id: &str) -> Option<CombatIntent> {
    let actor = state.combatants.get(actor_id)?;
    if !actor.alive {
        return None;
    }
    let archetype = actor
        .archetype
        .as_deref()
        .and_then(EnemyArchetype::from_label)
        .unwrap_or(EnemyArchetype::MeleeBruiser);
    let profile = archetype_behavior_profile(archetype);

    let enemies: Vec<&crate::combat::DualModeCombatant> = state
        .combatants
        .values()
        .filter(|u| u.team != actor.team && u.alive)
        .collect();
    if enemies.is_empty() {
        return None;
    }

    let nearest_enemy = enemies
        .iter()
        .copied()
        .min_by(|a, b| {
            dist_sq(actor.position, a.position)
                .total_cmp(&dist_sq(actor.position, b.position))
                .then_with(|| a.actor_id.cmp(&b.actor_id))
        })?;
    let nearest_dist = distance(actor.position, nearest_enemy.position);

    match archetype {
        EnemyArchetype::CrowdController => {
            // Prioritize interrupting any enemy currently winding up a cast/swing.
            for aid in state.timeline.pending_windup_actions(state.sim_ms) {
                if let Some(tl) = state.timeline.get(aid) {
                    let is_enemy = state
                        .combatants
                        .get(&tl.actor_id)
                        .is_some_and(|u| u.team != actor.team && u.alive);
                    if is_enemy && tl.interruptible_during_windup {
                        return Some(CombatIntent::interrupt_target(
                            actor_id,
                            aid.0,
                            "crowd_controller_interrupt",
                        ));
                    }
                }
            }
            // Prefer pushing an enemy perched on a ledge with `gale_push`.
            let ledge_target = enemies.iter().copied().find(|e| {
                state
                    .environment
                    .ledges
                    .iter()
                    .any(|l| l.contains_xz(e.position[0], e.position[2]) && (e.position[1] - l.top_y).abs() <= 0.75)
            });
            if let Some(target) = ledge_target {
                if state.weapons.contains_key("gale_push") {
                    let d = distance(actor.position, target.position);
                    let range = state.weapons["gale_push"].range_m;
                    if d <= range {
                        return Some(CombatIntent::use_weapon(
                            actor_id,
                            "gale_push",
                            &target.actor_id,
                        ));
                    }
                }
            }
            choose_attack_or_approach(state, actor_id, &profile.primary_weapon_id, nearest_enemy, profile.move_step_m)
        }

        EnemyArchetype::ShieldWarden => {
            // Raise guard stance when wounded or when not currently guarding and enemy is adjacent.
            let currently_guarding = defense_at(actor.active_defense.as_ref(), state.sim_ms)
                != DefenseKind::None;
            if !currently_guarding && (actor.hp_ratio01() < 0.75 || nearest_dist <= 3.5) {
                if actor.cooldowns_ms.contains_key(&profile.primary_weapon_id)
                    || actor.hp_ratio01() < 0.65
                {
                    return Some(CombatIntent::defend(actor_id, DefenseKind::Guard, 1_500));
                }
            }
            choose_attack_or_approach(state, actor_id, &profile.primary_weapon_id, nearest_enemy, profile.move_step_m)
        }

        EnemyArchetype::RangedArcher => {
            // Kite away if an enemy closes inside comfortable draw range.
            if nearest_dist < 4.0 {
                let away = step_away_xz(actor.position, nearest_enemy.position, profile.move_step_m);
                return Some(CombatIntent::move_to(actor_id, away));
            }
            // Pick highest-value enemy with clear LoS.
            let target = enemies
                .iter()
                .copied()
                .filter(|e| {
                    !state
                        .environment
                        .evaluate_cover_and_los(actor.position, e.position)
                        .blocks_direct_targeting()
                })
                .min_by(|a, b| {
                    a.hp_ratio01()
                        .total_cmp(&b.hp_ratio01())
                        .then_with(|| a.actor_id.cmp(&b.actor_id))
                })
                .unwrap_or(nearest_enemy);
            choose_attack_or_approach(state, actor_id, &profile.primary_weapon_id, target, profile.move_step_m)
        }

        EnemyArchetype::ElementalCaster => {
            // Exploit enemies standing on water (storm_arc) or oil (cinder_bolt).
            for foe in &enemies {
                if let Some(patch) = state.environment.surface_at(foe.position) {
                    if patch.element.eq_ignore_ascii_case("water")
                        && state.weapons.contains_key("storm_arc")
                    {
                        return choose_attack_or_approach(
                            state,
                            actor_id,
                            "storm_arc",
                            foe,
                            profile.move_step_m,
                        );
                    }
                    if patch.element.eq_ignore_ascii_case("oil")
                        && state.weapons.contains_key("cinder_bolt")
                    {
                        return choose_attack_or_approach(
                            state,
                            actor_id,
                            "cinder_bolt",
                            foe,
                            profile.move_step_m,
                        );
                    }
                }
            }
            choose_attack_or_approach(
                state,
                actor_id,
                &profile.secondary_weapon_id,
                nearest_enemy,
                profile.move_step_m,
            )
        }

        EnemyArchetype::SkirmisherMobile => {
            // Disengage when critically low HP.
            if actor.hp_ratio01() < 0.30 && nearest_dist < 4.5 {
                let away = step_away_xz(actor.position, nearest_enemy.position, profile.move_step_m);
                return Some(CombatIntent::move_to(actor_id, away));
            }
            // Flank weakest enemy.
            let weakest = enemies
                .iter()
                .copied()
                .min_by(|a, b| {
                    a.hp_ratio01()
                        .total_cmp(&b.hp_ratio01())
                        .then_with(|| a.actor_id.cmp(&b.actor_id))
                })
                .unwrap_or(nearest_enemy);
            choose_attack_or_approach(state, actor_id, &profile.primary_weapon_id, weakest, profile.move_step_m)
        }

        EnemyArchetype::PackEcologySwarm => {
            // Swarm pack focus-fires the lowest-HP living enemy together.
            let prey = enemies
                .iter()
                .copied()
                .min_by(|a, b| {
                    a.hp_ratio01()
                        .total_cmp(&b.hp_ratio01())
                        .then_with(|| a.actor_id.cmp(&b.actor_id))
                })
                .unwrap_or(nearest_enemy);
            choose_attack_or_approach(state, actor_id, &profile.primary_weapon_id, prey, profile.move_step_m)
        }

        EnemyArchetype::ApexBoss => {
            // Multi-phase boss weapon escalation: Phase 1 halberd sweep, Phase 2 cover-shattering
            // cataclysm slam, Phase 3 cinder nova.
            let weapon_id = if actor.boss_phase >= 3 && state.weapons.contains_key("boss_cinder_nova")
            {
                "boss_cinder_nova"
            } else if actor.boss_phase >= 2 && state.weapons.contains_key("boss_cataclysm_slam") {
                "boss_cataclysm_slam"
            } else {
                &profile.primary_weapon_id
            };
            choose_attack_or_approach(state, actor_id, weapon_id, nearest_enemy, profile.move_step_m)
        }

        EnemyArchetype::MeleeBruiser => {
            // Prefer shoving enemies on ledges; otherwise heavy cleave pressure.
            let ledge_foe = enemies.iter().copied().find(|e| {
                state.environment.ledges.iter().any(|l| {
                    l.contains_xz(e.position[0], e.position[2])
                        && (e.position[1] - l.top_y).abs() <= 0.75
                })
            });
            if let Some(foe) = ledge_foe {
                if state.weapons.contains_key("iron_shove")
                    && distance(actor.position, foe.position) <= state.weapons["iron_shove"].range_m
                {
                    return Some(CombatIntent::use_weapon(
                        actor_id,
                        "iron_shove",
                        &foe.actor_id,
                    ));
                }
            }
            choose_attack_or_approach(
                state,
                actor_id,
                &profile.primary_weapon_id,
                nearest_enemy,
                profile.move_step_m,
            )
        }
    }
}

fn choose_attack_or_approach(
    state: &CombatState,
    actor_id: &str,
    weapon_id: &str,
    target: &crate::combat::DualModeCombatant,
    move_step_m: f32,
) -> Option<CombatIntent> {
    let actor = state.combatants.get(actor_id)?;
    let weapon = state.weapons.get(weapon_id)?;
    let dist = distance(actor.position, target.position);
    let cover = state
        .environment
        .evaluate_cover_and_los(actor.position, target.position);
    let los_blocked = weapon.can_be_blocked_by_cover && cover.blocks_direct_targeting();

    if dist <= weapon.range_m && !los_blocked {
        Some(CombatIntent::use_weapon(actor_id, weapon_id, &target.actor_id))
    } else {
        let dest = step_toward_xz(actor.position, target.position, move_step_m.min((dist - 1.5).max(0.5)));
        Some(CombatIntent::move_to(actor_id, dest))
    }
}

fn step_toward_xz(from: [f32; 3], to: [f32; 3], max_step: f32) -> [f32; 3] {
    let dx = to[0] - from[0];
    let dz = to[2] - from[2];
    let horiz = (dx * dx + dz * dz).sqrt();
    if horiz <= 1e-4 {
        return from;
    }
    let step = max_step.max(0.0).min(horiz);
    [from[0] + dx / horiz * step, from[1], from[2] + dz / horiz * step]
}

fn step_away_xz(from: [f32; 3], threat: [f32; 3], step: f32) -> [f32; 3] {
    let dx = from[0] - threat[0];
    let dz = from[2] - threat[2];
    let horiz = (dx * dx + dz * dz).sqrt();
    let (nx, nz) = if horiz > 1e-4 {
        (dx / horiz, dz / horiz)
    } else {
        (-1.0, 0.0)
    };
    [from[0] + nx * step.max(0.5), from[1], from[2] + nz * step.max(0.5)]
}

/// Tactical UI preview payload exposing path cost, AP/resource cost, hit/crit expectation,
/// and environmental hazard risks (elemental chain, ledge push-off, destructible cover).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TacticalActionPreview {
    pub actor_id: String,
    pub target_id: Option<String>,
    pub weapon_id: Option<String>,
    pub clock: CombatClock,
    pub can_execute: bool,
    pub block_reason: Option<String>,
    pub path_waypoints: Vec<[f32; 3]>,
    pub movement_distance_m: f32,
    pub movement_ap_cost: u32,
    pub action_ap_cost: u32,
    pub total_ap_cost: u32,
    pub stamina_cost: f32,
    pub mana_cost: f32,
    pub expected_hit_chance01: f32,
    pub expected_crit_chance01: f32,
    pub expected_damage_min: f32,
    pub expected_damage_max: f32,
    pub cover_kind: CoverKind,
    pub elevation_diff_m: f32,
    pub has_high_ground: bool,
    pub elemental_reaction_preview: Option<String>,
    pub surface_chain_preview: Vec<String>,
    pub ledge_hazard_preview: bool,
    pub predicted_fall_damage: f32,
    pub destructible_cover_ids: Vec<String>,
    pub windup_ms: u64,
    pub projectile_flight_ms: u64,
}

/// Build an authoritative tactical preview from the live [`CombatState`] without mutating it.
pub fn build_tactical_preview(
    state: &CombatState,
    actor_id: &str,
    weapon_id: Option<&str>,
    target_id: Option<&str>,
    move_destination: Option<[f32; 3]>,
) -> TacticalActionPreview {
    let mut preview = TacticalActionPreview {
        actor_id: actor_id.to_string(),
        target_id: target_id.map(str::to_string),
        weapon_id: weapon_id.map(str::to_string),
        clock: state.active_clock,
        can_execute: false,
        block_reason: None,
        path_waypoints: Vec::new(),
        movement_distance_m: 0.0,
        movement_ap_cost: 0,
        action_ap_cost: 0,
        total_ap_cost: 0,
        stamina_cost: 0.0,
        mana_cost: 0.0,
        expected_hit_chance01: 0.0,
        expected_crit_chance01: 0.0,
        expected_damage_min: 0.0,
        expected_damage_max: 0.0,
        cover_kind: CoverKind::None,
        elevation_diff_m: 0.0,
        has_high_ground: false,
        elemental_reaction_preview: None,
        surface_chain_preview: Vec::new(),
        ledge_hazard_preview: false,
        predicted_fall_damage: 0.0,
        destructible_cover_ids: Vec::new(),
        windup_ms: 0,
        projectile_flight_ms: 0,
    };

    if !state.active {
        preview.block_reason = Some("no_active_encounter".to_string());
        return preview;
    }
    let Some(actor) = state.combatants.get(actor_id) else {
        preview.block_reason = Some("unknown_actor".to_string());
        return preview;
    };
    if !actor.alive {
        preview.block_reason = Some("actor_dead".to_string());
        return preview;
    }

    let origin = actor.position;
    let effective_origin = move_destination.unwrap_or(origin);
    if let Some(dest) = move_destination {
        let mid = [
            (origin[0] + dest[0]) * 0.5,
            (origin[1] + dest[1]) * 0.5,
            (origin[2] + dest[2]) * 0.5,
        ];
        preview.path_waypoints = vec![origin, mid, dest];
        preview.movement_distance_m = round4(distance(origin, dest));
        preview.movement_ap_cost = compute_movement_ap_cost(preview.movement_distance_m);
        let (_, self_fall) = state
            .environment
            .evaluate_ledge_push(origin, [dest[0] - origin[0], dest[2] - origin[2]]);
        if let Some(fall) = self_fall {
            preview.ledge_hazard_preview = true;
            preview.predicted_fall_damage = fall.fall_damage;
        }
    } else {
        preview.path_waypoints = vec![origin];
    }

    if state.active_clock == CombatClock::TacticalTurns
        && state.current_turn_actor().is_some_and(|cur| cur != actor_id)
    {
        preview.block_reason = Some("not_actors_turn".to_string());
        preview.total_ap_cost = preview.movement_ap_cost;
        return preview;
    }

    let Some(wid) = weapon_id else {
        preview.total_ap_cost = preview.movement_ap_cost;
        if state.active_clock == CombatClock::TacticalTurns
            && actor.action_points < preview.total_ap_cost
        {
            preview.block_reason = Some("insufficient_ap".to_string());
        } else {
            preview.can_execute = true;
        }
        return preview;
    };

    let Some(weapon) = state.weapons.get(wid) else {
        preview.block_reason = Some("unknown_weapon".to_string());
        return preview;
    };

    preview.action_ap_cost = weapon.effective_ap_cost();
    preview.total_ap_cost = preview.movement_ap_cost.saturating_add(preview.action_ap_cost);
    preview.stamina_cost = weapon.stamina_cost.max(0.0);
    preview.mana_cost = weapon.mana_cost.max(0.0);
    preview.windup_ms = weapon.windup_ms;
    preview.projectile_flight_ms = if weapon.is_projectile {
        weapon.projectile_flight_ms
    } else {
        0
    };

    let Some(tid) = target_id else {
        preview.block_reason = Some("missing_target".to_string());
        return preview;
    };
    let Some(target) = state.combatants.get(tid) else {
        preview.block_reason = Some("unknown_target".to_string());
        return preview;
    };
    if !target.alive {
        preview.block_reason = Some("target_dead".to_string());
        return preview;
    }

    let dist = distance(effective_origin, target.position);
    let cover = if weapon.can_be_blocked_by_cover {
        state
            .environment
            .evaluate_cover_and_los(effective_origin, target.position)
    } else {
        CoverKind::None
    };
    preview.cover_kind = cover;

    let elev = evaluate_elevation_advantage(effective_origin[1], target.position[1]);
    preview.elevation_diff_m = round4(elev.height_diff_m);
    preview.has_high_ground = elev.high_ground;

    let base_hit = match cover {
        CoverKind::None => 0.90_f32,
        CoverKind::Half => 0.78_f32,
        CoverKind::ThreeQuarters => 0.62_f32,
        CoverKind::Full => 0.0_f32,
    };
    let elev_hit_bonus = if elev.high_ground {
        0.08
    } else if elev.low_ground {
        -0.08
    } else {
        0.0
    };
    preview.expected_hit_chance01 = if cover.blocks_direct_targeting() {
        0.0
    } else {
        round4((base_hit + elev_hit_bonus).clamp(0.05, 0.99))
    };

    let crit = if elev.height_diff_m >= ELEVATION_ADVANTAGE_THRESHOLD_M {
        (actor.crit_chance01 + 0.10).clamp(0.0, 1.0)
    } else {
        actor.crit_chance01.clamp(0.0, 1.0)
    };
    preview.expected_crit_chance01 = round4(crit);

    let target_ref = actor_target_ref(tid);
    let was_wet = state.status_store.has_status(&target_ref, "wet")
        || state
            .environment
            .surface_at(target.position)
            .is_some_and(|p| p.element.eq_ignore_ascii_case("water"));
    let was_chilled = state.status_store.has_status(&target_ref, "chilled");
    let was_frozen = state.status_store.has_status(&target_ref, "frozen");
    let was_burning = state.status_store.has_status(&target_ref, "burning");
    let was_oiled = state
        .environment
        .surface_at(target.position)
        .is_some_and(|p| p.element.eq_ignore_ascii_case("oil"));
    let active_def = defense_at(target.active_defense.as_ref(), state.sim_ms);

    let base_input = UnifiedDamageInput {
        base_damage: weapon.base_damage,
        attack_power: actor.attack_power,
        target_defense: target.defense,
        is_crit: false,
        cover,
        elevation_diff_m: elev.height_diff_m,
        element: weapon.element.clone(),
        was_wet,
        was_chilled,
        was_frozen,
        was_burning,
        was_oiled,
        active_defense: active_def,
        poise_damage: weapon.poise_damage,
        knockback_m: weapon.knockback_m,
    };
    let non_crit_out = resolve_unified_damage(&base_input);
    let mut crit_input = base_input;
    crit_input.is_crit = true;
    let crit_out = resolve_unified_damage(&crit_input);

    preview.expected_damage_min = non_crit_out.damage_dealt;
    preview.expected_damage_max = crit_out.damage_dealt;
    preview.elemental_reaction_preview = non_crit_out.elemental_reaction;

    // Preview surface chain reaction without mutating environment.
    let chain_preview = state
        .environment
        .preview_elemental_surface(target.position, &weapon.element);
    if chain_preview.reaction.is_some() {
        if preview.elemental_reaction_preview.is_none() {
            preview.elemental_reaction_preview = chain_preview.reaction;
        }
        preview.surface_chain_preview = chain_preview.affected_patch_ids;
    }

    // Preview knockback ledge push-off hazard.
    if non_crit_out.knockback_m > 0.0 {
        let dx = target.position[0] - effective_origin[0];
        let dz = target.position[2] - effective_origin[2];
        let horiz = (dx * dx + dz * dz).sqrt();
        let (nx, nz) = if horiz > 1e-4 {
            (dx / horiz, dz / horiz)
        } else {
            (1.0, 0.0)
        };
        let disp = [nx * non_crit_out.knockback_m, nz * non_crit_out.knockback_m];
        let (_, fall) = state.environment.evaluate_ledge_push(target.position, disp);
        if let Some(f) = fall {
            preview.ledge_hazard_preview = true;
            preview.predicted_fall_damage = f.fall_damage;
        }
    }

    // Preview destructible cover near impact point.
    if weapon.destructible_power > 0.0 {
        preview.destructible_cover_ids = state
            .environment
            .destructible_covers_near(target.position, 2.0);
    }

    // Validate executability constraints in deterministic order.
    if actor
        .cooldowns_ms
        .get(&weapon.skill_id)
        .is_some_and(|&cd| cd > 0)
    {
        preview.block_reason = Some("on_cooldown".to_string());
    } else if actor.stamina < preview.stamina_cost {
        preview.block_reason = Some("insufficient_stamina".to_string());
    } else if actor.mana < preview.mana_cost {
        preview.block_reason = Some("insufficient_mana".to_string());
    } else if state.active_clock == CombatClock::TacticalTurns
        && actor.action_points < preview.total_ap_cost
    {
        preview.block_reason = Some("insufficient_ap".to_string());
    } else if weapon.range_m > 0.0 && dist > weapon.range_m {
        preview.block_reason = Some("out_of_range".to_string());
    } else if weapon.can_be_blocked_by_cover && cover.blocks_direct_targeting() {
        preview.block_reason = Some("blocked_by_full_cover".to_string());
    } else {
        preview.can_execute = true;
    }

    preview
}
