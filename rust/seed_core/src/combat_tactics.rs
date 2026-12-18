//! Intelligence-tiered combat tactics planner integrating taxonomy ranks,
//! combat roles, commander sub-tags, environmental hazards, and causal tracing.

use crate::causal_trace::CausalTrace;
use crate::personality::PersonalityProfile;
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
