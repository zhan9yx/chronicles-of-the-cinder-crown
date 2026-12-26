//! Utility-based non-combat ecology AI planner combining personality axes,
//! species habits, circadian phase, weather, and local stimuli with causal trace logging,
//! plus M3 Wave 304 daily-job planning (`plan`), acoustic `Heard` alerts, non-omniscience
//! perception filtering, `action_vocab` 127-activity & 17-clade integration, and
//! zero-side-effect causal tracing.

use crate::acoustics::Heard;
use crate::action_vocab::{ActionCue, ActionVocabulary, CreatureClade};
use crate::causal_trace::{CausalTrace, CausalTraceCandidate, CausalTraceRecorder};
use crate::daily_jobs::{
    InterruptStack, JobOffer, SavedJobOrder, INTERRUPT_ALARM, INTERRUPT_FROST, INTERRUPT_INJURY,
    INTERRUPT_THREAT,
};
use crate::leases::LeaseTable;
use crate::needs::{quantize_bp, ActorNeeds, FROST_TEMP_THRESHOLD_C, NEEDS_QUANT_SCALE};
use crate::personality::{HabitFlags, PersonalityProfile};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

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
    // BotW-style emergent monster camp-life intents
    RoastFoodAtFire,
    WarmHandsAtFire,
    CampfireBanter,
    InspectBaitFood,
    SentryLookoutScan,
    SentryDozeNod,
    BlowAlarmHorn,
    GrabWeaponRack,
    PointAndTaunt,
    ImprovisedRockToss,
    CowerInRainShelter,
    PanicFireScatter,
    CelebrateChestBeat,
    RetreatToBurrow,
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
            Self::RoastFoodAtFire => "roast_food_at_fire",
            Self::WarmHandsAtFire => "warm_hands_at_fire",
            Self::CampfireBanter => "campfire_banter",
            Self::InspectBaitFood => "inspect_bait_food",
            Self::SentryLookoutScan => "sentry_lookout_scan",
            Self::SentryDozeNod => "sentry_doze_nod",
            Self::BlowAlarmHorn => "blow_alarm_horn",
            Self::GrabWeaponRack => "grab_weapon_rack",
            Self::PointAndTaunt => "point_and_taunt",
            Self::ImprovisedRockToss => "improvised_rock_toss",
            Self::CowerInRainShelter => "cower_in_rain_shelter",
            Self::PanicFireScatter => "panic_fire_scatter",
            Self::CelebrateChestBeat => "celebrate_chest_beat",
            Self::RetreatToBurrow => "retreat_to_burrow",
        }
    }

    /// Returns `true` if this intent belongs to the BotW emergent camp-life repertoire.
    pub fn is_camp_life_intent(self) -> bool {
        matches!(
            self,
            Self::RoastFoodAtFire
                | Self::WarmHandsAtFire
                | Self::CampfireBanter
                | Self::InspectBaitFood
                | Self::SentryLookoutScan
                | Self::SentryDozeNod
                | Self::BlowAlarmHorn
                | Self::GrabWeaponRack
                | Self::PointAndTaunt
                | Self::ImprovisedRockToss
                | Self::CowerInRainShelter
                | Self::PanicFireScatter
                | Self::CelebrateChestBeat
                | Self::RetreatToBurrow
        )
    }
}

/// Tactical camp roster roles including high-tier emergent variants.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CampRole {
    Grunt,
    Scout,
    Lookout,
    HornBlower,
    FireBomber,
    Shaman,
    Chief,
    Sapper,
    Drummer,
    Alpha,
    DenMother,
    Ambusher,
}

impl CampRole {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Grunt => "grunt",
            Self::Scout => "scout",
            Self::Lookout => "lookout",
            Self::HornBlower => "horn_blower",
            Self::FireBomber => "fire_bomber",
            Self::Shaman => "shaman",
            Self::Chief => "chief",
            Self::Sapper => "sapper",
            Self::Drummer => "drummer",
            Self::Alpha => "alpha",
            Self::DenMother => "den_mother",
            Self::Ambusher => "ambusher",
        }
    }

    pub fn is_sentry_role(self) -> bool {
        matches!(self, Self::Lookout | Self::HornBlower | Self::Scout | Self::Drummer)
    }

    pub fn can_sound_camp_alarm(self) -> bool {
        matches!(self, Self::HornBlower | Self::Lookout | Self::Drummer | Self::Alpha)
    }
}

impl Default for CampRole {
    fn default() -> Self {
        Self::Grunt
    }
}

/// Six-state deterministic monster camp alert state machine shared with Godot runtime.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CampState {
    CalmRoutine,
    CuriousInvestigate,
    HornAlarmRally,
    CoordinatedEngage,
    RetreatBurrow,
    VictoryCelebrate,
}

