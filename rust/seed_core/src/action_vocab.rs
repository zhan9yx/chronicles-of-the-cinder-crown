//! 49-family emergent creature action vocabulary mapping all 43 base emergent primitives,
//! all 127 `ActivityMatrix` ecological activities (0 generic `Additive` leaks), extended
//! life/emotion primitives (`doze`, `sleep`, `dance`, `tantrum`, `flee_panic`), full
//! 17-clade life/social & morphological combat repertoire (16 `AttackStyle` variants with
//! mass-scaled tempo and height-normalized offsets), intelligence-tier & anatomy gating,
//! AI action transition chaining, and procedural eye/pupil/blink state onto 15 orthogonal
//! anatomical/behavioral action channels without collapsing back to generic `idle` or `walk`.

use crate::combat_tactics::IntelligenceTier;
use crate::motion_v2::{CombatDeliveryKind, DominantHand, EquipmentView, WeaponGripMode};
use serde::{Deserialize, Serialize};

/// Fifteen orthogonal creature animation and behavioral cue channels.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum ActionChannel {
    Locomotion,
    UpperBody,
    HeadLook,
    Jaw,
    Tail,
    Wing,
    Ear,
    Additive,
    FullBody,
    Posture,
    Social,
    Combat,
    Forage,
    Environment,
    Eye,
}

impl ActionChannel {
    /// Canonical snake_case identifier for diagnostics and Godot bridge dispatch.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Locomotion => "locomotion",
            Self::UpperBody => "upper_body",
            Self::HeadLook => "head_look",
            Self::Jaw => "jaw",
            Self::Tail => "tail",
            Self::Wing => "wing",
            Self::Ear => "ear",
            Self::Additive => "additive",
            Self::FullBody => "full_body",
            Self::Posture => "posture",
            Self::Social => "social",
            Self::Combat => "combat",
            Self::Forage => "forage",
            Self::Environment => "environment",
            Self::Eye => "eye",
        }
    }
}

/// Seventeen biological & morphological creature clades governing life cues,
/// anatomical polarity, and combat attack style separation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum CreatureClade {
    Canid,
    Feline,
    Ursine,
    Cervid,
    Equine,
    BovidCaprine,
    Suine,
    SmallMammal,
    AvianGround,
    AvianRaptor,
    ReptileAquatic,
    Amphibian,
    ArachnidArthropod,
    SlimeEthereal,
    Undead,
    TribalHumanoid,
    BruteColossus,
}

impl CreatureClade {
    /// All 17 clades in canonical order.
    pub const ALL: [Self; 17] = [
        Self::Canid,
        Self::Feline,
        Self::Ursine,
        Self::Cervid,
        Self::Equine,
        Self::BovidCaprine,
        Self::Suine,
        Self::SmallMammal,
        Self::AvianGround,
        Self::AvianRaptor,
        Self::ReptileAquatic,
        Self::Amphibian,
        Self::ArachnidArthropod,
        Self::SlimeEthereal,
        Self::Undead,
        Self::TribalHumanoid,
        Self::BruteColossus,
    ];

    /// Canonical snake_case clade identifier.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Canid => "canid",
            Self::Feline => "feline",
            Self::Ursine => "ursine",
            Self::Cervid => "cervid",
            Self::Equine => "equine",
            Self::BovidCaprine => "bovid_caprine",
            Self::Suine => "suine",
            Self::SmallMammal => "small_mammal",
            Self::AvianGround => "avian_ground",
            Self::AvianRaptor => "avian_raptor",
            Self::ReptileAquatic => "reptile_aquatic",
            Self::Amphibian => "amphibian",
            Self::ArachnidArthropod => "arachnid_arthropod",
            Self::SlimeEthereal => "slime_ethereal",
            Self::Undead => "undead",
            Self::TribalHumanoid => "tribal_humanoid",
            Self::BruteColossus => "brute_colossus",
        }
    }
}

/// Sixteen morphologically distinct combat attack styles preventing cross-clade template collapse
/// (e.g., horned cattle use `HornButt` instead of `BearMaul`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum AttackStyle {
    AntlerGore,
    HornButt,
    HoofKick,
    BearMaul,
    CanidLungeBite,
    FelinePounceRake,
    TuskGore,
    BeakPeckSpur,
    RaptorTalonDive,
    SpiderFangStab,
    TongueSnap,
    SlimeBodySlam,
    TailWhip,
    ClubOverhead,
    NimbleStab,
    ShieldBash,
}

impl AttackStyle {
    /// All 16 morphological attack styles.
    pub const ALL: [Self; 16] = [
        Self::AntlerGore,
        Self::HornButt,
        Self::HoofKick,
        Self::BearMaul,
        Self::CanidLungeBite,
        Self::FelinePounceRake,
        Self::TuskGore,
        Self::BeakPeckSpur,
        Self::RaptorTalonDive,
        Self::SpiderFangStab,
        Self::TongueSnap,
        Self::SlimeBodySlam,
        Self::TailWhip,
        Self::ClubOverhead,
        Self::NimbleStab,
        Self::ShieldBash,
    ];

    /// Canonical snake_case identifier for Godot/JS bridge dispatch.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::AntlerGore => "antler_gore",
            Self::HornButt => "horn_butt",
            Self::HoofKick => "hoof_kick",
            Self::BearMaul => "bear_maul",
            Self::CanidLungeBite => "canid_lunge_bite",
            Self::FelinePounceRake => "feline_pounce_rake",
            Self::TuskGore => "tusk_gore",
            Self::BeakPeckSpur => "beak_peck_spur",
            Self::RaptorTalonDive => "raptor_talon_dive",
            Self::SpiderFangStab => "spider_fang_stab",
            Self::TongueSnap => "tongue_snap",
            Self::SlimeBodySlam => "slime_body_slam",
            Self::TailWhip => "tail_whip",
            Self::ClubOverhead => "club_overhead",
            Self::NimbleStab => "nimble_stab",
            Self::ShieldBash => "shield_bash",
        }
    }

    /// Canonical primitive key emitted when resolving a clade primary attack.
    pub fn attack_primitive(self) -> &'static str {
        match self {
            Self::AntlerGore => "attack_antler_gore",
            Self::HornButt => "attack_horn_butt",
            Self::HoofKick => "attack_hoof_kick",
            Self::BearMaul => "attack_bear_maul",
            Self::CanidLungeBite => "attack_canid_lunge_bite",
            Self::FelinePounceRake => "attack_feline_pounce_rake",
            Self::TuskGore => "attack_tusk_gore",
            Self::BeakPeckSpur => "attack_beak_peck_spur",
            Self::RaptorTalonDive => "attack_raptor_talon_dive",
            Self::SpiderFangStab => "attack_spider_fang_stab",
            Self::TongueSnap => "attack_tongue_snap",
            Self::SlimeBodySlam => "attack_slime_body_slam",
            Self::TailWhip => "attack_tail_whip",
            Self::ClubOverhead => "attack_club_overhead",
            Self::NimbleStab => "attack_nimble_stab",
            Self::ShieldBash => "attack_shield_bash",
        }
    }

    /// Unscaled base `(windup_sec, strike_sec, recovery_sec, lunge_frac, drop_frac)`.
    /// Multiplied by `mass_scale` (for timing) and `body_length_m`/`body_height_m` (for offsets).
    pub fn base_kinematics(self) -> (f32, f32, f32, f32, f32) {
        match self {
            Self::AntlerGore => (0.42, 0.22, 0.44, 0.34, 0.08),
            Self::HornButt => (0.46, 0.20, 0.48, 0.30, 0.09),
            Self::HoofKick => (0.34, 0.16, 0.40, 0.16, 0.06),
            Self::BearMaul => (0.52, 0.24, 0.56, 0.28, 0.05),
            Self::CanidLungeBite => (0.30, 0.16, 0.36, 0.42, 0.10),
            Self::FelinePounceRake => (0.32, 0.18, 0.34, 0.48, 0.12),
            Self::TuskGore => (0.36, 0.18, 0.40, 0.36, 0.10),
            Self::BeakPeckSpur => (0.24, 0.12, 0.28, 0.26, 0.06),
            Self::RaptorTalonDive => (0.34, 0.18, 0.38, 0.46, 0.05),
            Self::SpiderFangStab => (0.26, 0.14, 0.30, 0.28, 0.08),
            Self::TongueSnap => (0.22, 0.11, 0.26, 0.22, 0.08),
            Self::SlimeBodySlam => (0.44, 0.22, 0.46, 0.30, 0.10),
            Self::TailWhip => (0.38, 0.20, 0.42, 0.18, 0.06),
            Self::ClubOverhead => (0.56, 0.24, 0.58, 0.24, 0.08),
            Self::NimbleStab => (0.26, 0.13, 0.28, 0.32, 0.07),
            Self::ShieldBash => (0.36, 0.18, 0.38, 0.26, 0.06),
        }
    }
}

/// Complete morphological, dimensional, combat, and life-cue profile for a creature family.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CladeProfile {
    pub clade: CreatureClade,
    pub attack_style: AttackStyle,
    pub intelligence_tier: IntelligenceTier,
    pub body_height_m: f32,
    pub body_length_m: f32,
    pub mass_scale: f32,
    pub windup_sec: f32,
    pub strike_sec: f32,
    pub recovery_sec: f32,
    pub lunge_fraction: f32,
    pub lunge_m: f32,
    pub max_windup_drop_frac: f32,
    pub max_windup_drop_m: f32,
    pub breath_hz: f32,
    /// `+1` for human knee / plantigrade / quadruped foreleg; `-1` for avian intertarsal / digitigrade hock.
    pub leg_bend_sign: i8,
    pub has_wings: bool,
    pub has_tail: bool,
    pub has_horns_or_antlers: bool,
    pub life_cues: Vec<String>,
}

impl CladeProfile {
    /// Returns `true` if `cue` is part of this clade's permitted life/social repertoire.
    pub fn has_life_cue(&self, cue: &str) -> bool {
        self.life_cues.iter().any(|item| item == cue)
    }
}

/// Resolved animation/behavior cue emitted for a creature family and activity.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ActionCue {
    pub primitive: String,
    pub channel: ActionChannel,
    pub intensity: f32,
    pub target_pos: Option<[f32; 3]>,
    pub loop_mode: String,
    pub variant_seed: u64,
}

struct PrimitiveSpec {
    primitive: &'static str,
    channel: ActionChannel,
    intensity: f32,
    loop_mode: &'static str,
}

/// All 43 canonical emergent primitives from `CreatureVocabulary` (14 social/perception,
/// 27 habit/forage/rest/group/special, and 2 equipment primitives).
pub const EMERGENT_PRIMITIVES: [&str; 43] = [
    // 14 social / perception / watch primitives
    "look",
    "scan",
    "listen",
    "sniff",
    "speak",
    "nod",
    "offer",
    "claim",
    "yield",
    "signal",
    "horn",
    "check",
    "parley",
    "glance",
    // 27 habit / forage / rest / group / special primitives
    "sip",
    "chew",
    "ruminate",
    "peck",
    "root",
    "wake",
    "settle",
    "bask",
    "groom",
    "scratch",
    "startle",
    "relax",
    "brace",
    "huddle",
    "pull",
    "unload",
    "refuse",
    "nest",
    "hop",
    "dig",
    "shed",
    "weave",
    "hang",
    "fan",
    "coil",
    "drift",
    "turn",
    // 2 equipment primitives
    "draw_bow",
    "guard_shield",
];

/// Extended emergent life, sleep, culture, and emotion primitives built atop the
/// canonical 43-key base dictionary (without breaking legacy 43-key cardinality).
pub const EXTENDED_EMERGENT_PRIMITIVES: [&str; 5] = [
    "doze",
    "sleep",
    "dance",
    "tantrum",
    "flee_panic",
];

/// Ten BotW-style emergent monster camp expressiveness primitives mapped directly
/// onto dedicated Godot `creature_animator.gd` handlers with zero `Additive` leaks.
pub const BOTW_CAMP_PRIMITIVES: [&str; 10] = [
    "roast_food",
    "warm_fire",
    "doze_nod",
    "blow_alarm_horn",
    "point_taunt",
    "rock_toss",
    "cower_rain",
    "campfire_banter",
    "celebrate_beat",
    "grab_weapon",
];

/// Full 25 clade-specific life, social, grooming, display, and emotion cues across all 17 clades.
pub const CLADE_LIFE_CUES: [&str; 25] = [
    "preen",
    "play_bow",
    "hiss_arch_back",
    "rooster_crow",
    "pack_howl",
    "ruminate_cud",
    "snout_root_soil",
    "dust_bathe",
    "bipedal_stand_roar",
    "antler_display",
    "throat_sac_croak",
    "web_weave",
    "bone_rattle_idle",
    "bicker_quarrel",
    "cackle_taunt",
    "chest_beat_roar",
    "tail_swish",
    "sun_bask",
    "paw_lick_groom",
    "hoof_paw_ground",
    "doze",
    "sleep",
    "dance",
    "tantrum",
    "flee_panic",
];

/// All 127 unique activities declared across all 49 families in `src/ai/ecology/families/ActivityMatrix.js`.
pub const ACTIVITY_MATRIX_ACTIVITIES: [&str; 127] = [
    "adhere",
    "alert",
    "ambush",
    "approach",
    "avoid",
    "avoid_heat",
    "avoid_light",
    "bask",
    "bite",
    "blocked",
    "bow_draw",
    "brace",
    "browse",
    "burrow",
    "care",
    "carry",
    "charge",
    "chat",
    "climb",
    "command",
    "compete",
    "confront",
    "contest_food",
    "counter",
    "crowd",
    "dabble",
    "detour",
    "dig",
    "disguise_check",
    "dispatch",
    "dispute",
    "dive",
    "dormant",
    "drift",
    "drink",
    "drive_off",
    "emerge",
    "evade",
    "feed",
    "flank",
    "flock",
    "flush",
    "follow",
    "follow_sound",
    "forage",
    "gather",
    "glide",
    "graze",
    "greet",
    "groom",
    "guard",
    "guard_cub",
    "guard_food",
    "guard_nest",
    "guard_retreat",
    "hang",
    "haul",
    "hide",
    "hold",
    "horn",
    "huddle",
    "hunt",
    "inspect_bright",
    "investigate",
    "investigate_sound",
    "investigate_track",
    "jump",
    "land",
    "lay",
    "listen",
    "lost",
    "lurk",
    "maintain_bell",
    "molt",
    "mouse",
    "muster",
    "offer_share",
    "parley",
    "parley_tell",
    "patrol",
    "peck",
    "plow",
    "preen",
    "protect",
    "rebound",
    "recall",
    "refuse",
    "regroup",
    "rest",
    "retreat",
    "return",
    "ridden",
    "roost",
    "root",
    "ruminate",
    "scatter",
    "scavenge",
    "scratch",
    "search",
    "share_food",
    "shelter",
    "shield_guard",
    "sift",
    "sleep",
    "sniff",
    "soothe",
    "sound_alert",
    "stalk",
    "startle",
    "swim",
    "threat_display",
    "track",
    "trot",
    "unload",
    "upstream",
    "veer",
    "wade",
    "wait",
    "wake",
    "walk",
    "wallow",
    "wander",
    "warn",
    "weave",
    "web_vibration",
    "yield",
    "yield_food",
];

