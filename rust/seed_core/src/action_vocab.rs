//! 49-family emergent creature action vocabulary mapping 43+ emergent primitives,
//! extended life/emotion primitives (`doze`, `sleep`, `dance`, `tantrum`, `flee_panic`),
//! intelligence-tier gating, AI action transition chaining, and procedural eye/pupil/blink
//! state onto 15 orthogonal anatomical/behavioral action channels without collapsing
//! back to generic `idle` or `walk` placeholders.

use crate::combat_tactics::IntelligenceTier;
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

/// Explicit capability rejection reason when an organism cannot legally perform
/// a requested emergent primitive (e.g., mindless beast asked to dance).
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

/// Stateless resolver for emergent creature primitives and ecological activities.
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

    /// Derives the default intelligence tier of a creature family for action gating.
    pub fn family_intelligence_tier(family_id: &str) -> IntelligenceTier {
        let f = normalize_token(family_id);
        if f.contains("human")
            || f.contains("elf")
            || f.contains("dwarf")
            || f.contains("vampire")
            || f.contains("dryad")
            || f.contains("dragonkin")
            || f.contains("dragon")
        {
            IntelligenceTier::High
        } else if f.contains("goblin")
            || f.contains("kobold")
            || f.contains("orc")
            || f.contains("boarfolk")
            || f.contains("lizardfolk")
            || f.contains("werewolf")
            || f.contains("antfolk")
            || f.contains("gnoll")
            || f.contains("ogre")
            || f.contains("harpy")
            || f.contains("treant")
        {
            IntelligenceTier::Medium
        } else if f.contains("wolf")
            || f.contains("warg")
            || f.contains("fox")
            || f.contains("cat")
            || f.contains("hound")
            || f.contains("dog")
            || f.contains("bear")
            || f.contains("horse")
            || f.contains("donkey")
            || f.contains("deer")
            || f.contains("boar")
            || f.contains("goat")
            || f.contains("wyvern")
            || f.contains("griffin")
            || f.contains("drake")
            || f.contains("raven")
            || f.contains("crow")
        {
            IntelligenceTier::Low
        } else {
            IntelligenceTier::Instinct
        }
    }

    /// Resolves an activity with strict intelligence-tier gating and explicit fallback,
    /// mirroring Astra's capability-proof action architecture.
    pub fn resolve_activity_checked(
        family_id: &str,
        activity: &str,
        intelligence_override: Option<IntelligenceTier>,
        seed: u64,
        target_pos: Option<[f32; 3]>,
    ) -> CheckedActionResolution {
        let norm_family = normalize_token(family_id);
        let norm_activity = normalize_token(activity);
        let tier = intelligence_override.unwrap_or_else(|| Self::family_intelligence_tier(&norm_family));

        let required_tier = match norm_activity.as_str() {
            "dance" | "celebrate_dance" => Some(IntelligenceTier::Medium),
            "tantrum" | "frustrated_stomp" => Some(IntelligenceTier::Low),
            _ => None,
        };

        if let Some(required) = required_tier {
            if tier < required {
                let fallback_act = if norm_activity == "dance" || norm_activity == "celebrate_dance" {
                    if norm_family.contains("slime") || norm_family.contains("snake") || norm_family.contains("serpent") {
                        "coil"
                    } else {
                        "huddle"
                    }
                } else {
                    "startle"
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
            ("sit" | "settle" | "bask" | "relax", "doze") => ActionTransitionSpec {
                blend_sec: 0.38,
                bridge_primitive: None,
                interruptible: true,
            },
            ("doze", "sleep") => ActionTransitionSpec {
                blend_sec: 0.52,
                bridge_primitive: None,
                interruptible: true,
            },
            ("idle" | "chew" | "sip" | "root" | "forage" | "scan", "sleep") => ActionTransitionSpec {
                blend_sec: 0.45,
                bridge_primitive: Some("doze"),
                interruptible: true,
            },
            ("sleep" | "doze" | "lie_down", "flee_panic" | "gallop" | "brace") => ActionTransitionSpec {
                blend_sec: 0.18,
                bridge_primitive: Some("wake"),
                interruptible: false,
            },
            ("sleep" | "doze" | "lie_down", "walk" | "trot" | "scan" | "patrol" | "dance") => ActionTransitionSpec {
                blend_sec: 0.40,
                bridge_primitive: Some("wake"),
                interruptible: true,
            },
            ("scan" | "look" | "forage" | "root" | "huddle" | "dance", "flee_panic") => ActionTransitionSpec {
                blend_sec: 0.16,
                bridge_primitive: Some("startle"),
                interruptible: false,
            },
            ("quarrel" | "refuse" | "claim", "tantrum") => ActionTransitionSpec {
                blend_sec: 0.20,
                bridge_primitive: None,
                interruptible: true,
            },
            ("tantrum", "flee_panic") => ActionTransitionSpec {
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

        let pupil_shape = if f.contains("cat")
            || f.contains("leopard")
            || f.contains("fox")
            || f.contains("lizard")
            || f.contains("dragon")
            || f.contains("wyvern")
            || f.contains("drake")
            || f.contains("snake")
            || f.contains("serpent")
            || f.contains("vampire")
        {
            PupilShape::VerticalSlit
        } else if f.contains("goat")
            || f.contains("sheep")
            || f.contains("deer")
            || f.contains("horse")
            || f.contains("donkey")
            || f.contains("cow")
            || f.contains("cattle")
        {
            PupilShape::HorizontalRect
        } else if f.contains("slime") || f.contains("skeleton") || f.contains("zombie") || f.contains("golem") {
            PupilShape::GlowingCore
        } else {
            PupilShape::Round
        };

        let is_nocturnal_species = f.contains("cat")
            || f.contains("leopard")
            || f.contains("wolf")
            || f.contains("warg")
            || f.contains("werewolf")
            || f.contains("fox")
            || f.contains("vampire")
            || f.contains("bat")
            || f.contains("owl")
            || f.contains("spider");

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

        let is_sleep = p == "sleep";
        let is_doze = p == "doze";
        let is_hostile = p == "tantrum"
            || p == "roar"
            || p == "quarrel"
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
            blink_closed: (blink_closed * 1000.0).round() / 1000.0,
            pupil_dilation: (pupil_dilation * 1000.0).round() / 1000.0,
            iris_tint_rgb,
            catchlight_gain: ((0.92 * open_factor) * 1000.0).round() / 1000.0,
            night_glow: ((base_night_glow * open_factor) * 1000.0).round() / 1000.0,
        }
    }

    /// Resolves a `(family_id, activity, seed)` tuple into a deterministic [`ActionCue`].
    /// Never collapses emergent primitives or ecological activities back to `idle` or `walk`.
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

        if let Some(spec) = lookup_primitive(&norm_activity) {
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

fn lookup_primitive(key: &str) -> Option<PrimitiveSpec> {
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

        // 27 habit / forage / rest / group / special primitives
        "sip" => PrimitiveSpec { primitive: "sip", channel: ActionChannel::Forage, intensity: 0.65, loop_mode: "loop" },
        "chew" => PrimitiveSpec { primitive: "chew", channel: ActionChannel::Jaw, intensity: 0.68, loop_mode: "loop" },
        "ruminate" => PrimitiveSpec { primitive: "ruminate", channel: ActionChannel::Jaw, intensity: 0.50, loop_mode: "loop" },
        "peck" => PrimitiveSpec { primitive: "peck", channel: ActionChannel::Forage, intensity: 0.78, loop_mode: "once" },
        "root" => PrimitiveSpec { primitive: "root", channel: ActionChannel::Forage, intensity: 0.76, loop_mode: "loop" },
        "wake" => PrimitiveSpec { primitive: "wake", channel: ActionChannel::Posture, intensity: 0.70, loop_mode: "once" },
        "settle" => PrimitiveSpec { primitive: "settle", channel: ActionChannel::Posture, intensity: 0.55, loop_mode: "hold" },
        "bask" => PrimitiveSpec { primitive: "bask", channel: ActionChannel::Environment, intensity: 0.50, loop_mode: "loop" },
        "groom" => PrimitiveSpec { primitive: "groom", channel: ActionChannel::Additive, intensity: 0.64, loop_mode: "loop" },
        "scratch" => PrimitiveSpec { primitive: "scratch", channel: ActionChannel::Additive, intensity: 0.72, loop_mode: "once" },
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
        "draw_bow" => PrimitiveSpec { primitive: "draw_bow", channel: ActionChannel::Combat, intensity: 0.90, loop_mode: "hold" },
        "guard_shield" => PrimitiveSpec { primitive: "guard_shield", channel: ActionChannel::Combat, intensity: 0.88, loop_mode: "hold" },

        // 6 conditional posture/locomotion primitives
        "trot" => PrimitiveSpec { primitive: "trot", channel: ActionChannel::Locomotion, intensity: 0.70, loop_mode: "loop" },
        "gallop" => PrimitiveSpec { primitive: "gallop", channel: ActionChannel::Locomotion, intensity: 0.95, loop_mode: "loop" },
        "crouch" => PrimitiveSpec { primitive: "crouch", channel: ActionChannel::Posture, intensity: 0.68, loop_mode: "hold" },
        "sit" => PrimitiveSpec { primitive: "sit", channel: ActionChannel::Posture, intensity: 0.45, loop_mode: "hold" },
        "lie_down" => PrimitiveSpec { primitive: "lie_down", channel: ActionChannel::Posture, intensity: 0.40, loop_mode: "hold" },
        "preen" => PrimitiveSpec { primitive: "preen", channel: ActionChannel::Wing, intensity: 0.62, loop_mode: "loop" },

        // 5 extended emergent life / emotion / culture primitives
        "doze" | "nod_off" => PrimitiveSpec { primitive: "doze", channel: ActionChannel::Posture, intensity: 0.36, loop_mode: "loop" },
        "sleep" | "deep_sleep" => PrimitiveSpec { primitive: "sleep", channel: ActionChannel::FullBody, intensity: 0.25, loop_mode: "loop" },
        "dance" | "celebrate_dance" => PrimitiveSpec { primitive: "dance", channel: ActionChannel::Social, intensity: 0.86, loop_mode: "loop" },
        "tantrum" | "frustrated_stomp" => PrimitiveSpec { primitive: "tantrum", channel: ActionChannel::Social, intensity: 0.94, loop_mode: "once" },
        "flee_panic" | "rout" => PrimitiveSpec { primitive: "flee_panic", channel: ActionChannel::Locomotion, intensity: 0.98, loop_mode: "loop" },

        // EcologyIntent activity aliases mapped directly to emergent primitives
        "forage" => PrimitiveSpec { primitive: "root", channel: ActionChannel::Forage, intensity: 0.76, loop_mode: "loop" },
        "drink" => PrimitiveSpec { primitive: "sip", channel: ActionChannel::Forage, intensity: 0.65, loop_mode: "loop" },
        "contest_food" => PrimitiveSpec { primitive: "claim", channel: ActionChannel::Social, intensity: 0.88, loop_mode: "once" },
        "gather_by_fire" => PrimitiveSpec { primitive: "huddle", channel: ActionChannel::Environment, intensity: 0.68, loop_mode: "loop" },
        "warm_self" => PrimitiveSpec { primitive: "bask", channel: ActionChannel::Environment, intensity: 0.58, loop_mode: "loop" },
        "sunbathe" => PrimitiveSpec { primitive: "bask", channel: ActionChannel::Environment, intensity: 0.50, loop_mode: "loop" },
        "patrol" => PrimitiveSpec { primitive: "scan", channel: ActionChannel::HeadLook, intensity: 0.72, loop_mode: "loop" },
        "greet_ally" => PrimitiveSpec { primitive: "nod", channel: ActionChannel::Social, intensity: 0.68, loop_mode: "once" },
        "quarrel" => PrimitiveSpec { primitive: "refuse", channel: ActionChannel::Social, intensity: 0.84, loop_mode: "once" },
        "groom_shake_water" => PrimitiveSpec { primitive: "groom", channel: ActionChannel::Additive, intensity: 0.78, loop_mode: "once" },
        "sniff_loot" => PrimitiveSpec { primitive: "sniff", channel: ActionChannel::HeadLook, intensity: 0.74, loop_mode: "once" },
        "haul_cargo" => PrimitiveSpec { primitive: "pull", channel: ActionChannel::FullBody, intensity: 0.85, loop_mode: "loop" },
        "flee" => PrimitiveSpec { primitive: "startle", channel: ActionChannel::FullBody, intensity: 0.96, loop_mode: "once" },
        "sound_alarm_howl" => PrimitiveSpec { primitive: "horn", channel: ActionChannel::Jaw, intensity: 0.95, loop_mode: "once" },
        "seek_shelter_rain" => PrimitiveSpec { primitive: "huddle", channel: ActionChannel::Environment, intensity: 0.76, loop_mode: "hold" },
        "infight_or_cooperate" => PrimitiveSpec { primitive: "parley", channel: ActionChannel::Social, intensity: 0.80, loop_mode: "hold" },
        "sleep_rest" => PrimitiveSpec { primitive: "settle", channel: ActionChannel::Posture, intensity: 0.42, loop_mode: "hold" },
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
    family_id.contains("avian")
        || family_id.contains("bird")
        || family_id.contains("harpy")
        || family_id.contains("griffin")
        || family_id.contains("wyvern")
        || family_id.contains("drake")
        || family_id.contains("bat")
}

fn is_tailed_family(family_id: &str) -> bool {
    family_id.contains("wolf")
        || family_id.contains("warg")
        || family_id.contains("fox")
        || family_id.contains("lizard")
        || family_id.contains("cat")
        || family_id.contains("leopard")
        || family_id.contains("dragon")
}

fn is_keen_ear_family(family_id: &str) -> bool {
    family_id.contains("deer")
        || family_id.contains("hare")
        || family_id.contains("wolf")
        || family_id.contains("fox")
        || family_id.contains("cat")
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
    (v * 1000.0).round() / 1000.0
}
