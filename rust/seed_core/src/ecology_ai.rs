//! Utility-based non-combat ecology AI planner combining personality axes,
//! species habits, circadian phase, weather, and local stimuli with causal trace logging,
//! plus M3 Wave 304 daily-job planning (`plan`), acoustic `Heard` alerts, non-omniscience
//! perception filtering, `action_vocab` 127-activity & 17-clade integration, and
//! zero-side-effect causal tracing.

use crate::acoustics::Heard;
use crate::action_vocab::{ActionChannel, ActionCue, ActionVocabulary, CreatureClade};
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
#[serde(default)]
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

    /// Resolve snake_case or PascalCase camp role strings into `CampRole`.
    pub fn from_id(raw: &str) -> Self {
        match raw.trim().to_ascii_lowercase().as_str() {
            "scout" => Self::Scout,
            "lookout" => Self::Lookout,
            "horn_blower" | "hornblower" => Self::HornBlower,
            "fire_bomber" | "firebomber" => Self::FireBomber,
            "shaman" => Self::Shaman,
            "chief" => Self::Chief,
            "sapper" => Self::Sapper,
            "drummer" => Self::Drummer,
            "alpha" => Self::Alpha,
            "den_mother" | "denmother" => Self::DenMother,
            "ambusher" => Self::Ambusher,
            _ => Self::Grunt,
        }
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
#[serde(default)]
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

    /// Evaluates species-authentic wild & camp monster behavior for any of the 35 canonical
    /// monster families, resolving a non-`Additive` [`ActionCue`] via `ActionVocabulary` and
    /// optionally recording a zero-side-effect [`CausalTrace`] entry.
    pub fn decide_species_behavior(
        actor_id: &str,
        species: WildMonsterSpecies,
        ctx: &WildMonsterContext,
        trace: Option<&mut CausalTrace>,
    ) -> WildMonsterDecision {
        let decision = evaluate_species_decision(actor_id, species, ctx);
        if let Some(causal_trace) = trace {
            let mut breakdown = BTreeMap::new();
            breakdown.insert(decision.behavior.as_str().to_string(), 1.0);
            let mut tags = vec![
                format!("species:{}", species.as_str()),
                format!("habit:{}", decision.habit),
                format!("clip:{}", decision.clip),
            ];
            if decision.rally_allies {
                tags.push("rally_allies".to_string());
            }
            if decision.aversion_retreat {
                tags.push("aversion_retreat".to_string());
            }
            if decision.triggers_split {
                tags.push("triggers_split".to_string());
            }
            if decision.triggers_regen {
                tags.push("triggers_regen".to_string());
            }
            causal_trace.record(
                ctx.tick,
                actor_id,
                "ecology_species_ai",
                decision.behavior.as_str(),
                breakdown,
                tags,
                decision.reason.clone(),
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

// ============================================================================
// Species-Authentic Wild & Camp Monster AI Doctrines (35 Families + 4 Spiders)
// ============================================================================

/// All 35 canonical wild, camp, elemental, and arachnid monster species with
/// dedicated authoritative AI doctrines shared 1:1 with JS `SpeciesEcology.js`
/// and Godot `SeedNpcAgentNode`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum WildMonsterSpecies {
    // 15 Original Wave 9 Wild & Camp Doctrines
    Wolf,
    Bear,
    WildBoar,
    Slime,
    CaveSpider,
    GiantBat,
    Lizardfolk,
    Zombie,
    Ghoul,
    Ogre,
    Troll,
    Bandit,
    GiantRat,
    Goatman,
    Werewolf,
    // 5 Wave 5 Camp Races
    Goblin,
    Kobold,
    Orc,
    Boarfolk,
    Skeleton,
    // 14 Expansion & Elemental Families
    Antfolk,
    Dragonkin,
    Dryad,
    Ghost,
    Griffin,
    Harpy,
    ManEatingPlant,
    SnowLeopard,
    Treant,
    Vampire,
    WindSprite,
    Crow,
    FireElemental,
    IceElemental,
    // 35th Standalone Spider Family (covering Silversilk, Biolume Venomsilk, Umbral Scythe)
    SilversilkSpider,
}

/// Complete ordered list of all 35 species with dedicated authoritative AI doctrines.
pub const ALL_WILD_MONSTER_SPECIES: [WildMonsterSpecies; 35] = [
    WildMonsterSpecies::Wolf,
    WildMonsterSpecies::Bear,
    WildMonsterSpecies::WildBoar,
    WildMonsterSpecies::Slime,
    WildMonsterSpecies::CaveSpider,
    WildMonsterSpecies::GiantBat,
    WildMonsterSpecies::Lizardfolk,
    WildMonsterSpecies::Zombie,
    WildMonsterSpecies::Ghoul,
    WildMonsterSpecies::Ogre,
    WildMonsterSpecies::Troll,
    WildMonsterSpecies::Bandit,
    WildMonsterSpecies::GiantRat,
    WildMonsterSpecies::Goatman,
    WildMonsterSpecies::Werewolf,
    WildMonsterSpecies::Goblin,
    WildMonsterSpecies::Kobold,
    WildMonsterSpecies::Orc,
    WildMonsterSpecies::Boarfolk,
    WildMonsterSpecies::Skeleton,
    WildMonsterSpecies::Antfolk,
    WildMonsterSpecies::Dragonkin,
    WildMonsterSpecies::Dryad,
    WildMonsterSpecies::Ghost,
    WildMonsterSpecies::Griffin,
    WildMonsterSpecies::Harpy,
    WildMonsterSpecies::ManEatingPlant,
    WildMonsterSpecies::SnowLeopard,
    WildMonsterSpecies::Treant,
    WildMonsterSpecies::Vampire,
    WildMonsterSpecies::WindSprite,
    WildMonsterSpecies::Crow,
    WildMonsterSpecies::FireElemental,
    WildMonsterSpecies::IceElemental,
    WildMonsterSpecies::SilversilkSpider,
];

impl WildMonsterSpecies {
    /// Canonical snake_case family identifier shared 1:1 with JS `SpeciesEcology.js` and Godot.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Wolf => "wolf",
            Self::Bear => "bear",
            Self::WildBoar => "wild_boar",
            Self::Slime => "slime",
            Self::CaveSpider => "cave_spider",
            Self::GiantBat => "giant_bat",
            Self::Lizardfolk => "lizardfolk",
            Self::Zombie => "zombie",
            Self::Ghoul => "ghoul",
            Self::Ogre => "ogre",
            Self::Troll => "troll",
            Self::Bandit => "bandit",
            Self::GiantRat => "giant_rat",
            Self::Goatman => "goatman",
            Self::Werewolf => "werewolf",
            Self::Goblin => "goblin",
            Self::Kobold => "kobold",
            Self::Orc => "orc",
            Self::Boarfolk => "boarfolk",
            Self::Skeleton => "skeleton",
            Self::Antfolk => "antfolk",
            Self::Dragonkin => "dragonkin",
            Self::Dryad => "dryad",
            Self::Ghost => "ghost",
            Self::Griffin => "griffin",
            Self::Harpy => "harpy",
            Self::ManEatingPlant => "man_eating_plant",
            Self::SnowLeopard => "snow_leopard",
            Self::Treant => "treant",
            Self::Vampire => "vampire",
            Self::WindSprite => "wind_sprite",
            Self::Crow => "crow",
            Self::FireElemental => "fire_elemental",
            Self::IceElemental => "ice_elemental",
            Self::SilversilkSpider => "silversilk_spider",
        }
    }

    /// Resolve a canonical species ID, catalog entry ID, or camp archetype into `WildMonsterSpecies`.
    pub fn from_id(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "wolf"
            | "grey_wolf"
            | "direwolf"
            | "tempest_direwolf"
            | "tundra_wolf"
            | "frost_wolf_alpha"
            | "cfam_wolf_grey_pack"
            | "c11_mhb_mon_frostfang_tundra_wolf"
            | "wolf_icebone_den" => Some(Self::Wolf),
            "bear"
            | "mossback_bear"
            | "grizzly"
            | "cfam_bear_mossback_wild"
            | "c11_mhb_mon_mossback_maul_bear"
            | "c6_mhe_shadow_strigibear" => Some(Self::Bear),
            "wild_boar"
            | "boar"
            | "cfam_boar_bramble_wild"
            | "ironmane_boar"
            | "c11_mhb_mon_ironmane_splitwood_boar" => Some(Self::WildBoar),
            "slime"
            | "mire_slime"
            | "ooze"
            | "cfam_slime_mire_gel"
            | "c2_mon_stalactite_amber_gel_slime" => Some(Self::Slime),
            "cave_spider" | "spider" | "cfam_spider_cave_weaver" => Some(Self::CaveSpider),
            "silversilk_spider"
            | "c6_mhe_silversilk_spider"
            | "biolume_venomsilk_spider"
            | "c11_mhb_mon_biolume_venomsilk_spider"
            | "venomsilk_spider"
            | "biolume_spider"
            | "umbral_scythe_spider"
            | "c11_mhb_mon_umbral_scythe_spider"
            | "spider_cocoon_hollow" => Some(Self::SilversilkSpider),
            "giant_bat" | "bat" | "cave_bat" | "cfam_bat_echo_giant" => Some(Self::GiantBat),
            "lizardfolk"
            | "lizardfolk_stalker"
            | "cfam_lizardfolk_marsh_stalker"
            | "cfam_lizardfolk_marsh_hierarchy" => Some(Self::Lizardfolk),
            "zombie" | "cfam_zombie_crypt_shambler" => Some(Self::Zombie),
            "ghoul" | "cfam_ghoul_base" | "cfam_ghoul_elite" => Some(Self::Ghoul),
            "ogre" | "ogre_brute" | "cfam_ogre_crag_brute" => Some(Self::Ogre),
            "troll"
            | "crag_troll"
            | "slag_troll_chief"
            | "cfam_troll_base"
            | "cfam_troll_elite"
            | "troll_slag_roost" => Some(Self::Troll),
            "bandit"
            | "bandit_lookout"
            | "bandit_ambusher"
            | "bandit_captain"
            | "cfam_bandit_base"
            | "cfam_bandit_elite"
            | "bandit_ruined_watchpost" => Some(Self::Bandit),
            "giant_rat" | "rat" | "cfam_giant_rat_base" | "cfam_giant_rat_elite" => {
                Some(Self::GiantRat)
            }
            "goatman" | "cfam_goatman_base" | "cfam_goatman_elite" => Some(Self::Goatman),
            "werewolf" | "cfam_werewolf_base" | "cfam_werewolf_elite" => Some(Self::Werewolf),
            "goblin"
            | "goblin_scavenger"
            | "hobgoblin"
            | "hobgoblin_captain"
            | "cfam_goblin_base"
            | "cfam_goblin_elite"
            | "goblin_watchtower_camp" => Some(Self::Goblin),
            "kobold"
            | "kobold_scout"
            | "cfam_kobold_tunnel_scout"
            | "cfam_kobold_base"
            | "cfam_kobold_elite"
            | "kobold_sunken_warren" => Some(Self::Kobold),
            "orc"
            | "orc_raider"
            | "cfam_orc_camp_raider"
            | "cfam_orc_warband_hierarchy"
            | "cfam_orc_base"
            | "cfam_orc_elite"
            | "orc_rib_palisade_warcamp" => Some(Self::Orc),
            "boarfolk" | "cfam_boarfolk_base" | "cfam_boarfolk_elite" => Some(Self::Boarfolk),
            "skeleton"
            | "skeleton_warden"
            | "cfam_skeleton_crypt_warden"
            | "cfam_skeleton_base"
            | "cfam_skeleton_elite" => Some(Self::Skeleton),
            "antfolk" | "cfam_antfolk_base" | "cfam_antfolk_elite" => Some(Self::Antfolk),
            "dragonkin"
            | "dragonkin_warden"
            | "cfam_dragonkin_base"
            | "cfam_dragonkin_elite" => Some(Self::Dragonkin),
            "dryad" | "cfam_dryad_base" | "cfam_dryad_elite" => Some(Self::Dryad),
            "ghost" | "wraith" | "specter" | "cfam_ghost_base" | "cfam_ghost_elite" => {
                Some(Self::Ghost)
            }
            "griffin" | "gryphon" | "cfam_griffin_base" | "cfam_griffin_elite" => {
                Some(Self::Griffin)
            }
            "harpy" | "cfam_harpy_base" | "cfam_harpy_elite" => Some(Self::Harpy),
            "man_eating_plant"
            | "plant"
            | "cfam_man_eating_plant_base"
            | "cfam_man_eating_plant_elite" => Some(Self::ManEatingPlant),
            "snow_leopard"
            | "leopard"
            | "cfam_snow_leopard_base"
            | "cfam_snow_leopard_elite" => Some(Self::SnowLeopard),
            "treant" | "cfam_treant_base" | "cfam_treant_elite" => Some(Self::Treant),
            "vampire" | "cfam_vampire_base" | "cfam_vampire_elite" => Some(Self::Vampire),
            "wind_sprite"
            | "cfam_wind_sprite_base"
            | "zephyr_tempest_archsprite" => Some(Self::WindSprite),
            "crow" | "raven" | "cfam_crow_base" => Some(Self::Crow),
            "fire_elemental"
            | "cfam_fire_elemental_base"
            | "cfam_fire_elemental_elite" => Some(Self::FireElemental),
            "ice_elemental"
            | "cfam_ice_elemental_base"
            | "cfam_ice_elemental_elite" => Some(Self::IceElemental),
            _ => None,
        }
    }
}

/// Social grouping structure used by species AI doctrines.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterSocialStructure {
    Pack,
    Solitary,
    Herd,
    Colony,
    Camp,
}

impl MonsterSocialStructure {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Pack => "pack",
            Self::Solitary => "solitary",
            Self::Herd => "herd",
            Self::Colony => "colony",
            Self::Camp => "camp",
        }
    }
}

/// Circadian rhythm of a wild or camp monster species.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterCircadian {
    Diurnal,
    Nocturnal,
    Crepuscular,
    Tireless,
}

impl MonsterCircadian {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Diurnal => "diurnal",
            Self::Nocturnal => "nocturnal",
            Self::Crepuscular => "crepuscular",
            Self::Tireless => "tireless",
        }
    }
}

/// Observable species-authentic combat or ecological behavior emitted by the planner.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum MonsterBehaviorKind {
    // 15 Original Species Behaviors
    WolfPackHowlRally,
    WolfEncircleFlank,
    WolfScentTrack,
    WolfAlphaFallRetreat,
    BearTerritorialRearRoar,
    BearRiverBerryForage,
    BearSolitaryMaul,
    BoarMudWallow,
    BoarSnoutRootSoil,
    BoarCorneredTuskCharge,
    SlimeSplitPulse,
    SlimeScavengeAbsorb,
    SlimeFireSaltRetreat,
    SlimePuddleAmbush,
    SpiderWebWeave,
    SpiderOverheadWebDrop,
    SpiderThreatRear,
    SpiderVenomBite,
    SpiderFireRetreat,
    BatDiurnalRoostFold,
    BatEchoScreech,
    BatSwoopDive,
    BatFlashScatter,
    LizardSunBaskFlat,
    LizardSwimAmbush,
    LizardTailLashDisengage,
    LizardRangedSkirmish,
    UndeadShambleLunge,
    UndeadCorpseFeast,
    BruteBoulderHeave,
    BruteHeavySlam,
    TrollRegenCrouch,
    BanditWhistleAlert,
    BanditParleyRansom,
    BanditLootStealRetreat,
    BanditTacticalFlank,
    RatBurrowScurry,
    RatPackSwarmAttack,
    RatIsolatedPanicScatter,
    GoatmanCliffRamButt,
    GoatmanHerdHornRally,
    WerewolfLunarHowlFrenzy,
    WerewolfBleedPounce,
    WerewolfFrenzyStalk,
    WerewolfDaylightStalk,
    // 5 Wave 5 Camp Races
    GoblinChiefFallFlee,
    GoblinAlarmHorn,
    GoblinGrabWeapon,
    GoblinRockToss,
    GoblinPointTaunt,
    GoblinRainCower,
    GoblinCampfireRoast,
    GoblinWarmFire,
    GoblinCampfireBanter,
    KoboldFireLanternRetreat,
    KoboldAlarmHorn,
    KoboldPackFlank,
    KoboldTrapRockToss,
    OrcVictoryCelebrate,
    OrcGrabWeapon,
    OrcWarbandTaunt,
    OrcFrontalCharge,
    BoarfolkVictoryCelebrate,
    BoarfolkBerserkCharge,
    BoarfolkCleaverWedge,
    BoarfolkCampfireRoast,
    SkeletonChokepointHold,
    SkeletonSentinelAdvance,
    SkeletonCryptGuard,
    // 14 Expansion & Elemental Families
    AntfolkColonyBrace,
    AntfolkMandibleSnap,
    AntfolkPheromoneWatch,
    DragonkinTerritorialIntimidate,
    DragonkinBreathFlare,
    DragonkinScalePhalanx,
    DryadFirePanic,
    DryadVineWeave,
    GhostLightRecoil,
    GhostPhaseWail,
    GriffinWingMantleWarn,
    GriffinPounceRend,
    HarpySoloKite,
    HarpyShriekDive,
    PlantSnapLunge,
    PlantRootedLure,
    SnowLeopardCragPounce,
    SnowLeopardCragStalk,
    TreantFireAversion,
    TreantRootStomp,
    TreantDormantGuard,
    VampireDawnShelterRetreat,
    VampireBatBlinkFlank,
    WindSpriteGaleKnockback,
    WindSpriteDartSkirmish,
    CrowFlockAlarmCaw,
    CrowCarrionScavenge,
    FireElementalWaterHissRecoil,
    FireElementalIncandescentBurst,
    IceElementalHeatRecoil,
    IceElementalGlacialFrostRing,
    // Baseline fallback
    PatrolTerritory,
}

impl MonsterBehaviorKind {
    /// Canonical snake_case behavior identifier shared across Rust, JS `SpeciesEcology.js`, and Godot.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::WolfPackHowlRally => "wolf_pack_howl_rally",
            Self::WolfEncircleFlank => "wolf_encircle_flank",
            Self::WolfScentTrack => "wolf_scent_track",
            Self::WolfAlphaFallRetreat => "wolf_alpha_fall_retreat",
            Self::BearTerritorialRearRoar => "bear_territorial_rear_roar",
            Self::BearRiverBerryForage => "bear_river_berry_forage",
            Self::BearSolitaryMaul => "bear_solitary_maul",
            Self::BoarMudWallow => "boar_mud_wallow",
            Self::BoarSnoutRootSoil => "boar_snout_root_soil",
            Self::BoarCorneredTuskCharge => "boar_tusk_charge",
            Self::SlimeSplitPulse => "slime_split_pulse",
            Self::SlimeScavengeAbsorb => "slime_scavenge_absorb",
            Self::SlimeFireSaltRetreat => "slime_fire_salt_retreat",
            Self::SlimePuddleAmbush => "slime_puddle_ambush",
            Self::SpiderWebWeave => "spider_web_weave",
            Self::SpiderOverheadWebDrop => "spider_web_drop",
            Self::SpiderThreatRear => "spider_threat_rear",
            Self::SpiderVenomBite => "spider_venom_bite",
            Self::SpiderFireRetreat => "spider_fire_retreat",
            Self::BatDiurnalRoostFold => "bat_roost_fold",
            Self::BatEchoScreech => "bat_echo_screech",
            Self::BatSwoopDive => "bat_swoop_dive",
            Self::BatFlashScatter => "bat_flash_scatter",
            Self::LizardSunBaskFlat => "lizard_sun_bask_flat",
            Self::LizardSwimAmbush => "lizard_swim_ambush",
            Self::LizardTailLashDisengage => "lizard_tail_lash_disengage",
            Self::LizardRangedSkirmish => "lizard_ranged_skirmish",
            Self::UndeadShambleLunge => "undead_shamble_lunge",
            Self::UndeadCorpseFeast => "undead_corpse_feast",
            Self::BruteBoulderHeave => "brute_boulder_heave",
            Self::BruteHeavySlam => "brute_heavy_slam",
            Self::TrollRegenCrouch => "troll_regen_crouch",
            Self::BanditWhistleAlert => "bandit_whistle_signal",
            Self::BanditParleyRansom => "bandit_parley_ransom",
            Self::BanditLootStealRetreat => "bandit_loot_steal_retreat",
            Self::BanditTacticalFlank => "bandit_tactical_flank",
            Self::RatBurrowScurry => "rat_burrow_scurry_raid",
            Self::RatPackSwarmAttack => "rat_pack_swarm_attack",
            Self::RatIsolatedPanicScatter => "rat_isolated_panic_scatter",
            Self::GoatmanCliffRamButt => "goatman_cliff_ram_butt",
            Self::GoatmanHerdHornRally => "goatman_herd_horn_rally",
            Self::WerewolfLunarHowlFrenzy => "werewolf_lunar_howl_frenzy",
            Self::WerewolfBleedPounce => "werewolf_bleed_pounce",
            Self::WerewolfFrenzyStalk => "werewolf_frenzy_stalk",
            Self::WerewolfDaylightStalk => "werewolf_daylight_cautious_stalk",
            Self::GoblinChiefFallFlee => "goblin_chief_fall_flee",
            Self::GoblinAlarmHorn => "goblin_alarm_horn",
            Self::GoblinGrabWeapon => "goblin_grab_weapon",
            Self::GoblinRockToss => "goblin_rock_toss",
            Self::GoblinPointTaunt => "goblin_point_taunt",
            Self::GoblinRainCower => "goblin_rain_cower",
            Self::GoblinCampfireRoast => "goblin_campfire_roast",
            Self::GoblinWarmFire => "goblin_warm_fire",
            Self::GoblinCampfireBanter => "goblin_campfire_banter",
            Self::KoboldFireLanternRetreat => "kobold_fire_lantern_retreat",
            Self::KoboldAlarmHorn => "kobold_alarm_horn",
            Self::KoboldPackFlank => "kobold_pack_flank",
            Self::KoboldTrapRockToss => "kobold_trap_rock_toss",
            Self::OrcVictoryCelebrate => "orc_victory_celebrate",
            Self::OrcGrabWeapon => "orc_grab_weapon",
            Self::OrcWarbandTaunt => "orc_warband_taunt",
            Self::OrcFrontalCharge => "orc_frontal_charge",
            Self::BoarfolkVictoryCelebrate => "boarfolk_victory_celebrate",
            Self::BoarfolkBerserkCharge => "boarfolk_berserk_charge",
            Self::BoarfolkCleaverWedge => "boarfolk_cleaver_wedge",
            Self::BoarfolkCampfireRoast => "boarfolk_campfire_roast",
            Self::SkeletonChokepointHold => "skeleton_chokepoint_hold",
            Self::SkeletonSentinelAdvance => "skeleton_sentinel_advance",
            Self::SkeletonCryptGuard => "skeleton_crypt_guard",
            Self::AntfolkColonyBrace => "antfolk_colony_brace",
            Self::AntfolkMandibleSnap => "antfolk_mandible_snap",
            Self::AntfolkPheromoneWatch => "antfolk_pheromone_watch",
            Self::DragonkinTerritorialIntimidate => "dragonkin_territorial_intimidate",
            Self::DragonkinBreathFlare => "dragonkin_breath_flare",
            Self::DragonkinScalePhalanx => "dragonkin_scale_phalanx",
            Self::DryadFirePanic => "dryad_fire_panic",
            Self::DryadVineWeave => "dryad_vine_weave",
            Self::GhostLightRecoil => "ghost_light_recoil",
            Self::GhostPhaseWail => "ghost_phase_wail",
            Self::GriffinWingMantleWarn => "griffin_wing_mantle_warn",
            Self::GriffinPounceRend => "griffin_pounce_rend",
            Self::HarpySoloKite => "harpy_solo_kite",
            Self::HarpyShriekDive => "harpy_shriek_dive",
            Self::PlantSnapLunge => "plant_snap_lunge",
            Self::PlantRootedLure => "plant_rooted_lure",
            Self::SnowLeopardCragPounce => "snow_leopard_crag_pounce",
            Self::SnowLeopardCragStalk => "snow_leopard_crag_stalk",
            Self::TreantFireAversion => "treant_fire_aversion",
            Self::TreantRootStomp => "treant_root_stomp",
            Self::TreantDormantGuard => "treant_dormant_guard",
            Self::VampireDawnShelterRetreat => "vampire_dawn_shelter_retreat",
            Self::VampireBatBlinkFlank => "vampire_bat_blink_flank",
            Self::WindSpriteGaleKnockback => "wind_sprite_gale_knockback",
            Self::WindSpriteDartSkirmish => "wind_sprite_dart_skirmish",
            Self::CrowFlockAlarmCaw => "crow_flock_alarm_caw",
            Self::CrowCarrionScavenge => "crow_carrion_scavenge",
            Self::FireElementalWaterHissRecoil => "fire_elemental_water_hiss_recoil",
            Self::FireElementalIncandescentBurst => "fire_elemental_incandescent_burst",
            Self::IceElementalHeatRecoil => "ice_elemental_heat_recoil",
            Self::IceElementalGlacialFrostRing => "ice_elemental_glacial_frost_ring",
            Self::PatrolTerritory => "patrol_territory",
        }
    }
}