impl CampState {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::CalmRoutine => "calm_routine",
            Self::CuriousInvestigate => "curious_investigate",
            Self::HornAlarmRally => "horn_alarm_rally",
            Self::CoordinatedEngage => "coordinated_engage",
            Self::RetreatBurrow => "retreat_burrow",
            Self::VictoryCelebrate => "victory_celebrate",
        }
    }

    pub fn alert_level(self) -> u8 {
        match self {
            Self::CalmRoutine | Self::VictoryCelebrate => 0,
            Self::CuriousInvestigate => 1,
            Self::HornAlarmRally => 2,
            Self::CoordinatedEngage | Self::RetreatBurrow => 3,
        }
    }

    /// Deterministic camp FSM transition mirroring Godot's WorldSocietyService state machine.
    pub fn next_state(
        self,
        suspicion01: f32,
        horn_blown: bool,
        rally_complete: bool,
        bait_active: bool,
        casualty_rout: bool,
        intruders_defeated: bool,
        search_expired: bool,
    ) -> Self {
        let susp = clamp01(suspicion01);
        if casualty_rout {
            return Self::RetreatBurrow;
        }
        if intruders_defeated && matches!(self, Self::CoordinatedEngage | Self::HornAlarmRally) {
            return Self::VictoryCelebrate;
        }
        match self {
            Self::CalmRoutine => {
                if horn_blown {
                    Self::HornAlarmRally
                } else if susp >= 0.80 {
                    Self::CoordinatedEngage
                } else if susp >= 0.25 || bait_active {
                    Self::CuriousInvestigate
                } else {
                    Self::CalmRoutine
                }
            }
            Self::CuriousInvestigate => {
                if horn_blown {
                    Self::HornAlarmRally
                } else if susp >= 0.80 {
                    Self::CoordinatedEngage
                } else if search_expired && susp < 0.20 && !bait_active {
                    Self::CalmRoutine
                } else {
                    Self::CuriousInvestigate
                }
            }
            Self::HornAlarmRally => {
                if rally_complete || susp >= 0.90 {
                    Self::CoordinatedEngage
                } else {
                    Self::HornAlarmRally
                }
            }
            Self::CoordinatedEngage => {
                if search_expired && susp < 0.25 {
                    Self::CalmRoutine
                } else {
                    Self::CoordinatedEngage
                }
            }
            Self::RetreatBurrow => {
                if search_expired && susp < 0.15 {
                    Self::CalmRoutine
                } else {
                    Self::RetreatBurrow
                }
            }
            Self::VictoryCelebrate => {
                if horn_blown {
                    Self::HornAlarmRally
                } else if susp >= 0.35 {
                    Self::CuriousInvestigate
                } else if search_expired {
                    Self::CalmRoutine
                } else {
                    Self::VictoryCelebrate
                }
            }
        }
    }
}

impl Default for CampState {
    fn default() -> Self {
        Self::CalmRoutine
    }
}

/// Extended stimuli for BotW-style monster camp routines, shift rotation, and reactive improvisation.
/// Wrapped around `EcologyContext` to preserve 100% struct-literal compatibility for existing callers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CampLifeContext {
    pub base: EcologyContext,
    pub family_id: String,
    pub role: CampRole,
    pub is_cold: bool,
    pub is_unarmed: bool,
    pub has_weapon_rack_nearby: bool,
    pub has_burrow_nearby: bool,
    pub has_lookout_post: bool,
    pub has_horn: bool,
    pub health_ratio01: f32,
    pub outnumbered_ratio: f32,
    pub fatigue01: f32,
    pub camp_alert_level: u8,
    pub is_nocturnal_species: bool,
    pub is_rain_exposed: bool,
    pub victory_achieved: bool,
    pub bait_food_nearby: bool,
    pub startled_by_fire: bool,
    pub is_dozing: bool,
    pub has_thrown_rock_ammo: bool,
}

impl Default for CampLifeContext {
    fn default() -> Self {
        Self {
            base: EcologyContext::default(),
            family_id: "goblin".to_string(),
            role: CampRole::Grunt,
            is_cold: false,
            is_unarmed: false,
            has_weapon_rack_nearby: false,
            has_burrow_nearby: false,
            has_lookout_post: false,
            has_horn: false,
            health_ratio01: 1.0,
            outnumbered_ratio: 1.0,
            fatigue01: 0.2,
            camp_alert_level: 0,
            is_nocturnal_species: false,
            is_rain_exposed: true,
            victory_achieved: false,
            bait_food_nearby: false,
            startled_by_fire: false,
            is_dozing: false,
            has_thrown_rock_ammo: true,
        }
    }
}

