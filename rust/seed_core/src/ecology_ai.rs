//! Utility-based non-combat ecology AI planner combining personality axes,
//! species habits, circadian phase, weather, and local stimuli with causal trace logging.

use crate::causal_trace::CausalTrace;
use crate::personality::{HabitFlags, PersonalityProfile};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Environmental and physiological context sampled for a single ecology decision tick.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EcologyContext {
    pub tick: u64,
    pub day_phase01: f32,
    pub is_raining: bool,
    pub nearby_fire: bool,
    pub hunger01: f32,
    pub thirst01: f32,
    pub threat_level01: f32,
    pub nearby_food: bool,
    pub nearby_allies: u32,
    pub nearby_rivals: u32,
    pub nearby_loot: bool,
}

impl Default for EcologyContext {
    fn default() -> Self {
        Self {
            tick: 0,
            day_phase01: 0.5,
            is_raining: false,
            nearby_fire: false,
            hunger01: 0.2,
            thirst01: 0.2,
            threat_level01: 0.0,
            nearby_food: false,
            nearby_allies: 0,
            nearby_rivals: 0,
            nearby_loot: false,
        }
    }
}

/// Complete set of non-combat emergent ecological behaviors.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum EcologyIntent {
    Forage,
    Drink,
    ContestFood,
    GatherByFire,
    WarmSelf,
    Sunbathe,
    Patrol,
    GreetAlly,
    Quarrel,
    GroomShakeWater,
    SniffLoot,
    HaulCargo,
    Flee,
    SoundAlarmHowl,
    SeekShelterRain,
    InfightOrCooperate,
    SleepRest,
}

impl EcologyIntent {
    /// Canonical snake_case identifier for causal traces and action vocabulary lookup.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Forage => "forage",
            Self::Drink => "drink",
            Self::ContestFood => "contest_food",
            Self::GatherByFire => "gather_by_fire",
            Self::WarmSelf => "warm_self",
            Self::Sunbathe => "sunbathe",
            Self::Patrol => "patrol",
            Self::GreetAlly => "greet_ally",
            Self::Quarrel => "quarrel",
            Self::GroomShakeWater => "groom_shake_water",
            Self::SniffLoot => "sniff_loot",
            Self::HaulCargo => "haul_cargo",
            Self::Flee => "flee",
            Self::SoundAlarmHowl => "sound_alarm_howl",
            Self::SeekShelterRain => "seek_shelter_rain",
            Self::InfightOrCooperate => "infight_or_cooperate",
            Self::SleepRest => "sleep_rest",
        }
    }
}

/// Result of a single deterministic ecology utility evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EcologyDecision {
    pub actor_id: String,
    pub tick: u64,
    pub intent: EcologyIntent,
    pub score: f32,
    pub score_breakdown: BTreeMap<String, f32>,
    pub reason_tags: Vec<String>,
}

/// Stateless deterministic utility planner for emergent ecological behavior.
pub struct EcologyPlanner;