/// Pure-data species AI doctrine mirrored across Rust `seed_core`, JS `SpeciesEcology.js`, and Godot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SpeciesAiDoctrine {
    pub species: WildMonsterSpecies,
    pub social: MonsterSocialStructure,
    pub circadian: MonsterCircadian,
    pub fearless: bool,
    pub needs_food: bool,
    pub needs_sleep: bool,
    pub combat_style: String,
    pub preferred_role: String,
    pub primary_clip: String,
    pub secondary_clip: String,
    pub fallback_clip: String,
    pub signal_clip: String,
    pub engage_clip: String,
    pub retreat_clip: String,
    pub parley_ransom: bool,
    pub alert_radius_m: f32,
    pub split_hp_threshold: f32,
    pub regen_hp_threshold: f32,
    pub fire_blocks_regen_sec: f32,
    pub swarm_courage_min: u32,
    pub aversion_fire: bool,
    pub aversion_light: bool,
    pub aversion_salt: bool,
}

/// Authoritative input context for evaluating a wild or camp monster's species AI doctrine.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct WildMonsterContext {
    pub tick: u64,
    pub day_phase01: f32,
    pub is_night: bool,
    pub is_moonlight: bool,
    pub is_raining: bool,
    pub hp_ratio: f32,
    pub morale: u32,
    pub target_distance_m: Option<f32>,
    pub target_hp_ratio: f32,
    pub pack_count: u32,
    pub enemy_count: u32,
    pub alpha_alive: bool,
    pub has_warned: bool,
    pub has_rallied: bool,
    pub provoked: bool,
    pub cornered: bool,
    pub protecting_young: bool,
    pub fire_nearby: bool,
    pub torch_nearby: bool,
    pub salt_nearby: bool,
    pub bright_flash: bool,
    pub in_sunlight: bool,
    pub heat_nearby: bool,
    pub recent_fire_hit_sec: Option<f32>,
    pub in_water_or_marsh: bool,
    pub in_puddle: bool,
    pub on_ceiling_or_web: bool,
    pub ambush_spent: bool,
    pub has_high_ground: bool,
    pub ram_spent: bool,
    pub has_fallen_corpse: bool,
    pub scavenge_item_nearby: bool,
    pub mud_nearby: bool,
    pub soil_nearby: bool,
    pub river_or_berry_nearby: bool,
    pub flat_rock_nearby: bool,
    pub scent_trail_active: bool,
    pub target_disoriented: bool,
    pub is_lookout: bool,
    pub camp_alarmed: bool,
    pub can_parley_ransom: bool,
    pub damaged: bool,
    pub carrying_loot: bool,
    pub can_split: bool,
    pub is_unarmed: bool,
    pub has_weapon_rack_nearby: bool,
    pub has_horn: bool,
    pub campfire_nearby: bool,
    pub food_nearby: bool,
    pub is_cold: bool,
    pub victory_achieved: bool,
    pub near_chokepoint_or_crypt: bool,
    pub nest_or_grove_threatened: bool,
}

impl Default for WildMonsterContext {
    fn default() -> Self {
        Self {
            tick: 0,
            day_phase01: 0.5,
            is_night: false,
            is_moonlight: false,
            is_raining: false,
            hp_ratio: 1.0,
            morale: 100,
            target_distance_m: None,
            target_hp_ratio: 1.0,
            pack_count: 1,
            enemy_count: 0,
            alpha_alive: true,
            has_warned: false,
            has_rallied: false,
            provoked: false,
            cornered: false,
            protecting_young: false,
            fire_nearby: false,
            torch_nearby: false,
            salt_nearby: false,
            bright_flash: false,
            in_sunlight: false,
            heat_nearby: false,
            recent_fire_hit_sec: None,
            in_water_or_marsh: false,
            in_puddle: false,
            on_ceiling_or_web: false,
            ambush_spent: false,
            has_high_ground: false,
            ram_spent: false,
            has_fallen_corpse: false,
            scavenge_item_nearby: false,
            mud_nearby: false,
            soil_nearby: false,
            river_or_berry_nearby: false,
            flat_rock_nearby: false,
            scent_trail_active: false,
            target_disoriented: false,
            is_lookout: false,
            camp_alarmed: false,
            can_parley_ransom: false,
            damaged: false,
            carrying_loot: false,
            can_split: true,
            is_unarmed: false,
            has_weapon_rack_nearby: false,
            has_horn: false,
            campfire_nearby: false,
            food_nearby: false,
            is_cold: false,
            victory_achieved: false,
            near_chokepoint_or_crypt: false,
            nest_or_grove_threatened: false,
        }
    }
}

/// Deterministic species behavior decision returned by [`decide_species_behavior`]
/// and [`EcologyPlanner::decide_species_behavior`], including its canonical non-`Additive`
/// [`ActionCue`] resolved through `ActionVocabulary::resolve_activity`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WildMonsterDecision {
    pub species: WildMonsterSpecies,
    pub behavior: MonsterBehaviorKind,
    pub clip: String,
    pub fallback_clip: String,
    pub habit: String,
    pub action_cue: ActionCue,
    pub alert_radius_m: f32,
    pub rally_allies: bool,
    pub triggers_split: bool,
    pub triggers_regen: bool,
    pub regen_blocked_by_fire: bool,
    pub aversion_retreat: bool,
    pub morale_break_immune: bool,
    pub knockback: bool,
    pub disorient: bool,
    pub bleed: bool,
    pub parley_ransom: bool,
    pub swarm_courage: bool,
    pub frenzy: bool,
    pub cautious: bool,
    pub reason: String,
}

fn canonical_vocab_activity(clip: &str, habit: &str, fallback_clip: &str) -> &'static str {
    match clip {
        "wolf_snarl_stalk" => "stalk",
        "bear_rear_roar" => "bipedal_stand_roar",
        "boar_mud_wallow" => "wallow",
        "slime_absorb" => "adhere",
        "slime_split_pulse" => "gather",
        "spider_web_drop" => "ambush",
        "spider_threat_rear" => "threat_display",
        "bat_echo_screech" => "roar",
        "bat_swoop_dive" => "attack_pounce",
        "lizard_swim_ambush" => "swim",
        "shamble_lunge" => "attack_bite",
        "corpse_feast" => "feed",
        "boulder_heave" => "attack_stomp",
        "troll_regen_crouch" => "sleep",
        "bandit_whistle_signal" => "signal",
        "rat_burrow_scurry" => "dig",
        "goatman_ram_butt" => "attack_charge",
        "antfolk_mandible_rally" => "attack_bite",
        "dragonkin_flame_roar" => "attack_breath",
        "dryad_vine_bloom" => "weave",
        "ghost_phase_wail" => "roar",
        "griffin_sky_pounce" => "attack_pounce",
        "harpy_shriek_gust" => "attack_wing_gust",
        "plant_tendril_snap" => "attack_bite",
        "leopard_stalk_pounce" => "attack_pounce",
        "treant_root_slam" => "attack_stomp",
        "vampire_cape_stalk" => "flank",
        "werewolf_moon_howl" => "pack_howl",
        "elemental_core_surge" => "attack_breath",
        "prowl" => "stalk",
        "special" => "brace",
        _ => match habit {
            "roost_fold" => "roost",
            "sun_bask_flat" => "sun_bask",
            "tail_lash" => "attack_tail_sweep",
            "aversion_retreat" => "flee_panic",
            "loot_retreat" => "retreat",
            "ranged_skirmish" => "flank",
            "swarm_bite" => "attack_bite",
            "bleed_pounce" => "attack_pounce",
            _ => match fallback_clip {
                "prowl" => "stalk",
                "special" => "brace",
                "swim" => "swim",
                "fly_flap" => "fly_flap",
                "sleep" => "sleep",
                "graze" => "graze",
                "roar" => "roar",
                "run" => "run",
                "backstep" => "backstep",
                "attack_bite" => "attack_bite",
                "attack_charge" => "attack_charge",
                "attack_stomp" => "attack_stomp",
                "attack_pounce" => "attack_pounce",
                _ => "patrol",
            },
        },
    }
}

fn resolve_species_action_cue(
    species: WildMonsterSpecies,
    clip: &str,
    habit: &str,
    fallback_clip: &str,
    seed: u64,
) -> ActionCue {
    let family = species.as_str();
    let direct = ActionVocabulary::resolve_activity(family, clip, seed);
    if direct.channel != ActionChannel::Additive {
        return direct;
    }
    let from_habit = ActionVocabulary::resolve_activity(family, habit, seed);
    if from_habit.channel != ActionChannel::Additive {
        return from_habit;
    }
    let mapped = canonical_vocab_activity(clip, habit, fallback_clip);
    ActionVocabulary::resolve_activity(family, mapped, seed)
}

impl WildMonsterDecision {
    #[allow(clippy::too_many_arguments)]
    fn base(
        actor_id: &str,
        tick: u64,
        doctrine: &SpeciesAiDoctrine,
        behavior: MonsterBehaviorKind,
        clip: &str,
        fallback_clip: &str,
        habit: &str,
        reason: &str,
    ) -> Self {
        let seed = tick ^ stable_str_hash(actor_id) ^ stable_str_hash(doctrine.species.as_str());
        let action_cue =
            resolve_species_action_cue(doctrine.species, clip, habit, fallback_clip, seed);
        Self {
            species: doctrine.species,
            behavior,
            clip: clip.to_string(),
            fallback_clip: fallback_clip.to_string(),
            habit: habit.to_string(),
            action_cue,
            alert_radius_m: doctrine.alert_radius_m,
            rally_allies: false,
            triggers_split: false,
            triggers_regen: false,
            regen_blocked_by_fire: false,
            aversion_retreat: false,
            morale_break_immune: doctrine.fearless,
            knockback: false,
            disorient: false,
            bleed: false,
            parley_ransom: false,
            swarm_courage: false,
            frenzy: false,
            cautious: false,
            reason: reason.to_string(),
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn make_doctrine(
    species: WildMonsterSpecies,
    social: MonsterSocialStructure,
    circadian: MonsterCircadian,
    fearless: bool,
    needs_food: bool,
    needs_sleep: bool,
    combat_style: &str,
    preferred_role: &str,
    primary_clip: &str,
    secondary_clip: &str,
    fallback_clip: &str,
    signal_clip: &str,
    engage_clip: &str,
    retreat_clip: &str,
    parley_ransom: bool,
    alert_radius_m: f32,
    split_hp_threshold: f32,
    regen_hp_threshold: f32,
    fire_blocks_regen_sec: f32,
    swarm_courage_min: u32,
    aversion_fire: bool,
    aversion_light: bool,
    aversion_salt: bool,
) -> SpeciesAiDoctrine {
    SpeciesAiDoctrine {
        species,
        social,
        circadian,
        fearless,
        needs_food,
        needs_sleep,
        combat_style: combat_style.to_string(),
        preferred_role: preferred_role.to_string(),
        primary_clip: primary_clip.to_string(),
        secondary_clip: secondary_clip.to_string(),
        fallback_clip: fallback_clip.to_string(),
        signal_clip: signal_clip.to_string(),
        engage_clip: engage_clip.to_string(),
        retreat_clip: retreat_clip.to_string(),
        parley_ransom,
        alert_radius_m,
        split_hp_threshold,
        regen_hp_threshold,
        fire_blocks_regen_sec,
        swarm_courage_min,
        aversion_fire,
        aversion_light,
        aversion_salt,
    }
}

/// Return the canonical [`SpeciesAiDoctrine`] for any of the 35 [`WildMonsterSpecies`].
pub fn species_ai_doctrine(species: WildMonsterSpecies) -> SpeciesAiDoctrine {
    match species {
        WildMonsterSpecies::Wolf => make_doctrine(
            species, MonsterSocialStructure::Pack, MonsterCircadian::Crepuscular,
            false, true, true, "pack_encirclement", "flank",
            "wolf_snarl_stalk", "roar", "prowl",
            "pack_howl", "wolf_snarl_stalk", "run", false,
            44.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Bear => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Nocturnal,
            false, true, true, "territorial_solitary", "pin",
            "bear_rear_roar", "attack_claw_r", "roar",
            "bear_rear_roar", "attack_claw_r", "run", false,
            28.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::WildBoar => make_doctrine(
            species, MonsterSocialStructure::Herd, MonsterCircadian::Nocturnal,
            false, true, true, "cornered_tusk_charge", "pin",
            "boar_mud_wallow", "attack_charge", "graze",
            "roar", "attack_charge", "run", false,
            24.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Slime => make_doctrine(
            species, MonsterSocialStructure::Colony, MonsterCircadian::Tireless,
            false, false, false, "mitotic_engulf", "sapper",
            "slime_absorb", "slime_split_pulse", "graze",
            "slime_split_pulse", "slime_absorb", "backstep", false,
            18.0, 0.45, 0.0, 0.0, 1, true, false, true,
        ),
        WildMonsterSpecies::CaveSpider => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Nocturnal,
            false, true, true, "nocturnal_web_ambush", "flank",
            "spider_web_drop", "spider_threat_rear", "prowl",
            "spider_threat_rear", "spider_web_drop", "run", false,
            38.0, 0.0, 0.0, 0.0, 1, true, true, false,
        ),
        WildMonsterSpecies::SilversilkSpider => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Nocturnal,
            false, true, true, "nocturnal_silversilk_ambush", "flank",
            "spider_web_drop", "spider_threat_rear", "prowl",
            "spider_threat_rear", "spider_web_drop", "run", false,
            42.0, 0.0, 0.0, 0.0, 1, true, true, false,
        ),
        WildMonsterSpecies::GiantBat => make_doctrine(
            species, MonsterSocialStructure::Colony, MonsterCircadian::Nocturnal,
            false, true, true, "echolocation_swoop", "flank",
            "bat_echo_screech", "bat_swoop_dive", "fly_flap",
            "bat_echo_screech", "bat_swoop_dive", "fly_flap", false,
            42.0, 0.0, 0.0, 0.0, 2, false, true, false,
        ),
        WildMonsterSpecies::Lizardfolk => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Crepuscular,
            false, true, true, "marsh_skirmish_ambush", "cover",
            "lizard_swim_ambush", "attack_tail_sweep", "swim",
            "roar", "lizard_swim_ambush", "backstep", false,
            40.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Zombie => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Tireless,
            true, false, false, "relentless_undead_swarm", "pin",
            "shamble_lunge", "corpse_feast", "attack_bite",
            "shamble_lunge", "shamble_lunge", "shamble_lunge", false,
            26.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Ghoul => make_doctrine(
            species, MonsterSocialStructure::Pack, MonsterCircadian::Nocturnal,
            true, false, false, "relentless_undead_swarm", "flank",
            "shamble_lunge", "corpse_feast", "attack_bite",
            "shamble_lunge", "shamble_lunge", "shamble_lunge", false,
            32.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Ogre => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Crepuscular,
            false, true, true, "heavy_territorial_brute", "pin",
            "boulder_heave", "attack_stomp", "attack_charge",
            "roar", "boulder_heave", "walk", false,
            46.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Troll => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Nocturnal,
            false, true, true, "regenerating_brute", "pin",
            "troll_regen_crouch", "boulder_heave", "attack_stomp",
            "boulder_heave", "boulder_heave", "troll_regen_crouch", false,
            56.0, 0.0, 0.40, 8.0, 1, true, false, false,
        ),
        WildMonsterSpecies::Bandit => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Diurnal,
            false, true, true, "roadblock_raider", "cover",
            "bandit_whistle_signal", "prowl", "roar",
            "bandit_whistle_signal", "prowl", "run", true,
            50.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::GiantRat => make_doctrine(
            species, MonsterSocialStructure::Colony, MonsterCircadian::Nocturnal,
            false, true, true, "swarm_rodent_raider", "flank",
            "rat_burrow_scurry", "attack_bite", "prowl",
            "rat_burrow_scurry", "attack_bite", "rat_burrow_scurry", false,
            22.0, 0.0, 0.0, 0.0, 4, false, false, false,
        ),
        WildMonsterSpecies::Goatman => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Crepuscular,
            false, true, true, "highground_ram_raider", "pin",
            "goatman_ram_butt", "roar", "attack_charge",
            "horn", "goatman_ram_butt", "run", false,
            44.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Werewolf => make_doctrine(
            species, MonsterSocialStructure::Pack, MonsterCircadian::Nocturnal,
            false, true, true, "lunar_frenzy_predator", "flank",
            "werewolf_moon_howl", "wolf_snarl_stalk", "prowl",
            "werewolf_moon_howl", "attack_pounce", "run", false,
            48.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        // 5 Wave 5 Camp Races
        WildMonsterSpecies::Goblin => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Diurnal,
            false, true, true, "camp_raider_opportunist", "flank",
            "blow_alarm_horn", "roast_food", "prowl",
            "blow_alarm_horn", "point_taunt", "run", false,
            46.0, 0.0, 0.0, 0.0, 3, false, false, false,
        ),
        WildMonsterSpecies::Kobold => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Nocturnal,
            false, true, true, "trap_sapper_skirmisher", "sapper",
            "blow_alarm_horn", "rock_toss", "prowl",
            "blow_alarm_horn", "rock_toss", "run", false,
            40.0, 0.0, 0.0, 0.0, 3, true, true, false,
        ),
        WildMonsterSpecies::Orc => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Diurnal,
            false, true, true, "warband_frontal_charge", "pin",
            "attack_charge", "celebrate_beat", "roar",
            "blow_alarm_horn", "attack_charge", "run", false,
            52.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Boarfolk => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Diurnal,
            false, true, true, "heavy_cleaver_wedge", "pin",
            "attack_charge", "roast_food", "roar",
            "celebrate_beat", "attack_charge", "run", false,
            46.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Skeleton => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Tireless,
            true, false, false, "crypt_chokepoint_sentinel", "pin",
            "attack_charge", "roar", "walk",
            "roar", "attack_charge", "walk", false,
            36.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        // 14 Expansion & Elemental Families
        WildMonsterSpecies::Antfolk => make_doctrine(
            species, MonsterSocialStructure::Colony, MonsterCircadian::Diurnal,
            false, true, true, "colony_pheromone_phalanx", "pin",
            "antfolk_mandible_rally", "roar", "prowl",
            "antfolk_mandible_rally", "antfolk_mandible_rally", "run", false,
            42.0, 0.0, 0.0, 0.0, 3, false, false, false,
        ),
        WildMonsterSpecies::Dragonkin => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Diurnal,
            false, true, true, "disciplined_scale_phalanx", "pin",
            "dragonkin_flame_roar", "attack_tail_sweep", "prowl",
            "roar", "dragonkin_flame_roar", "backstep", false,
            52.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::Dryad => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Diurnal,
            false, false, true, "grove_vine_protector", "cover",
            "dryad_vine_bloom", "roar", "prowl",
            "roar", "dryad_vine_bloom", "run", false,
            40.0, 0.0, 0.0, 0.0, 1, true, false, false,
        ),
        WildMonsterSpecies::Ghost => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Nocturnal,
            true, false, false, "nocturnal_phase_haunt", "flank",
            "ghost_phase_wail", "backstep", "walk",
            "ghost_phase_wail", "ghost_phase_wail", "backstep", false,
            38.0, 0.0, 0.0, 0.0, 1, false, true, false,
        ),
        WildMonsterSpecies::Griffin => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Diurnal,
            false, true, true, "aerial_nest_guardian", "flank",
            "griffin_sky_pounce", "roar", "prowl",
            "roar", "griffin_sky_pounce", "run", false,
            54.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Harpy => make_doctrine(
            species, MonsterSocialStructure::Pack, MonsterCircadian::Diurnal,
            false, true, true, "cliff_flock_harassment", "flank",
            "harpy_shriek_gust", "roar", "walk",
            "roar", "harpy_shriek_gust", "backstep", false,
            50.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::ManEatingPlant => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Tireless,
            true, true, false, "rooted_lure_ambush", "pin",
            "plant_tendril_snap", "special", "special",
            "roar", "plant_tendril_snap", "special", false,
            14.0, 0.0, 0.0, 0.0, 1, true, false, false,
        ),
        WildMonsterSpecies::SnowLeopard => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Crepuscular,
            false, true, true, "crag_ambush_predator", "flank",
            "leopard_stalk_pounce", "wolf_snarl_stalk", "prowl",
            "roar", "leopard_stalk_pounce", "run", false,
            48.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Treant => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Diurnal,
            true, false, true, "dormant_grove_colossus", "pin",
            "treant_root_slam", "roar", "sleep",
            "roar", "treant_root_slam", "backstep", false,
            36.0, 0.0, 0.0, 0.0, 1, true, false, false,
        ),
        WildMonsterSpecies::Vampire => make_doctrine(
            species, MonsterSocialStructure::Camp, MonsterCircadian::Nocturnal,
            false, true, true, "nocturnal_blink_ambush", "flank",
            "vampire_cape_stalk", "attack_bite", "prowl",
            "roar", "vampire_cape_stalk", "run", false,
            52.0, 0.0, 0.0, 0.0, 2, false, true, false,
        ),
        WildMonsterSpecies::WindSprite => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Diurnal,
            false, false, true, "agile_gale_skirmisher", "cover",
            "elemental_core_surge", "backstep", "walk",
            "roar", "elemental_core_surge", "backstep", false,
            44.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::Crow => make_doctrine(
            species, MonsterSocialStructure::Herd, MonsterCircadian::Diurnal,
            false, true, true, "aerial_carrion_alarm", "cover",
            "harpy_shriek_gust", "roar", "walk",
            "harpy_shriek_gust", "harpy_shriek_gust", "run", false,
            56.0, 0.0, 0.0, 0.0, 2, false, false, false,
        ),
        WildMonsterSpecies::FireElemental => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Tireless,
            true, false, false, "incandescent_burst", "sapper",
            "elemental_core_surge", "roar", "walk",
            "roar", "elemental_core_surge", "backstep", false,
            36.0, 0.0, 0.0, 0.0, 1, false, false, false,
        ),
        WildMonsterSpecies::IceElemental => make_doctrine(
            species, MonsterSocialStructure::Solitary, MonsterCircadian::Tireless,
            true, false, false, "glacial_frost_ring", "sapper",
            "elemental_core_surge", "attack_stomp", "walk",
            "roar", "elemental_core_surge", "backstep", false,
            36.0, 0.0, 0.0, 0.0, 1, true, false, false,
        ),
    }
}