/// Deterministic decision emitted by [`EcologyPlanner::decide_camp_life`] including
/// its resolved `ActionVocabulary` cue, camp alarm emission, and startled wake flag.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CampDecision {
    pub actor_id: String,
    pub tick: u64,
    pub intent: EcologyIntent,
    pub score: f32,
    pub action_cue: ActionCue,
    pub camp_alert_emission: u8,
    pub startled_wake: bool,
    pub score_breakdown: BTreeMap<String, f32>,
    pub reason_tags: Vec<String>,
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

    /// Evaluates BotW-style emergent monster camp decisions (campfire food/banter/warmth,
    /// sentry lookout/dozing with instant startled wake, alarm horn rally, weapon-rack rush,
    /// rock toss improvisation, rain shelter cowering, fire panic scatter, victory chest-beat,
    /// and burrow retreat) and resolves a concrete non-Additive `ActionCue`.
    pub fn decide_camp_life(
        actor_id: &str,
        personality: &PersonalityProfile,
        habits: &HabitFlags,
        ctx: &CampLifeContext,
        trace: Option<&mut CausalTrace>,
    ) -> CampDecision {
        let p = personality.clamped();
        let base = &ctx.base;
        let threat = clamp01(base.threat_level01);
        let hunger = clamp01(base.hunger01);
        let hp = clamp01(ctx.health_ratio01);
        let fatigue = clamp01(ctx.fatigue01);
        let outnumbered = if ctx.outnumbered_ratio.is_finite() {
            ctx.outnumbered_ratio.max(0.0)
        } else {
            1.0
        };
        let daytime = HabitFlags::is_daytime(base.day_phase01);
        let evening_or_night = base.day_phase01 >= 0.70 || base.day_phase01 < 0.25;
        let late_night = base.day_phase01 >= 0.88 || base.day_phase01 < 0.22;
        let startled_wake = ctx.is_dozing && threat >= 0.35;

        let mut scores: Vec<(EcologyIntent, f32)> = Vec::with_capacity(14);
        let mut reason_tags: Vec<String> = Vec::new();
        if startled_wake {
            reason_tags.push("startled_wake".to_string());
        }

        // 1. PanicFireScatter: sudden fire shock or fire-fearing near active flames.
        let fire_panic = if ctx.startled_by_fire || (base.nearby_fire && habits.fire_fearing) {
            reason_tags.push("fire_panic".to_string());
            1.28 + (1.0 - p.courage) * 0.22
        } else {
            0.0
        };
        scores.push((EcologyIntent::PanicFireScatter, fire_panic));

        // 2. RetreatToBurrow: low HP, heavily outnumbered, or nocturnal species during calm daylight.
        let retreat_burrow = if ctx.has_burrow_nearby {
            if hp <= 0.30 {
                reason_tags.push("low_hp_retreat".to_string());
                1.18 + (1.0 - hp) * 0.30
            } else if outnumbered >= 2.0 && p.courage < 0.85 {
                reason_tags.push("outnumbered_retreat".to_string());
                1.08 + (outnumbered - 2.0).min(2.0) * 0.10
            } else if ctx.is_nocturnal_species && daytime && threat < 0.50 {
                reason_tags.push("nocturnal_dawn_retreat".to_string());
                0.92 + (1.0 - fatigue * 0.2) * 0.12
            } else {
                0.0
            }
        } else {
            0.0
        };
        scores.push((EcologyIntent::RetreatToBurrow, retreat_burrow));

        // 3. BlowAlarmHorn: unalerted camp sentry/horn-blower rallies allies on intruder sighting.
        let blow_horn = if threat >= 0.40
            && ctx.camp_alert_level < 2
            && (ctx.has_horn || ctx.role.can_sound_camp_alarm())
        {
            reason_tags.push("camp_alarm_horn".to_string());
            1.14 + p.loyalty * 0.20 + if ctx.role == CampRole::HornBlower { 0.16 } else { 0.0 }
        } else {
            0.0
        };
        scores.push((EcologyIntent::BlowAlarmHorn, blow_horn));

        // 4. GrabWeaponRack: unarmed fighter sprints to nearby weapon rack under threat.
        let grab_weapon = if ctx.is_unarmed && ctx.has_weapon_rack_nearby && threat >= 0.30 {
            reason_tags.push("unarmed_weapon_rack".to_string());
            1.02 + p.intelligence * 0.18 + p.aggression * 0.10
        } else {
            0.0
        };
        scores.push((EcologyIntent::GrabWeaponRack, grab_weapon));

        // 5. ImprovisedRockToss: unarmed fallback when no weapon rack is reachable.
        let rock_toss = if ctx.is_unarmed
            && !ctx.has_weapon_rack_nearby
            && ctx.has_thrown_rock_ammo
            && threat >= 0.35
        {
            reason_tags.push("improvised_rock".to_string());
            0.94 + p.aggression * 0.20
        } else {
            0.0
        };
        scores.push((EcologyIntent::ImprovisedRockToss, rock_toss));

        // 6. PointAndTaunt: alerted camp fighter calls out intruder & taunts allies forward.
        let point_taunt = if threat >= 0.30 && !ctx.is_unarmed && hp > 0.30 {
            let alerted_bonus = if ctx.camp_alert_level >= 2 { 0.16 } else { 0.06 };
            0.76 + threat * 0.28 + p.aggression * 0.18 + p.courage * 0.14 + alerted_bonus
        } else {
            0.0
        };
        scores.push((EcologyIntent::PointAndTaunt, point_taunt));

        // 7. CelebrateChestBeat: post-victory celebration when threat clears.
        let celebrate = if ctx.victory_achieved && threat < 0.25 {
            reason_tags.push("victory_celebrate".to_string());
            0.98 + p.aggression * 0.16 + p.sociability * 0.12
        } else {
            0.0
        };
        scores.push((EcologyIntent::CelebrateChestBeat, celebrate));

        // 8. CowerInRainShelter: exposed non-aquatic monsters huddle away from rain.
        let cower_rain = if base.is_raining && ctx.is_rain_exposed && !habits.aquatic && threat < 0.35 {
            reason_tags.push("rain_cower".to_string());
            0.86 + (1.0 - p.courage) * 0.18 + if base.nearby_fire { -0.06 } else { 0.08 }
        } else {
            0.0
        };
        scores.push((EcologyIntent::CowerInRainShelter, cower_rain.max(0.0)));

        // 9. InspectBaitFood: dropped bait food lures calm hungry/curious monsters off routine.
        let inspect_bait = if ctx.bait_food_nearby && threat < 0.35 && !ctx.startled_by_fire {
            reason_tags.push("bait_food_stimulus".to_string());
            0.84 + hunger * 0.28 + p.curiosity * 0.20 + p.greed * 0.12
        } else {
            0.0
        };
        scores.push((EcologyIntent::InspectBaitFood, inspect_bait));

        // 10. SentryDozeNod: late-night fatigued sentry nods off until startled awake.
        let doze_nod = if late_night
            && fatigue >= 0.55
            && threat < 0.30
            && !base.is_raining
            && (ctx.role.is_sentry_role() || ctx.role == CampRole::Grunt)
        {
            reason_tags.push("late_night_doze".to_string());
            0.80 + fatigue * 0.26 + (1.0 - p.loyalty) * 0.10
        } else {
            0.0
        };
        scores.push((EcologyIntent::SentryDozeNod, doze_nod));

        // 11. SentryLookoutScan: alert lookout patrols watchtower rim during calm shifts.
        let lookout_scan = if ctx.has_lookout_post
            && ctx.role.is_sentry_role()
            && threat < 0.35
            && fatigue < 0.72
        {
            0.70 + p.loyalty * 0.20 + (1.0 - fatigue) * 0.16
        } else {
            0.0
        };
        scores.push((EcologyIntent::SentryLookoutScan, lookout_scan));

        // 12-14. Campfire social & food trio (when fire nearby, calm, non-fire-fearing).
        let (roast_food, warm_hands, banter) = if base.nearby_fire && !habits.fire_fearing && threat < 0.35 {
            let phase_bonus = if evening_or_night { 0.18 } else { 0.04 };
            let roast = if base.nearby_food {
                0.62 + hunger * 0.36 + phase_bonus + (1.0 - p.sociability) * 0.08
            } else {
                0.0
            };
            let warm = if ctx.is_cold || (evening_or_night && base.nearby_allies == 0) {
                0.60 + if ctx.is_cold { 0.28 } else { 0.08 } + (1.0 - p.sociability) * 0.16
            } else {
                0.0
            };
            let social = if base.nearby_allies > 0 && !base.nearby_food && !ctx.is_cold {
                0.58 + p.sociability * 0.34 + phase_bonus
            } else if base.nearby_allies > 0 {
                0.44 + p.sociability * 0.26 + phase_bonus * 0.5
            } else {
                0.0
            };
            (roast, warm, social)
        } else {
            (0.0, 0.0, 0.0)
        };
        scores.push((EcologyIntent::RoastFoodAtFire, roast_food));
        scores.push((EcologyIntent::WarmHandsAtFire, warm_hands));
        scores.push((EcologyIntent::CampfireBanter, banter));

        let mut best_intent = EcologyIntent::SentryLookoutScan;
        let mut best_score = 0.0_f32;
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

        // Fall back to the classic 17-intent planner when no camp-life intent fired strongly.
        if best_score <= 0.01 {
            let fallback = Self::decide(actor_id, personality, habits, base, None);
            best_intent = fallback.intent;
            best_score = fallback.score;
            for (k, v) in fallback.score_breakdown {
                score_breakdown.entry(k).or_insert(v);
            }
            for tag in fallback.reason_tags {
                if !reason_tags.contains(&tag) {
                    reason_tags.push(tag);
                }
            }
        }

        let camp_alert_emission = match best_intent {
            EcologyIntent::BlowAlarmHorn | EcologyIntent::SoundAlarmHowl => 2,
            EcologyIntent::PointAndTaunt | EcologyIntent::GrabWeaponRack | EcologyIntent::ImprovisedRockToss => {
                ctx.camp_alert_level.max(2)
            }
            EcologyIntent::InspectBaitFood => ctx.camp_alert_level.max(1),
            _ => ctx.camp_alert_level,
        };

        let cue_seed = base.tick ^ stable_str_hash(actor_id);
        let action_cue =
            ActionVocabulary::resolve_activity(&ctx.family_id, best_intent.as_str(), cue_seed);

        if let Some(causal_trace) = trace {
            causal_trace.record(
                base.tick,
                actor_id,
                "ecology_camp_life",
                best_intent.as_str(),
                score_breakdown.clone(),
                reason_tags.clone(),
                format!("camp_selected:{}", best_intent.as_str()),
            );
        }

        CampDecision {
            actor_id: actor_id.to_string(),
            tick: base.tick,
            intent: best_intent,
            score: round4(best_score),
            action_cue,
            camp_alert_emission,
            startled_wake,
            score_breakdown,
            reason_tags,
        }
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

// ============================================================================
// Wave 304B (Blueprint §3.4): Needs + Daily Jobs + Acoustic/LOS Perception Plan
// ============================================================================

/// Default hysteresis margin on the 10,000-scale quantized score grid (`0.0600`),
/// preventing rapid oscillation between nearly tied non-emergency activities.
pub const DEFAULT_HYSTERESIS_MARGIN_Q: i64 = 600;
/// Default duration (in simulation ticks) for emergency intents.
pub const DEFAULT_EMERGENCY_UNTIL_TICKS: u64 = 120;
/// Default duration (in simulation ticks) for standard daily jobs.
pub const DEFAULT_JOB_UNTIL_TICKS: u64 = 300;

/// Single world entity presented to the perception filter.
///
/// **Non-Omniscience Invariant**: Entities with `line_of_sight == false` are
/// strictly filtered out before scoring, target selection, or evidence collection.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VisibleEntity {
    pub entity_id: String,
    pub kind: String,
    pub distance_m: f64,
    pub threat_level_01: f64,
    pub line_of_sight: bool,
    pub port_id: Option<String>,
}