/// Explicit capability rejection reason when an organism cannot legally perform
/// a requested emergent primitive (e.g., mindless beast asked to dance or wolf asked to preen).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum ActionRejectReason {
    IneligibleIntelligence {
        required: IntelligenceTier,
        actual: IntelligenceTier,
    },
    UnsupportedAnatomy {
        missing_part: String,
    },
}

/// Proof-gated resolution result carrying either the accepted cue or a deterministic
/// fallback cue paired with the explicit rejection diagnostic.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CheckedActionResolution {
    pub cue: ActionCue,
    pub accepted: bool,
    pub reject_reason: Option<ActionRejectReason>,
    pub fallback_applied: bool,
}

/// Transition rule describing smooth crossfade duration and optional bridge primitive
/// between two emergent primitives driven by AI state transitions.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ActionTransitionSpec {
    pub blend_sec: f32,
    pub bridge_primitive: Option<&'static str>,
    pub interruptible: bool,
}

/// Anatomical pupil geometry class for procedural creature eye rendering.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum PupilShape {
    Round,
    VerticalSlit,
    HorizontalRect,
    GlowingCore,
}

/// Emotional and lighting-driven iris/pupil state.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum EyeMood {
    Calm,
    Alert,
    Nocturnal,
    HostileCrimson,
    FearConstricted,
    Drowsy,
    Sleeping,
}

/// Deterministic per-frame eye, eyelid, pupil dilation, and cornea specular state.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct EyeState {
    pub pupil_shape: PupilShape,
    pub mood: EyeMood,
    pub blink_closed: f32,
    pub pupil_dilation: f32,
    pub iris_tint_rgb: [f32; 3],
    pub catchlight_gain: f32,
    pub night_glow: f32,
}

/// Stateless resolver for emergent creature primitives, 17-clade profiles, and ecological activities.
pub struct ActionVocabulary;