/// Return all 35 canonical species AI doctrines in deterministic order.
pub fn all_species_ai_doctrines() -> Vec<SpeciesAiDoctrine> {
    ALL_WILD_MONSTER_SPECIES
        .iter()
        .map(|&sp| species_ai_doctrine(sp))
        .collect()
}

/// Evaluate deterministic species-authentic behavior for any of the 35 monster families.
pub fn decide_species_behavior(
    species: WildMonsterSpecies,
    ctx: &WildMonsterContext,
) -> WildMonsterDecision {
    evaluate_species_decision(species.as_str(), species, ctx)
}

fn evaluate_species_decision(
    actor_id: &str,
    species: WildMonsterSpecies,
    ctx: &WildMonsterContext,
) -> WildMonsterDecision {
    let doc = species_ai_doctrine(species);
    let hp = ctx.hp_ratio.clamp(0.0, 1.0);
    let has_target = ctx.target_distance_m.is_some();
    let d = ctx.target_distance_m.unwrap_or(f32::INFINITY);
    let night =
        ctx.is_night || ctx.is_moonlight || ctx.day_phase01 < 0.22 || ctx.day_phase01 >= 0.78;
    let pack = ctx.pack_count.max(1);
    let enemies = ctx.enemy_count.max(u32::from(has_target));
    let mk = |behavior, clip, fb, habit, reason| {
        WildMonsterDecision::base(actor_id, ctx.tick, &doc, behavior, clip, fb, habit, reason)
    };

    match species {
        WildMonsterSpecies::Wolf => {
            if !ctx.alpha_alive && hp < 0.45 {
                return mk(
                    MonsterBehaviorKind::WolfAlphaFallRetreat,
                    "run",
                    "run",
                    "retreat",
                    "alpha_fallen_low_hp",
                );
            }
            if has_target && !ctx.has_rallied && (pack >= 2 || ctx.target_hp_ratio <= 0.65) {
                let mut out = mk(
                    MonsterBehaviorKind::WolfPackHowlRally,
                    "roar",
                    "roar",
                    "pack_howl",
                    if ctx.target_hp_ratio <= 0.65 {
                        "target_wounded_howl"
                    } else {
                        "pack_rally_howl"
                    },
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && pack >= 2 {
                return mk(
                    MonsterBehaviorKind::WolfEncircleFlank,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "pack_encirclement_flank",
                );
            }
            if !has_target && ctx.scent_trail_active {
                return mk(
                    MonsterBehaviorKind::WolfScentTrack,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "scent_trail_tracking",
                );
            }
        }
        WildMonsterSpecies::Bear => {
            if has_target && (5.0..=14.0).contains(&d) && !ctx.has_warned && !ctx.provoked {
                return mk(
                    MonsterBehaviorKind::BearTerritorialRearRoar,
                    "bear_rear_roar",
                    "roar",
                    "bear_rear_roar",
                    "territorial_medium_distance_warning",
                );
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::BearSolitaryMaul,
                    "attack_claw_r",
                    "attack",
                    "attack_claw_r",
                    "solitary_territorial_engage",
                );
            }
            if ctx.river_or_berry_nearby {
                return mk(
                    MonsterBehaviorKind::BearRiverBerryForage,
                    "graze",
                    "graze",
                    "forage",
                    "river_berry_foraging",
                );
            }
        }
        WildMonsterSpecies::WildBoar => {
            if has_target && (ctx.cornered || ctx.protecting_young) {
                let mut out = mk(
                    MonsterBehaviorKind::BoarCorneredTuskCharge,
                    "attack_charge",
                    "attack_charge",
                    "attack_charge",
                    if ctx.protecting_young {
                        "protecting_piglets_tusk_charge"
                    } else {
                        "cornered_tusk_charge"
                    },
                );
                out.knockback = true;
                return out;
            }
            if !has_target && ctx.mud_nearby {
                return mk(
                    MonsterBehaviorKind::BoarMudWallow,
                    "boar_mud_wallow",
                    "graze",
                    "boar_mud_wallow",
                    "mud_wallow_routine",
                );
            }
            if !has_target && ctx.soil_nearby {
                return mk(
                    MonsterBehaviorKind::BoarSnoutRootSoil,
                    "graze",
                    "graze",
                    "snout_root_soil",
                    "snout_root_soil_routine",
                );
            }
        }
        WildMonsterSpecies::Slime => {
            if ctx.fire_nearby || ctx.salt_nearby {
                let mut out = mk(
                    MonsterBehaviorKind::SlimeFireSaltRetreat,
                    "backstep",
                    "run",
                    "aversion_retreat",
                    if ctx.salt_nearby {
                        "salt_aversion_retreat"
                    } else {
                        "fire_aversion_retreat"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if hp > 0.0 && hp < doc.split_hp_threshold && ctx.can_split {
                let mut out = mk(
                    MonsterBehaviorKind::SlimeSplitPulse,
                    "slime_split_pulse",
                    "special",
                    "slime_split_pulse",
                    "low_hp_mitotic_split",
                );
                out.triggers_split = true;
                return out;
            }
            if has_target && ctx.in_puddle && d <= 4.5 {
                return mk(
                    MonsterBehaviorKind::SlimePuddleAmbush,
                    "slime_absorb",
                    "attack",
                    "slime_absorb",
                    "translucent_puddle_ambush",
                );
            }
            if ctx.scavenge_item_nearby {
                return mk(
                    MonsterBehaviorKind::SlimeScavengeAbsorb,
                    "slime_absorb",
                    "graze",
                    "slime_absorb",
                    "scavenge_item_absorb",
                );
            }
        }
        WildMonsterSpecies::CaveSpider | WildMonsterSpecies::SilversilkSpider => {
            if ctx.fire_nearby || ctx.torch_nearby {
                let mut out = mk(
                    MonsterBehaviorKind::SpiderFireRetreat,
                    "run",
                    "backstep",
                    "aversion_retreat",
                    if ctx.torch_nearby {
                        "torch_light_aversion"
                    } else {
                        "fire_aversion"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && ctx.on_ceiling_or_web && !ctx.ambush_spent && (3.0..=9.0).contains(&d)
            {
                return mk(
                    MonsterBehaviorKind::SpiderOverheadWebDrop,
                    "spider_web_drop",
                    "prowl",
                    "spider_web_drop",
                    "overhead_web_drop_opener",
                );
            }
            if has_target && !ctx.has_warned && d <= 5.5 {
                return mk(
                    MonsterBehaviorKind::SpiderThreatRear,
                    "spider_threat_rear",
                    "roar",
                    "spider_threat_rear",
                    "threat_rear_before_venom_bite",
                );
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::SpiderVenomBite,
                    "attack_bite",
                    "attack_bite",
                    "attack_bite",
                    "venomous_bite_followup",
                );
            }
            if night {
                return mk(
                    MonsterBehaviorKind::SpiderWebWeave,
                    "spider_web_drop",
                    "prowl",
                    "web_weave",
                    "nocturnal_web_weave",
                );
            }
        }
        WildMonsterSpecies::GiantBat => {
            if ctx.bright_flash {
                let mut out = mk(
                    MonsterBehaviorKind::BatFlashScatter,
                    "fly_flap",
                    "takeoff",
                    "aversion_retreat",
                    "bright_flash_colony_scatter",
                );
                out.aversion_retreat = true;
                return out;
            }
            if !has_target && !night {
                return mk(
                    MonsterBehaviorKind::BatDiurnalRoostFold,
                    "sleep",
                    "sleep",
                    "roost_fold",
                    "diurnal_cavern_roost_fold",
                );
            }
            if has_target && !ctx.target_disoriented && (3.0..=14.0).contains(&d) {
                let mut out = mk(
                    MonsterBehaviorKind::BatEchoScreech,
                    "bat_echo_screech",
                    "roar",
                    "bat_echo_screech",
                    "nocturnal_echo_screech_disorient",
                );
                out.disorient = true;
                return out;
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::BatSwoopDive,
                    "bat_swoop_dive",
                    "fly_flap",
                    "bat_swoop_dive",
                    "disoriented_swoop_dive_strike",
                );
            }
        }
        WildMonsterSpecies::Lizardfolk => {
            if has_target && ctx.in_water_or_marsh && d <= 8.5 {
                return mk(
                    MonsterBehaviorKind::LizardSwimAmbush,
                    "lizard_swim_ambush",
                    "swim",
                    "lizard_swim_ambush",
                    "marsh_water_swim_ambush",
                );
            }
            if has_target && d <= 2.8 {
                let mut out = mk(
                    MonsterBehaviorKind::LizardTailLashDisengage,
                    "attack_tail_sweep",
                    "backstep",
                    "tail_lash",
                    "close_range_tail_lash_disengage",
                );
                out.knockback = true;
                return out;
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::LizardRangedSkirmish,
                    "prowl",
                    "walk",
                    "ranged_skirmish",
                    "ranged_skirmish_spacing",
                );
            }
            if !night && ctx.flat_rock_nearby {
                return mk(
                    MonsterBehaviorKind::LizardSunBaskFlat,
                    "sleep",
                    "sleep",
                    "sun_bask_flat",
                    "daytime_flat_rock_sun_bask",
                );
            }
        }
        WildMonsterSpecies::Zombie | WildMonsterSpecies::Ghoul => {
            if !has_target && ctx.has_fallen_corpse {
                return mk(
                    MonsterBehaviorKind::UndeadCorpseFeast,
                    "corpse_feast",
                    "attack_bite",
                    "corpse_feast",
                    "corpse_feast_around_fallen",
                );
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::UndeadShambleLunge,
                    "shamble_lunge",
                    "attack_bite",
                    "shamble_lunge",
                    "fearless_relentless_swarm_lunge",
                );
            }
        }
        WildMonsterSpecies::Ogre | WildMonsterSpecies::Troll => {
            let mut regen_blocked = false;
            if species == WildMonsterSpecies::Troll && hp > 0.0 && hp < doc.regen_hp_threshold {
                let blocked = ctx
                    .recent_fire_hit_sec
                    .map(|sec| sec.is_finite() && sec < doc.fire_blocks_regen_sec)
                    .unwrap_or(false);
                if blocked {
                    regen_blocked = true;
                } else {
                    let mut out = mk(
                        MonsterBehaviorKind::TrollRegenCrouch,
                        "troll_regen_crouch",
                        "sleep",
                        "troll_regen_crouch",
                        "low_hp_regeneration_crouch",
                    );
                    out.triggers_regen = true;
                    return out;
                }
            }
            if has_target && (4.5..=14.0).contains(&d) {
                let mut out = mk(
                    MonsterBehaviorKind::BruteBoulderHeave,
                    "boulder_heave",
                    "attack_stomp",
                    "boulder_heave",
                    if regen_blocked {
                        "fire_blocked_regen_boulder_heave"
                    } else {
                        "mid_range_territorial_boulder_heave"
                    },
                );
                out.regen_blocked_by_fire = regen_blocked;
                out.knockback = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::BruteHeavySlam,
                    "attack_stomp",
                    "attack_charge",
                    "attack_stomp",
                    if regen_blocked {
                        "fire_blocked_regen_heavy_slam"
                    } else {
                        "heavy_territorial_slam"
                    },
                );
                out.regen_blocked_by_fire = regen_blocked;
                out.knockback = true;
                return out;
            }
        }
        WildMonsterSpecies::Bandit => {
            if ctx.is_lookout && has_target && !ctx.camp_alarmed {
                let mut out = mk(
                    MonsterBehaviorKind::BanditWhistleAlert,
                    "bandit_whistle_signal",
                    "roar",
                    "bandit_whistle_signal",
                    "roadblock_lookout_whistle_rally",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && (enemies as f32) >= (pack as f32) * 1.5 {
                let mut out = mk(
                    MonsterBehaviorKind::BanditLootStealRetreat,
                    "run",
                    "backstep",
                    "loot_retreat",
                    if ctx.carrying_loot {
                        "outnumbered_loot_steal_retreat"
                    } else {
                        "outnumbered_tactical_retreat"
                    },
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && ctx.can_parley_ransom && !ctx.damaged {
                let mut out = mk(
                    MonsterBehaviorKind::BanditParleyRansom,
                    "special",
                    "special",
                    "parley",
                    "roadblock_parley_ransom",
                );
                out.parley_ransom = true;
                return out;
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::BanditTacticalFlank,
                    "prowl",
                    "walk",
                    "flank",
                    "tactical_cover_flank",
                );
            }
        }
        WildMonsterSpecies::GiantRat => {
            if has_target && pack <= 1 {
                let mut out = mk(
                    MonsterBehaviorKind::RatIsolatedPanicScatter,
                    "rat_burrow_scurry",
                    "run",
                    "rat_burrow_scurry",
                    "isolated_panic_scatter",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && pack >= doc.swarm_courage_min {
                let mut out = mk(
                    MonsterBehaviorKind::RatPackSwarmAttack,
                    "attack_bite",
                    "attack_pounce",
                    "swarm_bite",
                    "swarm_courage_pack_attack",
                );
                out.swarm_courage = true;
                return out;
            }
            if !has_target && ctx.scavenge_item_nearby {
                return mk(
                    MonsterBehaviorKind::RatBurrowScurry,
                    "rat_burrow_scurry",
                    "prowl",
                    "rat_burrow_scurry",
                    "burrow_scurry_food_raid",
                );
            }
        }
        WildMonsterSpecies::Goatman => {
            if has_target && (ctx.has_high_ground || (2.5..=9.0).contains(&d)) && !ctx.ram_spent {
                let mut out = mk(
                    MonsterBehaviorKind::GoatmanCliffRamButt,
                    "goatman_ram_butt",
                    "attack_charge",
                    "goatman_ram_butt",
                    if ctx.has_high_ground {
                        "high_ground_cliff_leap_ram_butt"
                    } else {
                        "ram_butt_knockback_opener"
                    },
                );
                out.knockback = true;
                return out;
            }
            if has_target && pack >= 2 && !ctx.has_rallied {
                let mut out = mk(
                    MonsterBehaviorKind::GoatmanHerdHornRally,
                    "roar",
                    "roar",
                    "horn",
                    "herd_horn_rally",
                );
                out.rally_allies = true;
                return out;
            }
        }
        WildMonsterSpecies::Werewolf => {
            if night {
                if has_target && !ctx.has_rallied {
                    let mut out = mk(
                        MonsterBehaviorKind::WerewolfLunarHowlFrenzy,
                        "werewolf_moon_howl",
                        "roar",
                        "pack_howl",
                        "nocturnal_moonlight_frenzy_howl",
                    );
                    out.rally_allies = true;
                    out.frenzy = true;
                    return out;
                }
                if has_target && d <= 7.5 {
                    let mut out = mk(
                        MonsterBehaviorKind::WerewolfBleedPounce,
                        "attack_pounce",
                        "attack_bite",
                        "bleed_pounce",
                        "nocturnal_frenzy_bleed_pounce",
                    );
                    out.frenzy = true;
                    out.bleed = true;
                    return out;
                }
                if has_target {
                    let mut out = mk(
                        MonsterBehaviorKind::WerewolfFrenzyStalk,
                        "wolf_snarl_stalk",
                        "prowl",
                        "wolf_snarl_stalk",
                        "nocturnal_high_aggression_stalk",
                    );
                    out.frenzy = true;
                    return out;
                }
            } else if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::WerewolfDaylightStalk,
                    "wolf_snarl_stalk",
                    "prowl",
                    "wolf_snarl_stalk",
                    "daylight_cautious_stalk",
                );
                out.cautious = true;
                return out;
            }
        }
        // 5 Wave 5 Camp Races
        WildMonsterSpecies::Goblin => {
            if !ctx.alpha_alive && (has_target || hp < 0.70) {
                let mut out = mk(
                    MonsterBehaviorKind::GoblinChiefFallFlee,
                    "run",
                    "backstep",
                    "retreat",
                    "chief_fallen_flee",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && !ctx.camp_alarmed && (ctx.is_lookout || ctx.has_horn) {
                let mut out = mk(
                    MonsterBehaviorKind::GoblinAlarmHorn,
                    "blow_alarm_horn",
                    "roar",
                    "blow_alarm_horn",
                    "camp_lookout_alarm_horn",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && ctx.is_unarmed && ctx.has_weapon_rack_nearby {
                return mk(
                    MonsterBehaviorKind::GoblinGrabWeapon,
                    "grab_weapon",
                    "special",
                    "grab_weapon",
                    "unarmed_rush_weapon_rack",
                );
            }
            if has_target && ctx.is_unarmed {
                return mk(
                    MonsterBehaviorKind::GoblinRockToss,
                    "rock_toss",
                    "attack",
                    "rock_toss",
                    "unarmed_improvised_rock_toss",
                );
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::GoblinPointTaunt,
                    "point_taunt",
                    "roar",
                    "point_taunt",
                    "camp_point_taunt_engage",
                );
            }
            if ctx.is_raining {
                return mk(
                    MonsterBehaviorKind::GoblinRainCower,
                    "cower_rain",
                    "backstep",
                    "cower_rain",
                    "rain_shelter_cower",
                );
            }
            if ctx.campfire_nearby && ctx.food_nearby {
                return mk(
                    MonsterBehaviorKind::GoblinCampfireRoast,
                    "roast_food",
                    "graze",
                    "roast_food",
                    "campfire_roast_food",
                );
            }
            if ctx.campfire_nearby && ctx.is_cold {
                return mk(
                    MonsterBehaviorKind::GoblinWarmFire,
                    "warm_fire",
                    "special",
                    "warm_fire",
                    "campfire_warm_hands",
                );
            }
            if ctx.campfire_nearby && pack >= 2 {
                return mk(
                    MonsterBehaviorKind::GoblinCampfireBanter,
                    "campfire_banter",
                    "special",
                    "campfire_banter",
                    "campfire_social_banter",
                );
            }
        }
        WildMonsterSpecies::Kobold => {
            if ctx.fire_nearby || ctx.torch_nearby || ctx.bright_flash {
                let mut out = mk(
                    MonsterBehaviorKind::KoboldFireLanternRetreat,
                    "run",
                    "backstep",
                    "aversion_retreat",
                    "fire_or_lantern_retreat",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target && !ctx.camp_alarmed && (ctx.is_lookout || ctx.has_horn) {
                let mut out = mk(
                    MonsterBehaviorKind::KoboldAlarmHorn,
                    "blow_alarm_horn",
                    "roar",
                    "blow_alarm_horn",
                    "warren_bell_horn_alarm",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target && pack >= doc.swarm_courage_min {
                let mut out = mk(
                    MonsterBehaviorKind::KoboldPackFlank,
                    "prowl",
                    "attack_bite",
                    "flank",
                    "pack_tunnel_flank",
                );
                out.swarm_courage = true;
                return out;
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::KoboldTrapRockToss,
                    "rock_toss",
                    "attack",
                    "rock_toss",
                    "sapper_skirmish_rock_toss",
                );
            }
        }
        WildMonsterSpecies::Orc => {
            if !has_target && ctx.victory_achieved {
                return mk(
                    MonsterBehaviorKind::OrcVictoryCelebrate,
                    "celebrate_beat",
                    "roar",
                    "celebrate_beat",
                    "warband_victory_chest_beat",
                );
            }
            if has_target && ctx.is_unarmed && ctx.has_weapon_rack_nearby {
                return mk(
                    MonsterBehaviorKind::OrcGrabWeapon,
                    "grab_weapon",
                    "special",
                    "grab_weapon",
                    "warband_grab_weapon_rack",
                );
            }
            if has_target && !ctx.has_rallied && d >= 6.0 {
                let mut out = mk(
                    MonsterBehaviorKind::OrcWarbandTaunt,
                    "point_taunt",
                    "roar",
                    "point_taunt",
                    "warband_challenge_taunt",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::OrcFrontalCharge,
                    "attack_charge",
                    "attack",
                    "attack_charge",
                    "high_morale_warband_charge",
                );
                out.knockback = true;
                return out;
            }
        }
        WildMonsterSpecies::Boarfolk => {
            if !has_target && ctx.victory_achieved {
                return mk(
                    MonsterBehaviorKind::BoarfolkVictoryCelebrate,
                    "celebrate_beat",
                    "roar",
                    "celebrate_beat",
                    "camp_victory_celebrate_beat",
                );
            }
            if has_target && hp < 0.50 {
                let mut out = mk(
                    MonsterBehaviorKind::BoarfolkBerserkCharge,
                    "attack_charge",
                    "attack",
                    "attack_charge",
                    "low_hp_berserk_tusk_charge",
                );
                out.frenzy = true;
                out.knockback = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::BoarfolkCleaverWedge,
                    "attack_charge",
                    "attack",
                    "attack_charge",
                    "heavy_cleaver_wedge_advance",
                );
                out.knockback = true;
                return out;
            }
            if ctx.campfire_nearby && ctx.food_nearby {
                return mk(
                    MonsterBehaviorKind::BoarfolkCampfireRoast,
                    "roast_food",
                    "graze",
                    "roast_food",
                    "campfire_roast_feast",
                );
            }
        }
        WildMonsterSpecies::Skeleton => {
            if has_target && (ctx.near_chokepoint_or_crypt || d <= 5.0) {
                return mk(
                    MonsterBehaviorKind::SkeletonChokepointHold,
                    "attack_charge",
                    "attack",
                    "brace",
                    "fearless_crypt_chokepoint_hold",
                );
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::SkeletonSentinelAdvance,
                    "walk",
                    "attack",
                    "guard",
                    "relentless_sentinel_advance",
                );
            }
            return mk(
                MonsterBehaviorKind::SkeletonCryptGuard,
                "walk",
                "walk",
                "bone_rattle_idle",
                "tireless_crypt_sentinel_watch",
            );
        }
        // 14 Expansion & Elemental Families
        WildMonsterSpecies::Antfolk => {
            if ctx.nest_or_grove_threatened && !ctx.camp_alarmed {
                let mut out = mk(
                    MonsterBehaviorKind::AntfolkColonyBrace,
                    "antfolk_mandible_rally",
                    "roar",
                    "brace",
                    "colony_pheromone_danger_brace",
                );
                out.rally_allies = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::AntfolkMandibleSnap,
                    "antfolk_mandible_rally",
                    "attack_bite",
                    "attack_bite",
                    "colony_mandible_rally_strike",
                );
                out.swarm_courage = pack >= doc.swarm_courage_min;
                return out;
            }
            return mk(
                MonsterBehaviorKind::AntfolkPheromoneWatch,
                "prowl",
                "walk",
                "guard",
                "pheromone_watch_rotation",
            );
        }
        WildMonsterSpecies::Dragonkin => {
            if has_target && !ctx.has_warned && (6.0..=14.0).contains(&d) {
                return mk(
                    MonsterBehaviorKind::DragonkinTerritorialIntimidate,
                    "roar",
                    "roar",
                    "warn",
                    "territorial_draconic_intimidate",
                );
            }
            if has_target && d <= 9.0 {
                let mut out = mk(
                    MonsterBehaviorKind::DragonkinBreathFlare,
                    "dragonkin_flame_roar",
                    "attack_breath",
                    "attack_breath",
                    "disciplined_flame_roar",
                );
                out.knockback = true;
                return out;
            }
            if has_target {
                return mk(
                    MonsterBehaviorKind::DragonkinScalePhalanx,
                    "prowl",
                    "walk",
                    "brace",
                    "disciplined_scale_phalanx_march",
                );
            }
        }
        WildMonsterSpecies::Dryad => {
            if ctx.fire_nearby || ctx.torch_nearby {
                let mut out = mk(
                    MonsterBehaviorKind::DryadFirePanic,
                    "run",
                    "backstep",
                    "flee_panic",
                    "severe_open_fire_panic",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target || ctx.nest_or_grove_threatened {
                return mk(
                    MonsterBehaviorKind::DryadVineWeave,
                    "dryad_vine_bloom",
                    "special",
                    "weave",
                    "forest_grove_vine_bloom_protect",
                );
            }
        }
        WildMonsterSpecies::Ghost => {
            if ctx.bright_flash || ctx.torch_nearby || ctx.in_sunlight || !night {
                let mut out = mk(
                    MonsterBehaviorKind::GhostLightRecoil,
                    "backstep",
                    "run",
                    "avoid_light",
                    "bright_light_or_sunlight_recoil",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::GhostPhaseWail,
                    "ghost_phase_wail",
                    "roar",
                    "roar",
                    "nocturnal_phase_wail_haunt",
                );
                out.disorient = true;
                return out;
            }
        }
        WildMonsterSpecies::Griffin => {
            if (has_target || ctx.nest_or_grove_threatened)
                && !ctx.has_warned
                && (!has_target || d >= 5.5)
            {
                return mk(
                    MonsterBehaviorKind::GriffinWingMantleWarn,
                    "roar",
                    "roar",
                    "threat_display",
                    "territorial_wing_mantle_warning",
                );
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::GriffinPounceRend,
                    "griffin_sky_pounce",
                    "attack_pounce",
                    "attack_pounce",
                    "aerial_dive_sky_pounce",
                );
                out.bleed = true;
                out.knockback = true;
                return out;
            }
        }
        WildMonsterSpecies::Harpy => {
            if has_target && pack <= 1 && d <= 6.0 {
                let mut out = mk(
                    MonsterBehaviorKind::HarpySoloKite,
                    "backstep",
                    "run",
                    "retreat",
                    "solitary_cliff_kite_spacing",
                );
                out.cautious = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::HarpyShriekDive,
                    "harpy_shriek_gust",
                    "attack_wing_gust",
                    "attack_wing_gust",
                    "flock_cliff_shriek_gust",
                );
                out.disorient = true;
                out.swarm_courage = pack >= doc.swarm_courage_min;
                return out;
            }
        }
        WildMonsterSpecies::ManEatingPlant => {
            if has_target && d <= 4.5 {
                let mut out = mk(
                    MonsterBehaviorKind::PlantSnapLunge,
                    "plant_tendril_snap",
                    "attack_bite",
                    "attack_bite",
                    "close_range_rooted_tendril_snap",
                );
                out.knockback = true;
                return out;
            }
            return mk(
                MonsterBehaviorKind::PlantRootedLure,
                "special",
                "special",
                "ambush",
                "rooted_motionless_lure",
            );
        }
        WildMonsterSpecies::SnowLeopard => {
            if has_target && (ctx.has_high_ground || d <= 7.0) {
                let mut out = mk(
                    MonsterBehaviorKind::SnowLeopardCragPounce,
                    "leopard_stalk_pounce",
                    "attack_pounce",
                    "attack_pounce",
                    "high_crag_ambush_pounce",
                );
                out.bleed = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::SnowLeopardCragStalk,
                    "prowl",
                    "walk",
                    "stalk",
                    "solitary_crag_stalk_approach",
                );
                out.cautious = true;
                return out;
            }
        }
        WildMonsterSpecies::Treant => {
            if ctx.fire_nearby || ctx.torch_nearby {
                let mut out = mk(
                    MonsterBehaviorKind::TreantFireAversion,
                    "backstep",
                    "run",
                    "aversion_retreat",
                    "severe_fire_aversion_recoil",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target || ctx.nest_or_grove_threatened {
                let mut out = mk(
                    MonsterBehaviorKind::TreantRootStomp,
                    "treant_root_slam",
                    "attack_stomp",
                    "attack_stomp",
                    "grove_guardian_root_slam",
                );
                out.knockback = true;
                return out;
            }
            return mk(
                MonsterBehaviorKind::TreantDormantGuard,
                "sleep",
                "sleep",
                "dormant",
                "slow_dormant_grove_guardian",
            );
        }
        WildMonsterSpecies::Vampire => {
            if ctx.in_sunlight || (!night && (0.25..=0.72).contains(&ctx.day_phase01)) {
                let mut out = mk(
                    MonsterBehaviorKind::VampireDawnShelterRetreat,
                    "run",
                    "backstep",
                    "avoid_light",
                    "dawn_sunlight_shelter_retreat",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::VampireBatBlinkFlank,
                    "vampire_cape_stalk",
                    "prowl",
                    "flank",
                    "nocturnal_cape_stalk_ambush_flank",
                );
                out.bleed = true;
                return out;
            }
        }
        WildMonsterSpecies::WindSprite => {
            if has_target && d <= 4.5 {
                let mut out = mk(
                    MonsterBehaviorKind::WindSpriteGaleKnockback,
                    "elemental_core_surge",
                    "special",
                    "attack_wing_gust",
                    "agile_gale_knockback_surge",
                );
                out.knockback = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::WindSpriteDartSkirmish,
                    "backstep",
                    "walk",
                    "flank",
                    "agile_darting_skirmish",
                );
                out.cautious = true;
                return out;
            }
        }
        WildMonsterSpecies::Crow => {
            if has_target && !ctx.camp_alarmed {
                let mut out = mk(
                    MonsterBehaviorKind::CrowFlockAlarmCaw,
                    "harpy_shriek_gust",
                    "roar",
                    "signal",
                    "aerial_alarm_alerting_camps",
                );
                out.rally_allies = true;
                return out;
            }
            if !has_target && (ctx.has_fallen_corpse || ctx.food_nearby || ctx.scavenge_item_nearby)
            {
                return mk(
                    MonsterBehaviorKind::CrowCarrionScavenge,
                    "graze",
                    "walk",
                    "scavenge",
                    "carrion_flock_scavenge",
                );
            }
        }
        WildMonsterSpecies::FireElemental => {
            if ctx.is_raining || ctx.in_water_or_marsh {
                let mut out = mk(
                    MonsterBehaviorKind::FireElementalWaterHissRecoil,
                    "backstep",
                    "run",
                    "aversion_retreat",
                    "water_or_rain_hiss_recoil",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::FireElementalIncandescentBurst,
                    "elemental_core_surge",
                    "special",
                    "attack_breath",
                    "incandescent_core_surge",
                );
                out.knockback = true;
                return out;
            }
        }
        WildMonsterSpecies::IceElemental => {
            if ctx.fire_nearby || ctx.heat_nearby {
                let mut out = mk(
                    MonsterBehaviorKind::IceElementalHeatRecoil,
                    "backstep",
                    "run",
                    "avoid_heat",
                    "intense_heat_or_fire_recoil",
                );
                out.aversion_retreat = true;
                return out;
            }
            if has_target {
                let mut out = mk(
                    MonsterBehaviorKind::IceElementalGlacialFrostRing,
                    "elemental_core_surge",
                    "attack_stomp",
                    "attack_stomp",
                    "glacial_core_surge",
                );
                out.disorient = true;
                return out;
            }
        }
    }

    mk(
        MonsterBehaviorKind::PatrolTerritory,
        &doc.fallback_clip,
        &doc.fallback_clip,
        "patrol",
        "baseline_territory_patrol",
    )
}

// ============================================================================
// Wave 1C: Collective Monster Lair, Cross-Lair Relay & Pack Coordination AI
// ============================================================================

impl CampState {
    /// Resolve snake_case or PascalCase camp state strings into [`CampState`].
    pub fn from_id(raw: &str) -> Self {
        match raw.trim().to_ascii_lowercase().as_str() {
            "curious_investigate" | "curiousinvestigate" => Self::CuriousInvestigate,
            "horn_alarm_rally" | "hornalarmrally" => Self::HornAlarmRally,
            "coordinated_engage" | "coordinatedengage" => Self::CoordinatedEngage,
            "retreat_burrow" | "retreatburrow" => Self::RetreatBurrow,
            "victory_celebrate" | "victorycelebrate" => Self::VictoryCelebrate,
            _ => Self::CalmRoutine,
        }
    }
}

fn default_hp_ratio_one() -> f32 {
    1.0
}

fn default_true_flag() -> bool {
    true
}

fn default_lair_tier_one() -> u8 {
    1
}

fn default_time_of_day_noon() -> f32 {
    12.0
}

fn default_species_goblin() -> String {
    "goblin".to_string()
}

/// Snapshot of a single camp member fed into [`decide_collective_camp_behavior`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct CampMemberSnapshot {
    pub actor_id: String,
    pub species_id: String,
    pub role: CampRole,
    pub hp_ratio: f32,
    pub pos: [f32; 3],
    pub has_weapon: bool,
}

impl Default for CampMemberSnapshot {
    fn default() -> Self {
        Self {
            actor_id: String::new(),
            species_id: default_species_goblin(),
            role: CampRole::Grunt,
            hp_ratio: default_hp_ratio_one(),
            pos: [0.0, 0.0, 0.0],
            has_weapon: default_true_flag(),
        }
    }
}

/// Collective camp coordination input consumed by [`decide_collective_camp_behavior`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct CollectiveCampInput {
    pub camp_id: String,
    pub camp_species_id: String,
    pub lair_tier: u8,
    pub camp_state: CampState,
    pub members: Vec<CampMemberSnapshot>,
    /// Optional original roster size for surviving-ratio morale checks when dead
    /// members have already been removed from `members`. If `0`, uses `members.len()`.
    pub initial_member_count: usize,
    pub intruder_pos: Option<[f32; 3]>,
    pub alpha_alive: bool,
    pub weapon_rack_pos: [f32; 3],
    pub burrow_entry_pos: [f32; 3],
    pub nearby_camp_ids: Vec<String>,
    /// Optional distance map in meters for neighboring camps. IDs absent from this map
    /// are treated as already within relay range by the caller.
    pub nearby_camp_distances_m: BTreeMap<String, f32>,
    /// Optional explicit relay range override in meters (`<= 0.0` uses tier default: 90m T2, 130m T3).
    pub alarm_relay_range_m: f32,
    pub time_of_day_h: f32,
    pub weather_rain: bool,
    pub elapsed_alarm_s: f32,
}

impl Default for CollectiveCampInput {
    fn default() -> Self {
        Self {
            camp_id: String::new(),
            camp_species_id: String::new(),
            lair_tier: default_lair_tier_one(),
            camp_state: CampState::CalmRoutine,
            members: Vec::new(),
            initial_member_count: 0,
            intruder_pos: None,
            alpha_alive: true,
            weapon_rack_pos: [0.0, 0.0, 0.0],
            burrow_entry_pos: [0.0, 0.0, 0.0],
            nearby_camp_ids: Vec::new(),
            nearby_camp_distances_m: BTreeMap::new(),
            alarm_relay_range_m: 0.0,
            time_of_day_h: default_time_of_day_noon(),
            weather_rain: false,
            elapsed_alarm_s: 0.0,
        }
    }
}

/// Deterministic per-member tactical order emitted by [`decide_collective_camp_behavior`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CampMemberOrder {
    pub actor_id: String,
    pub role: CampRole,
    pub intent: EcologyIntent,
    pub order_kind: String,
    pub target_pos: [f32; 3],
    pub formation_slot_index: Option<usize>,
    pub support_target_actor_id: Option<String>,
    pub species_clip: String,
    pub reason: String,
}

/// Collective coordination output emitted by [`decide_collective_camp_behavior`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CollectiveCampDecision {
    pub camp_id: String,
    pub lair_tier: u8,
    pub camp_state: CampState,
    pub member_orders: Vec<CampMemberOrder>,
    pub relay_alarm_to_camps: Vec<String>,
    pub spawn_burrow_reinforcements: u8,
    pub formation_kind: String,
    pub raid_pressure_delta: f32,
}

fn camp_role_requires_weapon(role: CampRole) -> bool {
    matches!(
        role,
        CampRole::Grunt
            | CampRole::Scout
            | CampRole::Lookout
            | CampRole::HornBlower
            | CampRole::Chief
            | CampRole::Sapper
            | CampRole::Ambusher
            | CampRole::Alpha
            | CampRole::DenMother
    )
}

fn camp_role_is_backline_ranged(role: CampRole) -> bool {
    matches!(
        role,
        CampRole::FireBomber | CampRole::Scout | CampRole::Lookout | CampRole::HornBlower
    )
}

fn camp_role_to_combat_role(role: CampRole) -> crate::taxonomy::CombatRole {
    use crate::taxonomy::CombatRole;
    match role {
        CampRole::Chief | CampRole::Alpha | CampRole::DenMother => CombatRole::Tank,
        CampRole::Grunt | CampRole::Sapper => CombatRole::Warrior,
        CampRole::Ambusher => CombatRole::Assassin,
        CampRole::FireBomber | CampRole::Scout | CampRole::Lookout | CampRole::HornBlower => {
            CombatRole::Ranger
        }
        CampRole::Shaman => CombatRole::Healer,
        CampRole::Drummer => CombatRole::Mage,
    }
}

fn is_morale_immune_species(raw_species: &str) -> bool {
    if let Some(sp) = WildMonsterSpecies::from_id(raw_species) {
        if species_ai_doctrine(sp).fearless {
            return true;
        }
    }
    let key = raw_species.trim().to_ascii_lowercase();
    key.contains("undead")
        || key.contains("construct")
        || key.contains("golem")
        || key.contains("skeleton")
        || key.contains("zombie")
        || key.contains("ghoul")
        || key.contains("ghost")
        || key.contains("elemental")
}

fn normalize_xz_dir(dx: f32, dz: f32) -> [f32; 2] {
    let x = if dx.is_finite() { dx } else { 0.0 };
    let z = if dz.is_finite() { dz } else { 1.0 };
    let len = (x * x + z * z).sqrt();
    if len <= 1e-5 {
        [0.0, 1.0]
    } else {
        [x / len, z / len]
    }
}

fn compute_batched_formation_slots(
    kind: crate::formation::FormationKind,
    origin: [f32; 3],
    facing_xz: [f32; 2],
    spacing_m: f32,
    specs: &[crate::formation::FormationMemberSpec],
    target_pos: Option<[f32; 3]>,
) -> BTreeMap<String, (usize, [f32; 3])> {
    use crate::formation::{compute_squad_formation, FormationAnchor};
    use crate::raid_seats::{SEATS_PER_SQUAD, SQUAD_COUNT};

    let mut out = BTreeMap::new();
    if specs.is_empty() {
        return out;
    }
    let anchor = FormationAnchor {
        origin,
        facing_xz,
        spacing_m: spacing_m.max(1.0),
    };
    let mut slot_offset = 0usize;
    for (chunk_idx, chunk) in specs.chunks(SEATS_PER_SQUAD).enumerate() {
        let sq_idx = chunk_idx.min(SQUAD_COUNT.saturating_sub(1));
        let rank_anchor = FormationAnchor {
            origin: [
                origin[0] - facing_xz[0] * (chunk_idx as f32) * spacing_m,
                origin[1],
                origin[2] - facing_xz[1] * (chunk_idx as f32) * spacing_m,
            ],
            facing_xz: anchor.facing_xz,
            spacing_m: anchor.spacing_m,
        };
        if let Ok(layout) =
            compute_squad_formation(kind, sq_idx, &rank_anchor, chunk, &[], target_pos)
        {
            for slot in layout.slots {
                out.insert(
                    slot.member_id,
                    (slot_offset + slot.seat_index, slot.world_pos),
                );
            }
        }
        slot_offset += chunk.len();
    }
    out
}

fn resolve_camp_clip(species_id: &str, fallback_clip: &str) -> String {
    if let Some(sp) = WildMonsterSpecies::from_id(species_id) {
        let doc = species_ai_doctrine(sp);
        if fallback_clip == "retreat" {
            return doc.retreat_clip;
        }
        if fallback_clip == "signal" {
            return doc.signal_clip;
        }
        if fallback_clip == "engage" {
            return doc.engage_clip;
        }
        if !doc.primary_clip.is_empty() {
            return doc.primary_clip;
        }
    }
    match fallback_clip {
        "retreat" => "run".to_string(),
        "signal" => "blow_alarm_horn".to_string(),
        "engage" => "attack".to_string(),
        other => other.to_string(),
    }
}

/// Pure deterministic collective monster lair & pack coordinator combining:
/// 1. Unarmed weapon-rack retrieval before engaging.
/// 2. Cross-lair alarm relay for T2/T3 camps when a HornBlower, Lookout, or Drummer sounds alarm.
/// 3. Pack pincer/wedge frontline (`crate::formation`), `KiteStagger` ranged backline,
///    `Shaman` heal/buff tether on lowest-HP ally (`hp_ratio < 0.65`), and `Drummer` cadence aura.
/// 4. Alpha-fall morale break (`alpha_alive == false` and surviving ratio `< 0.45`) for non-immune species.
/// 5. T2/T3 burrow reinforcements under sustained alarm (`elapsed_alarm_s >= 6.0`).
pub fn decide_collective_camp_behavior(input: &CollectiveCampInput) -> CollectiveCampDecision {
    use crate::formation::{FormationKind, FormationMemberSpec};

    let lair_tier = input.lair_tier.clamp(1, 3);
    let hour = if input.time_of_day_h.is_finite() {
        input.time_of_day_h.rem_euclid(24.0)
    } else {
        12.0
    };
    let elapsed_alarm_s = if input.elapsed_alarm_s.is_finite() {
        input.elapsed_alarm_s.max(0.0)
    } else {
        0.0
    };
    let is_night = !(5.0..22.0).contains(&hour);

    let living: Vec<&CampMemberSnapshot> = input
        .members
        .iter()
        .filter(|m| m.hp_ratio.is_finite() && m.hp_ratio > 0.0)
        .collect();

    let total_roster = input.initial_member_count.max(input.members.len()).max(1);
    let surviving_ratio = (living.len() as f32) / (total_roster as f32);

    let primary_species = if !input.camp_species_id.trim().is_empty() {
        input.camp_species_id.as_str()
    } else {
        living
            .first()
            .copied()
            .or_else(|| input.members.first())
            .map(|m| m.species_id.as_str())
            .unwrap_or("goblin")
    };
    let morale_immune = is_morale_immune_species(primary_species)
        || (!living.is_empty()
            && living
                .iter()
                .all(|m| is_morale_immune_species(&m.species_id)));

    let has_alarm_caller = living.iter().any(|m| {
        matches!(
            m.role,
            CampRole::HornBlower | CampRole::Lookout | CampRole::Drummer
        )
    });
    let has_chief_or_alpha = living
        .iter()
        .any(|m| matches!(m.role, CampRole::Chief | CampRole::Alpha));

    // Average living position for formation anchor fallback.
    let avg_pos = if living.is_empty() {
        input.weapon_rack_pos
    } else {
        let mut sx = 0.0_f32;
        let mut sy = 0.0_f32;
        let mut sz = 0.0_f32;
        for m in &living {
            sx += if m.pos[0].is_finite() { m.pos[0] } else { 0.0 };
            sy += if m.pos[1].is_finite() { m.pos[1] } else { 0.0 };
            sz += if m.pos[2].is_finite() { m.pos[2] } else { 0.0 };
        }
        let inv = 1.0 / (living.len() as f32);
        [round4(sx * inv), round4(sy * inv), round4(sz * inv)]
    };

    // 4. Alpha-Fall Morale Break takes priority over combat engagement.
    let morale_break = !input.alpha_alive && surviving_ratio < 0.45 && !morale_immune;
    let next_state = if morale_break {
        CampState::RetreatBurrow
    } else {
        match input.camp_state {
            CampState::RetreatBurrow => CampState::RetreatBurrow,
            CampState::VictoryCelebrate => {
                if input.intruder_pos.is_some() && has_alarm_caller {
                    CampState::HornAlarmRally
                } else {
                    CampState::VictoryCelebrate
                }
            }
            CampState::CalmRoutine | CampState::CuriousInvestigate => {
                if input.intruder_pos.is_some() {
                    if has_alarm_caller {
                        CampState::HornAlarmRally
                    } else {
                        CampState::CoordinatedEngage
                    }
                } else {
                    input.camp_state
                }
            }
            CampState::HornAlarmRally => {
                if elapsed_alarm_s >= 1.4 && input.intruder_pos.is_some() {
                    CampState::CoordinatedEngage
                } else {
                    CampState::HornAlarmRally
                }
            }
            CampState::CoordinatedEngage => CampState::CoordinatedEngage,
        }
    };

    // 2. Cross-Lair Alert Relay when HornBlower / Lookout / Drummer sounds alarm in T2/T3.
    let mut relay_alarm_to_camps: Vec<String> = Vec::new();
    let in_alarm_rally = matches!(input.camp_state, CampState::HornAlarmRally)
        || matches!(next_state, CampState::HornAlarmRally);
    if !morale_break && in_alarm_rally && lair_tier >= 2 && has_alarm_caller {
        let relay_range = if input.alarm_relay_range_m.is_finite() && input.alarm_relay_range_m > 0.0
        {
            input.alarm_relay_range_m
        } else if lair_tier >= 3 {
            130.0
        } else {
            90.0
        };
        let mut seen = BTreeSet::new();
        for raw_cid in &input.nearby_camp_ids {
            let cid = raw_cid.trim();
            if cid.is_empty() || cid == input.camp_id.trim() || !seen.insert(cid.to_string()) {
                continue;
            }
            let in_range = match input.nearby_camp_distances_m.get(cid) {
                Some(&dist) => dist.is_finite() && dist <= relay_range,
                None => true,
            };
            if in_range {
                relay_alarm_to_camps.push(cid.to_string());
            }
        }
        relay_alarm_to_camps.sort();
    }

    // 5. T2/T3 Burrow Reinforcements under sustained alarm.
    let spawn_burrow_reinforcements: u8 = if !morale_break
        && lair_tier >= 2
        && elapsed_alarm_s >= 6.0
        && matches!(
            next_state,
            CampState::HornAlarmRally | CampState::CoordinatedEngage
        ) {
        if lair_tier == 2 {
            1
        } else {
            2
        }
    } else {
        0
    };

    // Compute facing and formation slots for combat engagement/rally.
    let target_pos = input.intruder_pos;
    let facing_xz = if let Some(intruder) = target_pos {
        normalize_xz_dir(intruder[0] - avg_pos[0], intruder[2] - avg_pos[2])
    } else {
        [0.0, 1.0]
    };

    let melee_formation_kind = if lair_tier >= 3 && has_chief_or_alpha {
        FormationKind::Wedge
    } else {
        FormationKind::FlankPincer
    };

    let formation_kind = match next_state {
        CampState::RetreatBurrow => "scatter_retreat".to_string(),
        CampState::VictoryCelebrate => "victory_circle".to_string(),
        CampState::CoordinatedEngage | CampState::HornAlarmRally => {
            melee_formation_kind.as_str().to_string()
        }
        _ => "camp_routine".to_string(),
    };

    let mut melee_specs: Vec<FormationMemberSpec> = Vec::new();
    let mut ranged_specs: Vec<FormationMemberSpec> = Vec::new();
    if matches!(
        next_state,
        CampState::CoordinatedEngage | CampState::HornAlarmRally
    ) {
        for m in &living {
            if !m.has_weapon && camp_role_requires_weapon(m.role) {
                continue;
            }
            if matches!(m.role, CampRole::Shaman | CampRole::Drummer) {
                continue;
            }
            if matches!(next_state, CampState::HornAlarmRally)
                && matches!(m.role, CampRole::HornBlower | CampRole::Lookout)
            {
                continue;
            }
            let spec = FormationMemberSpec {
                member_id: m.actor_id.clone(),
                role: camp_role_to_combat_role(m.role),
                alive: true,
                legs_intact: true,
            };
            if camp_role_is_backline_ranged(m.role) {
                ranged_specs.push(spec);
            } else {
                melee_specs.push(spec);
            }
        }
    }

    let melee_origin = if let Some(intruder) = target_pos {
        [
            round4(intruder[0] - facing_xz[0] * 3.5),
            round4(intruder[1]),
            round4(intruder[2] - facing_xz[1] * 3.5),
        ]
    } else {
        avg_pos
    };
    let ranged_origin = [
        round4(melee_origin[0] - facing_xz[0] * 6.5),
        round4(melee_origin[1]),
        round4(melee_origin[2] - facing_xz[1] * 6.5),
    ];

    let melee_slots = compute_batched_formation_slots(
        melee_formation_kind,
        melee_origin,
        facing_xz,
        2.6,
        &melee_specs,
        target_pos,
    );
    let ranged_slots = compute_batched_formation_slots(
        FormationKind::KiteStagger,
        ranged_origin,
        facing_xz,
        3.0,
        &ranged_specs,
        target_pos,
    );

    // Precompute chief/alpha anchor for Drummer and lowest-HP wounded ally for Shaman.
    let leader_ref: Option<&CampMemberSnapshot> = living
        .iter()
        .copied()
        .find(|m| m.role == CampRole::Chief)
        .or_else(|| living.iter().copied().find(|m| m.role == CampRole::Alpha))
        .or_else(|| {
            living
                .iter()
                .copied()
                .find(|m| m.role == CampRole::DenMother)
        })
        .or_else(|| living.first().copied());

    let lowest_wounded_ally: Option<&CampMemberSnapshot> = living
        .iter()
        .copied()
        .filter(|m| m.hp_ratio < 0.65)
        .min_by(|a, b| {
            a.hp_ratio
                .total_cmp(&b.hp_ratio)
                .then_with(|| a.actor_id.cmp(&b.actor_id))
        });

    let mut member_orders: Vec<CampMemberOrder> = Vec::with_capacity(living.len());
    for m in living {
        let sp_id = if m.species_id.trim().is_empty() {
            primary_species
        } else {
            m.species_id.as_str()
        };

        // 4. Alpha-fall morale break rout.
        if next_state == CampState::RetreatBurrow {
            member_orders.push(CampMemberOrder {
                actor_id: m.actor_id.clone(),
                role: m.role,
                intent: EcologyIntent::RetreatToBurrow,
                order_kind: "retreat_burrow".to_string(),
                target_pos: input.burrow_entry_pos,
                formation_slot_index: None,
                support_target_actor_id: None,
                species_clip: resolve_camp_clip(sp_id, "retreat"),
                reason: if morale_break {
                    "alpha_fall_morale_break".to_string()
                } else {
                    "camp_retreat_burrow".to_string()
                },
            });
            continue;
        }

        // Victory celebration.
        if next_state == CampState::VictoryCelebrate {
            member_orders.push(CampMemberOrder {
                actor_id: m.actor_id.clone(),
                role: m.role,
                intent: EcologyIntent::CelebrateChestBeat,
                order_kind: "victory_celebrate".to_string(),
                target_pos: avg_pos,
                formation_slot_index: None,
                support_target_actor_id: None,
                species_clip: "celebrate_beat".to_string(),
                reason: "victory_celebrate".to_string(),
            });
            continue;
        }

        // 1. Unarmed Grab-Weapon before engaging (Calm or Alert).
        if !m.has_weapon && camp_role_requires_weapon(m.role) {
            member_orders.push(CampMemberOrder {
                actor_id: m.actor_id.clone(),
                role: m.role,
                intent: EcologyIntent::GrabWeaponRack,
                order_kind: "grab_weapon_rack".to_string(),
                target_pos: input.weapon_rack_pos,
                formation_slot_index: None,
                support_target_actor_id: None,
                species_clip: "grab_weapon".to_string(),
                reason: "unarmed_grab_weapon_rack".to_string(),
            });
            continue;
        }

        // 2 & 3. HornAlarmRally and CoordinatedEngage collective orders.
        if matches!(
            next_state,
            CampState::HornAlarmRally | CampState::CoordinatedEngage
        ) {
            if next_state == CampState::HornAlarmRally
                && matches!(
                    m.role,
                    CampRole::HornBlower | CampRole::Lookout | CampRole::Drummer
                )
            {
                member_orders.push(CampMemberOrder {
                    actor_id: m.actor_id.clone(),
                    role: m.role,
                    intent: EcologyIntent::BlowAlarmHorn,
                    order_kind: "blow_alarm_horn".to_string(),
                    target_pos: m.pos,
                    formation_slot_index: None,
                    support_target_actor_id: None,
                    species_clip: resolve_camp_clip(sp_id, "signal"),
                    reason: if !relay_alarm_to_camps.is_empty() {
                        "horn_alarm_relay_t2_t3".to_string()
                    } else {
                        "horn_alarm_rally".to_string()
                    },
                });
                continue;
            }

            if m.role == CampRole::Shaman {
                if let Some(wounded) = lowest_wounded_ally {
                    member_orders.push(CampMemberOrder {
                        actor_id: m.actor_id.clone(),
                        role: m.role,
                        intent: EcologyIntent::GreetAlly,
                        order_kind: "shaman_heal_tether".to_string(),
                        target_pos: wounded.pos,
                        formation_slot_index: None,
                        support_target_actor_id: Some(wounded.actor_id.clone()),
                        species_clip: "special".to_string(),
                        reason: "shaman_tether_lowest_hp_ally".to_string(),
                    });
                } else {
                    let buff_target = leader_ref.filter(|l| l.actor_id != m.actor_id);
                    member_orders.push(CampMemberOrder {
                        actor_id: m.actor_id.clone(),
                        role: m.role,
                        intent: EcologyIntent::PointAndTaunt,
                        order_kind: "shaman_buff_tether".to_string(),
                        target_pos: buff_target.map(|l| l.pos).unwrap_or(ranged_origin),
                        formation_slot_index: None,
                        support_target_actor_id: buff_target.map(|l| l.actor_id.clone()),
                        species_clip: "special".to_string(),
                        reason: "shaman_buff_pack_backline".to_string(),
                    });
                }
                continue;
            }

            if m.role == CampRole::Drummer {
                let anchor_leader = leader_ref.filter(|l| l.actor_id != m.actor_id);
                let aura_pos = anchor_leader
                    .map(|l| {
                        [
                            round4(l.pos[0] - facing_xz[0] * 2.2),
                            round4(l.pos[1]),
                            round4(l.pos[2] - facing_xz[1] * 2.2),
                        ]
                    })
                    .unwrap_or(ranged_origin);
                member_orders.push(CampMemberOrder {
                    actor_id: m.actor_id.clone(),
                    role: m.role,
                    intent: EcologyIntent::PointAndTaunt,
                    order_kind: "drummer_cadence_aura".to_string(),
                    target_pos: aura_pos,
                    formation_slot_index: None,
                    support_target_actor_id: anchor_leader.map(|l| l.actor_id.clone()),
                    species_clip: resolve_camp_clip(sp_id, "signal"),
                    reason: "drummer_cadence_aura_near_chief".to_string(),
                });
                continue;
            }

            if let Some((slot_idx, slot_pos)) = ranged_slots.get(&m.actor_id) {
                member_orders.push(CampMemberOrder {
                    actor_id: m.actor_id.clone(),
                    role: m.role,
                    intent: EcologyIntent::PointAndTaunt,
                    order_kind: "kite_stagger_backline".to_string(),
                    target_pos: *slot_pos,
                    formation_slot_index: Some(*slot_idx),
                    support_target_actor_id: None,
                    species_clip: resolve_camp_clip(sp_id, "engage"),
                    reason: "kite_stagger_ranged_backline".to_string(),
                });
                continue;
            }

            if let Some((slot_idx, slot_pos)) = melee_slots.get(&m.actor_id) {
                let kind_tag = if melee_formation_kind == FormationKind::Wedge {
                    "wedge_charge_slot"
                } else {
                    "flank_pincer_slot"
                };
                member_orders.push(CampMemberOrder {
                    actor_id: m.actor_id.clone(),
                    role: m.role,
                    intent: EcologyIntent::PointAndTaunt,
                    order_kind: kind_tag.to_string(),
                    target_pos: *slot_pos,
                    formation_slot_index: Some(*slot_idx),
                    support_target_actor_id: None,
                    species_clip: resolve_camp_clip(sp_id, "engage"),
                    reason: format!("formation_{}", melee_formation_kind.as_str()),
                });
                continue;
            }
        }

        // Calm / Curious routine orders.
        let (intent, order_kind, tgt, reason) = if next_state == CampState::CuriousInvestigate {
            (
                EcologyIntent::SentryLookoutScan,
                "investigate_intruder",
                target_pos.unwrap_or(avg_pos),
                "curious_investigate_stimulus",
            )
        } else if input.weather_rain {
            (
                EcologyIntent::CowerInRainShelter,
                "shelter_from_rain",
                input.burrow_entry_pos,
                "weather_rain_shelter",
            )
        } else if m.role.is_sentry_role() {
            if is_night {
                (
                    EcologyIntent::SentryDozeNod,
                    "sentry_doze_watch",
                    m.pos,
                    "night_sentry_doze",
                )
            } else {
                (
                    EcologyIntent::SentryLookoutScan,
                    "sentry_patrol_scan",
                    m.pos,
                    "active_sentry_scan",
                )
            }
        } else {
            (
                EcologyIntent::CampfireBanter,
                "camp_routine_idle",
                avg_pos,
                "calm_campfire_routine",
            )
        };
        member_orders.push(CampMemberOrder {
            actor_id: m.actor_id.clone(),
            role: m.role,
            intent,
            order_kind: order_kind.to_string(),
            target_pos: tgt,
            formation_slot_index: None,
            support_target_actor_id: None,
            species_clip: resolve_camp_clip(sp_id, intent.as_str()),
            reason: reason.to_string(),
        });
    }

    let raid_pressure_delta = match next_state {
        CampState::RetreatBurrow => -0.35,
        CampState::VictoryCelebrate => 0.10,
        CampState::CoordinatedEngage => {
            let reinf_bonus = if spawn_burrow_reinforcements > 0 {
                0.15
            } else {
                0.0
            };
            round4((0.20 + 0.10 * (lair_tier as f32) + reinf_bonus).clamp(0.0, 1.0))
        }
        CampState::HornAlarmRally => {
            let relay_bonus = if !relay_alarm_to_camps.is_empty() {
                0.10
            } else {
                0.0
            };
            round4((0.15 + 0.05 * (lair_tier as f32) + relay_bonus).clamp(0.0, 1.0))
        }
        CampState::CuriousInvestigate => 0.05,
        CampState::CalmRoutine => {
            if (hour >= 18.5 || hour < 5.0) && !input.weather_rain {
                0.05
            } else {
                0.0
            }
        }
    };

    CollectiveCampDecision {
        camp_id: input.camp_id.clone(),
        lair_tier,
        camp_state: next_state,
        member_orders,
        relay_alarm_to_camps,
        spawn_burrow_reinforcements,
        formation_kind,
        raid_pressure_delta,
    }
}

// =============================================================================
// Living Ecosystem Guild AI Engine (9 Generalized Wildlife & Companion Guilds)
// =============================================================================

/// Neutral semantic identifiers for the 9 generalized living ecosystem guilds.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EcologyGuild {
    FishSchoolFlock,
    DogCompanionLife,
    CatPlayfulStalk,
    SpiderWebAmbush,
    InsectForageSwarm,
    AvianFlockPerch,
    HerdGrazeSentinel,
    PackFlankHunt,
    AmphibianChorusAmbush,
}

pub const ALL_ECOLOGY_GUILDS: [EcologyGuild; 9] = [
    EcologyGuild::FishSchoolFlock,
    EcologyGuild::DogCompanionLife,
    EcologyGuild::CatPlayfulStalk,
    EcologyGuild::SpiderWebAmbush,
    EcologyGuild::InsectForageSwarm,
    EcologyGuild::AvianFlockPerch,
    EcologyGuild::HerdGrazeSentinel,
    EcologyGuild::PackFlankHunt,
    EcologyGuild::AmphibianChorusAmbush,
];

impl Default for EcologyGuild {
    fn default() -> Self {
        Self::HerdGrazeSentinel
    }
}

impl EcologyGuild {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::FishSchoolFlock => "fish_school_flock",
            Self::DogCompanionLife => "dog_companion_life",
            Self::CatPlayfulStalk => "cat_playful_stalk",
            Self::SpiderWebAmbush => "spider_web_ambush",
            Self::InsectForageSwarm => "insect_forage_swarm",
            Self::AvianFlockPerch => "avian_flock_perch",
            Self::HerdGrazeSentinel => "herd_graze_sentinel",
            Self::PackFlankHunt => "pack_flank_hunt",
            Self::AmphibianChorusAmbush => "amphibian_chorus_ambush",
        }
    }

    pub fn from_str_id(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "fish_school_flock" => Some(Self::FishSchoolFlock),
            "dog_companion_life" => Some(Self::DogCompanionLife),
            "cat_playful_stalk" => Some(Self::CatPlayfulStalk),
            "spider_web_ambush" => Some(Self::SpiderWebAmbush),
            "insect_forage_swarm" => Some(Self::InsectForageSwarm),
            "avian_flock_perch" => Some(Self::AvianFlockPerch),
            "herd_graze_sentinel" => Some(Self::HerdGrazeSentinel),
            "pack_flank_hunt" => Some(Self::PackFlankHunt),
            "amphibian_chorus_ambush" => Some(Self::AmphibianChorusAmbush),
            _ => None,
        }
    }
}