/// Sensory snapshot consumed by [`plan`], combining line-of-sight visual entities
/// and Wave 214B acoustic [`Heard`] events.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PerceptionSnapshot {
    pub tick: u64,
    pub visible_entities: Vec<VisibleEntity>,
    pub heard_events: Vec<Heard>,
}

impl Default for PerceptionSnapshot {
    fn default() -> Self {
        Self {
            tick: 0,
            visible_entities: Vec::new(),
            heard_events: Vec::new(),
        }
    }
}

/// Actor state passed to [`plan`], connecting to `action_vocab.rs` 17 clades,
/// hysteresis tracking, and any currently active resumable job order.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlannerActor {
    pub actor_id: String,
    pub family_id: String,
    pub clade: CreatureClade,
    pub current_activity_id: Option<String>,
    pub current_target_id: Option<String>,
    pub hysteresis_margin_q: i64,
    pub active_job: Option<SavedJobOrder>,
}

impl PlannerActor {
    /// Constructs a [`PlannerActor`] with its [`CreatureClade`] derived directly
    /// from `ActionVocabulary::clade_profile(family_id)`.
    pub fn new(actor_id: impl Into<String>, family_id: impl Into<String>) -> Self {
        let family = family_id.into();
        let clade = ActionVocabulary::clade_profile(&family).clade;
        Self {
            actor_id: actor_id.into(),
            family_id: family,
            clade,
            current_activity_id: None,
            current_target_id: None,
            hysteresis_margin_q: DEFAULT_HYSTERESIS_MARGIN_Q,
            active_job: None,
        }
    }
}