impl ActionVocabulary {
    /// Returns the list of all 43 canonical emergent primitives.
    pub fn emergent_primitives() -> &'static [&'static str] {
        &EMERGENT_PRIMITIVES
    }

    /// Returns the 5 extended life/emotion primitives (`doze`, `sleep`, `dance`, `tantrum`, `flee_panic`).
    pub fn extended_emergent_primitives() -> &'static [&'static str] {
        &EXTENDED_EMERGENT_PRIMITIVES
    }

    /// Returns all 48 emergent primitives (43 base + 5 extended).
    pub fn all_emergent_primitives() -> Vec<&'static str> {
        let mut all = Vec::with_capacity(EMERGENT_PRIMITIVES.len() + EXTENDED_EMERGENT_PRIMITIVES.len());
        all.extend_from_slice(&EMERGENT_PRIMITIVES);
        all.extend_from_slice(&EXTENDED_EMERGENT_PRIMITIVES);
        all
    }

    /// Returns all 25 clade-specific life, social, display, and emotion cues.
    pub fn clade_life_cues() -> &'static [&'static str] {
        &CLADE_LIFE_CUES
    }

    /// Returns all 127 unique activities from `ActivityMatrix.js`.
    pub fn activity_matrix_activities() -> &'static [&'static str] {
        &ACTIVITY_MATRIX_ACTIVITIES
    }

    /// Returns the 10 BotW-style emergent camp-life expressiveness primitives.
    pub fn botw_camp_primitives() -> &'static [&'static str] {
        &BOTW_CAMP_PRIMITIVES
    }

    /// Computes normalized mass scale `(height_m * length_m).powf(0.28)` clamped to `[0.5, 2.2]`.
    pub fn compute_mass_scale(body_height_m: f32, body_length_m: f32) -> f32 {
        let h = if body_height_m.is_finite() { body_height_m.max(0.05) } else { 1.0 };
        let l = if body_length_m.is_finite() { body_length_m.max(0.05) } else { 1.0 };
        let raw = (h * l).powf(0.28);
        round3(raw.clamp(0.5, 2.2))
    }

    /// Derives the default intelligence tier of a creature family for action gating,
    /// aligned 1:1 with `FamilyBindings.js` and `Turn24ShowcaseExtensions.js`.
    pub fn family_intelligence_tier(family_id: &str) -> IntelligenceTier {
        let f = normalize_token(family_id);
        if f.is_empty() {
            return IntelligenceTier::Instinct;
        }

        // 1. Explicit instinct overrides (undead, oozes, constructs, spiders, dragonflies)
        if contains_any(
            &f,
            &[
                "dragonfly",
                "slime",
                "ooze",
                "skeleton",
                "zombie",
                "ghoul",
                "wraith",
                "specter",
                "ghost",
                "spider",
                "elemental",
                "golem",
                "construct",
                "living_plate",
                "plate_armor",
                "colossus",
                "mimic",
                "mandrake",
            ],
        ) {
            return IntelligenceTier::Instinct;
        }

        // 2. High-intelligence sapient humanoids, bandits, vampires, dryads, dragonkin, true dragons
        if contains_any(
            &f,
            &[
                "humanoid",
                "human",
                "elf",
                "dwarf",
                "vampire",
                "dryad",
                "dragonkin",
                "dragonborn",
                "bandit",
                "halfling",
                "gnome",
                "tiefling",
                "goliath",
                "aasimar",
                "knight",
                "mage",
                "scholar",
                "villager",
                "merchant",
                "pirate",
                "monk",
                "assassin",
                "cleric",
                "paladin",
                "archer",
                "raider_human",
            ],
        ) || (f.contains("dragon")
            && !f.contains("drake")
            && !f.contains("wyvern")
            && !f.contains("dragonfly"))
        {
            return IntelligenceTier::High;
        }

        // 3. Medium-intelligence tribal/camp sapient creatures (excluding giant wild beasts)
        let is_giant_beast = contains_any(
            &f,
            &[
                "giant_bat",
                "giant_rat",
                "giant_crab",
                "giant_beetle",
                "giant_frog",
                "giant_toad",
                "giant_snail",
                "giant_wasp",
                "giant_ant",
                "giant_bee",
                "giant_moth",
                "giant_snake",
                "giant_serpent",
                "giant_boar",
                "giant_wolf",
                "giant_bear",
                "giant_eagle",
                "giant_owl",
                "giant_fish",
                "giant_turtle",
            ],
        );
        if contains_any(
            &f,
            &[
                "goblin",
                "kobold",
                "orc",
                "boarfolk",
                "lizardfolk",
                "catfolk",
                "werewolf",
                "antfolk",
                "gnoll",
                "ogre",
                "harpy",
                "treant",
                "goatman",
                "troll",
                "minotaur",
                "centaur",
                "satyr",
                "myconid",
                "gargoyle",
                "cyclops",
                "imp",
                "triton",
                "mermaid",
            ],
        ) || (!is_giant_beast && has_word_token(&f, "giant"))
        {
            return IntelligenceTier::Medium;
        }

        // 4. Instinct critters (insects, crustaceans, fish, plants, mollusks)
        if contains_any(
            &f,
            &[
                "arachnid",
                "crab",
                "scorpion",
                "beetle",
                "mantis",
                "wasp",
                "trout",
                "carp",
                "salmon",
                "mackerel",
                "shark",
                "koi",
                "fish",
                "jellyfish",
                "medusa",
                "snail",
                "worm",
                "leech",
                "spore",
                "fungus",
                "plant",
                "vine",
                "insect",
                "moth",
                "butterfly",
                "firefly",
            ],
        ) || has_word_token(&f, "bee")
            || has_word_token(&f, "ant")
        {
            return IntelligenceTier::Instinct;
        }

        // 5. Low-intelligence warm-blooded/avian/amphibian/reptilian beasts & livestock
        if contains_any(
            &f,
            &[
                "wolf",
                "warg",
                "fox",
                "cat",
                "leopard",
                "tiger",
                "lion",
                "lynx",
                "panther",
                "hound",
                "dog",
                "husky",
                "retriever",
                "shepherd",
                "bear",
                "horse",
                "stallion",
                "mare",
                "pony",
                "donkey",
                "burro",
                "camel",
                "mule",
                "deer",
                "stag",
                "elk",
                "moose",
                "boar",
                "pig",
                "goat",
                "sheep",
                "ram",
                "ox",
                "cow",
                "cattle",
                "bull",
                "buffalo",
                "bison",
                "mammoth",
                "elephant",
                "rhino",
                "wyvern",
                "griffin",
                "drake",
                "cockatrice",
                "roc",
                "raven",
                "crow",
                "hawk",
                "falcon",
                "eagle",
                "owl",
                "pigeon",
                "dove",
                "parakeet",
                "duck",
                "goose",
                "hen",
                "rooster",
                "chicken",
                "crane",
                "sparrow",
                "songbird",
                "swan",
                "bird",
                "avian",
                "bat",
                "rat",
                "mouse",
                "hare",
                "rabbit",
                "squirrel",
                "chipmunk",
                "badger",
                "otter",
                "ferret",
                "hedgehog",
                "raccoon",
                "turtle",
                "terrapin",
                "tortoise",
                "frog",
                "toad",
                "lizard",
                "salamander",
                "croc",
                "snake",
                "serpent",
                "whale",
                "dolphin",
                "seal",
                "chimera",
                "behemoth",
                "hydra",
                "strider",
                "featherbeast",
                "mount",
                "beast",
            ],
        ) {
            return IntelligenceTier::Low;
        }

        IntelligenceTier::Instinct
    }

    /// Resolves the biological clade, default morphological dimensions, mass scale,
    /// attack style, anatomical bend polarity, and allowed life/social cues for a family.
    pub fn clade_profile(family_id: &str) -> CladeProfile {
        let f = normalize_token(family_id);
        let tier = Self::family_intelligence_tier(&f);
        let clade = classify_clade(&f);
        let attack_style = resolve_attack_style(&f, clade);
        let (body_height_m, body_length_m) = default_family_dimensions(&f, clade);
        Self::build_clade_profile_with_dimensions(&f, clade, attack_style, tier, body_height_m, body_length_m)
    }

    /// Builds a [`CladeProfile`] using measured skeleton `body_height_m` and `body_length_m`.
    pub fn clade_profile_with_dimensions(
        family_id: &str,
        body_height_m: f32,
        body_length_m: f32,
    ) -> CladeProfile {
        let f = normalize_token(family_id);
        let tier = Self::family_intelligence_tier(&f);
        let clade = classify_clade(&f);
        let attack_style = resolve_attack_style(&f, clade);
        Self::build_clade_profile_with_dimensions(&f, clade, attack_style, tier, body_height_m, body_length_m)
    }

    fn build_clade_profile_with_dimensions(
        norm_family: &str,
        clade: CreatureClade,
        attack_style: AttackStyle,
        intelligence_tier: IntelligenceTier,
        raw_height_m: f32,
        raw_length_m: f32,
    ) -> CladeProfile {
        let body_height_m = if raw_height_m.is_finite() { raw_height_m.max(0.08) } else { 1.0 };
        let body_length_m = if raw_length_m.is_finite() { raw_length_m.max(0.08) } else { 1.0 };
        let mass_scale = Self::compute_mass_scale(body_height_m, body_length_m);
        let (base_w, base_s, base_r, lunge_frac, drop_frac) = attack_style.base_kinematics();

        let windup_sec = round3((base_w * mass_scale).clamp(0.14, 1.85));
        let strike_sec = round3((base_s * mass_scale.powf(0.65)).clamp(0.09, 0.70));
        let recovery_sec = round3((base_r * mass_scale).clamp(0.18, 1.80));
        let clamped_drop_frac = drop_frac.clamp(0.02, 0.16);
        let lunge_m = round3((lunge_frac * body_length_m).clamp(0.02, 2.40));
        let max_windup_drop_m = round3(clamped_drop_frac * body_height_m);
        let breath_hz = round3((0.46 / mass_scale.powf(0.45)).clamp(0.28, 0.55));

        let has_wings = matches!(clade, CreatureClade::AvianGround | CreatureClade::AvianRaptor)
            || contains_any(norm_family, &["wyvern", "dragon", "drake", "griffin", "harpy", "bat", "dragonfly", "moth", "wasp", "butterfly", "bee", "gargoyle"])
            && !norm_family.contains("dragonkin");
        let has_tail = !matches!(clade, CreatureClade::Amphibian | CreatureClade::SlimeEthereal | CreatureClade::Undead | CreatureClade::ArachnidArthropod)
            && !contains_any(norm_family, &["human", "elf", "dwarf", "bandit", "goblin", "orc", "ogre", "troll", "vampire", "dryad", "treant", "bear", "frog", "toad", "crab", "spider"]);
        let has_horns_or_antlers = matches!(clade, CreatureClade::Cervid | CreatureClade::BovidCaprine)
            || contains_any(norm_family, &["goatman", "minotaur", "satyr", "dragon", "dragonkin", "ram", "rhino"]);
        let leg_bend_sign: i8 = match clade {
            CreatureClade::AvianGround | CreatureClade::AvianRaptor => -1,
            _ if contains_any(norm_family, &["werewolf", "satyr", "goatman", "gnoll", "kobold"]) => -1,
            _ => 1,
        };

        let cues_static = clade_life_cues_for(norm_family, clade, intelligence_tier, has_wings, has_tail);
        let life_cues = cues_static.into_iter().map(str::to_string).collect();

        CladeProfile {
            clade,
            attack_style,
            intelligence_tier,
            body_height_m: round3(body_height_m),
            body_length_m: round3(body_length_m),
            mass_scale,
            windup_sec,
            strike_sec,
            recovery_sec,
            lunge_fraction: round3(lunge_frac),
            lunge_m,
            max_windup_drop_frac: round3(clamped_drop_frac),
            max_windup_drop_m,
            breath_hz,
            leg_bend_sign,
            has_wings,
            has_tail,
            has_horns_or_antlers,
            life_cues,
        }
    }

    /// Resolves the family's canonical morphological combat attack cue (e.g., `HornButt` for
    /// cattle, `CanidLungeBite` for wolf, `BeakPeckSpur` for sparrow, `ClubOverhead` for ogre).
    pub fn resolve_clade_attack(family_id: &str, seed: u64) -> ActionCue {
        let profile = Self::clade_profile(family_id);
        Self::resolve_activity(family_id, profile.attack_style.attack_primitive(), seed)
    }

    /// Checks whether a given [`AttackStyle`] is anatomically valid for `family_id`.
    /// Prevents species mismatches such as assigning `BearMaul` (`HeavyStrike`) to horned cattle.
    pub fn is_attack_style_valid_for_family(family_id: &str, style: AttackStyle) -> bool {
        let profile = Self::clade_profile(family_id);
        if profile.attack_style == style {
            return true;
        }
        match profile.clade {
            CreatureClade::TribalHumanoid => matches!(style, AttackStyle::NimbleStab | AttackStyle::ShieldBash),
            CreatureClade::BruteColossus => matches!(style, AttackStyle::ClubOverhead | AttackStyle::ShieldBash),
            CreatureClade::BovidCaprine => matches!(style, AttackStyle::HornButt | AttackStyle::HoofKick),
            CreatureClade::Cervid => matches!(style, AttackStyle::AntlerGore | AttackStyle::HoofKick),
            CreatureClade::AvianRaptor => matches!(style, AttackStyle::RaptorTalonDive | AttackStyle::BeakPeckSpur),
            CreatureClade::ReptileAquatic => matches!(style, AttackStyle::TailWhip | AttackStyle::CanidLungeBite),
            _ => false,
        }
    }

    /// Resolves an activity with strict intelligence-tier and clade/anatomy gating plus
    /// deterministic fallback, mirroring Astra's capability-proof action architecture.
    pub fn resolve_activity_checked(
        family_id: &str,
        activity: &str,
        intelligence_override: Option<IntelligenceTier>,
        seed: u64,
        target_pos: Option<[f32; 3]>,
    ) -> CheckedActionResolution {
        let norm_family = normalize_token(family_id);
        let norm_activity = normalize_token(activity);
        let profile = Self::clade_profile(&norm_family);
        let tier = intelligence_override.unwrap_or(profile.intelligence_tier);

        // 1. Intelligence-tier gates
        let required_tier = match norm_activity.as_str() {
            "dance" | "celebrate_dance" | "bicker_quarrel" | "cackle_taunt" => Some(IntelligenceTier::Medium),
            "tantrum" | "frustrated_stomp" => Some(IntelligenceTier::Low),
            _ => None,
        };

        if let Some(required) = required_tier {
            if tier < required {
                let fallback_act = match norm_activity.as_str() {
                    "dance" | "celebrate_dance" => {
                        if norm_family.contains("slime") || norm_family.contains("snake") || norm_family.contains("serpent") {
                            "coil"
                        } else {
                            "huddle"
                        }
                    }
                    "bicker_quarrel" | "cackle_taunt" => "claim",
                    _ => "startle",
                };
                return CheckedActionResolution {
                    cue: Self::resolve_activity_with_target(&norm_family, fallback_act, seed, target_pos),
                    accepted: false,
                    reject_reason: Some(ActionRejectReason::IneligibleIntelligence {
                        required,
                        actual: tier,
                    }),
                    fallback_applied: true,
                };
            }
        }

        // 2. Clade & anatomy gates for specialized life cues and attack styles
        if let Some((missing_part, fallback_act)) = check_clade_anatomy_gate(&norm_family, &norm_activity, &profile) {
            return CheckedActionResolution {
                cue: Self::resolve_activity_with_target(&norm_family, fallback_act, seed, target_pos),
                accepted: false,
                reject_reason: Some(ActionRejectReason::UnsupportedAnatomy {
                    missing_part: missing_part.to_string(),
                }),
                fallback_applied: true,
            };
        }

        CheckedActionResolution {
            cue: Self::resolve_activity_with_target(&norm_family, &norm_activity, seed, target_pos),
            accepted: true,
            reject_reason: None,
            fallback_applied: false,
        }
    }

    /// Resolves smooth crossfade timing and intermediate bridge action between two primitives
    /// so AI behavior transitions chain naturally instead of hard-snapping.
    pub fn resolve_transition(from_primitive: &str, to_primitive: &str) -> ActionTransitionSpec {
        let from = normalize_token(from_primitive);
        let to = normalize_token(to_primitive);
        if from == to {
            return ActionTransitionSpec {
                blend_sec: 0.12,
                bridge_primitive: None,
                interruptible: true,
            };
        }
        match (from.as_str(), to.as_str()) {
            ("sit" | "settle" | "bask" | "sun_bask" | "relax", "doze") => ActionTransitionSpec {
                blend_sec: 0.38,
                bridge_primitive: None,
                interruptible: true,
            },
            ("doze", "sleep") => ActionTransitionSpec {
                blend_sec: 0.52,
                bridge_primitive: None,
                interruptible: true,
            },
            ("idle" | "chew" | "ruminate" | "ruminate_cud" | "sip" | "root" | "forage" | "scan", "sleep") => ActionTransitionSpec {
                blend_sec: 0.45,
                bridge_primitive: Some("doze"),
                interruptible: true,
            },
            ("sleep" | "doze" | "lie_down", "flee_panic" | "gallop" | "brace") => ActionTransitionSpec {
                blend_sec: 0.18,
                bridge_primitive: Some("wake"),
                interruptible: false,
            },
            ("sleep" | "doze" | "lie_down", "walk" | "trot" | "scan" | "patrol" | "dance" | "preen") => ActionTransitionSpec {
                blend_sec: 0.40,
                bridge_primitive: Some("wake"),
                interruptible: true,
            },
            ("scan" | "look" | "forage" | "root" | "huddle" | "dance" | "preen" | "ruminate_cud", "flee_panic") => ActionTransitionSpec {
                blend_sec: 0.16,
                bridge_primitive: Some("startle"),
                interruptible: false,
            },
            ("quarrel" | "bicker_quarrel" | "refuse" | "claim", "tantrum") => ActionTransitionSpec {
                blend_sec: 0.20,
                bridge_primitive: None,
                interruptible: true,
            },
            ("tantrum" | "hiss_arch_back" | "chest_beat_roar", "flee_panic") => ActionTransitionSpec {
                blend_sec: 0.15,
                bridge_primitive: None,
                interruptible: false,
            },
            _ => ActionTransitionSpec {
                blend_sec: 0.25,
                bridge_primitive: None,
                interruptible: true,
            },
        }
    }

    /// Deterministically evaluates procedural blinking, nocturnal pupil dilation, mood tinting,
    /// and wet cornea specular catchlight for a creature family at `time_sec`.
    pub fn sample_eye_state(
        family_id: &str,
        primitive: &str,
        ambient_light_01: f32,
        alertness_01: f32,
        time_sec: f32,
        seed: u64,
    ) -> EyeState {
        let f = normalize_token(family_id);
        let p = normalize_token(primitive);
        let light = if ambient_light_01.is_finite() { ambient_light_01.clamp(0.0, 1.0) } else { 0.7 };
        let alert = if alertness_01.is_finite() { alertness_01.clamp(0.0, 1.0) } else { 0.2 };
        let t = if time_sec.is_finite() && time_sec >= 0.0 { time_sec } else { 0.0 };

        let pupil_shape = if contains_any(
            &f,
            &[
                "slime",
                "ooze",
                "skeleton",
                "zombie",
                "ghoul",
                "wraith",
                "specter",
                "golem",
                "living_plate",
                "plate_armor",
                "elemental",
            ],
        ) {
            PupilShape::GlowingCore
        } else if contains_any(
            &f,
            &[
                "goat",
                "sheep",
                "cattle",
                "deer",
                "stag",
                "moose",
                "horse",
                "pony",
                "donkey",
                "burro",
                "camel",
                "cow",
                "bull",
                "buffalo",
                "bison",
            ],
        ) || has_any_word(&f, &["ram", "ox", "elk"])
        {
            PupilShape::HorizontalRect
        } else if contains_any(
            &f,
            &[
                "leopard",
                "tiger",
                "lynx",
                "panther",
                "lizard",
                "wyvern",
                "drake",
                "snake",
                "serpent",
                "vampire",
                "cockatrice",
                "salamander",
                "croc",
            ],
        ) || has_any_word(&f, &["cat", "fox"])
            || (f.contains("dragon") && !f.contains("dragonfly"))
        {
            PupilShape::VerticalSlit
        } else {
            PupilShape::Round
        };

        let is_nocturnal_species = contains_any(
            &f,
            &[
                "leopard",
                "lynx",
                "panther",
                "wolf",
                "warg",
                "werewolf",
                "vampire",
                "giantbat",
                "spider",
            ],
        ) || has_any_word(&f, &["cat", "fox", "bat", "owl"]);

        // Deterministic per-individual blink cycle (~3.4s to 5.2s period, 0.14s blink pulse).
        let period = 3.4 + ((seed % 19) as f32) * 0.1;
        let phase_offset = ((seed.wrapping_mul(2654435761) & 0xff) as f32 / 255.0) * period;
        let cycle_pos = (t + phase_offset) % period;
        let natural_blink = if pupil_shape == PupilShape::GlowingCore {
            0.0
        } else if cycle_pos < 0.07 {
            cycle_pos / 0.07
        } else if cycle_pos < 0.14 {
            1.0 - (cycle_pos - 0.07) / 0.07
        } else {
            0.0
        };

        let is_sleep = p == "sleep" || p == "deep_sleep";
        let is_doze = p == "doze" || p == "nod_off";
        let is_hostile = p == "tantrum"
            || p == "roar"
            || p == "quarrel"
            || p == "bicker_quarrel"
            || p == "hiss_arch_back"
            || p == "bipedal_stand_roar"
            || p == "chest_beat_roar"
            || p == "claim"
            || p.starts_with("attack")
            || p == "charge"
            || p == "brace";
        let is_fear = p == "flee_panic" || p == "startle";

        let blink_closed = if is_sleep {
            1.0
        } else if is_doze {
            (0.62 + 0.25 * (t * 0.9).sin().abs()).clamp(0.55, 0.92).max(natural_blink)
        } else {
            natural_blink.clamp(0.0, 1.0)
        };

        let darkness = 1.0 - light;
        let base_dilation = if is_nocturnal_species {
            0.34 + 0.62 * darkness
        } else {
            0.38 + 0.42 * darkness
        };

        let (mood, pupil_dilation, iris_tint_rgb, base_night_glow) = if is_sleep {
            (EyeMood::Sleeping, 0.28, [0.42, 0.46, 0.50], 0.0)
        } else if is_doze {
            (EyeMood::Drowsy, (base_dilation * 0.80).clamp(0.25, 0.75), [0.58, 0.60, 0.56], 0.0)
        } else if is_hostile {
            let glow = if is_nocturnal_species || darkness > 0.55 { 0.42 + 0.35 * darkness } else { 0.18 };
            (EyeMood::HostileCrimson, (base_dilation + 0.18).clamp(0.45, 0.98), [0.96, 0.22, 0.14], glow)
        } else if is_fear {
            (EyeMood::FearConstricted, 0.24, [0.92, 0.86, 0.52], 0.08 * darkness)
        } else if darkness > 0.60 {
            let glow = if is_nocturnal_species {
                0.55 * ((darkness - 0.50) * 2.0).clamp(0.0, 1.0)
            } else if pupil_shape == PupilShape::GlowingCore {
                0.70
            } else {
                0.10 * darkness
            };
            let tint = if f.contains("vampire") || f.contains("werewolf") || f.contains("warg") {
                [0.94, 0.24, 0.18]
            } else if is_nocturnal_species {
                [0.92, 0.76, 0.28]
            } else {
                [0.72, 0.80, 0.86]
            };
            (EyeMood::Nocturnal, base_dilation.clamp(0.55, 0.96), tint, glow)
        } else if alert > 0.65 {
            (EyeMood::Alert, (base_dilation + 0.10).clamp(0.35, 0.88), [0.95, 0.72, 0.24], 0.08)
        } else {
            (EyeMood::Calm, base_dilation.clamp(0.28, 0.82), [0.80, 0.84, 0.82], 0.0)
        };

        let open_factor = (1.0 - blink_closed).clamp(0.0, 1.0);
        EyeState {
            pupil_shape,
            mood,
            blink_closed: round3(blink_closed),
            pupil_dilation: round3(pupil_dilation),
            iris_tint_rgb,
            catchlight_gain: round3(0.92 * open_factor),
            night_glow: round3(base_night_glow * open_factor),
        }
    }

    /// Resolves a `(family_id, activity, seed)` tuple into a deterministic [`ActionCue`].
    /// Never collapses emergent primitives or ecological activities back to `idle` or `walk`,
    /// and resolves 100% (127/127) of `ActivityMatrix` activities without leaking to `Additive`.
    pub fn resolve_activity(family_id: &str, activity: &str, seed: u64) -> ActionCue {
        Self::resolve_activity_with_target(family_id, activity, seed, None)
    }

    /// Same as [`Self::resolve_activity`] with an optional world-space `target_pos`.
    pub fn resolve_activity_with_target(
        family_id: &str,
        activity: &str,
        seed: u64,
        target_pos: Option<[f32; 3]>,
    ) -> ActionCue {
        let norm_family = normalize_token(family_id);
        let norm_activity = normalize_token(activity);
        let variant_seed = mix_seed(seed, &norm_family, &norm_activity);

        if let Some(spec) = lookup_primitive(&norm_activity, &norm_family) {
            let channel = apply_family_channel_override(&norm_family, spec.primitive, spec.channel);
            let intensity = modulate_intensity(spec.intensity, variant_seed);
            return ActionCue {
                primitive: spec.primitive.to_string(),
                channel,
                intensity,
                target_pos,
                loop_mode: spec.loop_mode.to_string(),
                variant_seed,
            };
        }

        // Preserve any custom/unlisted activity token as an emergent additive primitive
        // instead of collapsing to "idle" or "walk".
        let primitive = if norm_activity.is_empty() || norm_activity == "idle" || norm_activity == "walk" {
            "scan".to_string()
        } else {
            norm_activity
        };

        ActionCue {
            primitive,
            channel: ActionChannel::Additive,
            intensity: modulate_intensity(0.6, variant_seed),
            target_pos,
            loop_mode: "once".to_string(),
            variant_seed,
        }
    }
}