/// Deterministically classify any creature species ID, catalog entry ID, and tag list
/// into one of the 9 generalized living ecosystem guilds.
pub fn classify_ecology_guild(species_or_id: &str, tags: &[String]) -> EcologyGuild {
    if let Some(direct) = EcologyGuild::from_str_id(species_or_id) {
        return direct;
    }
    for tag in tags {
        if let Some(direct) = EcologyGuild::from_str_id(tag) {
            return direct;
        }
    }

    let mut tokens: BTreeSet<String> = BTreeSet::new();
    let mut joined = String::new();
    for raw in std::iter::once(species_or_id).chain(tags.iter().map(String::as_str)) {
        let lower = raw.trim().to_ascii_lowercase();
        if !lower.is_empty() {
            if !joined.is_empty() {
                joined.push(' ');
            }
            joined.push_str(&lower);
            for tok in lower.split(|c: char| !c.is_ascii_alphanumeric()) {
                if !tok.is_empty() {
                    tokens.insert(tok.to_string());
                }
            }
        }
    }

    let has_tok = |list: &[&str]| list.iter().any(|k| tokens.contains(*k));
    let has_sub = |list: &[&str]| list.iter().any(|k| joined.contains(k));

    // 1. Fish school flock (checked before cat so catfish resolves cleanly to fish)
    if has_tok(&[
        "fish", "carp", "trout", "salmon", "koi", "tuna", "bass", "pike", "cod", "mackerel",
        "herring", "sardine", "minnow", "anchovy", "goldfish", "catfish", "eel", "ray", "shark",
        "clownfish", "sunfish", "bream", "perch", "schooling",
    ]) || has_sub(&["fish", "salmon", "trout", "carp", "minnow", "sardine", "anchovy", "catfish"])
    {
        return EcologyGuild::FishSchoolFlock;
    }

    // 2. Spider web ambush (specific spiders checked before insect; generic "arachnid" falls back after insect)
    if has_tok(&[
        "spider", "tarantula", "orbweaver", "silversilk", "widow", "broodmother", "webspinner",
    ]) || has_sub(&["spider", "tarantula", "silversilk", "orbweaver", "webspinner"])
    {
        return EcologyGuild::SpiderWebAmbush;
    }

    // 3. Amphibian chorus ambush (checked before insect/venom so venom_toad resolves cleanly)
    if has_tok(&[
        "frog", "toad", "amphibian", "bullfrog", "treefrog", "newt", "salamander", "tadpole",
        "peeper",
    ]) || has_sub(&["frog", "toad", "amphibian", "salamander", "newt"])
    {
        return EcologyGuild::AmphibianChorusAmbush;
    }

    // 4. Insect forage swarm (wasps, bees, hornets, scorpions, pollinators — prioritized over generic "arachnid" rig clade)
    if has_tok(&[
        "wasp", "bee", "bees", "hornet", "scorpion", "insect", "pollinator", "mantis", "beetle",
        "dragonfly", "butterfly", "moth", "firefly", "cicada", "locust", "ant", "antfolk",
        "mosquito", "bumblebee", "yellowjacket",
    ]) || has_sub(&[
        "wasp", "hornet", "scorpion", "insect", "pollinator", "butterfly", "firefly", "dragonfly",
        "bumblebee", "honeybee", "mantis", "beetle", "antfolk",
    ]) {
        return EcologyGuild::InsectForageSwarm;
    }

    // 4b. Generic arachnid fallback (only when not a specific insect/scorpion)
    if has_tok(&["arachnid"]) || has_sub(&["arachnid"]) {
        return EcologyGuild::SpiderWebAmbush;
    }

    // 5. Companion dog life (companion hounds/dogs prioritized over wild pack hounds)
    let is_companion_tag = has_tok(&["companion", "pet", "tamed", "loyal", "domesticated", "hearth"]);
    if has_tok(&[
        "dog", "puppy", "pup", "shepherd", "retriever", "corgi", "shiba", "terrier", "mastiff",
        "collie", "beagle", "spaniel", "husky", "mutt", "canine_companion",
    ]) || has_sub(&["companion_dog", "pet_dog", "sheepdog", "watch_dog", "hound_companion"])
        || (is_companion_tag && (has_tok(&["hound", "canid", "dog"]) || has_sub(&["hound", "dog"])))
    {
        return EcologyGuild::DogCompanionLife;
    }

    // 6. Playful cat stalk
    if has_tok(&[
        "cat", "kitten", "kitty", "feline", "tabby", "calico", "lynx", "panther", "cougar",
        "leopard", "tiger", "ocelot", "caracal", "bobcat", "siamese", "mouser",
    ]) || has_sub(&["kitten", "feline", "tabby", "calico", "leopard", "ocelot", "caracal"])
    {
        return EcologyGuild::CatPlayfulStalk;
    }

    // 7. Avian flock & perch
    if has_tok(&[
        "sparrow", "dove", "doves", "pigeon", "crow", "raven", "hawk", "eagle", "falcon", "crane",
        "egret", "heron", "owl", "swallow", "swallows", "seagull", "gull", "macaw", "parrot",
        "bird", "avian", "woodpecker", "songbird", "ptarmigan", "vulture", "robin", "finch",
        "goose", "duck", "swan", "jay", "magpie", "starling", "harpy", "griffin",
    ]) || has_sub(&[
        "sparrow", "dove", "crow", "raven", "hawk", "eagle", "falcon", "crane", "swallow",
        "seagull", "avian", "songbird", "woodpecker",
    ]) {
        return EcologyGuild::AvianFlockPerch;
    }

    // 8. Pack flank hunt (wolves, lions, wild hounds, hyenas)
    if has_tok(&[
        "wolf", "wolves", "direwolf", "lion", "lioness", "hyena", "hound", "hounds", "jackal",
        "warg", "coyote", "fox", "pack_hunter", "predator_pack",
    ]) || has_sub(&["wolf", "lion", "hyena", "hound", "jackal", "warg", "coyote"])
    {
        return EcologyGuild::PackFlankHunt;
    }

    // 9. Herd graze sentinel (deer, sheep, cattle, horses, yaks, default wildlife)
    if has_tok(&[
        "deer", "fawn", "elk", "moose", "stag", "sheep", "lamb", "ram", "cattle", "cow", "bull",
        "ox", "horse", "pony", "mustang", "yak", "bison", "buffalo", "goat", "ibex", "antelope",
        "gazelle", "camel", "alpaca", "herd", "grazer", "herbivore",
    ]) || has_sub(&["deer", "sheep", "cattle", "horse", "yak", "bison", "antelope", "herbivore"])
    {
        return EcologyGuild::HerdGrazeSentinel;
    }

    EcologyGuild::HerdGrazeSentinel
}

