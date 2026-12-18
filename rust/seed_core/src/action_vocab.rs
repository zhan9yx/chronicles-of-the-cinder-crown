//! 49-family emergent creature action vocabulary mapping 43+ emergent primitives
//! and ecological activities onto 14 anatomical/behavioral action channels without
//! collapsing them back to generic `idle` or `walk` placeholders.

use serde::{Deserialize, Serialize};

/// Fourteen orthogonal creature animation and behavioral cue channels.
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

/// Stateless resolver for emergent creature primitives and ecological activities.
pub struct ActionVocabulary;

impl ActionVocabulary {
    /// Returns the list of all 43 canonical emergent primitives.
    pub fn emergent_primitives() -> &'static [&'static str] {
        &EMERGENT_PRIMITIVES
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