fn classify_clade(f: &str) -> CreatureClade {
    if contains_any(
        f,
        &[
            "dragonfly",
            "spider",
            "arachnid",
            "crab",
            "scorpion",
            "beetle",
            "mantis",
            "wasp",
            "insect",
            "moth",
            "butterfly",
            "firefly",
        ],
    ) || has_any_word(f, &["bee", "ant"])
    {
        CreatureClade::ArachnidArthropod
    } else if contains_any(
        f,
        &["slime", "ooze", "ghost", "wraith", "specter", "elemental", "jellyfish", "medusa"],
    ) {
        CreatureClade::SlimeEthereal
    } else if contains_any(
        f,
        &["skeleton", "zombie", "ghoul", "living_plate", "plate_armor", "mimic"],
    ) {
        CreatureClade::Undead
    } else if contains_any(
        f,
        &[
            "ogre",
            "troll",
            "boarfolk",
            "minotaur",
            "cyclops",
            "treant",
            "golem",
            "colossus",
            "behemoth",
        ],
    ) || has_word_token(f, "orc")
        || (has_word_token(f, "giant")
            && !contains_any(
                f,
                &[
                    "giant_bat",
                    "giant_rat",
                    "giant_spider",
                    "giant_crab",
                    "giant_frog",
                    "giant_toad",
                ],
            ))
    {
        CreatureClade::BruteColossus
    } else if contains_any(
        f,
        &[
            "goblin",
            "kobold",
            "antfolk",
            "gnoll",
            "catfolk",
            "lizardfolk",
            "goatman",
            "satyr",
            "werewolf",
            "myconid",
            "gargoyle",
            "bandit",
            "humanoid",
            "human",
            "elf",
            "dwarf",
            "vampire",
            "dryad",
            "dragonkin",
            "dragonborn",
            "halfling",
            "gnome",
            "tiefling",
            "goliath",
            "aasimar",
            "knight",
            "mage",
            "scholar",
            "villager",
            "merchant",
            "pirate",
            "monk",
            "assassin",
            "cleric",
            "paladin",
            "archer",
            "triton",
            "mermaid",
            "mandrake",
        ],
    ) || has_word_token(f, "imp")
    {
        CreatureClade::TribalHumanoid
    } else if contains_any(f, &["frog", "toad", "salamander"]) {
        CreatureClade::Amphibian
    } else if contains_any(
        f,
        &[
            "eagle",
            "hawk",
            "falcon",
            "griffin",
            "harpy",
            "wyvern",
            "drake",
            "cockatrice",
            "giantbat",
        ],
    ) || has_any_word(f, &["owl", "roc", "bat"])
    {
        CreatureClade::AvianRaptor
    } else if contains_any(
        f,
        &[
            "sparrow",
            "chicken",
            "rooster",
            "duck",
            "goose",
            "pigeon",
            "dove",
            "parakeet",
            "swan",
            "crane",
            "crow",
            "raven",
            "songbird",
            "bird",
            "avian",
            "strider",
            "featherbeast",
        ],
    ) || has_word_token(f, "hen")
    {
        CreatureClade::AvianGround
    } else if contains_any(f, &["bear", "strigibear"]) {
        CreatureClade::Ursine
    } else if contains_any(
        f,
        &["wolf", "warg", "hound", "husky", "retriever", "shepherd", "coyote", "jackal"],
    ) || has_any_word(f, &["fox", "dog"])
    {
        CreatureClade::Canid
    } else if contains_any(
        f,
        &["cattle", "buffalo", "bison", "sheep", "goat", "mammoth", "elephant", "rhino"],
    ) || has_any_word(f, &["cow", "ox", "bull", "ram"])
    {
        CreatureClade::BovidCaprine
    } else if contains_any(f, &["leopard", "tiger", "lion", "lynx", "panther"])
        || has_word_token(f, "cat")
    {
        CreatureClade::Feline
    } else if contains_any(f, &["deer", "stag", "moose"]) || has_word_token(f, "elk") {
        CreatureClade::Cervid
    } else if contains_any(
        f,
        &["horse", "stallion", "mare", "pony", "donkey", "burro", "mule", "camel", "centaur"],
    ) {
        CreatureClade::Equine
    } else if contains_any(f, &["boar", "piglet"]) || has_word_token(f, "pig") {
        CreatureClade::Suine
    } else if contains_any(
        f,
        &[
            "hare",
            "rabbit",
            "mouse",
            "squirrel",
            "chipmunk",
            "badger",
            "otter",
            "ferret",
            "hedgehog",
            "raccoon",
        ],
    ) || has_word_token(f, "rat")
    {
        CreatureClade::SmallMammal
    } else if contains_any(
        f,
        &[
            "dragon",
            "snake",
            "serpent",
            "lizard",
            "croc",
            "turtle",
            "terrapin",
            "tortoise",
            "fish",
            "trout",
            "carp",
            "salmon",
            "shark",
            "koi",
            "mackerel",
            "whale",
            "dolphin",
            "seal",
            "hydra",
            "chimera",
            "plant",
            "vine",
        ],
    ) {
        CreatureClade::ReptileAquatic
    } else {
        CreatureClade::SmallMammal
    }
}

fn resolve_attack_style(f: &str, clade: CreatureClade) -> AttackStyle {
    match clade {
        CreatureClade::Canid => AttackStyle::CanidLungeBite,
        CreatureClade::Feline => AttackStyle::FelinePounceRake,
        CreatureClade::Ursine => AttackStyle::BearMaul,
        CreatureClade::Cervid => AttackStyle::AntlerGore,
        CreatureClade::Equine => AttackStyle::HoofKick,
        CreatureClade::BovidCaprine => AttackStyle::HornButt,
        CreatureClade::Suine => AttackStyle::TuskGore,
        CreatureClade::SmallMammal => AttackStyle::NimbleStab,
        CreatureClade::AvianGround => AttackStyle::BeakPeckSpur,
        CreatureClade::AvianRaptor => AttackStyle::RaptorTalonDive,
        CreatureClade::ReptileAquatic => AttackStyle::TailWhip,
        CreatureClade::Amphibian => AttackStyle::TongueSnap,
        CreatureClade::ArachnidArthropod => AttackStyle::SpiderFangStab,
        CreatureClade::SlimeEthereal => AttackStyle::SlimeBodySlam,
        CreatureClade::Undead => {
            if f.contains("zombie") || f.contains("ghoul") {
                AttackStyle::ClubOverhead
            } else {
                AttackStyle::ShieldBash
            }
        }
        CreatureClade::TribalHumanoid => {
            if contains_any(
                f,
                &[
                    "human",
                    "elf",
                    "dwarf",
                    "bandit",
                    "vampire",
                    "dryad",
                    "dragonkin",
                    "knight",
                    "paladin",
                    "cleric",
                ],
            ) {
                AttackStyle::ShieldBash
            } else {
                AttackStyle::NimbleStab
            }
        }
        CreatureClade::BruteColossus => AttackStyle::ClubOverhead,
    }
}

fn default_family_dimensions(f: &str, clade: CreatureClade) -> (f32, f32) {
    if f.contains("frog") || f.contains("toad") {
        return (0.12, 0.16);
    }
    if f.contains("sparrow") || f.contains("songbird") || f.contains("parakeet") {
        return (0.21, 0.28);
    }
    if f.contains("chicken") || f.contains("hen") || f.contains("rooster") || f.contains("duck") {
        return (0.44, 0.62);
    }
    if f.contains("crane") || f.contains("swan") || f.contains("goose") {
        return (1.28, 0.90);
    }
    if f.contains("goblin") || f.contains("kobold") || f.contains("imp") {
        return (1.05, 0.55);
    }
    if f.contains("ogre") || f.contains("troll") || f.contains("cyclops") || f.contains("colossus") {
        return (3.20, 1.75);
    }
    if f.contains("orc") || f.contains("boarfolk") || f.contains("minotaur") || f.contains("treant") || f.contains("golem") {
        return (2.25, 1.15);
    }
    if f.contains("dragon") && !f.contains("dragonkin") && !f.contains("dragonfly") {
        return (4.20, 7.50);
    }
    if f.contains("whale") {
        return (4.50, 16.0);
    }
    match clade {
        CreatureClade::Canid => (0.92, 1.65),
        CreatureClade::Feline => (0.42, 0.78),
        CreatureClade::Ursine => (1.55, 2.35),
        CreatureClade::Cervid => (1.62, 1.55),
        CreatureClade::Equine => (1.72, 2.30),
        CreatureClade::BovidCaprine => (1.38, 2.20),
        CreatureClade::Suine => (0.88, 1.50),
        CreatureClade::SmallMammal => (0.32, 0.48),
        CreatureClade::AvianGround => (0.42, 0.58),
        CreatureClade::AvianRaptor => (1.35, 1.85),
        CreatureClade::ReptileAquatic => (0.75, 1.80),
        CreatureClade::Amphibian => (0.14, 0.18),
        CreatureClade::ArachnidArthropod => (0.62, 1.15),
        CreatureClade::SlimeEthereal => (0.78, 0.85),
        CreatureClade::Undead => (1.76, 0.65),
        CreatureClade::TribalHumanoid => (1.72, 0.65),
        CreatureClade::BruteColossus => (2.85, 1.55),
    }
}

fn clade_life_cues_for(
    f: &str,
    clade: CreatureClade,
    tier: IntelligenceTier,
    has_wings: bool,
    has_tail: bool,
) -> Vec<&'static str> {
    let mut cues: Vec<&'static str> = Vec::with_capacity(8);
    match clade {
        CreatureClade::Canid => {
            cues.extend_from_slice(&["pack_howl", "play_bow", "paw_lick_groom", "tail_swish"]);
        }
        CreatureClade::Feline => {
            cues.extend_from_slice(&["hiss_arch_back", "paw_lick_groom", "sun_bask", "tail_swish"]);
        }
        CreatureClade::Ursine => {
            cues.extend_from_slice(&["bipedal_stand_roar", "paw_lick_groom"]);
        }
        CreatureClade::Cervid => {
            cues.extend_from_slice(&["antler_display", "ruminate_cud", "hoof_paw_ground", "tail_swish"]);
        }
        CreatureClade::Equine => {
            cues.extend_from_slice(&["hoof_paw_ground", "dust_bathe", "tail_swish"]);
        }
        CreatureClade::BovidCaprine => {
            cues.extend_from_slice(&["ruminate_cud", "hoof_paw_ground", "tail_swish"]);
        }
        CreatureClade::Suine => {
            cues.extend_from_slice(&["snout_root_soil", "dust_bathe", "hoof_paw_ground"]);
        }
        CreatureClade::SmallMammal => {
            cues.extend_from_slice(&["paw_lick_groom", "dust_bathe", "sun_bask"]);
        }
        CreatureClade::AvianGround => {
            cues.extend_from_slice(&["preen", "rooster_crow", "dust_bathe"]);
        }
        CreatureClade::AvianRaptor => {
            cues.push("preen");
            if f.contains("harpy") {
                cues.push("cackle_taunt");
            } else {
                cues.push("sun_bask");
            }
        }
        CreatureClade::ReptileAquatic => {
            cues.extend_from_slice(&["sun_bask", "tail_swish"]);
        }
        CreatureClade::Amphibian => {
            cues.extend_from_slice(&["throat_sac_croak", "sun_bask"]);
        }
        CreatureClade::ArachnidArthropod => {
            if f.contains("spider") || f.contains("arachnid") {
                cues.push("web_weave");
            }
        }
        CreatureClade::SlimeEthereal => {}
        CreatureClade::Undead => {
            cues.push("bone_rattle_idle");
        }
        CreatureClade::TribalHumanoid => {
            cues.extend_from_slice(&["bicker_quarrel", "cackle_taunt"]);
            if f.contains("werewolf") {
                cues.push("pack_howl");
            }
            if f.contains("lizardfolk") || f.contains("dragonkin") {
                cues.push("sun_bask");
            }
        }
        CreatureClade::BruteColossus => {
            cues.extend_from_slice(&["chest_beat_roar", "bicker_quarrel"]);
        }
    }

    if has_wings && !cues.contains(&"preen") {
        cues.push("preen");
    }
    if has_tail && !cues.contains(&"tail_swish") {
        cues.push("tail_swish");
    }

    cues.push("doze");
    cues.push("sleep");
    cues.push("flee_panic");
    if tier >= IntelligenceTier::Low {
        cues.push("tantrum");
    }
    if tier >= IntelligenceTier::Medium {
        cues.push("dance");
    }
    cues
}

fn check_clade_anatomy_gate(
    norm_family: &str,
    norm_activity: &str,
    profile: &CladeProfile,
) -> Option<(&'static str, &'static str)> {
    match norm_activity {
        "preen" if !profile.has_wings => Some(("wings", "groom")),
        "rooster_crow" if profile.clade != CreatureClade::AvianGround => Some(("avian_syrinx", "horn")),
        "play_bow" if profile.clade != CreatureClade::Canid => Some(("canid_stance", "nod")),
        "pack_howl" if profile.clade != CreatureClade::Canid && !norm_family.contains("werewolf") => {
            Some(("canid_howl_muzzle", "horn"))
        }
        "hiss_arch_back" if profile.clade != CreatureClade::Feline => Some(("feline_spine", "brace")),
        "ruminate_cud"
            if !matches!(profile.clade, CreatureClade::BovidCaprine | CreatureClade::Cervid) =>
        {
            Some(("ruminant_jaw", "chew"))
        }
        "snout_root_soil" if profile.clade != CreatureClade::Suine => Some(("rooting_snout", "sniff")),
        "dust_bathe"
            if !matches!(
                profile.clade,
                CreatureClade::AvianGround
                    | CreatureClade::Suine
                    | CreatureClade::Equine
                    | CreatureClade::SmallMammal
            ) =>
        {
            Some(("dust_bath_hide", "settle"))
        }
        "bipedal_stand_roar" if profile.clade != CreatureClade::Ursine => {
            Some(("ursine_bipedal_stance", "brace"))
        }
        "antler_display" if profile.clade != CreatureClade::Cervid => Some(("antlers", "claim")),
        "throat_sac_croak" if profile.clade != CreatureClade::Amphibian => {
            Some(("vocal_throat_sac", "speak"))
        }
        "web_weave"
            if profile.clade != CreatureClade::ArachnidArthropod
                || (!norm_family.contains("spider") && !norm_family.contains("arachnid")) =>
        {
            Some(("spinnerets", "check"))
        }
        "bone_rattle_idle" if profile.clade != CreatureClade::Undead => {
            Some(("skeletal_frame", "scan"))
        }
        "chest_beat_roar" if profile.clade != CreatureClade::BruteColossus => {
            Some(("colossal_thorax", "claim"))
        }
        "tail_swish" if !profile.has_tail => Some(("tail", "relax")),
        "paw_lick_groom"
            if !matches!(
                profile.clade,
                CreatureClade::Feline
                    | CreatureClade::Canid
                    | CreatureClade::Ursine
                    | CreatureClade::SmallMammal
            ) =>
        {
            Some(("grooming_paws", "groom"))
        }
        "hoof_paw_ground"
            if !matches!(
                profile.clade,
                CreatureClade::Cervid
                    | CreatureClade::Equine
                    | CreatureClade::BovidCaprine
                    | CreatureClade::Suine
            ) =>
        {
            Some(("hooves", "brace"))
        }
        "attack_bear_maul" if profile.clade != CreatureClade::Ursine => {
            Some(("ursine_maul_paws", profile.attack_style.attack_primitive()))
        }
        "attack_antler_gore" if profile.clade != CreatureClade::Cervid => {
            Some(("antlers", profile.attack_style.attack_primitive()))
        }
        "attack_horn_butt" if !profile.has_horns_or_antlers => {
            Some(("horns", profile.attack_style.attack_primitive()))
        }
        "attack_hoof_kick"
            if !matches!(
                profile.clade,
                CreatureClade::Equine | CreatureClade::Cervid | CreatureClade::BovidCaprine
            ) =>
        {
            Some(("hooves", profile.attack_style.attack_primitive()))
        }
        "attack_tusk_gore" if profile.clade != CreatureClade::Suine && !norm_family.contains("boar") => {
            Some(("tusks", profile.attack_style.attack_primitive()))
        }
        "attack_raptor_talon_dive" if !profile.has_wings => {
            Some(("wings_and_talons", profile.attack_style.attack_primitive()))
        }
        "attack_tongue_snap" if profile.clade != CreatureClade::Amphibian => {
            Some(("projectile_tongue", profile.attack_style.attack_primitive()))
        }
        _ => None,
    }
}