/// Snapshot of one live actor fed into [`step_living_ecosystem_guilds`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct GuildActorInput {
    pub id: String,
    pub guild: EcologyGuild,
    pub pos: [f32; 3],
    pub vel: [f32; 3],
    pub home_pos: [f32; 3],
    pub hp_ratio: f32,
    pub energy01: f32,
    pub has_web_anchor: bool,
    pub scatter_timer_s: f32,
    pub role_index: u32,
    pub pack_size: u32,
    pub is_venomous: bool,
}

impl Default for GuildActorInput {
    fn default() -> Self {
        Self {
            id: String::new(),
            guild: EcologyGuild::HerdGrazeSentinel,
            pos: [0.0, 0.0, 0.0],
            vel: [0.0, 0.0, 0.0],
            home_pos: [0.0, 0.0, 0.0],
            hp_ratio: 1.0,
            energy01: 0.8,
            has_web_anchor: false,
            scatter_timer_s: 0.0,
            role_index: 0,
            pack_size: 1,
            is_venomous: false,
        }
    }
}

/// World-level stimuli sampled once per tick for [`step_living_ecosystem_guilds`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct GuildWorldStimuli {
    pub tick: u64,
    pub dt_sec: f32,
    pub day_phase01: f32,
    pub is_raining: bool,
    pub player_pos: [f32; 3],
    pub player_speed: f32,
    pub player_splashing: bool,
    pub nearby_fire_pos: Option<[f32; 3]>,
    pub nearby_water_pos: Option<[f32; 3]>,
    pub treasure_nodes: Vec<[f32; 3]>,
    pub moving_chase_targets: Vec<[f32; 3]>,
    pub flower_or_perch_nodes: Vec<[f32; 3]>,
    pub threat_pos: Option<[f32; 3]>,
    pub threat_level01: f32,
    pub insect_prey_pos: Option<[f32; 3]>,
}

impl Default for GuildWorldStimuli {
    fn default() -> Self {
        Self {
            tick: 0,
            dt_sec: 0.05,
            day_phase01: 0.5,
            is_raining: false,
            player_pos: [100.0, 0.0, 100.0],
            player_speed: 0.0,
            player_splashing: false,
            nearby_fire_pos: None,
            nearby_water_pos: None,
            treasure_nodes: Vec::new(),
            moving_chase_targets: Vec::new(),
            flower_or_perch_nodes: Vec::new(),
            threat_pos: None,
            threat_level01: 0.0,
            insect_prey_pos: None,
        }
    }
}

/// Deterministic per-actor behavioral, locomotion, animation, web-anchor, and VFX directive.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GuildActorDirective {
    pub actor_id: String,
    pub guild: EcologyGuild,
    pub state_id: String,
    pub animation_clip: String,
    pub move_target: [f32; 3],
    pub desired_velocity: [f32; 3],
    pub look_target: Option<[f32; 3]>,
    pub vfx_event: Option<String>,
    pub spawn_web_anchor: Option<[f32; 3]>,
    pub signal_tag: Option<String>,
    pub next_scatter_timer_s: f32,
    pub cohesion_metric01: f32,
}