/// Finalized deterministic intent returned by [`plan`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlannedIntent {
    pub score: f64,
    pub quantized_score: i64,
    pub reason: String,
    pub target: String,
    pub until: u64,
    pub activity_id: String,
    pub action_cue: ActionCue,
    pub clade: CreatureClade,
    pub evidence_ids: Vec<String>,
    pub interrupted_job: Option<String>,
    pub released_lease_id: Option<u64>,
}

#[derive(Debug, Clone)]
struct PlanCandidate {
    candidate_id: String,
    activity_id: String,
    target_id: String,
    quantized_score: i64,
    effective_score_q: i64,
    is_emergency: bool,
    interrupt_mask: u32,
    reason: String,
    evidence_ids: Vec<String>,
    until: u64,
}

/// Blueprint §3.4 deterministic ecology AI planner.
///
/// Consumes Wave 214B acoustic [`Heard`] alerts, line-of-sight visible entities
/// (unseen entities NEVER grant omniscience), [`ActorNeeds`], and daily [`JobOffer`]s,
/// resolves the winning activity through [`ActionVocabulary::resolve_activity`] (127
/// activities & 17 clades), and optionally records a trace into `trace_opt`.
///
/// **Hard Zero-Side-Effect Trace Invariant**: Calling `plan` with `trace_opt = None`
/// vs `Some(&mut recorder)` produces 100% bit-identical [`PlannedIntent`] outputs.
pub fn plan(
    actor: &PlannerActor,
    perception: &PerceptionSnapshot,
    needs: &ActorNeeds,
    offers: &[JobOffer],
    trace_opt: Option<&mut CausalTraceRecorder>,
) -> PlannedIntent {
    let clamped_needs = needs.clamped();
    let tick = perception.tick;

    // 1. Strict non-omniscience visual filter: ONLY entities with line_of_sight == true are visible.
    let mut visible_entities: Vec<&VisibleEntity> = Vec::new();
    let mut visible_ids: BTreeSet<&str> = BTreeSet::new();
    let mut unseen_ids: BTreeSet<&str> = BTreeSet::new();

    for entity in &perception.visible_entities {
        if entity.line_of_sight {
            visible_entities.push(entity);
            visible_ids.insert(entity.entity_id.as_str());
        } else {
            unseen_ids.insert(entity.entity_id.as_str());
        }
    }
    // An entity is strictly unseen only if no line-of-sight observation exists for it.
    unseen_ids.retain(|id| !visible_ids.contains(id));

    // Sort visible entities deterministically by (quantized distance asc, entity_id asc).
    visible_entities.sort_by(|a, b| {
        quantize_bp(sanitize_nonneg(a.distance_m))
            .cmp(&quantize_bp(sanitize_nonneg(b.distance_m)))
            .then_with(|| a.entity_id.cmp(&b.entity_id))
    });

    // 2. Collect alerting acoustic Heard events (Wave 214B), sorted deterministically.
    let mut alerting_sounds: Vec<&Heard> = perception
        .heard_events
        .iter()
        .filter(|h| h.alert_triggered)
        .collect();
    alerting_sounds.sort_by(|a, b| {
        quantize_bp(b.perceived_db)
            .cmp(&quantize_bp(a.perceived_db))
            .then_with(|| a.event_id.cmp(&b.event_id))
    });

    let mut candidates: Vec<PlanCandidate> = Vec::new();
    let mut rejected_trace: Vec<CausalTraceCandidate> = Vec::new();

    // 3. Emergency Candidate A: Severed-limb retreat.
    if !clamped_needs.limb_intact {
        let injury_urg = clamped_needs.injury_retreat_urgency();
        let raw_score = 1.20 + injury_urg * 0.25;
        let target_id = find_nearest_visible_by_kind(&visible_entities, &["shelter", "safe_zone"])
            .map(|e| e.entity_id.clone())
            .unwrap_or_else(|| "safe_retreat_zone".to_string());
        let mut evidence_ids = vec!["need:limb_severed".to_string()];
        if target_id != "safe_retreat_zone" {
            evidence_ids.push(format!("vis:{}", target_id));
        }
        candidates.push(PlanCandidate {
            candidate_id: "emg:severed_limb_retreat".to_string(),
            activity_id: "retreat".to_string(),
            target_id,
            quantized_score: quantize_bp(raw_score),
            effective_score_q: quantize_bp(raw_score),
            is_emergency: true,
            interrupt_mask: INTERRUPT_INJURY,
            reason: "severed_limb_retreat".to_string(),
            evidence_ids,
            until: tick.saturating_add(DEFAULT_EMERGENCY_UNTIL_TICKS),
        });
    }

    // 4. Emergency Candidate B: Visible threat (strictly requires line_of_sight == true).
    let mut top_visible_threat: Option<&VisibleEntity> = None;
    for entity in &visible_entities {
        if entity.kind == "threat" && entity.threat_level_01.is_finite() && entity.threat_level_01 > 0.0 {
            let replace = match top_visible_threat {
                None => true,
                Some(prev) => {
                    let q_new = quantize_bp(entity.threat_level_01);
                    let q_prev = quantize_bp(prev.threat_level_01);
                    q_new > q_prev || (q_new == q_prev && entity.entity_id < prev.entity_id)
                }
            };
            if replace {
                top_visible_threat = Some(entity);
            }
        }
    }
    if let Some(threat) = top_visible_threat {
        let threat_level = threat.threat_level_01.clamp(0.0, 1.0);
        let raw_score = 0.60 + threat_level * 0.60;
        let activity_id = if !clamped_needs.limb_intact || threat_level >= 0.65 {
            "retreat"
        } else {
            "warn"
        };
        candidates.push(PlanCandidate {
            candidate_id: format!("emg:threat:{}", threat.entity_id),
            activity_id: activity_id.to_string(),
            target_id: threat.entity_id.clone(),
            quantized_score: quantize_bp(raw_score),
            effective_score_q: quantize_bp(raw_score),
            is_emergency: true,
            interrupt_mask: INTERRUPT_THREAT,
            reason: "visible_threat_detected".to_string(),
            evidence_ids: vec![format!("vis:{}", threat.entity_id)],
            until: tick.saturating_add(DEFAULT_EMERGENCY_UNTIL_TICKS),
        });
    }

    // 5. Emergency Candidate C: Acoustic Heard alert (Wave 214B).
    if let Some(heard) = alerting_sounds.first() {
        let db_norm = ((heard.perceived_db - 20.0).clamp(0.0, 80.0)) / 80.0;
        let is_keen_prey = matches!(
            actor.clade,
            CreatureClade::Cervid
                | CreatureClade::SmallMammal
                | CreatureClade::Equine
                | CreatureClade::BovidCaprine
        );
        let (activity_id, reason, raw_score) = if is_keen_prey {
            // For deer ("deer"), ActionVocabulary::resolve_activity("deer", "investigate_sound", ...)
            // maps to primitive "glance" on ActionChannel::Ear (ears perk up!).
            (
                "investigate_sound",
                "acoustic_alert_ear_perk",
                0.88 + db_norm * 0.22,
            )
        } else {
            (
                "alert",
                "acoustic_alarm_interrupt",
                0.85 + db_norm * 0.25,
            )
        };
        let target_id = format!("sound:{}", heard.event_id);
        candidates.push(PlanCandidate {
            candidate_id: format!("emg:sound:{}", heard.event_id),
            activity_id: activity_id.to_string(),
            target_id: target_id.clone(),
            quantized_score: quantize_bp(raw_score),
            effective_score_q: quantize_bp(raw_score),
            is_emergency: true,
            interrupt_mask: INTERRUPT_ALARM,
            reason: reason.to_string(),
            evidence_ids: vec![target_id],
            until: tick.saturating_add(DEFAULT_EMERGENCY_UNTIL_TICKS),
        });
    }

    // 6. Emergency Candidate D: Frost-night warmth seeking.
    let warmth_urg = clamped_needs.frost_night_warmth_urgency();
    if clamped_needs.ambient_temp_c <= FROST_TEMP_THRESHOLD_C || warmth_urg >= 0.45 {
        let raw_score = 0.55 + warmth_urg * 0.65;
        let visible_heat =
            find_nearest_visible_by_kind(&visible_entities, &["campfire", "heat_source", "hearth"]);
        let target_id = visible_heat
            .map(|e| e.entity_id.clone())
            .unwrap_or_else(|| "nearest_hearth".to_string());
        let mut evidence_ids = vec!["need:frost_warmth".to_string()];
        if let Some(heat) = visible_heat {
            evidence_ids.push(format!("vis:{}", heat.entity_id));
        }
        candidates.push(PlanCandidate {
            candidate_id: format!("emg:warmth:{}", target_id),
            activity_id: "shelter".to_string(),
            target_id,
            quantized_score: quantize_bp(raw_score),
            effective_score_q: quantize_bp(raw_score),
            is_emergency: true,
            interrupt_mask: INTERRUPT_FROST,
            reason: "frost_night_warmth_seeking".to_string(),
            evidence_ids,
            until: tick.saturating_add(DEFAULT_JOB_UNTIL_TICKS),
        });
    }

    // 7. Daily Job Offers.
    for offer in offers {
        if offer.is_expired(tick) {
            rejected_trace.push(CausalTraceCandidate {
                candidate_id: format!("job:{}", offer.offer_id),
                activity_id: offer.activity_id.clone(),
                target_id: offer.target_id.clone(),
                quantized_score: 0,
                rejected_reason: Some("expired".to_string()),
            });
            continue;
        }
        if offer.required_limb_intact && !clamped_needs.limb_intact {
            rejected_trace.push(CausalTraceCandidate {
                candidate_id: format!("job:{}", offer.offer_id),
                activity_id: offer.activity_id.clone(),
                target_id: offer.target_id.clone(),
                quantized_score: 0,
                rejected_reason: Some("limb_not_intact".to_string()),
            });
            continue;
        }
        // Non-omniscience guard: an offer targeting an entity explicitly unseen in perception is rejected.
        if unseen_ids.contains(offer.target_id.as_str()) {
            rejected_trace.push(CausalTraceCandidate {
                candidate_id: format!("job:{}", offer.offer_id),
                activity_id: offer.activity_id.clone(),
                target_id: offer.target_id.clone(),
                quantized_score: 0,
                rejected_reason: Some("target_not_in_line_of_sight".to_string()),
            });
            continue;
        }

        let need_boost = activity_need_boost(&offer.activity_id, &clamped_needs);
        let raw_score = (offer.net_score() + need_boost).max(0.0);
        let q_score = quantize_bp(raw_score);

        let mut evidence_ids = vec![format!("offer:{}", offer.offer_id)];
        if let Some(lease_id) = offer.port_lease_id {
            evidence_ids.push(format!("lease:{}", lease_id));
        }
        if visible_ids.contains(offer.target_id.as_str()) {
            evidence_ids.push(format!("vis:{}", offer.target_id));
        }

        let until = offer
            .deadline_tick
            .unwrap_or_else(|| tick.saturating_add(DEFAULT_JOB_UNTIL_TICKS));

        candidates.push(PlanCandidate {
            candidate_id: format!("job:{}", offer.offer_id),
            activity_id: offer.activity_id.clone(),
            target_id: offer.target_id.clone(),
            quantized_score: q_score,
            effective_score_q: q_score,
            is_emergency: false,
            interrupt_mask: offer.interrupt_mask,
            reason: format!("job_offer:{}", offer.offer_id),
            evidence_ids,
            until,
        });
    }

    // 8. Hysteresis continuity bonus for non-emergency incumbent activity.
    let margin = actor.hysteresis_margin_q.max(0);
    if let Some(ref current_act) = actor.current_activity_id {
        for cand in &mut candidates {
            if !cand.is_emergency && cand.activity_id == *current_act {
                let target_matches = match &actor.current_target_id {
                    Some(cur_target) => cur_target == &cand.target_id,
                    None => true,
                };
                if target_matches {
                    cand.effective_score_q = cand.quantized_score.saturating_add(margin);
                }
            }
        }
    }

    // 9. Deterministic sort: effective quantized score desc, then stable candidate_id asc.
    candidates.sort_by(|a, b| {
        b.effective_score_q
            .cmp(&a.effective_score_q)
            .then_with(|| a.candidate_id.cmp(&b.candidate_id))
    });

    // 10. Select winner or deterministic fallback.
    let winner = match candidates.first() {
        Some(best) => best.clone(),
        None => PlanCandidate {
            candidate_id: "fallback:patrol".to_string(),
            activity_id: "patrol".to_string(),
            target_id: "self".to_string(),
            quantized_score: 1_000,
            effective_score_q: 1_000,
            is_emergency: false,
            interrupt_mask: 0,
            reason: "idle_patrol_fallback".to_string(),
            evidence_ids: vec!["fallback:patrol".to_string()],
            until: tick.saturating_add(DEFAULT_JOB_UNTIL_TICKS),
        },
    };

    // 11. Determine whether the active job is interrupted and its seat/food lease released.
    let (interrupted_job, released_lease_id) = match &actor.active_job {
        Some(active) => {
            let same_offer = winner.candidate_id == format!("job:{}", active.offer_id);
            let can_interrupt =
                winner.is_emergency && (active.interrupt_mask & winner.interrupt_mask) != 0;
            if !same_offer && can_interrupt {
                (Some(active.offer_id.clone()), active.port_lease_id)
            } else {
                (None, None)
            }
        }
        None => (None, None),
    };

    // 12. Resolve concrete 127-activity / 17-clade ActionCue via ActionVocabulary.
    let cue_seed = tick ^ stable_str_hash(&actor.actor_id);
    let action_cue =
        ActionVocabulary::resolve_activity(&actor.family_id, &winner.activity_id, cue_seed);

    let intent = PlannedIntent {
        score: (winner.quantized_score as f64) / NEEDS_QUANT_SCALE,
        quantized_score: winner.quantized_score,
        reason: winner.reason.clone(),
        target: winner.target_id.clone(),
        until: winner.until,
        activity_id: winner.activity_id.clone(),
        action_cue,
        clade: actor.clade,
        evidence_ids: winner.evidence_ids.clone(),
        interrupted_job: interrupted_job.clone(),
        released_lease_id,
    };

    // 13. Zero-side-effect trace sink: strictly write-only AFTER intent is finalized.
    if let Some(recorder) = trace_opt {
        let mut trace_candidates: Vec<CausalTraceCandidate> =
            Vec::with_capacity(candidates.len() + rejected_trace.len());
        for c in &candidates {
            trace_candidates.push(CausalTraceCandidate {
                candidate_id: c.candidate_id.clone(),
                activity_id: c.activity_id.clone(),
                target_id: c.target_id.clone(),
                quantized_score: c.quantized_score,
                rejected_reason: None,
            });
        }
        trace_candidates.extend(rejected_trace);

        recorder.record_plan(
            tick,
            actor.actor_id.as_str(),
            intent.activity_id.as_str(),
            intent.target.as_str(),
            intent.quantized_score,
            intent.reason.as_str(),
            intent.evidence_ids.clone(),
            intent.interrupted_job.clone(),
            trace_candidates,
        );
    }

    intent
}