fn lookup_primitive(key: &str, family_id: &str) -> Option<PrimitiveSpec> {
    let spec = match key {
        // 14 social / perception / watch primitives
        "look" => PrimitiveSpec { primitive: "look", channel: ActionChannel::HeadLook, intensity: 0.65, loop_mode: "hold" },
        "scan" => PrimitiveSpec { primitive: "scan", channel: ActionChannel::HeadLook, intensity: 0.70, loop_mode: "loop" },
        "listen" => PrimitiveSpec { primitive: "listen", channel: ActionChannel::Ear, intensity: 0.75, loop_mode: "hold" },
        "sniff" => PrimitiveSpec { primitive: "sniff", channel: ActionChannel::HeadLook, intensity: 0.72, loop_mode: "once" },
        "speak" => PrimitiveSpec { primitive: "speak", channel: ActionChannel::Jaw, intensity: 0.70, loop_mode: "loop" },
        "nod" => PrimitiveSpec { primitive: "nod", channel: ActionChannel::Social, intensity: 0.65, loop_mode: "once" },
        "offer" => PrimitiveSpec { primitive: "offer", channel: ActionChannel::UpperBody, intensity: 0.72, loop_mode: "once" },
        "claim" => PrimitiveSpec { primitive: "claim", channel: ActionChannel::Social, intensity: 0.85, loop_mode: "hold" },
        "yield" => PrimitiveSpec { primitive: "yield", channel: ActionChannel::Posture, intensity: 0.60, loop_mode: "hold" },
        "signal" => PrimitiveSpec { primitive: "signal", channel: ActionChannel::Social, intensity: 0.80, loop_mode: "once" },
        "horn" => PrimitiveSpec { primitive: "horn", channel: ActionChannel::UpperBody, intensity: 0.92, loop_mode: "once" },
        "check" => PrimitiveSpec { primitive: "check", channel: ActionChannel::UpperBody, intensity: 0.62, loop_mode: "loop" },
        "parley" => PrimitiveSpec { primitive: "parley", channel: ActionChannel::Social, intensity: 0.75, loop_mode: "hold" },
        "glance" => PrimitiveSpec { primitive: "glance", channel: ActionChannel::HeadLook, intensity: 0.55, loop_mode: "once" },

        // 27 habit / forage / rest / group / special primitives (0 leaking to generic Additive)
        "sip" => PrimitiveSpec { primitive: "sip", channel: ActionChannel::Forage, intensity: 0.65, loop_mode: "loop" },
        "chew" => PrimitiveSpec { primitive: "chew", channel: ActionChannel::Jaw, intensity: 0.68, loop_mode: "loop" },
        "ruminate" => PrimitiveSpec { primitive: "ruminate", channel: ActionChannel::Jaw, intensity: 0.50, loop_mode: "loop" },
        "peck" => PrimitiveSpec { primitive: "peck", channel: ActionChannel::Forage, intensity: 0.78, loop_mode: "once" },
        "root" => PrimitiveSpec { primitive: "root", channel: ActionChannel::Forage, intensity: 0.76, loop_mode: "loop" },
        "wake" => PrimitiveSpec { primitive: "wake", channel: ActionChannel::Posture, intensity: 0.70, loop_mode: "once" },
        "settle" => PrimitiveSpec { primitive: "settle", channel: ActionChannel::Posture, intensity: 0.55, loop_mode: "hold" },
        "bask" => PrimitiveSpec { primitive: "bask", channel: ActionChannel::Environment, intensity: 0.50, loop_mode: "loop" },
        "groom" => PrimitiveSpec { primitive: "groom", channel: ActionChannel::Posture, intensity: 0.64, loop_mode: "loop" },
        "scratch" => PrimitiveSpec { primitive: "scratch", channel: ActionChannel::UpperBody, intensity: 0.72, loop_mode: "once" },
        "startle" => PrimitiveSpec { primitive: "startle", channel: ActionChannel::FullBody, intensity: 0.95, loop_mode: "once" },
        "relax" => PrimitiveSpec { primitive: "relax", channel: ActionChannel::Posture, intensity: 0.45, loop_mode: "hold" },
        "brace" => PrimitiveSpec { primitive: "brace", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "hold" },
        "huddle" => PrimitiveSpec { primitive: "huddle", channel: ActionChannel::Social, intensity: 0.68, loop_mode: "loop" },
        "pull" => PrimitiveSpec { primitive: "pull", channel: ActionChannel::FullBody, intensity: 0.85, loop_mode: "loop" },
        "unload" => PrimitiveSpec { primitive: "unload", channel: ActionChannel::UpperBody, intensity: 0.74, loop_mode: "once" },
        "refuse" => PrimitiveSpec { primitive: "refuse", channel: ActionChannel::Social, intensity: 0.78, loop_mode: "once" },
        "nest" => PrimitiveSpec { primitive: "nest", channel: ActionChannel::Posture, intensity: 0.58, loop_mode: "hold" },
        "hop" => PrimitiveSpec { primitive: "hop", channel: ActionChannel::Locomotion, intensity: 0.82, loop_mode: "once" },
        "dig" => PrimitiveSpec { primitive: "dig", channel: ActionChannel::Forage, intensity: 0.84, loop_mode: "loop" },
        "shed" => PrimitiveSpec { primitive: "shed", channel: ActionChannel::FullBody, intensity: 0.80, loop_mode: "once" },
        "weave" => PrimitiveSpec { primitive: "weave", channel: ActionChannel::Environment, intensity: 0.74, loop_mode: "loop" },
        "hang" => PrimitiveSpec { primitive: "hang", channel: ActionChannel::Posture, intensity: 0.62, loop_mode: "hold" },
        "fan" => PrimitiveSpec { primitive: "fan", channel: ActionChannel::Wing, intensity: 0.76, loop_mode: "loop" },
        "coil" => PrimitiveSpec { primitive: "coil", channel: ActionChannel::Tail, intensity: 0.72, loop_mode: "hold" },
        "drift" => PrimitiveSpec { primitive: "drift", channel: ActionChannel::Locomotion, intensity: 0.52, loop_mode: "loop" },
        "turn" => PrimitiveSpec { primitive: "turn", channel: ActionChannel::Locomotion, intensity: 0.66, loop_mode: "once" },

        // 2 equipment primitives
        "draw_bow" | "bow_draw" => PrimitiveSpec { primitive: "draw_bow", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "hold" },
        "guard_shield" | "shield_guard" => PrimitiveSpec { primitive: "guard_shield", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "hold" },

        // WP-AC11: 14 humanoid/semi-humanoid weapon x physical/magic/hybrid combat sets
        "unarmed" | "combat_unarmed" => PrimitiveSpec { primitive: "combat_unarmed", channel: ActionChannel::Combat, intensity: 0.86, loop_mode: "once" },
        "1h_sword" | "combat_1h_sword" => PrimitiveSpec { primitive: "combat_1h_sword", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "sword_shield" | "combat_sword_shield" | "shield_bash" => PrimitiveSpec { primitive: "combat_sword_shield", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "2h_greatsword" | "2h_cleave" | "combat_2h_greatsword" => PrimitiveSpec { primitive: "combat_2h_greatsword", channel: ActionChannel::Combat, intensity: 0.96, loop_mode: "once" },
        "2h_hammer" | "combat_2h_hammer" => PrimitiveSpec { primitive: "combat_2h_hammer", channel: ActionChannel::Combat, intensity: 0.98, loop_mode: "once" },
        "polearm_spear" | "combat_polearm_spear" => PrimitiveSpec { primitive: "combat_polearm_spear", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "1h_axe" | "combat_1h_axe" => PrimitiveSpec { primitive: "combat_1h_axe", channel: ActionChannel::Combat, intensity: 0.93, loop_mode: "once" },
        "dagger_dual" | "combat_dagger_dual" => PrimitiveSpec { primitive: "combat_dagger_dual", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "once" },
        "bow_ranged" | "combat_bow_ranged" => PrimitiveSpec { primitive: "combat_bow_ranged", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "magic_staff" | "magic_staff_channel" | "combat_magic_staff" => PrimitiveSpec { primitive: "combat_magic_staff", channel: ActionChannel::Combat, intensity: 0.94, loop_mode: "once" },
        "staff_melee" | "staff_bonk" | "combat_staff_melee" => PrimitiveSpec { primitive: "combat_staff_melee", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "once" },
        "magic_wand" | "magic_wand_flick" | "combat_magic_wand" => PrimitiveSpec { primitive: "combat_magic_wand", channel: ActionChannel::Combat, intensity: 0.86, loop_mode: "once" },
        "magic_hands" | "magic_hands_chant" | "combat_magic_hands" => PrimitiveSpec { primitive: "combat_magic_hands", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "hybrid_spellsword" | "spellsword" | "combat_hybrid_spellsword" => PrimitiveSpec { primitive: "combat_hybrid_spellsword", channel: ActionChannel::Combat, intensity: 0.94, loop_mode: "once" },

        // 6 conditional posture/locomotion primitives
        "trot" => PrimitiveSpec { primitive: "trot", channel: ActionChannel::Locomotion, intensity: 0.70, loop_mode: "loop" },
        "gallop" => PrimitiveSpec { primitive: "gallop", channel: ActionChannel::Locomotion, intensity: 0.95, loop_mode: "loop" },
        "crouch" => PrimitiveSpec { primitive: "crouch", channel: ActionChannel::Posture, intensity: 0.68, loop_mode: "hold" },
        "sit" => PrimitiveSpec { primitive: "sit", channel: ActionChannel::Posture, intensity: 0.45, loop_mode: "hold" },
        "lie_down" => PrimitiveSpec { primitive: "lie_down", channel: ActionChannel::Posture, intensity: 0.40, loop_mode: "hold" },
        "preen" => PrimitiveSpec { primitive: "preen", channel: ActionChannel::Wing, intensity: 0.66, loop_mode: "loop" },

        // 5 extended emergent life / emotion / culture primitives
        "doze" | "nod_off" => PrimitiveSpec { primitive: "doze", channel: ActionChannel::Posture, intensity: 0.36, loop_mode: "loop" },
        "sleep" | "deep_sleep" => PrimitiveSpec { primitive: "sleep", channel: ActionChannel::FullBody, intensity: 0.25, loop_mode: "loop" },
        "dance" | "celebrate_dance" => PrimitiveSpec { primitive: "dance", channel: ActionChannel::Social, intensity: 0.86, loop_mode: "loop" },
        "tantrum" | "frustrated_stomp" => PrimitiveSpec { primitive: "tantrum", channel: ActionChannel::Social, intensity: 0.94, loop_mode: "once" },
        "flee_panic" | "rout" => PrimitiveSpec { primitive: "flee_panic", channel: ActionChannel::Locomotion, intensity: 0.98, loop_mode: "loop" },

        // 20 additional 17-clade life & social cues
        "play_bow" => PrimitiveSpec { primitive: "play_bow", channel: ActionChannel::Social, intensity: 0.78, loop_mode: "loop" },
        "hiss_arch_back" => PrimitiveSpec { primitive: "hiss_arch_back", channel: ActionChannel::Posture, intensity: 0.88, loop_mode: "hold" },
        "rooster_crow" => PrimitiveSpec { primitive: "rooster_crow", channel: ActionChannel::Jaw, intensity: 0.90, loop_mode: "once" },
        "pack_howl" => PrimitiveSpec { primitive: "pack_howl", channel: ActionChannel::Jaw, intensity: 0.92, loop_mode: "once" },
        "ruminate_cud" => PrimitiveSpec { primitive: "ruminate_cud", channel: ActionChannel::Jaw, intensity: 0.52, loop_mode: "loop" },
        "snout_root_soil" => PrimitiveSpec { primitive: "snout_root_soil", channel: ActionChannel::Forage, intensity: 0.80, loop_mode: "loop" },
        "dust_bathe" => PrimitiveSpec { primitive: "dust_bathe", channel: ActionChannel::Environment, intensity: 0.74, loop_mode: "loop" },
        "bipedal_stand_roar" => PrimitiveSpec { primitive: "bipedal_stand_roar", channel: ActionChannel::FullBody, intensity: 0.95, loop_mode: "once" },
        "antler_display" => PrimitiveSpec { primitive: "antler_display", channel: ActionChannel::Social, intensity: 0.82, loop_mode: "hold" },
        "throat_sac_croak" => PrimitiveSpec { primitive: "throat_sac_croak", channel: ActionChannel::Jaw, intensity: 0.72, loop_mode: "loop" },
        "web_weave" => PrimitiveSpec { primitive: "web_weave", channel: ActionChannel::Environment, intensity: 0.76, loop_mode: "loop" },
        "bone_rattle_idle" => PrimitiveSpec { primitive: "bone_rattle_idle", channel: ActionChannel::UpperBody, intensity: 0.58, loop_mode: "loop" },
        "bicker_quarrel" => PrimitiveSpec { primitive: "bicker_quarrel", channel: ActionChannel::Social, intensity: 0.84, loop_mode: "loop" },
        "cackle_taunt" => PrimitiveSpec { primitive: "cackle_taunt", channel: ActionChannel::Social, intensity: 0.86, loop_mode: "once" },
        "chest_beat_roar" => PrimitiveSpec { primitive: "chest_beat_roar", channel: ActionChannel::UpperBody, intensity: 0.96, loop_mode: "once" },
        "tail_swish" => PrimitiveSpec { primitive: "tail_swish", channel: ActionChannel::Tail, intensity: 0.62, loop_mode: "loop" },
        "sun_bask" => PrimitiveSpec { primitive: "sun_bask", channel: ActionChannel::Environment, intensity: 0.48, loop_mode: "loop" },
        "paw_lick_groom" => PrimitiveSpec { primitive: "paw_lick_groom", channel: ActionChannel::Posture, intensity: 0.64, loop_mode: "loop" },
        "hoof_paw_ground" => PrimitiveSpec { primitive: "hoof_paw_ground", channel: ActionChannel::Posture, intensity: 0.80, loop_mode: "once" },

        // 16 morphological combat attack styles + base combat actions
        "attack" => PrimitiveSpec { primitive: "attack", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_antler_gore" => PrimitiveSpec { primitive: "attack_antler_gore", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "attack_horn_butt" => PrimitiveSpec { primitive: "attack_horn_butt", channel: ActionChannel::Combat, intensity: 0.94, loop_mode: "once" },
        "attack_hoof_kick" => PrimitiveSpec { primitive: "attack_hoof_kick", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_bear_maul" => PrimitiveSpec { primitive: "attack_bear_maul", channel: ActionChannel::Combat, intensity: 0.96, loop_mode: "once" },
        "attack_canid_lunge_bite" => PrimitiveSpec { primitive: "attack_canid_lunge_bite", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "attack_feline_pounce_rake" => PrimitiveSpec { primitive: "attack_feline_pounce_rake", channel: ActionChannel::Combat, intensity: 0.94, loop_mode: "once" },
        "attack_tusk_gore" => PrimitiveSpec { primitive: "attack_tusk_gore", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "attack_beak_peck_spur" => PrimitiveSpec { primitive: "attack_beak_peck_spur", channel: ActionChannel::Combat, intensity: 0.84, loop_mode: "once" },
        "attack_raptor_talon_dive" => PrimitiveSpec { primitive: "attack_raptor_talon_dive", channel: ActionChannel::Combat, intensity: 0.95, loop_mode: "once" },
        "attack_spider_fang_stab" => PrimitiveSpec { primitive: "attack_spider_fang_stab", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "once" },
        "attack_tongue_snap" => PrimitiveSpec { primitive: "attack_tongue_snap", channel: ActionChannel::Combat, intensity: 0.86, loop_mode: "once" },
        "attack_slime_body_slam" => PrimitiveSpec { primitive: "attack_slime_body_slam", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "once" },
        "attack_tail_whip" => PrimitiveSpec { primitive: "attack_tail_whip", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_club_overhead" => PrimitiveSpec { primitive: "attack_club_overhead", channel: ActionChannel::Combat, intensity: 0.98, loop_mode: "once" },
        "attack_nimble_stab" => PrimitiveSpec { primitive: "attack_nimble_stab", channel: ActionChannel::Combat, intensity: 0.86, loop_mode: "once" },
        "attack_shield_bash" => PrimitiveSpec { primitive: "attack_shield_bash", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_bite" | "bite" => PrimitiveSpec { primitive: "attack_bite", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_charge" | "charge" | "counter" => PrimitiveSpec { primitive: "attack_charge", channel: ActionChannel::Combat, intensity: 0.95, loop_mode: "once" },
        "attack_pounce" => PrimitiveSpec { primitive: "attack_pounce", channel: ActionChannel::Combat, intensity: 0.94, loop_mode: "once" },
        "attack_stomp" => PrimitiveSpec { primitive: "attack_stomp", channel: ActionChannel::Combat, intensity: 0.92, loop_mode: "once" },
        "attack_claw_l" => PrimitiveSpec { primitive: "attack_claw_l", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_claw_r" => PrimitiveSpec { primitive: "attack_claw_r", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_tail_sweep" => PrimitiveSpec { primitive: "attack_tail_sweep", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "once" },
        "attack_wing_gust" => PrimitiveSpec { primitive: "attack_wing_gust", channel: ActionChannel::Wing, intensity: 0.92, loop_mode: "once" },
        "attack_breath" => PrimitiveSpec { primitive: "attack_breath", channel: ActionChannel::Jaw, intensity: 0.96, loop_mode: "once" },
        "attack_breach_slam" => PrimitiveSpec { primitive: "attack_breach_slam", channel: ActionChannel::FullBody, intensity: 0.98, loop_mode: "once" },

        // Base locomotion / flight / aquatic primitives from ActivityMatrix
        "swim" => PrimitiveSpec { primitive: "swim", channel: ActionChannel::Locomotion, intensity: 0.72, loop_mode: "loop" },
        "dive" => PrimitiveSpec { primitive: "dive", channel: ActionChannel::Locomotion, intensity: 0.84, loop_mode: "once" },
        "fly_flap" => PrimitiveSpec { primitive: "fly_flap", channel: ActionChannel::Wing, intensity: 0.86, loop_mode: "loop" },
        "fly_glide" | "glide" => PrimitiveSpec { primitive: "fly_glide", channel: ActionChannel::Wing, intensity: 0.62, loop_mode: "loop" },
        "takeoff" => PrimitiveSpec { primitive: "takeoff", channel: ActionChannel::Wing, intensity: 0.90, loop_mode: "once" },
        "land" => PrimitiveSpec { primitive: "land", channel: ActionChannel::Wing, intensity: 0.78, loop_mode: "once" },
        "roar" => PrimitiveSpec { primitive: "roar", channel: ActionChannel::Jaw, intensity: 0.94, loop_mode: "once" },

        // Complete 127/127 ActivityMatrix activity mappings (exact primary primitives & semantic channels)
        "adhere" => PrimitiveSpec { primitive: "claim", channel: ActionChannel::Forage, intensity: 0.74, loop_mode: "hold" },
        "alert" => PrimitiveSpec { primitive: "signal", channel: ActionChannel::Social, intensity: 0.88, loop_mode: "once" },
        "ambush" => {
            if family_id.contains("plant") || family_id.contains("snake") || family_id.contains("serpent") {
                PrimitiveSpec { primitive: "coil", channel: ActionChannel::Tail, intensity: 0.76, loop_mode: "hold" }
            } else {
                PrimitiveSpec { primitive: "settle", channel: ActionChannel::Posture, intensity: 0.70, loop_mode: "hold" }
            }
        }
        "approach" => PrimitiveSpec { primitive: "relax", channel: ActionChannel::Posture, intensity: 0.56, loop_mode: "loop" },
        "avoid" => PrimitiveSpec { primitive: "startle", channel: ActionChannel::FullBody, intensity: 0.84, loop_mode: "once" },
        "avoid_heat" => PrimitiveSpec { primitive: "turn", channel: ActionChannel::Environment, intensity: 0.76, loop_mode: "once" },
        "avoid_light" => PrimitiveSpec { primitive: "turn", channel: ActionChannel::Environment, intensity: 0.80, loop_mode: "once" },
        "blocked" => PrimitiveSpec { primitive: "scan", channel: ActionChannel::HeadLook, intensity: 0.64, loop_mode: "loop" },
        "browse" => PrimitiveSpec { primitive: "chew", channel: ActionChannel::Forage, intensity: 0.66, loop_mode: "loop" },
        "burrow" => PrimitiveSpec { primitive: "dig", channel: ActionChannel::Forage, intensity: 0.86, loop_mode: "loop" },
        "care" => PrimitiveSpec { primitive: "relax", channel: ActionChannel::Social, intensity: 0.58, loop_mode: "loop" },
        "carry" | "haul" | "haul_cargo" | "plow" => PrimitiveSpec { primitive: "pull", channel: ActionChannel::FullBody, intensity: 0.85, loop_mode: "loop" },
        "chat" => PrimitiveSpec { primitive: "speak", channel: ActionChannel::Social, intensity: 0.70, loop_mode: "loop" },
        "climb" => PrimitiveSpec { primitive: "pull", channel: ActionChannel::Locomotion, intensity: 0.82, loop_mode: "loop" },
        "command" | "dispatch" | "muster" => PrimitiveSpec { primitive: "signal", channel: ActionChannel::Social, intensity: 0.84, loop_mode: "once" },
        "compete" | "yield_food" => PrimitiveSpec { primitive: "yield", channel: ActionChannel::Social, intensity: 0.70, loop_mode: "once" },
        "confront" | "dispute" | "drive_off" | "guard_cub" | "protect" | "rebound" | "ridden" | "warn" => {
            PrimitiveSpec { primitive: "brace", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "hold" }
        }
        "contest_food" | "guard_food" => PrimitiveSpec { primitive: "claim", channel: ActionChannel::Social, intensity: 0.88, loop_mode: "once" },
        "crowd" | "disguise_check" | "hold" | "inspect_bright" => {
            PrimitiveSpec { primitive: "look", channel: ActionChannel::HeadLook, intensity: 0.66, loop_mode: "hold" }
        }
        "dabble" => PrimitiveSpec { primitive: "peck", channel: ActionChannel::Forage, intensity: 0.74, loop_mode: "loop" },
        "detour" | "follow_sound" | "upstream" | "veer" | "web_vibration" => {
            PrimitiveSpec { primitive: "turn", channel: ActionChannel::Locomotion, intensity: 0.72, loop_mode: "once" }
        }
        "dormant" => PrimitiveSpec { primitive: "sleep", channel: ActionChannel::Posture, intensity: 0.30, loop_mode: "hold" },
        "drink" => PrimitiveSpec { primitive: "sip", channel: ActionChannel::Forage, intensity: 0.65, loop_mode: "loop" },
        "emerge" | "flush" | "threat_display" => PrimitiveSpec { primitive: "fan", channel: ActionChannel::Wing, intensity: 0.86, loop_mode: "once" },
        "evade" | "flee" => PrimitiveSpec { primitive: "startle", channel: ActionChannel::FullBody, intensity: 0.96, loop_mode: "once" },
        "feed" => {
            if is_winged_family(family_id) || family_id.contains("frog") || family_id.contains("fish") {
                PrimitiveSpec { primitive: "peck", channel: ActionChannel::Forage, intensity: 0.76, loop_mode: "loop" }
            } else {
                PrimitiveSpec { primitive: "chew", channel: ActionChannel::Forage, intensity: 0.72, loop_mode: "loop" }
            }
        }
        "flank" | "guard_retreat" | "investigate_sound" | "parley_tell" => {
            PrimitiveSpec { primitive: "glance", channel: ActionChannel::HeadLook, intensity: 0.68, loop_mode: "once" }
        }
        "flock" | "gather_by_fire" | "seek_shelter_rain" | "shelter" => {
            PrimitiveSpec { primitive: "huddle", channel: ActionChannel::Environment, intensity: 0.72, loop_mode: "loop" }
        }
        "follow" | "return" | "walk" => PrimitiveSpec { primitive: "trot", channel: ActionChannel::Locomotion, intensity: 0.66, loop_mode: "loop" },
        "forage" => PrimitiveSpec { primitive: "root", channel: ActionChannel::Forage, intensity: 0.76, loop_mode: "loop" },
        "gather" | "maintain_bell" | "scavenge" => PrimitiveSpec { primitive: "check", channel: ActionChannel::UpperBody, intensity: 0.68, loop_mode: "loop" },
        "graze" => PrimitiveSpec { primitive: "chew", channel: ActionChannel::Forage, intensity: 0.64, loop_mode: "loop" },
        "greet" | "greet_ally" => PrimitiveSpec { primitive: "nod", channel: ActionChannel::Social, intensity: 0.68, loop_mode: "once" },
        "guard" | "investigate" | "lost" | "patrol" | "search" | "wander" => {
            PrimitiveSpec { primitive: "scan", channel: ActionChannel::HeadLook, intensity: 0.72, loop_mode: "loop" }
        }
        "guard_nest" | "lay" => PrimitiveSpec { primitive: "nest", channel: ActionChannel::Posture, intensity: 0.64, loop_mode: "hold" },
        "hide" | "lurk" | "rest" | "roost" | "sleep_rest" | "wait" | "wallow" => {
            PrimitiveSpec { primitive: "settle", channel: ActionChannel::Posture, intensity: 0.50, loop_mode: "hold" }
        }
        "hunt" | "investigate_track" | "mouse" | "sniff_loot" | "stalk" | "track" => {
            PrimitiveSpec { primitive: "sniff", channel: ActionChannel::HeadLook, intensity: 0.76, loop_mode: "loop" }
        }
        "jump" => PrimitiveSpec { primitive: "hop", channel: ActionChannel::Locomotion, intensity: 0.84, loop_mode: "once" },
        "molt" => PrimitiveSpec { primitive: "shed", channel: ActionChannel::FullBody, intensity: 0.80, loop_mode: "once" },
        "offer_share" | "share_food" => PrimitiveSpec { primitive: "offer", channel: ActionChannel::Social, intensity: 0.72, loop_mode: "once" },
        "recall" => PrimitiveSpec { primitive: "gallop", channel: ActionChannel::Locomotion, intensity: 0.88, loop_mode: "loop" },
        "regroup" => PrimitiveSpec { primitive: "brace", channel: ActionChannel::Locomotion, intensity: 0.82, loop_mode: "loop" },
        "retreat" | "scatter" => PrimitiveSpec { primitive: "flee_panic", channel: ActionChannel::Locomotion, intensity: 0.92, loop_mode: "loop" },
        "sift" => PrimitiveSpec { primitive: "dig", channel: ActionChannel::Forage, intensity: 0.74, loop_mode: "loop" },
        "soothe" => PrimitiveSpec { primitive: "relax", channel: ActionChannel::Social, intensity: 0.50, loop_mode: "hold" },
        "sound_alert" => PrimitiveSpec { primitive: "signal", channel: ActionChannel::HeadLook, intensity: 0.84, loop_mode: "once" },
        "wade" => PrimitiveSpec { primitive: "drift", channel: ActionChannel::Locomotion, intensity: 0.60, loop_mode: "loop" },

        // EcologyIntent activity aliases
        "warm_self" | "sunbathe" => PrimitiveSpec { primitive: "bask", channel: ActionChannel::Environment, intensity: 0.54, loop_mode: "loop" },
        "quarrel" => PrimitiveSpec { primitive: "refuse", channel: ActionChannel::Social, intensity: 0.84, loop_mode: "once" },
        "groom_shake_water" => PrimitiveSpec { primitive: "groom", channel: ActionChannel::Posture, intensity: 0.78, loop_mode: "once" },
        "sound_alarm_howl" => PrimitiveSpec { primitive: "horn", channel: ActionChannel::Jaw, intensity: 0.95, loop_mode: "once" },
        "infight_or_cooperate" => PrimitiveSpec { primitive: "parley", channel: ActionChannel::Social, intensity: 0.80, loop_mode: "hold" },

        // BotW emergent camp-life primitives and EcologyIntent aliases (0 Additive leaks)
        "roast_food" | "roast_food_at_fire" => PrimitiveSpec { primitive: "roast_food", channel: ActionChannel::Forage, intensity: 0.72, loop_mode: "loop" },
        "warm_fire" | "warm_hands_at_fire" => PrimitiveSpec { primitive: "warm_fire", channel: ActionChannel::Environment, intensity: 0.58, loop_mode: "loop" },
        "doze_nod" | "sentry_doze_nod" => PrimitiveSpec { primitive: "doze_nod", channel: ActionChannel::Posture, intensity: 0.38, loop_mode: "loop" },
        "blow_alarm_horn" => PrimitiveSpec { primitive: "blow_alarm_horn", channel: ActionChannel::UpperBody, intensity: 0.96, loop_mode: "once" },
        "point_taunt" | "point_and_taunt" => PrimitiveSpec { primitive: "point_taunt", channel: ActionChannel::Social, intensity: 0.86, loop_mode: "once" },
        "rock_toss" | "improvised_rock_toss" => PrimitiveSpec { primitive: "rock_toss", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "once" },
        "cower_rain" | "cower_in_rain_shelter" => PrimitiveSpec { primitive: "cower_rain", channel: ActionChannel::Environment, intensity: 0.64, loop_mode: "hold" },
        "campfire_banter" => PrimitiveSpec { primitive: "campfire_banter", channel: ActionChannel::Social, intensity: 0.76, loop_mode: "loop" },
        "celebrate_beat" | "celebrate_chest_beat" => PrimitiveSpec { primitive: "celebrate_beat", channel: ActionChannel::Social, intensity: 0.88, loop_mode: "loop" },
        "grab_weapon" | "grab_weapon_rack" => PrimitiveSpec { primitive: "grab_weapon", channel: ActionChannel::UpperBody, intensity: 0.84, loop_mode: "once" },
        "inspect_bait_food" => PrimitiveSpec { primitive: "sniff", channel: ActionChannel::HeadLook, intensity: 0.78, loop_mode: "loop" },
        "sentry_lookout_scan" => PrimitiveSpec { primitive: "scan", channel: ActionChannel::HeadLook, intensity: 0.74, loop_mode: "loop" },
        "panic_fire_scatter" | "retreat_to_burrow" => PrimitiveSpec { primitive: "flee_panic", channel: ActionChannel::Locomotion, intensity: 0.95, loop_mode: "loop" },
        _ => return None,
    };
    Some(spec)
}

fn apply_family_channel_override(
    family_id: &str,
    primitive: &str,
    default_channel: ActionChannel,
) -> ActionChannel {
    if is_winged_family(family_id) && matches!(primitive, "groom" | "bask" | "signal" | "preen") {
        return ActionChannel::Wing;
    }
    if is_tailed_family(family_id) && matches!(primitive, "nod" | "signal" | "relax") {
        return ActionChannel::Tail;
    }
    if is_keen_ear_family(family_id) && matches!(primitive, "glance" | "startle") {
        return ActionChannel::Ear;
    }
    default_channel
}

fn is_winged_family(family_id: &str) -> bool {
    contains_any(
        family_id,
        &[
            "avian",
            "bird",
            "sparrow",
            "chicken",
            "rooster",
            "duck",
            "goose",
            "crane",
            "eagle",
            "hawk",
            "falcon",
            "crow",
            "raven",
            "pigeon",
            "swan",
            "harpy",
            "griffin",
            "wyvern",
            "drake",
            "giantbat",
            "cockatrice",
        ],
    ) || has_any_word(family_id, &["hen", "owl", "bat", "roc"])
}

fn is_tailed_family(family_id: &str) -> bool {
    (contains_any(
        family_id,
        &[
            "wolf",
            "warg",
            "lizard",
            "leopard",
            "dragon",
        ],
    ) || has_any_word(family_id, &["cat", "fox"]))
        && !family_id.contains("dragonfly")
}

fn is_keen_ear_family(family_id: &str) -> bool {
    contains_any(family_id, &["deer", "hare", "wolf"]) || has_any_word(family_id, &["fox", "cat"])
}

fn contains_any(haystack: &str, needles: &[&str]) -> bool {
    needles.iter().any(|n| haystack.contains(n))
}

fn has_word_token(haystack: &str, word: &str) -> bool {
    haystack.split('_').any(|part| part == word)
}

fn has_any_word(haystack: &str, words: &[&str]) -> bool {
    haystack.split('_').any(|part| words.contains(&part))
}

fn normalize_token(raw: &str) -> String {
    let mut out = String::with_capacity(raw.len());
    let mut prev_underscore = false;
    for ch in raw.trim().chars() {
        if ch.is_ascii_alphanumeric() {
            out.push(ch.to_ascii_lowercase());
            prev_underscore = false;
        } else if (ch == '_' || ch == '-' || ch.is_ascii_whitespace()) && !prev_underscore && !out.is_empty() {
            out.push('_');
            prev_underscore = true;
        }
    }
    while out.ends_with('_') {
        out.pop();
    }
    out
}

fn mix_seed(seed: u64, family: &str, activity: &str) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325 ^ seed;
    for b in family.as_bytes() {
        h ^= u64::from(*b);
        h = h.wrapping_mul(0x100000001b3);
    }
    h ^= 0xff;
    h = h.wrapping_mul(0x100000001b3);
    for b in activity.as_bytes() {
        h ^= u64::from(*b);
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

fn modulate_intensity(base: f32, variant_seed: u64) -> f32 {
    let jitter = ((variant_seed & 0xff) as f32 / 255.0 - 0.5) * 0.08;
    let v = (base + jitter).clamp(0.1, 1.0);
    round3(v)
}

fn round3(v: f32) -> f32 {
    (v * 1000.0).round() / 1000.0
}

// ============================================================================
// Ticket 311B: Backward-Compatible Body Capability & Turn 25 Bridge
// ============================================================================

/// Total vocabulary keys in `CreatureVocabulary.js` (31 base + 6 conditional + 6 variants + 43 emergent).
pub const VOCABULARY_ENTRY_COUNT: usize = 86;

/// Total anatomical body channels in `CreatureVocabulary.channels`.
pub const BODY_CHANNEL_COUNT: usize = 14;

/// Total creature family cards in `FamilyBindings.js` / `ActivityMatrix.js`.
pub const FAMILY_CARD_COUNT: usize = 49;

impl ActionVocabulary {
    /// Parses a Turn 25 `motionProfile.attackStyle` token (snake_case or camelCase) into an `AttackStyle`.
    pub fn parse_attack_style(raw: &str) -> Option<AttackStyle> {
        match normalize_token(raw).as_str() {
            "antler_gore" | "antlergore" => Some(AttackStyle::AntlerGore),
            "horn_butt" | "hornbutt" => Some(AttackStyle::HornButt),
            "hoof_kick" | "hoofkick" => Some(AttackStyle::HoofKick),
            "bear_maul" | "bearmaul" => Some(AttackStyle::BearMaul),
            "canid_lunge_bite" | "canidlungebite" => Some(AttackStyle::CanidLungeBite),
            "feline_pounce_rake" | "felinepouncerake" => Some(AttackStyle::FelinePounceRake),
            "tusk_gore" | "tuskgore" => Some(AttackStyle::TuskGore),
            "beak_peck_spur" | "beakpeckspur" => Some(AttackStyle::BeakPeckSpur),
            "raptor_talon_dive" | "raptortalondive" => Some(AttackStyle::RaptorTalonDive),
            "spider_fang_stab" | "spiderfangstab" => Some(AttackStyle::SpiderFangStab),
            "tongue_snap" | "tonguesnap" => Some(AttackStyle::TongueSnap),
            "slime_body_slam" | "slimebodyslam" => Some(AttackStyle::SlimeBodySlam),
            "tail_whip" | "tailwhip" => Some(AttackStyle::TailWhip),
            "club_overhead" | "cluboverhead" => Some(AttackStyle::ClubOverhead),
            "nimble_stab" | "nimblestab" => Some(AttackStyle::NimbleStab),
            "shield_bash" | "shieldbash" => Some(AttackStyle::ShieldBash),
            _ => None,
        }
    }

    /// Compiles a 311B `FamilyCard`, `RigDescriptor`, and `MotionProof` into a `MotionSet`.
    pub fn compile_family_motion(
        family: &crate::body_capability::FamilyCard,
        rig: &crate::body_capability::RigDescriptor,
        proof: &crate::body_capability::MotionProof,
    ) -> crate::body_capability::MotionSet {
        crate::body_capability::compile_motion(family, rig, proof)
    }

    /// Resolves an activity against a compiled 311B `MotionSet` and runtime `ResolveContext`.
    pub fn resolve_with_capabilities(
        motion_set: &crate::body_capability::MotionSet,
        activity: &str,
        context: &crate::body_capability::ResolveContext,
    ) -> crate::body_capability::MotionResolution {
        crate::body_capability::resolve(motion_set, activity, context)
    }
}

// ============================================================================
// WP-AC11: Humanoid and Semi-Humanoid Weapon x Physical/Magic Combat Bindings
// ============================================================================

/// Fourteen canonical humanoid and semi-humanoid weapon x physical/magic/hybrid combat sets
/// aligned 1:1 with `data/motion_library/v2/combat_sets.json`.
pub const HUMANOID_COMBAT_MOTION_SETS: [&str; 14] = [
    "unarmed",
    "1h_sword",
    "sword_shield",
    "2h_greatsword",
    "2h_hammer",
    "polearm_spear",
    "1h_axe",
    "dagger_dual",
    "bow_ranged",
    "magic_staff",
    "staff_melee",
    "magic_wand",
    "magic_hands",
    "hybrid_spellsword",
];

/// Explicit rejection reasons when resolving a humanoid weapon/magic combat motion binding.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "code", rename_all = "camelCase")]
pub enum CombatCapabilityReject {
    NonHumanoidClade {
        clade: CreatureClade,
    },
    UnknownCombatSet {
        requested: String,
    },
    MissingWeapon {
        required_weapon_class: String,
        approved_fallback: Option<String>,
    },
    MissingShield {
        approved_fallback: Option<String>,
    },
    WeaponGripMismatch {
        required: WeaponGripMode,
        actual: WeaponGripMode,
        approved_fallback: Option<String>,
    },
    BrokenDominantArm,
    BrokenOffhandArm {
        approved_fallback: Option<String>,
    },
    Silenced {
        approved_fallback: Option<String>,
    },
    CannotCastMagic {
        approved_fallback: Option<String>,
    },
}

/// Resolved humanoid weapon x physical/magic combat motion binding linked to Motion v2 layers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HumanoidCombatBinding {
    pub set_id: String,
    pub activity_id: String,
    pub weapon_class: String,
    pub grip: WeaponGripMode,
    pub delivery: CombatDeliveryKind,
    pub layer_id: String,
    pub technique: String,
    pub dominant_hand: DominantHand,
    pub primary_grip_socket: String,
    pub secondary_grip_socket: Option<String>,
    pub requires_secondary_grip_ik: bool,
    pub cast_origin: Option<String>,
    pub strike_markers: Vec<String>,
    pub fallback_applied: bool,
    pub reject_reason: Option<CombatCapabilityReject>,
}

struct StaticCombatSetMeta {
    set_id: &'static str,
    activity_id: &'static str,
    weapon_class: &'static str,
    accepted_weapons: &'static [&'static str],
    aliases: &'static [&'static str],
    grip: WeaponGripMode,
    delivery: CombatDeliveryKind,
    layer_id: &'static str,
    default_technique: &'static str,
    primary_grip_socket: &'static str,
    secondary_grip_socket: Option<&'static str>,
    requires_secondary_grip_ik: bool,
    requires_weapon: bool,
    requires_shield: bool,
    requires_dominant_arm: bool,
    requires_offhand_arm: bool,
    requires_magic: bool,
    disarm_fallback: Option<&'static str>,
    silenced_fallback: Option<&'static str>,
    cast_origin: Option<&'static str>,
    strike_markers: &'static [&'static str],
}

const STATIC_COMBAT_SETS: [StaticCombatSetMeta; 14] = [
    StaticCombatSetMeta {
        set_id: "unarmed",
        activity_id: "unarmed",
        weapon_class: "unarmed",
        accepted_weapons: &["unarmed", "none", "caestus", "knuckle", "fist"],
        aliases: &["unarmed", "unarmed_jab", "unarmed_hook", "unarmed_strike", "punch", "jab", "brawl_punch"],
        grip: WeaponGripMode::Unarmed,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "jab",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: None,
        requires_secondary_grip_ik: false,
        requires_weapon: false,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: false,
        disarm_fallback: None,
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["knuckle_R", "knuckle_L"],
    },
    StaticCombatSetMeta {
        set_id: "1h_sword",
        activity_id: "1h_sword",
        weapon_class: "sword",
        accepted_weapons: &["sword", "1h_sword", "shortsword", "longsword_1h", "scimitar", "rapier", "sabre", "katana_1h"],
        aliases: &["1h_sword", "sword_light_slash", "sword_thrust", "sword_slash", "heroic_slash", "slash_horizontal", "attack_sweep"],
        grip: WeaponGripMode::OneHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "slash_horizontal",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: None,
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["blade_mid", "tip"],
    },
    StaticCombatSetMeta {
        set_id: "sword_shield",
        activity_id: "shield_bash",
        weapon_class: "shield",
        accepted_weapons: &["shield", "sword_shield", "buckler", "kite_shield", "tower_shield", "round_shield", "sword", "1h_sword", "mace_1h"],
        aliases: &["sword_shield", "shield_bash", "guard_shield", "shield_guard_parry", "guard_parry", "sword_shield_counter"],
        grip: WeaponGripMode::OneHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "shield_bash",
        primary_grip_socket: "grip.L",
        secondary_grip_socket: Some("grip.R"),
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: true,
        requires_dominant_arm: false,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["shield_boss", "blade_mid"],
    },
    StaticCombatSetMeta {
        set_id: "2h_greatsword",
        activity_id: "2h_cleave",
        weapon_class: "greatsword",
        accepted_weapons: &["greatsword", "greatsword_or_axe", "2h_sword", "greataxe", "battleaxe", "claymore", "zweihander"],
        aliases: &["2h_greatsword", "2h_cleave", "sword_heavy_cleave", "axe_heavy_cleave", "greatsword_sweep", "attack_cleave"],
        grip: WeaponGripMode::TwoHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "full_body_combat",
        default_technique: "2h_cleave",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.secondary"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["blade_mid", "tip"],
    },
    StaticCombatSetMeta {
        set_id: "2h_hammer",
        activity_id: "2h_hammer",
        weapon_class: "hammer",
        accepted_weapons: &["hammer", "warhammer", "maul", "mace", "greatclub", "pickaxe", "2h_hammer"],
        aliases: &["2h_hammer", "hammer_smash", "hammer_slam", "overhead_heavy_smash", "club_overhead", "colossal_overhead_smash", "attack_smash"],
        grip: WeaponGripMode::TwoHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "full_body_combat",
        default_technique: "overhead_smash",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.secondary"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["hammer_head", "shockwave_origin"],
    },
    StaticCombatSetMeta {
        set_id: "polearm_spear",
        activity_id: "polearm_spear",
        weapon_class: "spear",
        accepted_weapons: &["spear", "polearm", "halberd", "lance", "pike", "glaive", "trident"],
        aliases: &["polearm_spear", "spear_thrust", "polearm_thrust", "halberd_thrust", "spear", "attack_thrust"],
        grip: WeaponGripMode::TwoHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "braced_forward_thrust",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.secondary"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["tip"],
    },
    StaticCombatSetMeta {
        set_id: "1h_axe",
        activity_id: "1h_sword",
        weapon_class: "axe_1h",
        accepted_weapons: &["axe_1h", "1h_axe", "axe", "handaxe", "hatchet", "club", "1h_club", "cudgel", "mace_1h", "flail"],
        aliases: &["1h_axe", "axe_1h", "axe_chop", "axe_sweep", "club_bash", "club", "1h_club"],
        grip: WeaponGripMode::OneHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "heavy_downward_chop",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: None,
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["axe_head", "club_crown"],
    },
    StaticCombatSetMeta {
        set_id: "dagger_dual",
        activity_id: "dagger_dual",
        weapon_class: "dagger",
        accepted_weapons: &["dagger", "dagger_dual", "knife", "dirk", "stiletto", "short_blade", "kukri"],
        aliases: &["dagger_dual", "dagger_light_slash", "dagger_thrust", "dagger_dual_flurry", "nimble_double_stab", "nimble_stab"],
        grip: WeaponGripMode::Dual,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "dual_flurry",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.L"),
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["dagger_R_tip", "dagger_L_tip"],
    },
    StaticCombatSetMeta {
        set_id: "bow_ranged",
        activity_id: "bow_draw",
        weapon_class: "bow",
        accepted_weapons: &["bow", "shortbow", "longbow", "recurve_bow", "crossbow", "bow_ranged"],
        aliases: &["bow_ranged", "bow_draw", "draw_bow", "bow_projectile", "charged_shot"],
        grip: WeaponGripMode::Bow,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "bow_draw",
        primary_grip_socket: "grip.L",
        secondary_grip_socket: Some("bowstring"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: Some("arrow_nock"),
        strike_markers: &["arrow_nock", "bow_riser"],
    },
    StaticCombatSetMeta {
        set_id: "magic_staff",
        activity_id: "magic_staff_channel",
        weapon_class: "staff",
        accepted_weapons: &["staff", "magic_staff", "water_staff", "fire_staff", "arcane_staff", "frost_staff", "quarterstaff"],
        aliases: &["magic_staff", "magic_staff_channel", "staff_projectile", "humanoid_staff_magic", "cast_elemental_staff", "water_surge_staff", "attack_cast"],
        grip: WeaponGripMode::TwoHand,
        delivery: CombatDeliveryKind::Magic,
        layer_id: "upper_combat_magic",
        default_technique: "magic_staff_channel",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.secondary"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: true,
        disarm_fallback: Some("magic_hands"),
        silenced_fallback: Some("staff_melee"),
        cast_origin: Some("focus_crystal"),
        strike_markers: &["focus_crystal"],
    },
    StaticCombatSetMeta {
        set_id: "staff_melee",
        activity_id: "polearm_spear",
        weapon_class: "staff",
        accepted_weapons: &["staff", "quarterstaff", "bo_staff", "water_staff", "fire_staff", "arcane_staff", "staff_melee"],
        aliases: &["staff_melee", "staff_bonk", "staff_physical", "staff_sweep", "quarterstaff_bonk"],
        grip: WeaponGripMode::TwoHand,
        delivery: CombatDeliveryKind::Physical,
        layer_id: "upper_combat_weapon",
        default_technique: "staff_bonk",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.secondary"),
        requires_secondary_grip_ik: true,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: false,
        disarm_fallback: Some("unarmed"),
        silenced_fallback: None,
        cast_origin: None,
        strike_markers: &["staff_ferrule_top", "staff_ferrule_bottom"],
    },
    StaticCombatSetMeta {
        set_id: "magic_wand",
        activity_id: "magic_wand_flick",
        weapon_class: "wand",
        accepted_weapons: &["wand", "magic_wand", "rod", "scepter", "focus_orb", "baton"],
        aliases: &["magic_wand", "magic_wand_flick", "wand_flick", "sigil_bolt", "arcane_spark"],
        grip: WeaponGripMode::OneHand,
        delivery: CombatDeliveryKind::Magic,
        layer_id: "upper_combat_magic",
        default_technique: "magic_wand_flick",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: None,
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: true,
        disarm_fallback: Some("magic_hands"),
        silenced_fallback: Some("unarmed"),
        cast_origin: Some("wand_tip"),
        strike_markers: &["wand_tip"],
    },
    StaticCombatSetMeta {
        set_id: "magic_hands",
        activity_id: "magic_hands_chant",
        weapon_class: "unarmed",
        accepted_weapons: &["unarmed", "none", "tome", "focus_orb", "magic_hands"],
        aliases: &["magic_hands", "magic_hands_chant", "unarmed_dual_palm_cast", "arcane_burst", "cast"],
        grip: WeaponGripMode::Unarmed,
        delivery: CombatDeliveryKind::Magic,
        layer_id: "upper_combat_magic",
        default_technique: "magic_hands_chant",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("grip.L"),
        requires_secondary_grip_ik: false,
        requires_weapon: false,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: false,
        requires_magic: true,
        disarm_fallback: None,
        silenced_fallback: Some("unarmed"),
        cast_origin: Some("palm_center"),
        strike_markers: &["palm_R", "palm_L"],
    },
    StaticCombatSetMeta {
        set_id: "hybrid_spellsword",
        activity_id: "1h_sword",
        weapon_class: "sword",
        accepted_weapons: &["sword", "1h_sword", "shortsword", "rapier", "scimitar", "sabre", "spellsword", "runeblade"],
        aliases: &["hybrid_spellsword", "spellsword", "spellsword_slash_bolt", "enchanted_slash", "sword_r_offhand_spell_l", "hybrid_blade_cast", "battlemage"],
        grip: WeaponGripMode::OneHand,
        delivery: CombatDeliveryKind::Hybrid,
        layer_id: "upper_combat_magic",
        default_technique: "spellsword_slash_bolt",
        primary_grip_socket: "grip.R",
        secondary_grip_socket: Some("offhand.spell"),
        requires_secondary_grip_ik: false,
        requires_weapon: true,
        requires_shield: false,
        requires_dominant_arm: true,
        requires_offhand_arm: true,
        requires_magic: true,
        disarm_fallback: Some("magic_hands"),
        silenced_fallback: Some("1h_sword"),
        cast_origin: Some("palm_L"),
        strike_markers: &["blade_mid", "tip", "palm_L"],
    },
];

fn lookup_static_combat_set(token: &str) -> Option<&'static StaticCombatSetMeta> {
    let norm = normalize_token(token);
    STATIC_COMBAT_SETS.iter().find(|s| {
        s.set_id == norm
            || s.activity_id == norm
            || s.aliases.iter().any(|a| *a == norm)
    })
}

fn mirror_socket_name(socket: &str, dominant_hand: DominantHand) -> String {
    if dominant_hand != DominantHand::L {
        return socket.to_string();
    }
    if let Some(prefix) = socket.strip_suffix(".R") {
        format!("{prefix}.L")
    } else if let Some(prefix) = socket.strip_suffix(".L") {
        format!("{prefix}.R")
    } else {
        socket.to_string()
    }
}

fn validate_static_combat_set(
    meta: &'static StaticCombatSetMeta,
    equipment: &EquipmentView,
) -> Result<(), CombatCapabilityReject> {
    if meta.requires_dominant_arm && !equipment.dominant_arm_intact() {
        return Err(CombatCapabilityReject::BrokenDominantArm);
    }
    if meta.requires_offhand_arm && !equipment.offhand_arm_intact() {
        let fb = if meta.set_id == "hybrid_spellsword" && equipment.dominant_arm_intact() {
            Some("1h_sword".to_string())
        } else if equipment.dominant_arm_intact() && !meta.requires_shield {
            Some("unarmed".to_string())
        } else {
            None
        };
        return Err(CombatCapabilityReject::BrokenOffhandArm {
            approved_fallback: fb,
        });
    }
    if meta.requires_magic {
        if equipment.silenced {
            return Err(CombatCapabilityReject::Silenced {
                approved_fallback: meta.silenced_fallback.map(str::to_string),
            });
        }
        if !equipment.can_cast_magic {
            return Err(CombatCapabilityReject::CannotCastMagic {
                approved_fallback: meta.silenced_fallback.map(str::to_string),
            });
        }
    }
    if meta.requires_shield {
        let has_shield = equipment.has_shield
            || equipment
                .offhand_class
                .as_deref()
                .is_some_and(|c| meta.accepted_weapons.iter().any(|a| a.eq_ignore_ascii_case(c)))
            || equipment
                .weapon_class
                .as_deref()
                .is_some_and(|c| c.to_ascii_lowercase().contains("shield"));
        if !has_shield {
            let fb = if equipment.weapon_class.is_some() {
                Some("1h_sword".to_string())
            } else {
                Some("unarmed".to_string())
            };
            return Err(CombatCapabilityReject::MissingShield {
                approved_fallback: fb,
            });
        }
    } else if meta.requires_weapon {
        let weapon_ok = equipment
            .weapon_class
            .as_deref()
            .is_some_and(|c| {
                let norm = normalize_token(c);
                meta.accepted_weapons.iter().any(|a| *a == norm)
            });
        if !weapon_ok {
            let fb = if meta.delivery == CombatDeliveryKind::Magic
                && equipment.can_cast_magic
                && !equipment.silenced
            {
                meta.disarm_fallback.map(str::to_string)
            } else {
                Some("unarmed".to_string())
            };
            return Err(CombatCapabilityReject::MissingWeapon {
                required_weapon_class: meta.weapon_class.to_string(),
                approved_fallback: fb,
            });
        }
        if matches!(meta.grip, WeaponGripMode::Dual | WeaponGripMode::Bow)
            && equipment.grip != meta.grip
        {
            return Err(CombatCapabilityReject::WeaponGripMismatch {
                required: meta.grip,
                actual: equipment.grip,
                approved_fallback: Some("unarmed".to_string()),
            });
        }
    }
    Ok(())
}

fn build_combat_binding(
    meta: &'static StaticCombatSetMeta,
    dominant_hand: DominantHand,
    fallback_applied: bool,
    reject_reason: Option<CombatCapabilityReject>,
) -> HumanoidCombatBinding {
    HumanoidCombatBinding {
        set_id: meta.set_id.to_string(),
        activity_id: meta.activity_id.to_string(),
        weapon_class: meta.weapon_class.to_string(),
        grip: meta.grip,
        delivery: meta.delivery,
        layer_id: meta.layer_id.to_string(),
        technique: meta.default_technique.to_string(),
        dominant_hand,
        primary_grip_socket: mirror_socket_name(meta.primary_grip_socket, dominant_hand),
        secondary_grip_socket: meta
            .secondary_grip_socket
            .map(|s| mirror_socket_name(s, dominant_hand)),
        requires_secondary_grip_ik: meta.requires_secondary_grip_ik,
        cast_origin: meta.cast_origin.map(str::to_string),
        strike_markers: meta.strike_markers.iter().map(|s| (*s).to_string()).collect(),
        fallback_applied,
        reject_reason,
    }
}

impl ActionVocabulary {
    /// Returns all 14 canonical humanoid/semi-humanoid weapon x physical/magic combat motion sets.
    pub fn humanoid_combat_sets() -> &'static [&'static str] {
        &HUMANOID_COMBAT_MOTION_SETS
    }

    /// Returns `true` if `family_id` belongs to a humanoid or semi-humanoid clade eligible
    /// for weapon/magic combat motion sets (human, elf, dwarf, goblin, orc, skeleton, etc.).
    pub fn is_humanoid_combat_family(family_id: &str) -> bool {
        let norm = normalize_token(family_id);
        if norm.contains("mimic") {
            return false;
        }
        let profile = Self::clade_profile(&norm);
        matches!(
            profile.clade,
            CreatureClade::TribalHumanoid | CreatureClade::BruteColossus | CreatureClade::Undead
        )
    }

    /// Resolve a humanoid/semi-humanoid weapon x physical/magic/hybrid combat motion binding.
    /// Rejects non-humanoid clades, broken arms, missing weapons, and silenced casters cleanly,
    /// optionally applying the explicitly approved downgrade when `allow_fallback == true`.
    pub fn resolve_humanoid_combat(
        family_id: &str,
        requested_set_or_skill: &str,
        equipment: &EquipmentView,
        allow_fallback: bool,
    ) -> Result<HumanoidCombatBinding, CombatCapabilityReject> {
        let norm_family = normalize_token(family_id);
        let profile = Self::clade_profile(&norm_family);
        if !Self::is_humanoid_combat_family(&norm_family) {
            return Err(CombatCapabilityReject::NonHumanoidClade {
                clade: profile.clade,
            });
        }

        let meta = lookup_static_combat_set(requested_set_or_skill).ok_or_else(|| {
            CombatCapabilityReject::UnknownCombatSet {
                requested: requested_set_or_skill.to_string(),
            }
        })?;

        match validate_static_combat_set(meta, equipment) {
            Ok(()) => Ok(build_combat_binding(meta, equipment.dominant_hand, false, None)),
            Err(err) if allow_fallback => {
                let fb_id = match &err {
                    CombatCapabilityReject::MissingWeapon { approved_fallback, .. }
                    | CombatCapabilityReject::MissingShield { approved_fallback }
                    | CombatCapabilityReject::WeaponGripMismatch { approved_fallback, .. }
                    | CombatCapabilityReject::BrokenOffhandArm { approved_fallback }
                    | CombatCapabilityReject::Silenced { approved_fallback }
                    | CombatCapabilityReject::CannotCastMagic { approved_fallback } => {
                        approved_fallback.as_deref()
                    }
                    _ => None,
                };
                if let Some(id) = fb_id {
                    if let Some(fb_meta) = lookup_static_combat_set(id) {
                        if validate_static_combat_set(fb_meta, equipment).is_ok() {
                            return Ok(build_combat_binding(
                                fb_meta,
                                equipment.dominant_hand,
                                true,
                                Some(err),
                            ));
                        }
                    }
                }
                Err(err)
            }
            Err(err) => Err(err),
        }
    }

    /// Resolve a humanoid combat binding directly into a deterministic `ActionCue` on `ActionChannel::Combat`.
    pub fn resolve_combat_activity_cue(
        family_id: &str,
        requested_set_or_skill: &str,
        equipment: &EquipmentView,
        allow_fallback: bool,
        seed: u64,
    ) -> Result<ActionCue, CombatCapabilityReject> {
        let binding = Self::resolve_humanoid_combat(
            family_id,
            requested_set_or_skill,
            equipment,
            allow_fallback,
        )?;
        Ok(Self::resolve_activity(family_id, &binding.set_id, seed))
    }
}