/// Deterministic tick report returned by [`step_living_ecosystem_guilds`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GuildStepReport {
    pub tick: u64,
    pub directives: Vec<GuildActorDirective>,
    pub school_cohesion01: f32,
    pub active_scatter_count: u32,
    pub web_anchors_requested: u32,
}

fn sanitize_f32(v: f32, fallback: f32) -> f32 {
    if v.is_finite() {
        v
    } else {
        fallback
    }
}

fn sanitize_vec3(v: [f32; 3]) -> [f32; 3] {
    [
        sanitize_f32(v[0], 0.0),
        sanitize_f32(v[1], 0.0),
        sanitize_f32(v[2], 0.0),
    ]
}

fn round_vec3(v: [f32; 3]) -> [f32; 3] {
    [round4(v[0]), round4(v[1]), round4(v[2])]
}

fn sub3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

fn add3(a: [f32; 3], b: [f32; 3]) -> [f32; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn scale3(v: [f32; 3], s: f32) -> [f32; 3] {
    [v[0] * s, v[1] * s, v[2] * s]
}

fn dist_xz(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dz = a[2] - b[2];
    (dx * dx + dz * dz).sqrt()
}

fn dist3(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = a[0] - b[0];
    let dy = a[1] - b[1];
    let dz = a[2] - b[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn normalize3_or(v: [f32; 3], fallback: [f32; 3]) -> [f32; 3] {
    let len = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if len <= 1e-5 {
        fallback
    } else {
        [v[0] / len, v[1] / len, v[2] / len]
    }
}

fn steer_xz(from: [f32; 3], to: [f32; 3], speed: f32) -> [f32; 3] {
    let d = normalize_xz_dir(to[0] - from[0], to[2] - from[2]);
    [d[0] * speed, 0.0, d[1] * speed]
}

fn nearest_point_within(
    origin: [f32; 3],
    candidates: &[[f32; 3]],
    max_dist: f32,
) -> Option<([f32; 3], f32)> {
    let mut best: Option<([f32; 3], f32)> = None;
    for raw in candidates {
        let p = sanitize_vec3(*raw);
        let d = dist_xz(origin, p);
        if d <= max_dist {
            match best {
                Some((_, bd)) if d >= bd - 1e-4 => {}
                _ => best = Some((p, d)),
            }
        }
    }
    best
}

fn deterministic_actor_hash(id: &str, role_index: u32) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325 ^ (role_index as u64).wrapping_mul(0x9e3779b97f4a7c15);
    for b in id.as_bytes() {
        h ^= *b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

/// Evaluate one deterministic tick of the 9-guild Living Ecosystem AI engine.
/// Uses strictly ordered `BTreeMap` / fixed-order slices (zero `HashMap` nondeterminism).
pub fn step_living_ecosystem_guilds(
    actors: &[GuildActorInput],
    stimuli: &GuildWorldStimuli,
) -> GuildStepReport {
    let dt = sanitize_f32(stimuli.dt_sec, 0.05).clamp(0.001, 0.5);
    let day_phase = sanitize_f32(stimuli.day_phase01, 0.5).rem_euclid(1.0);
    let is_daytime = (0.25..=0.78).contains(&day_phase);
    let is_dusk_or_night = day_phase >= 0.72 || day_phase < 0.25;
    let player_pos = sanitize_vec3(stimuli.player_pos);
    let player_speed = sanitize_f32(stimuli.player_speed, 0.0).max(0.0);
    let threat_level = clamp01(sanitize_f32(stimuli.threat_level01, 0.0));
    let threat_pos = stimuli.threat_pos.map(sanitize_vec3);
    let nearby_fire = stimuli.nearby_fire_pos.map(sanitize_vec3);
    let nearby_water = stimuli.nearby_water_pos.map(sanitize_vec3);
    let insect_prey = stimuli.insect_prey_pos.map(sanitize_vec3);

    // Group actor indices deterministically by guild (BTreeMap preserves canonical enum order).
    let mut by_guild: BTreeMap<EcologyGuild, Vec<usize>> = BTreeMap::new();
    for (idx, a) in actors.iter().enumerate() {
        by_guild.entry(a.guild).or_default().push(idx);
    }

    // Precompute herd-wide flight alert (if sentinel or any herd peer detects threat, whole herd flees).
    let herd_indices = by_guild
        .get(&EcologyGuild::HerdGrazeSentinel)
        .cloned()
        .unwrap_or_default();
    let mut herd_threat_source: Option<[f32; 3]> = None;
    for &idx in &herd_indices {
        let p = sanitize_vec3(actors[idx].pos);
        if let Some(tp) = threat_pos {
            if dist_xz(p, tp) <= 14.0 || threat_level >= 0.45 {
                herd_threat_source = Some(tp);
                break;
            }
        }
        if player_speed >= 2.8 && dist_xz(p, player_pos) <= 10.0 {
            herd_threat_source = Some(player_pos);
            break;
        }
        if actors[idx].scatter_timer_s > 0.0 {
            herd_threat_source = Some(threat_pos.unwrap_or(player_pos));
        }
    }

    // Precompute pack centroid and morale for PackFlankHunt.
    let pack_indices = by_guild
        .get(&EcologyGuild::PackFlankHunt)
        .cloned()
        .unwrap_or_default();
    let pack_centroid = if pack_indices.is_empty() {
        [0.0, 0.0, 0.0]
    } else {
        let mut sum = [0.0_f32; 3];
        for &idx in &pack_indices {
            sum = add3(sum, sanitize_vec3(actors[idx].pos));
        }
        scale3(sum, 1.0 / (pack_indices.len() as f32))
    };
    let pack_avg_hp = if pack_indices.is_empty() {
        1.0
    } else {
        let sum_hp: f32 = pack_indices
            .iter()
            .map(|&i| clamp01(sanitize_f32(actors[i].hp_ratio, 1.0)))
            .sum();
        sum_hp / (pack_indices.len() as f32)
    };

    let mut directives: Vec<GuildActorDirective> = Vec::with_capacity(actors.len());
    let mut fish_cohesion_sum = 0.0_f32;
    let mut fish_count = 0u32;
    let mut flock_cohesion_sum = 0.0_f32;
    let mut flock_count = 0u32;
    let mut active_scatter_count = 0u32;
    let mut web_anchors_requested = 0u32;

    for (idx, actor) in actors.iter().enumerate() {
        let pos = sanitize_vec3(actor.pos);
        let vel = sanitize_vec3(actor.vel);
        let home = sanitize_vec3(actor.home_pos);
        let hp = clamp01(sanitize_f32(actor.hp_ratio, 1.0));
        let energy = clamp01(sanitize_f32(actor.energy01, 0.8));
        let prev_scatter = sanitize_f32(actor.scatter_timer_s, 0.0).max(0.0);
        let hash = deterministic_actor_hash(&actor.id, actor.role_index);
        let peers = by_guild.get(&actor.guild).map(Vec::as_slice).unwrap_or(&[]);

        let directive = match actor.guild {
            EcologyGuild::FishSchoolFlock => {
                // Boids cohesion + alignment + separation among fish school peers.
                let mut centroid = [0.0_f32; 3];
                let mut avg_vel = [0.0_f32; 3];
                let mut sep = [0.0_f32; 3];
                let mut neighbor_n = 0u32;
                for &pidx in peers {
                    if pidx == idx {
                        continue;
                    }
                    let pp = sanitize_vec3(actors[pidx].pos);
                    let pv = sanitize_vec3(actors[pidx].vel);
                    let d = dist3(pos, pp);
                    if d <= 14.0 {
                        centroid = add3(centroid, pp);
                        avg_vel = add3(avg_vel, pv);
                        neighbor_n += 1;
                    }
                    if d > 1e-4 && d < 1.4 {
                        let away = normalize3_or(sub3(pos, pp), [1.0, 0.0, 0.0]);
                        let strength = (1.4 - d) / 1.4;
                        sep = add3(sep, scale3(away, strength * 2.2));
                    }
                }
                let (school_center, coh_metric) = if neighbor_n > 0 {
                    let c = scale3(centroid, 1.0 / (neighbor_n as f32));
                    avg_vel = scale3(avg_vel, 1.0 / (neighbor_n as f32));
                    let d_to_c = dist3(pos, c);
                    (c, (1.0 - (d_to_c / 8.5)).clamp(0.0, 1.0))
                } else {
                    (home, 1.0)
                };

                let splash_dist = dist_xz(pos, player_pos);
                let splash_intensity = if stimuli.player_splashing {
                    0.90
                } else {
                    (player_speed / 4.5).clamp(0.0, 1.0)
                };
                let scatter_radius = 6.5_f32;
                let threat_splash = threat_pos
                    .map(|tp| dist_xz(pos, tp) < 5.5 && threat_level > 0.35)
                    .unwrap_or(false);
                let splash_triggered = (splash_dist < scatter_radius
                    && (stimuli.player_splashing || splash_intensity > 0.35))
                    || threat_splash;

                let (state_id, clip, move_tgt, desired_vel, signal_tag, next_scatter) =
                    if splash_triggered {
                        let source = if threat_splash {
                            threat_pos.unwrap_or(player_pos)
                        } else {
                            player_pos
                        };
                        let base_away = normalize_xz_dir(pos[0] - source[0], pos[2] - source[2]);
                        let fan_rad = (((actor.role_index % 7) as f32) - 3.0) * 0.24;
                        let ca = fan_rad.cos();
                        let sa = fan_rad.sin();
                        let dir_x = base_away[0] * ca - base_away[1] * sa;
                        let dir_z = base_away[0] * sa + base_away[1] * ca;
                        let speed = 4.4;
                        let dv = [dir_x * speed, 0.0, dir_z * speed];
                        let tgt = [pos[0] + dir_x * 6.0, home[1], pos[2] + dir_z * 6.0];
                        let chosen_clip = if threat_level > 0.65 {
                            "flee"
                        } else {
                            "flock_dart"
                        };
                        (
                            "splash_scatter",
                            chosen_clip,
                            tgt,
                            dv,
                            Some("splash_scatter".to_string()),
                            2.8_f32.max(prev_scatter),
                        )
                    } else if prev_scatter > 0.0 {
                        let next_t = (prev_scatter - dt).max(0.0);
                        if next_t > 1.2 {
                            let away = normalize_xz_dir(pos[0] - player_pos[0], pos[2] - player_pos[2]);
                            let dv = [away[0] * 3.2, 0.0, away[1] * 3.2];
                            (
                                "splash_scatter",
                                "flock_dart",
                                [pos[0] + away[0] * 3.5, home[1], pos[2] + away[1] * 3.5],
                                dv,
                                Some("scatter_evade".to_string()),
                                next_t,
                            )
                        } else {
                            // Gradual school regrouping back to centroid & home water
                            let regroup_target = add3(scale3(school_center, 0.65), scale3(home, 0.35));
                            let to_regroup = steer_xz(pos, regroup_target, 2.6);
                            let dv = add3(to_regroup, scale3(sep, 0.5));
                            (
                                "school_regroup",
                                "flock_dart",
                                regroup_target,
                                dv,
                                Some("school_regrouping".to_string()),
                                next_t,
                            )
                        }
                    } else {
                        // Cohesive boids schooling with gentle harbor/river current orbit
                        let orbit_angle =
                            (stimuli.tick as f32) * 0.04 + ((hash % 360) as f32) * 0.002;
                        let orbit_pt = [
                            home[0] + orbit_angle.cos() * 3.4,
                            home[1],
                            home[2] + orbit_angle.sin() * 3.4,
                        ];
                        let to_coh = sub3(school_center, pos);
                        let to_orb = sub3(orbit_pt, pos);
                        let raw_v = [
                            to_coh[0] * 0.75 + avg_vel[0] * 0.45 + sep[0] * 1.15 + to_orb[0] * 0.42,
                            (home[1] - pos[1]) * 0.6,
                            to_coh[2] * 0.75 + avg_vel[2] * 0.45 + sep[2] * 1.15 + to_orb[2] * 0.42,
                        ];
                        let dir = normalize3_or(raw_v, [1.0, 0.0, 0.0]);
                        let dv = scale3(dir, 1.85);
                        let tgt = add3(scale3(school_center, 0.6), scale3(orbit_pt, 0.4));
                        (
                            "boids_schooling",
                            "flock_dart",
                            tgt,
                            dv,
                            Some("boids_cohesion".to_string()),
                            0.0,
                        )
                    };

                GuildActorDirective {
                    actor_id: actor.id.clone(),
                    guild: actor.guild,
                    state_id: state_id.to_string(),
                    animation_clip: clip.to_string(),
                    move_target: round_vec3(move_tgt),
                    desired_velocity: round_vec3(desired_vel),
                    look_target: Some(round_vec3(move_tgt)),
                    vfx_event: None,
                    spawn_web_anchor: None,
                    signal_tag,
                    next_scatter_timer_s: round4(next_scatter),
                    cohesion_metric01: round4(coh_metric),
                }
            }

            EcologyGuild::DogCompanionLife => {
                let dist_owner = dist_xz(pos, player_pos);
                let near_threat = threat_pos.filter(|tp| dist_xz(pos, *tp) <= 12.0 || threat_level >= 0.45);
                let near_treasure = nearest_point_within(pos, &stimuli.treasure_nodes, 14.0)
                    .or_else(|| nearest_point_within(player_pos, &stimuli.treasure_nodes, 14.0));
                let near_hearth = nearby_fire.filter(|fp| dist_xz(pos, *fp) <= 8.0);

                if let Some(tp) = near_threat {
                    let clip = if actor.role_index % 2 == 1 {
                        "pack_howl"
                    } else {
                        "roar"
                    };
                    let guard_dir = normalize_xz_dir(tp[0] - player_pos[0], tp[2] - player_pos[2]);
                    let guard_pos = [
                        player_pos[0] + guard_dir[0] * 2.4,
                        player_pos[1],
                        player_pos[2] + guard_dir[1] * 2.4,
                    ];
                    let dv = if dist_xz(pos, guard_pos) > 0.8 {
                        steer_xz(pos, guard_pos, 3.2)
                    } else {
                        [0.0, 0.0, 0.0]
                    };
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "alert_bark".to_string(),
                        animation_clip: clip.to_string(),
                        move_target: round_vec3(guard_pos),
                        desired_velocity: round_vec3(dv),
                        look_target: Some(round_vec3(tp)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("threat_alert_bark".to_string()),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                } else if let Some((t_pos, t_dist)) = near_treasure {
                    if t_dist > 1.8 {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "treasure_approach".to_string(),
                            animation_clip: "sniff_treasure".to_string(),
                            move_target: round_vec3(t_pos),
                            desired_velocity: round_vec3(steer_xz(pos, t_pos, 3.2)),
                            look_target: Some(round_vec3(t_pos)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("treasure_scent".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "treasure_point".to_string(),
                            animation_clip: "sniff_treasure".to_string(),
                            move_target: round_vec3(t_pos),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(t_pos)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("treasure_found".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else if dist_owner > 4.5 || (player_speed > 0.6 && dist_owner > 2.2) {
                    let side_angle = ((actor.role_index as f32) * 0.85) + 0.65;
                    let heel_target = [
                        player_pos[0] + side_angle.cos() * 2.5,
                        player_pos[1],
                        player_pos[2] + side_angle.sin() * 2.5,
                    ];
                    let follow_speed = (player_speed * 1.18).clamp(2.6, 5.0);
                    let clip = if follow_speed > 3.6 { "run" } else { "trot" };
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "follow_owner".to_string(),
                        animation_clip: clip.to_string(),
                        move_target: round_vec3(heel_target),
                        desired_velocity: round_vec3(steer_xz(pos, heel_target, follow_speed)),
                        look_target: Some(round_vec3(player_pos)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("owner_heel".to_string()),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                } else if let Some(fp) = near_hearth
                    .filter(|_| energy < 0.45 || stimuli.is_raining || is_dusk_or_night)
                {
                    let d_fire = dist_xz(pos, fp);
                    let rest_spot = [fp[0] + 1.9, fp[1], fp[2] + 0.8];
                    if d_fire > 2.5 {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "seek_hearth".to_string(),
                            animation_clip: "walk".to_string(),
                            move_target: round_vec3(rest_spot),
                            desired_velocity: round_vec3(steer_xz(pos, rest_spot, 1.8)),
                            look_target: Some(round_vec3(fp)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("hearth_approach".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        let clip = if energy < 0.30 {
                            "sleep_rest"
                        } else {
                            "groom_stretch"
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "hearth_rest".to_string(),
                            animation_clip: clip.to_string(),
                            move_target: round_vec3(rest_spot),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(fp)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("hearth_nap".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else if dist_owner <= 5.0 && player_speed < 0.5 && !stimuli.is_raining && energy >= 0.45 {
                    // Happy circling / zoomies around calm owner at radius ~2.4m with smooth tangent steering
                    let orbit_r = 2.4_f32;
                    let rel_x = pos[0] - player_pos[0];
                    let rel_z = pos[2] - player_pos[2];
                    let cur_angle = if rel_x * rel_x + rel_z * rel_z > 0.04 {
                        rel_z.atan2(rel_x)
                    } else {
                        (stimuli.tick as f32) * 0.12 + (actor.role_index as f32)
                    };
                    let next_angle = cur_angle + 0.35;
                    let orbit_target = [
                        player_pos[0] + next_angle.cos() * orbit_r,
                        player_pos[1],
                        player_pos[2] + next_angle.sin() * orbit_r,
                    ];
                    let tangent_x = -cur_angle.sin();
                    let tangent_z = cur_angle.cos();
                    let radial_err = orbit_r - dist_owner;
                    let rad_x = cur_angle.cos() * radial_err * 0.8;
                    let rad_z = cur_angle.sin() * radial_err * 0.8;
                    let dir = normalize_xz_dir(tangent_x * 2.8 + rad_x, tangent_z * 2.8 + rad_z);
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "happy_circle".to_string(),
                        animation_clip: "circle_play".to_string(),
                        move_target: round_vec3(orbit_target),
                        desired_velocity: round_vec3([dir[0] * 3.1, 0.0, dir[1] * 3.1]),
                        look_target: Some(round_vec3(player_pos)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("happy_zoomies".to_string()),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                } else {
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "companion_idle".to_string(),
                        animation_clip: "idle".to_string(),
                        move_target: round_vec3(pos),
                        desired_velocity: [0.0, 0.0, 0.0],
                        look_target: Some(round_vec3(player_pos)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: None,
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                }
            }

            EcologyGuild::CatPlayfulStalk => {
                let water_too_close = nearby_water.filter(|wp| dist_xz(pos, *wp) < 2.2);
                let chase_target = nearest_point_within(pos, &stimuli.moving_chase_targets, 10.0)
                    .or_else(|| {
                        insect_prey.and_then(|ip| {
                            let d = dist_xz(pos, ip);
                            if d <= 10.0 {
                                Some((ip, d))
                            } else {
                                None
                            }
                        })
                    });

                if let Some(wp) = water_too_close {
                    // Crisp steering repulsion away from water edge
                    let away = normalize_xz_dir(pos[0] - wp[0], pos[2] - wp[2]);
                    let dry_target = [pos[0] + away[0] * 3.2, pos[1], pos[2] + away[1] * 3.2];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "avoid_water".to_string(),
                        animation_clip: "flee".to_string(),
                        move_target: round_vec3(dry_target),
                        desired_velocity: round_vec3([away[0] * 3.0, 0.0, away[1] * 3.0]),
                        look_target: Some(round_vec3(dry_target)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("water_sidestep".to_string()),
                        next_scatter_timer_s: 1.0,
                        cohesion_metric01: 1.0,
                    }
                } else if stimuli.is_raining {
                    let dry_ledge = nearest_point_within(pos, &stimuli.flower_or_perch_nodes, 10.0)
                        .map(|(p, _)| p)
                        .unwrap_or(home);
                    if dist_xz(pos, dry_ledge) > 1.2 {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "seek_dry_shelter".to_string(),
                            animation_clip: "trot".to_string(),
                            move_target: round_vec3(dry_ledge),
                            desired_velocity: round_vec3(steer_xz(pos, dry_ledge, 2.8)),
                            look_target: Some(round_vec3(dry_ledge)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("rain_avoid".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "dry_shelter_groom".to_string(),
                            animation_clip: "groom_stretch".to_string(),
                            move_target: round_vec3(dry_ledge),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: None,
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("rain_avoid".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else if let Some((target_p, d)) = chase_target {
                    if d > 2.4 {
                        // Low crouch-wiggle stalk approach
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "playful_stalk".to_string(),
                            animation_clip: "stalk_chase".to_string(),
                            move_target: round_vec3(target_p),
                            desired_velocity: round_vec3(steer_xz(pos, target_p, 1.45)),
                            look_target: Some(round_vec3(target_p)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("crouch_stalk".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        // Playful pounce dash burst
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "playful_pounce".to_string(),
                            animation_clip: "attack_pounce".to_string(),
                            move_target: round_vec3(target_p),
                            desired_velocity: round_vec3(steer_xz(pos, target_p, 4.2)),
                            look_target: Some(round_vec3(target_p)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("pounce_dash".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else if is_daytime && threat_level < 0.2 {
                    let sun_ledge = nearest_point_within(pos, &stimuli.flower_or_perch_nodes, 10.0)
                        .map(|(p, _)| p);
                    if let Some(ledge) = sun_ledge.filter(|lp| dist_xz(pos, *lp) > 1.2) {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "seek_sun_ledge".to_string(),
                            animation_clip: "walk".to_string(),
                            move_target: round_vec3(ledge),
                            desired_velocity: round_vec3(steer_xz(pos, ledge, 1.6)),
                            look_target: Some(round_vec3(ledge)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("sun_ledge_seek".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        let sun_clip = if ((stimuli.tick / 40) + actor.role_index as u64) % 2 == 0 {
                            "groom_stretch"
                        } else {
                            "sunbathe"
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: sun_clip.to_string(),
                            animation_clip: sun_clip.to_string(),
                            move_target: round_vec3(pos),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: None,
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("sun_ledge_rest".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else {
                    let wander_a = (stimuli.tick as f32) * 0.03 + (actor.role_index as f32);
                    let w_tgt = [home[0] + wander_a.cos() * 2.5, home[1], home[2] + wander_a.sin() * 2.5];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "cat_prowl".to_string(),
                        animation_clip: "prowl".to_string(),
                        move_target: round_vec3(w_tgt),
                        desired_velocity: round_vec3(steer_xz(pos, w_tgt, 1.3)),
                        look_target: Some(round_vec3(w_tgt)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: None,
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                }
            }

            EcologyGuild::SpiderWebAmbush => {
                if !actor.has_web_anchor {
                    let anchor = nearest_point_within(home, &stimuli.flower_or_perch_nodes, 8.0)
                        .map(|(p, _)| p)
                        .unwrap_or([home[0] + 0.8, home[1], home[2] + 0.8]);
                    if dist_xz(pos, anchor) > 1.0 {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "move_to_web_site".to_string(),
                            animation_clip: "prowl".to_string(),
                            move_target: round_vec3(anchor),
                            desired_velocity: round_vec3(steer_xz(pos, anchor, 2.2)),
                            look_target: Some(round_vec3(anchor)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("seeking_web_corner".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "weave_web".to_string(),
                            animation_clip: "web_weave".to_string(),
                            move_target: round_vec3(anchor),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(anchor)),
                            vfx_event: Some("web_weave".to_string()),
                            spawn_web_anchor: Some(round_vec3(anchor)),
                            signal_tag: Some("web_anchored".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else {
                    let prey_target = threat_pos
                        .filter(|tp| dist_xz(pos, *tp) <= 7.5)
                        .or_else(|| {
                            if dist_xz(pos, player_pos) <= 7.5 {
                                Some(player_pos)
                            } else {
                                None
                            }
                        });
                    if let Some(target) = prey_target {
                        let d = dist_xz(pos, target);
                        if d > 2.6 {
                            GuildActorDirective {
                                actor_id: actor.id.clone(),
                                guild: actor.guild,
                                state_id: "silk_snare".to_string(),
                                animation_clip: "silk_shoot".to_string(),
                                move_target: round_vec3(target),
                                desired_velocity: round_vec3(steer_xz(pos, target, 1.4)),
                                look_target: Some(round_vec3(target)),
                                vfx_event: Some("silk_shoot".to_string()),
                                spawn_web_anchor: None,
                                signal_tag: Some("silk_snared".to_string()),
                                next_scatter_timer_s: 0.0,
                                cohesion_metric01: 1.0,
                            }
                        } else {
                            let venom_clip = if actor.is_venomous && d > 1.5 {
                                "venom_spit"
                            } else {
                                "venom_sting"
                            };
                            GuildActorDirective {
                                actor_id: actor.id.clone(),
                                guild: actor.guild,
                                state_id: "venom_strike".to_string(),
                                animation_clip: venom_clip.to_string(),
                                move_target: round_vec3(target),
                                desired_velocity: round_vec3(steer_xz(pos, target, 2.8)),
                                look_target: Some(round_vec3(target)),
                                vfx_event: Some(venom_clip.to_string()),
                                spawn_web_anchor: None,
                                signal_tag: Some("venom_strike".to_string()),
                                next_scatter_timer_s: 0.0,
                                cohesion_metric01: 1.0,
                            }
                        }
                    } else {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "web_ambush_wait".to_string(),
                            animation_clip: "idle".to_string(),
                            move_target: round_vec3(home),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(player_pos)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("ambush_perch".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                }
            }

            EcologyGuild::InsectForageSwarm => {
                let nest_intruder = threat_pos
                    .filter(|tp| dist_xz(home, *tp) <= 6.5 || dist_xz(pos, *tp) <= 5.5)
                    .or_else(|| {
                        if dist_xz(home, player_pos) <= 6.5 {
                            Some(player_pos)
                        } else {
                            None
                        }
                    });

                if let Some(intruder) = nest_intruder {
                    let d = dist_xz(pos, intruder);
                    let skill = if d <= 2.4 {
                        "venom_sting"
                    } else if actor.is_venomous && (actor.role_index % 2 == 1) {
                        "poison_spray"
                    } else if actor.is_venomous {
                        "venom_spit"
                    } else {
                        "venom_sting"
                    };
                    let flank_angle = ((actor.role_index % 6) as f32) * 0.45 - 1.1;
                    let approach = [
                        intruder[0] + flank_angle.cos() * 1.1,
                        intruder[1] + 0.8,
                        intruder[2] + flank_angle.sin() * 1.1,
                    ];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "nest_venom_defense".to_string(),
                        animation_clip: skill.to_string(),
                        move_target: round_vec3(approach),
                        desired_velocity: round_vec3(steer_xz(pos, approach, 3.8)),
                        look_target: Some(round_vec3(intruder)),
                        vfx_event: Some(skill.to_string()),
                        spawn_web_anchor: None,
                        signal_tag: Some("nest_defense_buzz".to_string()),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 0.85,
                    }
                } else if !stimuli.flower_or_perch_nodes.is_empty() {
                    let n = stimuli.flower_or_perch_nodes.len();
                    let wp_idx = (((stimuli.tick / 30) as usize) + (actor.role_index as usize)) % n;
                    let flower = sanitize_vec3(stimuli.flower_or_perch_nodes[wp_idx]);
                    let d = dist_xz(pos, flower);
                    if d > 0.9 {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "flower_hop".to_string(),
                            animation_clip: "flock_dart".to_string(),
                            move_target: round_vec3(flower),
                            desired_velocity: round_vec3(steer_xz(pos, flower, 2.6)),
                            look_target: Some(round_vec3(flower)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some(format!("flower_wp_{wp_idx}")),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 0.78,
                        }
                    } else {
                        let phase = (stimuli.tick as f32) * 0.25 + (actor.role_index as f32);
                        let hover_v = [phase.cos() * 0.35, (phase * 2.0).sin() * 0.18, phase.sin() * 0.35];
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "flower_forage".to_string(),
                            animation_clip: "forage".to_string(),
                            move_target: round_vec3(flower),
                            desired_velocity: round_vec3(hover_v),
                            look_target: Some(round_vec3(flower)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("pollinating".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 0.82,
                        }
                    }
                } else {
                    let phase = (stimuli.tick as f32) * 0.08 + (actor.role_index as f32) * 0.9;
                    let target = [home[0] + phase.cos() * 2.8, home[1] + 1.0, home[2] + phase.sin() * 2.8];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "forage_hover".to_string(),
                        animation_clip: "forage".to_string(),
                        move_target: round_vec3(target),
                        desired_velocity: round_vec3(steer_xz(pos, target, 1.8)),
                        look_target: Some(round_vec3(target)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: None,
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 0.75,
                    }
                }
            }

            EcologyGuild::AvianFlockPerch => {
                // 3D boids centroid & separation among avian flock peers.
                let mut centroid = [0.0_f32; 3];
                let mut avg_vel = [0.0_f32; 3];
                let mut sep = [0.0_f32; 3];
                let mut n_peers = 0u32;
                for &pidx in peers {
                    if pidx == idx {
                        continue;
                    }
                    let pp = sanitize_vec3(actors[pidx].pos);
                    let pv = sanitize_vec3(actors[pidx].vel);
                    let d = dist3(pos, pp);
                    centroid = add3(centroid, pp);
                    avg_vel = add3(avg_vel, pv);
                    n_peers += 1;
                    if d > 1e-4 && d < 2.0 {
                        let away = normalize3_or(sub3(pos, pp), [1.0, 0.2, 0.0]);
                        sep = add3(sep, scale3(away, ((2.0 - d) / 2.0) * 2.4));
                    }
                }
                let (flock_center, coh_metric) = if n_peers > 0 {
                    let c = scale3(centroid, 1.0 / (n_peers as f32));
                    avg_vel = scale3(avg_vel, 1.0 / (n_peers as f32));
                    (c, (1.0 - (dist3(pos, c) / 14.0)).clamp(0.0, 1.0))
                } else {
                    ([home[0], home[1] + 4.2, home[2]], 1.0)
                };

                let flush_by_player = dist_xz(pos, player_pos) <= 5.5 && player_speed >= 2.2;
                let flush_by_threat = threat_pos
                    .map(|tp| dist_xz(pos, tp) <= 7.5 && threat_level >= 0.40)
                    .unwrap_or(false);
                if flush_by_player || flush_by_threat || prev_scatter > 0.0 {
                    let src = if flush_by_threat {
                        threat_pos.unwrap_or(player_pos)
                    } else {
                        player_pos
                    };
                    let next_t = if flush_by_player || flush_by_threat {
                        3.0_f32.max(prev_scatter)
                    } else {
                        (prev_scatter - dt).max(0.0)
                    };
                    let away = normalize_xz_dir(pos[0] - src[0], pos[2] - src[2]);
                    let fan = (((actor.role_index % 5) as f32) - 2.0) * 0.22;
                    let dx = away[0] * fan.cos() - away[1] * fan.sin();
                    let dz = away[0] * fan.sin() + away[1] * fan.cos();
                    let target_escape_y = home[1] + 5.8;
                    let climb_vy = (target_escape_y - pos[1]).clamp(-1.5, 2.6);
                    let dv = [dx * 4.8, climb_vy, dz * 4.8];
                    let escape_tgt = [pos[0] + dx * 10.0, target_escape_y, pos[2] + dz * 10.0];
                    let clip = if next_t > 1.5 { "flee" } else { "flock_dart" };
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "startle_flush".to_string(),
                        animation_clip: clip.to_string(),
                        move_target: round_vec3(escape_tgt),
                        desired_velocity: round_vec3(dv),
                        look_target: Some(round_vec3(escape_tgt)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("flock_flushed".to_string()),
                        next_scatter_timer_s: round4(next_t),
                        cohesion_metric01: round4(coh_metric),
                    }
                } else {
                    let perch_window = ((stimuli.tick / 60) + (actor.role_index as u64 / 2)) % 2 == 0;
                    if perch_window && !stimuli.flower_or_perch_nodes.is_empty() && !stimuli.is_raining {
                        let p_idx = (actor.role_index as usize) % stimuli.flower_or_perch_nodes.len();
                        let perch = sanitize_vec3(stimuli.flower_or_perch_nodes[p_idx]);
                        let d = dist3(pos, perch);
                        if d > 1.1 {
                            let dir = normalize3_or(sub3(perch, pos), [1.0, 0.0, 0.0]);
                            GuildActorDirective {
                                actor_id: actor.id.clone(),
                                guild: actor.guild,
                                state_id: "swoop_to_perch".to_string(),
                                animation_clip: "fly_flap".to_string(),
                                move_target: round_vec3(perch),
                                desired_velocity: round_vec3(scale3(dir, 3.6)),
                                look_target: Some(round_vec3(perch)),
                                vfx_event: None,
                                spawn_web_anchor: None,
                                signal_tag: Some("swoop_perch".to_string()),
                                next_scatter_timer_s: 0.0,
                                cohesion_metric01: round4(coh_metric),
                            }
                        } else {
                            GuildActorDirective {
                                actor_id: actor.id.clone(),
                                guild: actor.guild,
                                state_id: "perch_peck".to_string(),
                                animation_clip: "perch_peck".to_string(),
                                move_target: round_vec3(perch),
                                desired_velocity: [0.0, 0.0, 0.0],
                                look_target: Some(round_vec3(player_pos)),
                                vfx_event: None,
                                spawn_web_anchor: None,
                                signal_tag: Some("ground_peck".to_string()),
                                next_scatter_timer_s: 0.0,
                                cohesion_metric01: round4(coh_metric),
                            }
                        }
                    } else {
                        // Wheeling sky flock (3D boids cohesion + alignment + sky orbit)
                        let wheel_a = (stimuli.tick as f32) * 0.06 + (actor.role_index as f32) * 0.4;
                        let sky_pt = [
                            home[0] + wheel_a.cos() * 8.5,
                            home[1] + 4.2 + (wheel_a * 0.5).sin() * 0.9,
                            home[2] + wheel_a.sin() * 8.5,
                        ];
                        let to_coh = sub3(flock_center, pos);
                        let to_sky = sub3(sky_pt, pos);
                        let raw_v = [
                            to_coh[0] * 0.45 + avg_vel[0] * 0.4 + sep[0] + to_sky[0] * 0.65,
                            to_coh[1] * 0.35 + sep[1] + to_sky[1] * 0.65,
                            to_coh[2] * 0.45 + avg_vel[2] * 0.4 + sep[2] + to_sky[2] * 0.65,
                        ];
                        let dir = normalize3_or(raw_v, [1.0, 0.0, 0.0]);
                        let clip = if (stimuli.tick + actor.role_index as u64) % 4 == 0 {
                            "flock_dart"
                        } else {
                            "fly_flap"
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "sky_flock_wheel".to_string(),
                            animation_clip: clip.to_string(),
                            move_target: round_vec3(sky_pt),
                            desired_velocity: round_vec3(scale3(dir, 4.2)),
                            look_target: Some(round_vec3(sky_pt)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("sky_flock".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: round4(coh_metric),
                        }
                    }
                }
            }

            EcologyGuild::HerdGrazeSentinel => {
                // Herd centroid & member slot among herd peers
                let mut centroid = [0.0_f32; 3];
                let mut sep = [0.0_f32; 3];
                let mut my_herd_slot = 0usize;
                for (slot, &pidx) in peers.iter().enumerate() {
                    if pidx == idx {
                        my_herd_slot = slot;
                    }
                    let pp = sanitize_vec3(actors[pidx].pos);
                    centroid = add3(centroid, pp);
                    if pidx != idx {
                        let d = dist_xz(pos, pp);
                        if d > 1e-4 && d < 1.8 {
                            let away = normalize_xz_dir(pos[0] - pp[0], pos[2] - pp[2]);
                            sep[0] += away[0] * (1.8 - d);
                            sep[2] += away[1] * (1.8 - d);
                        }
                    }
                }
                let herd_n = peers.len().max(1);
                let herd_center = scale3(centroid, 1.0 / (herd_n as f32));
                let coh_metric = (1.0 - (dist_xz(pos, herd_center) / 12.0)).clamp(0.0, 1.0);

                if let Some(t_src) = herd_threat_source {
                    let triggered_now = threat_pos
                        .map(|tp| dist_xz(herd_center, tp) <= 18.0 || threat_level >= 0.45)
                        .unwrap_or(false)
                        || (player_speed >= 2.8 && dist_xz(herd_center, player_pos) <= 14.0);
                    let next_t = if triggered_now {
                        3.2_f32.max(prev_scatter)
                    } else {
                        (prev_scatter - dt).max(0.0)
                    };
                    let away = normalize_xz_dir(pos[0] - t_src[0], pos[2] - t_src[2]);
                    let raw_dx = away[0] * 4.4 + sep[0] * 0.8;
                    let raw_dz = away[1] * 4.4 + sep[2] * 0.8;
                    let smooth_dir = normalize_xz_dir(raw_dx, raw_dz);
                    let dv = [smooth_dir[0] * 4.4, 0.0, smooth_dir[1] * 4.4];
                    let escape_tgt = [pos[0] + smooth_dir[0] * 8.0, home[1], pos[2] + smooth_dir[1] * 8.0];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "herd_escape".to_string(),
                        animation_clip: "stotting_flee".to_string(),
                        move_target: round_vec3(escape_tgt),
                        desired_velocity: round_vec3(dv),
                        look_target: Some(round_vec3(escape_tgt)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("sentinel_flight_alarm".to_string()),
                        next_scatter_timer_s: round4(next_t),
                        cohesion_metric01: round4(coh_metric),
                    }
                } else {
                    let sentinel_slot = ((stimuli.tick / 50) as usize) % herd_n;
                    if my_herd_slot == sentinel_slot {
                        let scan_clip = if (stimuli.tick / 20) % 2 == 0 {
                            "ear_flick_alert"
                        } else {
                            "scan"
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "sentinel_watch".to_string(),
                            animation_clip: scan_clip.to_string(),
                            move_target: round_vec3(pos),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(threat_pos.unwrap_or(player_pos))),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("rotating_sentinel".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: round4(coh_metric),
                        }
                    } else {
                        let d_center = dist_xz(pos, herd_center);
                        let drift_v = if d_center > 3.5 {
                            steer_xz(pos, herd_center, 0.85)
                        } else if (sep[0] * sep[0] + sep[2] * sep[2]) > 0.04 {
                            [sep[0] * 0.6, 0.0, sep[2] * 0.6]
                        } else {
                            [0.0, 0.0, 0.0]
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "herd_graze".to_string(),
                            animation_clip: "graze".to_string(),
                            move_target: round_vec3(herd_center),
                            desired_velocity: round_vec3(drift_v),
                            look_target: Some(round_vec3(herd_center)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("herd_grazing".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: round4(coh_metric),
                        }
                    }
                }
            }

            EcologyGuild::PackFlankHunt => {
                let mut slot_idx = actor.role_index as usize;
                for (i, &pidx) in peers.iter().enumerate() {
                    if pidx == idx {
                        slot_idx = i;
                        break;
                    }
                }
                let pack_n = peers.len().max(actor.pack_size as usize).max(1);
                let prey = threat_pos.unwrap_or(player_pos);
                let d_prey = dist_xz(pos, prey);
                let coh_metric = (1.0 - (dist_xz(pos, pack_centroid) / 14.0)).clamp(0.0, 1.0);

                if hp < 0.30 || pack_avg_hp < 0.30 {
                    let away = normalize_xz_dir(home[0] - prey[0], home[2] - prey[2]);
                    let retreat_tgt = [
                        pos[0] + away[0] * 6.0,
                        home[1],
                        pos[2] + away[1] * 6.0,
                    ];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "wounded_retreat".to_string(),
                        animation_clip: "flee".to_string(),
                        move_target: round_vec3(retreat_tgt),
                        desired_velocity: round_vec3([away[0] * 4.2, 0.0, away[1] * 4.2]),
                        look_target: Some(round_vec3(retreat_tgt)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("wounded_retreat".to_string()),
                        next_scatter_timer_s: 2.0,
                        cohesion_metric01: round4(coh_metric),
                    }
                } else if slot_idx == 0
                    && d_prey <= 18.0
                    && d_prey > 7.0
                    && (stimuli.tick % 40) < 6
                {
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "alpha_rally_howl".to_string(),
                        animation_clip: "pack_howl".to_string(),
                        move_target: round_vec3(pos),
                        desired_velocity: [0.0, 0.0, 0.0],
                        look_target: Some(round_vec3(prey)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("alpha_pack_howl".to_string()),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: round4(coh_metric),
                    }
                } else if d_prey <= 22.0 || threat_level >= 0.25 {
                    let base_theta =
                        (pack_centroid[2] - prey[2]).atan2(pack_centroid[0] - prey[0]);
                    let theta_i = base_theta
                        + std::f32::consts::TAU * (slot_idx as f32) / (pack_n as f32);
                    let flank_r = if d_prey < 5.0 { 2.4 } else { 4.2 };
                    let slot_pos = [
                        prey[0] + theta_i.cos() * flank_r,
                        prey[1],
                        prey[2] + theta_i.sin() * flank_r,
                    ];
                    let d_slot = dist_xz(pos, slot_pos);
                    let dv = if d_slot > 0.5 {
                        steer_xz(pos, slot_pos, 3.8)
                    } else {
                        [0.0, 0.0, 0.0]
                    };
                    let clip = if d_slot < 1.2 { "prowl" } else { "run" };
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "flank_encircle".to_string(),
                        animation_clip: clip.to_string(),
                        move_target: round_vec3(slot_pos),
                        desired_velocity: round_vec3(dv),
                        look_target: Some(round_vec3(prey)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some(format!("flank_slot_{slot_idx}")),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: round4(coh_metric),
                    }
                } else {
                    let patrol_a = (stimuli.tick as f32) * 0.03 + (slot_idx as f32) * 1.1;
                    let p_tgt = [
                        home[0] + patrol_a.cos() * 5.0,
                        home[1],
                        home[2] + patrol_a.sin() * 5.0,
                    ];
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "pack_patrol".to_string(),
                        animation_clip: "prowl".to_string(),
                        move_target: round_vec3(p_tgt),
                        desired_velocity: round_vec3(steer_xz(pos, p_tgt, 2.0)),
                        look_target: Some(round_vec3(p_tgt)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: None,
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: round4(coh_metric),
                    }
                }
            }

            EcologyGuild::AmphibianChorusAmbush => {
                let large_threat = threat_pos
                    .filter(|tp| dist_xz(pos, *tp) <= 4.0)
                    .or_else(|| {
                        let dp = dist_xz(pos, player_pos);
                        if dp <= 4.0 && (player_speed >= 0.4 || dp < 3.2) {
                            Some(player_pos)
                        } else {
                            None
                        }
                    });

                if let Some(tp) = large_threat {
                    let escape_target = nearby_water.unwrap_or_else(|| {
                        let away = normalize_xz_dir(pos[0] - tp[0], pos[2] - tp[2]);
                        [pos[0] + away[0] * 4.5, pos[1], pos[2] + away[1] * 4.5]
                    });
                    let dv_xz = steer_xz(pos, escape_target, 3.8);
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "splash_dive_escape".to_string(),
                        animation_clip: "flee".to_string(),
                        move_target: round_vec3(escape_target),
                        desired_velocity: round_vec3([dv_xz[0], 0.9, dv_xz[2]]),
                        look_target: Some(round_vec3(escape_target)),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some("splash_dive".to_string()),
                        next_scatter_timer_s: 2.0,
                        cohesion_metric01: 1.0,
                    }
                } else if let Some(bug) = insect_prey.filter(|ip| dist_xz(pos, *ip) <= 3.5) {
                    let d_bug = dist_xz(pos, bug);
                    if d_bug <= 2.2 {
                        let (clip, vfx) = if actor.is_venomous {
                            let c = if actor.role_index % 2 == 1 {
                                "spore_burst"
                            } else {
                                "venom_spit"
                            };
                            (c, Some(c.to_string()))
                        } else {
                            ("tongue_lash", None)
                        };
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "amphibian_strike".to_string(),
                            animation_clip: clip.to_string(),
                            move_target: round_vec3(bug),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(bug)),
                            vfx_event: vfx,
                            spawn_web_anchor: None,
                            signal_tag: Some("prey_snap".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    } else {
                        GuildActorDirective {
                            actor_id: actor.id.clone(),
                            guild: actor.guild,
                            state_id: "motionless_stalk".to_string(),
                            animation_clip: "idle".to_string(),
                            move_target: round_vec3(pos),
                            desired_velocity: [0.0, 0.0, 0.0],
                            look_target: Some(round_vec3(bug)),
                            vfx_event: None,
                            spawn_web_anchor: None,
                            signal_tag: Some("stalk_freeze".to_string()),
                            next_scatter_timer_s: 0.0,
                            cohesion_metric01: 1.0,
                        }
                    }
                } else if (is_dusk_or_night || stimuli.is_raining)
                    && nearby_water.map(|wp| dist_xz(pos, wp) <= 8.0).unwrap_or(true)
                {
                    let chorus_phase = (stimuli.tick + (actor.role_index as u64) * 3) % 12;
                    let phase_tag = format!("chorus_phase_{}", chorus_phase % 4);
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "shoreline_chorus".to_string(),
                        animation_clip: "throat_sac_croak".to_string(),
                        move_target: round_vec3(pos),
                        desired_velocity: [0.0, 0.0, 0.0],
                        look_target: nearby_water.map(round_vec3),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: Some(phase_tag),
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                } else {
                    GuildActorDirective {
                        actor_id: actor.id.clone(),
                        guild: actor.guild,
                        state_id: "shoreline_rest".to_string(),
                        animation_clip: "idle".to_string(),
                        move_target: round_vec3(pos),
                        desired_velocity: [0.0, 0.0, 0.0],
                        look_target: nearby_water.map(round_vec3),
                        vfx_event: None,
                        spawn_web_anchor: None,
                        signal_tag: None,
                        next_scatter_timer_s: 0.0,
                        cohesion_metric01: 1.0,
                    }
                }
            }
        };

        if directive.guild == EcologyGuild::FishSchoolFlock {
            fish_cohesion_sum += directive.cohesion_metric01;
            fish_count += 1;
        }
        if matches!(
            directive.guild,
            EcologyGuild::FishSchoolFlock
                | EcologyGuild::AvianFlockPerch
                | EcologyGuild::HerdGrazeSentinel
        ) {
            flock_cohesion_sum += directive.cohesion_metric01;
            flock_count += 1;
        }
        if directive.next_scatter_timer_s > 0.0
            || directive.state_id.contains("scatter")
            || directive.state_id.contains("flush")
            || directive.state_id.contains("escape")
        {
            active_scatter_count += 1;
        }
        if directive.spawn_web_anchor.is_some() {
            web_anchors_requested += 1;
        }

        // Preserve `vel` usage cleanly so zero compiler warnings arise if unused in future tweaks.
        let _ = vel;
        directives.push(directive);
    }

    let school_cohesion01 = if fish_count > 0 {
        round4(fish_cohesion_sum / (fish_count as f32))
    } else if flock_count > 0 {
        round4(flock_cohesion_sum / (flock_count as f32))
    } else if !directives.is_empty() {
        let sum: f32 = directives.iter().map(|d| d.cohesion_metric01).sum();
        round4(sum / (directives.len() as f32))
    } else {
        0.0
    };

    GuildStepReport {
        tick: stimuli.tick,
        directives,
        school_cohesion01,
        active_scatter_count,
        web_anchors_requested,
    }
}

#[cfg(test)]
mod living_ecosystem_guild_tests {
    use super::*;

    fn mk_actor(id: &str, guild: EcologyGuild, pos: [f32; 3], role_index: u32) -> GuildActorInput {
        GuildActorInput {
            id: id.to_string(),
            guild,
            pos,
            vel: [0.5, 0.0, 0.0],
            home_pos: pos,
            hp_ratio: 1.0,
            energy01: 0.85,
            has_web_anchor: false,
            scatter_timer_s: 0.0,
            role_index,
            pack_size: 1,
            is_venomous: false,
        }
    }

    #[test]
    fn classify_all_nine_guilds_and_avoid_substring_collisions() {
        assert_eq!(
            classify_ecology_guild("river_catfish", &[]),
            EcologyGuild::FishSchoolFlock
        );
        assert_eq!(
            classify_ecology_guild("harbor_carp", &["aquatic".to_string()]),
            EcologyGuild::FishSchoolFlock
        );
        assert_eq!(
            classify_ecology_guild("c4_pet_shepherd_dog", &["companion".to_string()]),
            EcologyGuild::DogCompanionLife
        );
        assert_eq!(
            classify_ecology_guild("tabby_mouser_cat", &[]),
            EcologyGuild::CatPlayfulStalk
        );
        assert_eq!(
            classify_ecology_guild("silversilk_cave_spider", &[]),
            EcologyGuild::SpiderWebAmbush
        );
        assert_eq!(
            classify_ecology_guild("meadow_wasp_worker", &["venomous".to_string()]),
            EcologyGuild::InsectForageSwarm
        );
        assert_eq!(
            classify_ecology_guild("plaza_white_doves", &[]),
            EcologyGuild::AvianFlockPerch
        );
        assert_eq!(
            classify_ecology_guild("highland_cattle", &[]),
            EcologyGuild::HerdGrazeSentinel
        );
        assert_eq!(
            classify_ecology_guild("grey_wolf_alpha", &[]),
            EcologyGuild::PackFlankHunt
        );
        assert_eq!(
            classify_ecology_guild("mire_venom_toad", &["amphibian".to_string()]),
            EcologyGuild::AmphibianChorusAmbush
        );
        // Round-trip every enum variant string
        for g in ALL_ECOLOGY_GUILDS {
            assert_eq!(EcologyGuild::from_str_id(g.as_str()), Some(g));
            assert_eq!(classify_ecology_guild(g.as_str(), &[]), g);
        }
    }

    #[test]
    fn fish_school_boids_splash_scatter_and_regroup() {
        let mut school = vec![
            mk_actor("fish_0", EcologyGuild::FishSchoolFlock, [0.0, 0.0, 0.0], 0),
            mk_actor("fish_1", EcologyGuild::FishSchoolFlock, [1.2, 0.0, 0.5], 1),
            mk_actor("fish_2", EcologyGuild::FishSchoolFlock, [-1.0, 0.0, 0.8], 2),
        ];

        // 1. Calm boids schooling
        let calm_stim = GuildWorldStimuli {
            tick: 10,
            player_pos: [30.0, 0.0, 30.0],
            ..Default::default()
        };
        let calm = step_living_ecosystem_guilds(&school, &calm_stim);
        assert_eq!(calm.active_scatter_count, 0);
        assert!(calm.school_cohesion01 > 0.65);
        assert!(calm.directives.iter().all(|d| d.state_id == "boids_schooling"));

        // 2. Player splashes nearby -> radial scatter
        let splash_stim = GuildWorldStimuli {
            tick: 11,
            player_pos: [0.2, 0.0, 0.1],
            player_splashing: true,
            ..Default::default()
        };
        let scattered = step_living_ecosystem_guilds(&school, &splash_stim);
        assert_eq!(scattered.active_scatter_count, 3);
        for d in &scattered.directives {
            assert_eq!(d.state_id, "splash_scatter");
            assert_eq!(d.animation_clip, "flock_dart");
            assert!(d.next_scatter_timer_s > 2.0);
        }

        // 3. Cooldown drops below 1.2s and player leaves -> smooth regrouping
        for (a, d) in school.iter_mut().zip(scattered.directives.iter()) {
            a.pos = [a.pos[0] + d.desired_velocity[0], 0.0, a.pos[2] + d.desired_velocity[2]];
            a.scatter_timer_s = 0.8;
        }
        let regroup = step_living_ecosystem_guilds(&school, &calm_stim);
        assert!(regroup.directives.iter().all(|d| d.state_id == "school_regroup"));
        assert!(regroup.directives.iter().all(|d| d.next_scatter_timer_s < 0.8));
    }

    #[test]
    fn dog_companion_follow_treasure_sniff_circle_hearth_and_alert() {
        let mut dog = mk_actor("dog_0", EcologyGuild::DogCompanionLife, [0.0, 0.0, 0.0], 0);

        // 1. Follow distant owner
        let follow = step_living_ecosystem_guilds(
            &[dog.clone()],
            &GuildWorldStimuli {
                tick: 1,
                player_pos: [12.0, 0.0, 0.0],
                player_speed: 3.2,
                ..Default::default()
            },
        );
        assert_eq!(follow.directives[0].state_id, "follow_owner");
        assert!(follow.directives[0].desired_velocity[0] > 2.0);

        // 2. Treasure sniff & point
        let near_t = step_living_ecosystem_guilds(
            &[dog.clone()],
            &GuildWorldStimuli {
                tick: 2,
                player_pos: [2.0, 0.0, 0.0],
                treasure_nodes: vec![[1.0, 0.0, 0.5]],
                ..Default::default()
            },
        );
        assert_eq!(near_t.directives[0].state_id, "treasure_point");
        assert_eq!(near_t.directives[0].animation_clip, "sniff_treasure");
        assert_eq!(
            near_t.directives[0].signal_tag.as_deref(),
            Some("treasure_found")
        );
        assert_eq!(near_t.directives[0].look_target, Some([1.0, 0.0, 0.5]));

        // 3. Happy circling around calm owner
        let circle = step_living_ecosystem_guilds(
            &[dog.clone()],
            &GuildWorldStimuli {
                tick: 3,
                player_pos: [2.4, 0.0, 0.0],
                player_speed: 0.0,
                ..Default::default()
            },
        );
        assert_eq!(circle.directives[0].state_id, "happy_circle");
        assert_eq!(circle.directives[0].animation_clip, "circle_play");
        assert!(circle.directives[0].desired_velocity[2].abs() > 1.0);

        // 4. Hearth nap when low energy near fire
        dog.energy01 = 0.20;
        let hearth = step_living_ecosystem_guilds(
            &[dog.clone()],
            &GuildWorldStimuli {
                tick: 4,
                player_pos: [2.0, 0.0, 0.0],
                nearby_fire_pos: Some([1.5, 0.0, 0.0]),
                ..Default::default()
            },
        );
        assert_eq!(hearth.directives[0].state_id, "hearth_rest");
        assert_eq!(hearth.directives[0].animation_clip, "sleep_rest");

        // 5. Alert bark at threat
        let bark = step_living_ecosystem_guilds(
            &[dog],
            &GuildWorldStimuli {
                tick: 5,
                player_pos: [2.0, 0.0, 0.0],
                threat_pos: Some([6.0, 0.0, 0.0]),
                threat_level01: 0.7,
                ..Default::default()
            },
        );
        assert_eq!(bark.directives[0].state_id, "alert_bark");
        assert!(matches!(
            bark.directives[0].animation_clip.as_str(),
            "roar" | "pack_howl"
        ));
    }

    #[test]
    fn cat_playful_stalk_pounce_water_avoidance_and_groom_stretch() {
        let cat = mk_actor("cat_0", EcologyGuild::CatPlayfulStalk, [0.0, 0.0, 0.0], 0);

        // 1. Stalk moving leaf/critter at 5m
        let stalk = step_living_ecosystem_guilds(
            &[cat.clone()],
            &GuildWorldStimuli {
                tick: 10,
                moving_chase_targets: vec![[5.0, 0.0, 0.0]],
                ..Default::default()
            },
        );
        assert_eq!(stalk.directives[0].state_id, "playful_stalk");
        assert_eq!(stalk.directives[0].animation_clip, "stalk_chase");

        // 2. Close range -> playful pounce
        let pounce = step_living_ecosystem_guilds(
            &[cat.clone()],
            &GuildWorldStimuli {
                tick: 11,
                moving_chase_targets: vec![[1.8, 0.0, 0.0]],
                ..Default::default()
            },
        );
        assert_eq!(pounce.directives[0].state_id, "playful_pounce");
        assert_eq!(pounce.directives[0].animation_clip, "attack_pounce");

        // 3. Water edge repulsion
        let avoid = step_living_ecosystem_guilds(
            &[cat.clone()],
            &GuildWorldStimuli {
                tick: 12,
                nearby_water_pos: Some([1.0, 0.0, 0.0]),
                ..Default::default()
            },
        );
        assert_eq!(avoid.directives[0].state_id, "avoid_water");
        assert!(avoid.directives[0].desired_velocity[0] < -2.0);

        // 4. Calm sunny groom_stretch / sunbathe
        let rest = step_living_ecosystem_guilds(
            &[cat],
            &GuildWorldStimuli {
                tick: 0,
                day_phase01: 0.5,
                ..Default::default()
            },
        );
        assert_eq!(rest.directives[0].animation_clip, "groom_stretch");
    }

    #[test]
    fn spider_web_weave_ambush_silk_shoot_and_venom_strike() {
        let mut spider = mk_actor("spider_0", EcologyGuild::SpiderWebAmbush, [0.0, 0.0, 0.0], 0);
        spider.is_venomous = true;

        // 1. No web anchor -> weave web at anchor site
        let weave = step_living_ecosystem_guilds(
            &[spider.clone()],
            &GuildWorldStimuli {
                tick: 1,
                flower_or_perch_nodes: vec![[0.4, 0.0, 0.2]],
                ..Default::default()
            },
        );
        assert_eq!(weave.web_anchors_requested, 1);
        assert_eq!(weave.directives[0].animation_clip, "web_weave");
        assert_eq!(weave.directives[0].vfx_event.as_deref(), Some("web_weave"));
        assert!(weave.directives[0].spawn_web_anchor.is_some());

        // 2. Web placed, no prey -> motionless ambush wait
        spider.has_web_anchor = true;
        let wait = step_living_ecosystem_guilds(&[spider.clone()], &GuildWorldStimuli::default());
        assert_eq!(wait.directives[0].state_id, "web_ambush_wait");
        assert_eq!(wait.directives[0].desired_velocity, [0.0, 0.0, 0.0]);

        // 3. Prey at 5m -> silk_shoot snare
        let snare = step_living_ecosystem_guilds(
            &[spider.clone()],
            &GuildWorldStimuli {
                tick: 3,
                player_pos: [5.0, 0.0, 0.0],
                ..Default::default()
            },
        );
        assert_eq!(snare.directives[0].animation_clip, "silk_shoot");
        assert_eq!(snare.directives[0].vfx_event.as_deref(), Some("silk_shoot"));

        // 4. Prey closes to 1.2m -> venom_sting
        let strike = step_living_ecosystem_guilds(
            &[spider],
            &GuildWorldStimuli {
                tick: 4,
                player_pos: [1.2, 0.0, 0.0],
                ..Default::default()
            },
        );
        assert_eq!(strike.directives[0].animation_clip, "venom_sting");
        assert_eq!(strike.directives[0].vfx_event.as_deref(), Some("venom_sting"));
    }

    #[test]
    fn insect_flower_forage_and_nest_venom_defense() {
        let mut wasp0 = mk_actor("wasp_0", EcologyGuild::InsectForageSwarm, [0.0, 0.0, 0.0], 0);
        wasp0.is_venomous = true;
        let mut wasp1 = mk_actor("wasp_1", EcologyGuild::InsectForageSwarm, [0.4, 0.0, 0.4], 1);
        wasp1.is_venomous = true;

        // 1. Flower hopping forage
        let forage = step_living_ecosystem_guilds(
            &[wasp0.clone(), wasp1.clone()],
            &GuildWorldStimuli {
                tick: 10,
                flower_or_perch_nodes: vec![[0.2, 0.0, 0.1], [6.0, 0.0, 0.0]],
                ..Default::default()
            },
        );
        assert_eq!(forage.directives[0].animation_clip, "forage");
        assert_eq!(forage.directives[1].animation_clip, "flock_dart");

        // 2. Intruder near nest -> venom_spit & poison_spray
        let defend = step_living_ecosystem_guilds(
            &[wasp0, wasp1],
            &GuildWorldStimuli {
                tick: 11,
                player_pos: [4.0, 0.0, 0.0],
                ..Default::default()
            },
        );
        assert_eq!(defend.directives[0].animation_clip, "venom_spit");
        assert_eq!(defend.directives[0].vfx_event.as_deref(), Some("venom_spit"));
        assert_eq!(defend.directives[1].animation_clip, "poison_spray");
        assert_eq!(
            defend.directives[1].vfx_event.as_deref(),
            Some("poison_spray")
        );
    }

    #[test]
    fn avian_flock_perch_peck_and_startle_flush() {
        let birds = vec![
            mk_actor("dove_0", EcologyGuild::AvianFlockPerch, [0.0, 0.0, 0.0], 0),
            mk_actor("dove_1", EcologyGuild::AvianFlockPerch, [1.5, 0.0, 0.5], 1),
        ];

        // 1. Perched pecking on node
        let peck = step_living_ecosystem_guilds(
            &birds,
            &GuildWorldStimuli {
                tick: 10,
                flower_or_perch_nodes: vec![[0.2, 0.0, 0.0], [1.6, 0.0, 0.5]],
                ..Default::default()
            },
        );
        assert_eq!(peck.directives[0].animation_clip, "perch_peck");

        // 2. Sky wheeling flock when perch window inactive
        let sky = step_living_ecosystem_guilds(
            &birds,
            &GuildWorldStimuli {
                tick: 70,
                flower_or_perch_nodes: vec![[0.2, 0.0, 0.0]],
                ..Default::default()
            },
        );
        assert_eq!(sky.directives[0].state_id, "sky_flock_wheel");

        // 3. Player sprints nearby -> upward flush
        let flush = step_living_ecosystem_guilds(
            &birds,
            &GuildWorldStimuli {
                tick: 71,
                player_pos: [2.0, 0.0, 0.0],
                player_speed: 4.5,
                ..Default::default()
            },
        );
        assert_eq!(flush.active_scatter_count, 2);
        assert!(flush.directives.iter().all(|d| d.state_id == "startle_flush"));
        assert!(flush.directives.iter().all(|d| d.desired_velocity[1] > 1.5));
    }

    #[test]
    fn herd_rotating_sentinel_and_coordinated_escape() {
        let herd = vec![
            mk_actor("deer_0", EcologyGuild::HerdGrazeSentinel, [0.0, 0.0, 0.0], 0),
            mk_actor("deer_1", EcologyGuild::HerdGrazeSentinel, [2.0, 0.0, 1.0], 1),
            mk_actor("deer_2", EcologyGuild::HerdGrazeSentinel, [-2.0, 0.0, 1.5], 2),
        ];

        // 1. Rotating sentinel: tick 0 -> slot 0, tick 50 -> slot 1
        let t0 = step_living_ecosystem_guilds(&herd, &GuildWorldStimuli { tick: 0, ..Default::default() });
        assert_eq!(t0.directives[0].state_id, "sentinel_watch");
        assert_eq!(t0.directives[1].state_id, "herd_graze");
        assert_eq!(t0.directives[2].state_id, "herd_graze");

        let t50 = step_living_ecosystem_guilds(&herd, &GuildWorldStimuli { tick: 50, ..Default::default() });
        assert_eq!(t50.directives[0].state_id, "herd_graze");
        assert_eq!(t50.directives[1].state_id, "sentinel_watch");

        // 2. Threat triggers coordinated stotting_flee across entire herd
        let flee = step_living_ecosystem_guilds(
            &herd,
            &GuildWorldStimuli {
                tick: 55,
                threat_pos: Some([8.0, 0.0, 0.0]),
                threat_level01: 0.7,
                ..Default::default()
            },
        );
        assert_eq!(flee.active_scatter_count, 3);
        assert!(flee.directives.iter().all(|d| d.animation_clip == "stotting_flee"));
        assert!(flee.directives.iter().all(|d| d.desired_velocity[0] < -2.0));
    }

    #[test]
    fn pack_flank_hunt_howl_encirclement_angles_and_wounded_retreat() {
        let mut pack = vec![
            mk_actor("wolf_0", EcologyGuild::PackFlankHunt, [-10.0, 0.0, 0.0], 0),
            mk_actor("wolf_1", EcologyGuild::PackFlankHunt, [-10.0, 0.0, 2.0], 1),
            mk_actor("wolf_2", EcologyGuild::PackFlankHunt, [-10.0, 0.0, -2.0], 2),
        ];
        for w in &mut pack {
            w.pack_size = 3;
        }

        // 1. Alpha rally howl at medium range
        let howl = step_living_ecosystem_guilds(
            &pack,
            &GuildWorldStimuli {
                tick: 2,
                player_pos: [0.0, 0.0, 0.0],
                ..Default::default()
            },
        );
        assert_eq!(howl.directives[0].animation_clip, "pack_howl");

        // 2. Flanking encirclement assigns distinct opposing arcs around prey
        let flank = step_living_ecosystem_guilds(
            &pack,
            &GuildWorldStimuli {
                tick: 20,
                player_pos: [0.0, 0.0, 0.0],
                ..Default::default()
            },
        );
        let p0 = flank.directives[0].move_target;
        let p1 = flank.directives[1].move_target;
        let p2 = flank.directives[2].move_target;
        assert!(dist_xz(p0, p1) > 4.0);
        assert!(dist_xz(p1, p2) > 4.0);
        assert!(dist_xz(p2, p0) > 4.0);

        // 3. Wounded member retreats cautiously
        pack[2].hp_ratio = 0.20;
        let retreat = step_living_ecosystem_guilds(
            &pack,
            &GuildWorldStimuli {
                tick: 21,
                player_pos: [0.0, 0.0, 0.0],
                ..Default::default()
            },
        );
        assert_eq!(retreat.directives[2].state_id, "wounded_retreat");
        assert_eq!(retreat.directives[2].animation_clip, "flee");
    }

    #[test]
    fn amphibian_chorus_tongue_lash_venom_and_splash_escape() {
        let frog = mk_actor("frog_0", EcologyGuild::AmphibianChorusAmbush, [0.0, 0.0, 0.0], 0);
        let mut venom_toad =
            mk_actor("toad_1", EcologyGuild::AmphibianChorusAmbush, [1.0, 0.0, 0.0], 1);
        venom_toad.is_venomous = true;

        // 1. Dusk chorus sync
        let chorus = step_living_ecosystem_guilds(
            &[frog.clone(), venom_toad.clone()],
            &GuildWorldStimuli {
                tick: 12,
                day_phase01: 0.82,
                nearby_water_pos: Some([0.0, 0.0, 2.5]),
                ..Default::default()
            },
        );
        assert_eq!(chorus.directives[0].animation_clip, "throat_sac_croak");
        assert_eq!(chorus.directives[1].animation_clip, "throat_sac_croak");
        assert_ne!(chorus.directives[0].signal_tag, chorus.directives[1].signal_tag);

        // 2. Motionless stalk -> tongue_lash (frog) / spore_burst (venom toad)
        let stalk = step_living_ecosystem_guilds(
            &[frog.clone()],
            &GuildWorldStimuli {
                tick: 13,
                insect_prey_pos: Some([3.0, 0.0, 0.0]),
                ..Default::default()
            },
        );
        assert_eq!(stalk.directives[0].state_id, "motionless_stalk");

        let snap = step_living_ecosystem_guilds(
            &[frog.clone(), venom_toad.clone()],
            &GuildWorldStimuli {
                tick: 14,
                insect_prey_pos: Some([1.2, 0.0, 0.0]),
                ..Default::default()
            },
        );
        assert_eq!(snap.directives[0].animation_clip, "tongue_lash");
        assert_eq!(snap.directives[1].animation_clip, "spore_burst");
        assert_eq!(snap.directives[1].vfx_event.as_deref(), Some("spore_burst"));

        // 3. Large threat within 4m -> splash dive escape toward water
        let dive = step_living_ecosystem_guilds(
            &[frog],
            &GuildWorldStimuli {
                tick: 15,
                threat_pos: Some([-2.5, 0.0, 0.0]),
                nearby_water_pos: Some([0.0, 0.0, 5.0]),
                ..Default::default()
            },
        );
        assert_eq!(dive.directives[0].state_id, "splash_dive_escape");
        assert_eq!(dive.directives[0].animation_clip, "flee");
        assert!(dive.directives[0].desired_velocity[2] > 2.0);
    }

    #[test]
    fn living_ecosystem_guilds_are_100_percent_deterministic() {
        let actors = vec![
            mk_actor("fish_a", EcologyGuild::FishSchoolFlock, [0.0, 0.0, 0.0], 0),
            mk_actor("dog_a", EcologyGuild::DogCompanionLife, [2.0, 0.0, 1.0], 1),
            mk_actor("cat_a", EcologyGuild::CatPlayfulStalk, [-3.0, 0.0, 2.0], 2),
            mk_actor("spider_a", EcologyGuild::SpiderWebAmbush, [4.0, 0.0, -2.0], 3),
            mk_actor("wasp_a", EcologyGuild::InsectForageSwarm, [5.0, 0.0, 5.0], 4),
            mk_actor("bird_a", EcologyGuild::AvianFlockPerch, [-5.0, 3.0, -4.0], 5),
            mk_actor("deer_a", EcologyGuild::HerdGrazeSentinel, [9.0, 0.0, -6.0], 6),
            mk_actor("wolf_a", EcologyGuild::PackFlankHunt, [-8.0, 0.0, 7.0], 7),
            mk_actor("frog_a", EcologyGuild::AmphibianChorusAmbush, [1.0, 0.0, -7.0], 8),
        ];
        let stimuli = GuildWorldStimuli {
            tick: 77,
            dt_sec: 0.05,
            day_phase01: 0.78,
            is_raining: false,
            player_pos: [1.5, 0.0, 0.5],
            player_speed: 1.2,
            player_splashing: true,
            nearby_fire_pos: Some([3.0, 0.0, 2.0]),
            nearby_water_pos: Some([0.0, 0.0, -6.0]),
            treasure_nodes: vec![[8.0, 0.0, 1.0]],
            moving_chase_targets: vec![[-1.0, 0.0, 2.5]],
            flower_or_perch_nodes: vec![[5.2, 0.0, 5.1], [4.2, 0.0, -1.9]],
            threat_pos: None,
            threat_level01: 0.1,
            insect_prey_pos: Some([1.8, 0.0, -6.8]),
        };

        let run1 = step_living_ecosystem_guilds(&actors, &stimuli);
        let run2 = step_living_ecosystem_guilds(&actors, &stimuli);
        assert_eq!(run1, run2);
        assert_eq!(run1.directives.len(), 9);
    }
}