/// Executes [`plan`] and, if an active job in `interrupt_stack` is interrupted by
/// the winning emergency intent, suspends it onto `interrupt_stack` and releases
/// its contended seat/food port lease in `lease_table`.
pub fn plan_with_interrupt_stack(
    actor: &mut PlannerActor,
    perception: &PerceptionSnapshot,
    needs: &ActorNeeds,
    offers: &[JobOffer],
    interrupt_stack: &mut InterruptStack,
    lease_table: &mut LeaseTable,
    trace_opt: Option<&mut CausalTraceRecorder>,
) -> PlannedIntent {
    actor.active_job = interrupt_stack.active_job().cloned();
    let intent = plan(actor, perception, needs, offers, trace_opt);

    if intent.interrupted_job.is_some() {
        let reason_mask = match intent.reason.as_str() {
            "severed_limb_retreat" => INTERRUPT_INJURY,
            "visible_threat_detected" => INTERRUPT_THREAT,
            "frost_night_warmth_seeking" => INTERRUPT_FROST,
            _ => INTERRUPT_ALARM,
        };
        let _ = interrupt_stack.interrupt_active(
            &intent.reason,
            reason_mask,
            perception.tick,
            Some(lease_table),
        );
        actor.active_job = interrupt_stack.active_job().cloned();
    }

    actor.current_activity_id = Some(intent.activity_id.clone());
    actor.current_target_id = Some(intent.target.clone());
    intent
}