impl EcologyPlanner {
    /// Evaluates all 17 ecological intents using personality, habits, and context,
    /// returning the winning decision and optionally recording a causal trace entry.
    pub fn decide(
        actor_id: &str,
        personality: &PersonalityProfile,
        habits: &HabitFlags,
        ctx: &EcologyContext,
        trace: Option<&mut CausalTrace>,
    ) -> EcologyDecision {
        let p = personality.clamped();
        let hunger = clamp01(ctx.hunger01);
        let thirst = clamp01(ctx.thirst01);
        let threat = clamp01(ctx.threat_level01);
        let daytime = HabitFlags::is_daytime(ctx.day_phase01);
        let rest_drive = habits.circadian_rest_drive(ctx.day_phase01);

        let mut scores: Vec<(EcologyIntent, f32)> = Vec::with_capacity(17);

        // 1. Flee: high threat with low courage, or fire-fearing near fire.
        let mut flee = threat * (1.15 - p.courage * 0.65);
        if ctx.nearby_fire && habits.fire_fearing {
            flee = flee.max(0.95 + (1.0 - p.courage) * 0.25);
        }
        scores.push((EcologyIntent::Flee, flee));

        // 2. SoundAlarmHowl: pack-social / loyal / courageous creatures warn allies under threat.
        let mut alarm = 0.0;
        if threat >= 0.45 && (habits.pack_social || ctx.nearby_allies > 0) {
            alarm = threat * 0.90
                + if habits.pack_social { 0.32 } else { 0.0 }
                + p.loyalty * 0.25
                + p.courage * 0.22
                + (ctx.nearby_allies.min(4) as f32) * 0.05;
        }
        scores.push((EcologyIntent::SoundAlarmHowl, alarm));

        // 3. SeekShelterRain: non-aquatic creatures seek cover when raining.
        let mut shelter = 0.0;
        if ctx.is_raining && !habits.aquatic {
            shelter = 0.78
                + if habits.burrowing { 0.22 } else { 0.0 }
                + (1.0 - p.courage) * 0.14
                - if ctx.nearby_fire && !habits.fire_fearing {
                    0.10
                } else {
                    0.0
                };
        }
        scores.push((EcologyIntent::SeekShelterRain, shelter.max(0.0)));

        // 4. GroomShakeWater: aquatic or wet/rain-tolerant grooming.
        let groom = if ctx.is_raining && habits.aquatic {
            0.62 + p.curiosity * 0.12
        } else if ctx.is_raining {
            0.30
        } else {
            0.10 + (1.0 - threat) * 0.08
        };
        scores.push((EcologyIntent::GroomShakeWater, groom));

        // 5. ContestFood: hungry + nearby food + rivals + aggressive/greedy/predator.
        let mut contest = 0.0;
        if ctx.nearby_food && ctx.nearby_rivals > 0 {
            contest = hunger * 0.75
                + p.aggression * 0.35
                + p.greed * 0.22
                + if habits.predator || habits.scavenger {
                    0.15
                } else {
                    0.0
                };
        }
        scores.push((EcologyIntent::ContestFood, contest));

        // 6. Forage: hungry with food available or strong forager drive.
        let mut forage = hunger * 0.78
            + if ctx.nearby_food { 0.25 } else { 0.0 }
            + if habits.forager || habits.scavenger {
                0.15
            } else {
                0.0
            };
        if ctx.nearby_food && ctx.nearby_rivals > 0 && p.aggression >= 0.55 {
            forage -= 0.12;
        }
        scores.push((EcologyIntent::Forage, forage.max(0.0)));

        // 7. Drink: thirst drive (boosted for aquatic creatures).
        let drink = thirst * 0.92 + if habits.aquatic { 0.12 } else { 0.0 };
        scores.push((EcologyIntent::Drink, drink));

        // 8. GatherByFire / WarmSelf: near fire when not fire-fearing.
        let (gather_fire, warm_self) = if ctx.nearby_fire && !habits.fire_fearing {
            let cold_bonus = if !daytime { 0.20 } else { 0.0 } + if ctx.is_raining { 0.15 } else { 0.0 };
            let gather = if ctx.nearby_allies > 0 {
                0.48 + p.sociability * 0.30 + cold_bonus
            } else {
                0.15
            };
            let warm = 0.42 + (1.0 - p.sociability) * 0.20 + cold_bonus;
            (gather, warm)
        } else {
            (0.0, 0.0)
        };
        scores.push((EcologyIntent::GatherByFire, gather_fire));
        scores.push((EcologyIntent::WarmSelf, warm_self));

        // 9. SleepRest: driven by circadian rhythm when low threat and not starving.
        let sleep = rest_drive * (1.0 - threat * 0.75) * (1.0 - hunger * 0.35)
            + if habits.burrowing && rest_drive > 0.5 {
                0.12
            } else {
                0.0
            };
        scores.push((EcologyIntent::SleepRest, sleep.max(0.0)));

        // 10. Sunbathe: clear daytime, calm, diurnal or low aggression.
        let sunbathe = if daytime && !ctx.is_raining && threat < 0.2 && !habits.nocturnal {
            0.35 + (1.0 - p.aggression) * 0.18 + (1.0 - hunger) * 0.12
        } else {
            0.0
        };
        scores.push((EcologyIntent::Sunbathe, sunbathe));

        // 11. Patrol: territorial or active-phase vigilant creatures.
        let patrol = if habits.territorial { 0.42 } else { 0.18 }
            + p.courage * 0.16
            + (1.0 - rest_drive) * 0.18;
        scores.push((EcologyIntent::Patrol, patrol));

        // 12. GreetAlly: sociable/loyal with allies nearby and calm.
        let greet = if ctx.nearby_allies > 0 && threat < 0.35 {
            0.36 + p.sociability * 0.32 + p.loyalty * 0.18
        } else {
            0.0
        };
        scores.push((EcologyIntent::GreetAlly, greet));

        // 13. Quarrel: aggressive/territorial when rivals are present without food.
        let quarrel = if ctx.nearby_rivals > 0 && !ctx.nearby_food {
            0.34 + p.aggression * 0.38 + if habits.territorial { 0.15 } else { 0.0 }
        } else {
            0.0
        };
        scores.push((EcologyIntent::Quarrel, quarrel));

        // 14. InfightOrCooperate: mixed group with both allies and rivals nearby.
        let infight_or_coop = if ctx.nearby_allies > 0 && ctx.nearby_rivals > 0 && !ctx.nearby_food {
            0.38 + p.intelligence * 0.28 + (p.aggression.max(p.sociability)) * 0.20
        } else {
            0.0
        };
        scores.push((EcologyIntent::InfightOrCooperate, infight_or_coop));

        // 15. SniffLoot / HaulCargo: loot nearby driven by curiosity vs greed/loyalty.
        let (sniff_loot, haul_cargo) = if ctx.nearby_loot && threat < 0.45 {
            let sniff = 0.38 + p.curiosity * 0.38;
            let haul = 0.35 + p.greed * 0.35 + p.loyalty * 0.15 + p.intelligence * 0.12;
            (sniff, haul)
        } else {
            (0.0, 0.0)
        };
        scores.push((EcologyIntent::SniffLoot, sniff_loot));
        scores.push((EcologyIntent::HaulCargo, haul_cargo));

        // Select highest score with deterministic order tie-break.
        let mut best_intent = EcologyIntent::Patrol;
        let mut best_score = f32::NEG_INFINITY;
        let mut score_breakdown = BTreeMap::new();

        for (intent, raw_score) in scores {
            let s = if raw_score.is_finite() {
                raw_score.max(0.0)
            } else {
                0.0
            };
            score_breakdown.insert(intent.as_str().to_string(), round4(s));
            if s > best_score {
                best_score = s;
                best_intent = intent;
            }
        }

        let mut reason_tags = Vec::new();
        if habits.nocturnal {
            reason_tags.push(if daytime {
                "nocturnal_day_rest".to_string()
            } else {
                "nocturnal_active".to_string()
            });
        }
        if habits.diurnal {
            reason_tags.push(if daytime {
                "diurnal_active".to_string()
            } else {
                "diurnal_night_rest".to_string()
            });
        }
        if ctx.is_raining {
            reason_tags.push("rain".to_string());
        }
        if ctx.nearby_fire {
            reason_tags.push(if habits.fire_fearing {
                "fire_fearing".to_string()
            } else {
                "nearby_fire".to_string()
            });
        }
        if threat >= 0.45 {
            reason_tags.push("high_threat".to_string());
        }
        if ctx.nearby_food && ctx.nearby_rivals > 0 {
            reason_tags.push("food_rivalry".to_string());
        }
        if ctx.nearby_loot {
            reason_tags.push("nearby_loot".to_string());
        }
        if habits.pack_social {
            reason_tags.push("pack_social".to_string());
        }

        let decision = EcologyDecision {
            actor_id: actor_id.to_string(),
            tick: ctx.tick,
            intent: best_intent,
            score: round4(best_score.max(0.0)),
            score_breakdown: score_breakdown.clone(),
            reason_tags: reason_tags.clone(),
        };

        if let Some(causal_trace) = trace {
            causal_trace.record(
                ctx.tick,
                actor_id,
                "ecology_ai",
                best_intent.as_str(),
                score_breakdown,
                reason_tags,
                format!("selected:{}", best_intent.as_str()),
            );
        }

        decision
    }
}

fn clamp01(value: f32) -> f32 {
    if !value.is_finite() {
        0.0
    } else {
        value.clamp(0.0, 1.0)
    }
}

fn round4(value: f32) -> f32 {
    (value * 10000.0).round() / 10000.0
}