fn find_nearest_visible_by_kind<'a>(
    visible_sorted: &[&'a VisibleEntity],
    kinds: &[&str],
) -> Option<&'a VisibleEntity> {
    visible_sorted
        .iter()
        .copied()
        .find(|e| kinds.iter().any(|k| e.kind == *k))
}

fn activity_need_boost(activity_id: &str, needs: &ActorNeeds) -> f64 {
    match activity_id {
        "feed" | "forage" | "graze" | "browse" | "scavenge" | "contest_food" => {
            needs.hunger_urgency() * 0.45
        }
        "rest" | "sleep" | "roost" | "dormant" => needs.fatigue_urgency() * 0.40,
        "shelter" | "huddle" | "bask" => needs.frost_night_warmth_urgency() * 0.50,
        "chat" | "greet" | "parley" | "offer_share" | "share_food" => {
            needs.social_urgency() * 0.30
        }
        "investigate" | "inspect_bright" | "sniff" | "search" => {
            needs.curiosity_urgency() * 0.25
        }
        _ => 0.0,
    }
}

fn sanitize_nonneg(value: f64) -> f64 {
    if value.is_finite() && value >= 0.0 {
        value
    } else {
        0.0
    }
}

fn stable_str_hash(input: &str) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in input.as_bytes() {
        h ^= u64::from(*b);
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}
