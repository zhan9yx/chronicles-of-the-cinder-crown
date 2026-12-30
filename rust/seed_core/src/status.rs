//! Universal status, buff, continuous physical thermal (`ΔT`), elemental chemistry
//! reaction, polymorphic channel routing, and equipment durability spine.
//!
//! Supports arbitrary targets, per-source serial updates/stacking/replace-stronger/
//! independent expiry, idempotent tick watermarks across snapshot restore, tag-based
//! elemental interactions, periodic tick effects, Newton exponential thermal decay,
//! 23+ composable status effects (plus legacy aliases), deterministic chemistry
//! reactions, polymorphic `(Entity × Channel)` resolution, and `durability_01`.

use crate::chemistry::{ChemistryEvent, ElementState};
use crate::entity::{EntityId, TargetRef};
use crate::surface_state::{MAX_TEMP_C, MIN_TEMP_C};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum StatusError {
    #[error("unknown status definition id: '{0}'")]
    UnknownStatus(String),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum StackPolicy {
    Refresh,
    Stack,
    ReplaceStronger,
    Independent,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatMod {
    pub stat_key: String,
    pub add: f32,
    pub mul: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TickEffect {
    pub kind: String,
    pub magnitude: f32,
    pub interval_ticks: u64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct VfxCue {
    pub cue_id: String,
    pub intensity: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusDefinition {
    pub id: String,
    pub stack_policy: StackPolicy,
    pub max_stacks: u32,
    pub default_duration_ticks: u64,
    pub stat_mods: Vec<StatMod>,
    pub tick_effects: Vec<TickEffect>,
    pub ambient_temp_delta_c: f32,
    pub vfx_cues: Vec<VfxCue>,
    pub tags: Vec<String>,
    pub cancels_tags: Vec<String>,
    pub blocked_by_tags: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusInstance {
    pub instance_id: u64,
    pub status_id: String,
    pub target: TargetRef,
    pub stacks: u32,
    pub potency: f32,
    pub applied_tick: u64,
    pub expires_tick: u64,
    pub source_entity: Option<EntityId>,
    #[serde(default)]
    pub source_key: Option<String>,
}

/// Pure status application proposal produced by chemistry or channel routing
/// without directly mutating `StatusStore`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusProposal {
    pub target: TargetRef,
    pub status_id: String,
    pub duration_ticks: Option<u64>,
    pub potency: f32,
    pub source_key: String,
    pub reason: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum StatusApplyOutcome {
    Applied {
        instance_id: u64,
        cancelled_status_ids: Vec<String>,
    },
    Transformed {
        instance_id: u64,
        spawned_status_id: String,
        cancelled_status_ids: Vec<String>,
    },
    Blocked {
        blocked_by: String,
    },
    IgnoredWeaker {
        existing_instance_id: u64,
    },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StatusTickOutput {
    pub instance_id: u64,
    pub status_id: String,
    pub target: TargetRef,
    pub kind: String,
    pub magnitude: f32,
    pub tick: u64,
    pub expired: bool,
}

/// High-level host archetype used for polymorphic channel and VFX routing.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum HostArchetype {
    #[default]
    LivingActor,
    FoodItem,
    HearthProp,
    WoodProp,
    MetalEquipment,
    LiquidHazard,
    Garment,
    Shield,
}

/// Material class paired with `HostArchetype` for context-aware thermal and VFX rules.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum MatterClass {
    #[default]
    OrganicFlesh,
    CulinaryFood,
    Liquid,
    WoodFuel,
    Metal,
    ClothLeather,
    StoneIce,
}

/// Polymorphic interaction channel separating consumption, contact, hits, ticks, and wear.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum InteractionChannel {
    OnConsume,
    OnContact,
    OnHit,
    OnTick,
    OnWear,
}

/// Continuous per-entity physical state tracking thermal relaxation toward `ambient_temp_c`,
/// surface moisture, oil coating, and equipment `durability_01`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct PhysicalState {
    pub temperature_c: f32,
    pub wetness_01: f32,
    #[serde(default)]
    pub oil_01: f32,
    #[serde(default = "default_one_f32")]
    pub durability_01: f32,
    #[serde(default = "default_ignition_c")]
    pub ignition_c: f32,
    #[serde(default = "default_thermal_rate")]
    pub thermal_rate_per_s: f32,
    #[serde(default)]
    pub archetype: HostArchetype,
    #[serde(default)]
    pub matter_class: MatterClass,
}

fn default_one_f32() -> f32 {
    1.0
}

fn default_ignition_c() -> f32 {
    220.0
}

fn default_thermal_rate() -> f32 {
    0.08
}

impl Default for PhysicalState {
    fn default() -> Self {
        Self {
            temperature_c: 20.0,
            wetness_01: 0.0,
            oil_01: 0.0,
            durability_01: 1.0,
            ignition_c: default_ignition_c(),
            thermal_rate_per_s: default_thermal_rate(),
            archetype: HostArchetype::LivingActor,
            matter_class: MatterClass::OrganicFlesh,
        }
    }
}

impl PhysicalState {
    pub fn new(temperature_c: f32, archetype: HostArchetype, matter_class: MatterClass) -> Self {
        let mut s = Self {
            temperature_c,
            archetype,
            matter_class,
            ..Self::default()
        };
        s.clamp_in_place();
        s
    }

    pub fn clamp_in_place(&mut self) {
        self.temperature_c = sanitize_clamp(self.temperature_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        self.wetness_01 = sanitize_clamp(self.wetness_01, 0.0, 1.0, 0.0);
        self.oil_01 = sanitize_clamp(self.oil_01, 0.0, 1.0, 0.0);
        self.durability_01 = sanitize_clamp(self.durability_01, 0.0, 1.0, 1.0);
        self.ignition_c = sanitize_clamp(self.ignition_c, 60.0, 1200.0, 220.0);
        self.thermal_rate_per_s = sanitize_clamp(self.thermal_rate_per_s, 0.001, 4.0, 0.08);
    }

    /// Exact Newton exponential cooling/heating toward `ambient_temp_c`:
    /// `T(t + dt) = T_amb + (T(t) - T_amb) * exp(-k * dt)`.
    pub fn step_newton_thermal(&mut self, ambient_temp_c: f32, dt_s: f32) {
        self.clamp_in_place();
        if !dt_s.is_finite() || dt_s <= 0.0 {
            return;
        }
        let amb = sanitize_clamp(ambient_temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        let decay = (-self.thermal_rate_per_s * dt_s).exp();
        self.temperature_c = amb + (self.temperature_c - amb) * decay;
        if self.temperature_c > 12.0 && self.wetness_01 > 0.0 {
            let dry_rate = 0.02 + ((self.temperature_c - 12.0) / 180.0).clamp(0.0, 0.35);
            self.wetness_01 = (self.wetness_01 - dry_rate * dt_s).clamp(0.0, 1.0);
        }
        self.clamp_in_place();
    }

    /// Ambient-relative thermal gradient `ΔT = entity_temp_c - ambient_temp_c`.
    pub fn delta_t_c(&self, ambient_temp_c: f32) -> f32 {
        let amb = sanitize_clamp(ambient_temp_c, MIN_TEMP_C, MAX_TEMP_C, 20.0);
        self.temperature_c - amb
    }

    /// Effective ignition threshold in deg C (oiled surfaces ignite much earlier).
    pub fn effective_ignition_c(&self) -> f32 {
        if self.oil_01 >= 0.2 {
            self.ignition_c.min(120.0)
        } else {
            self.ignition_c
        }
    }

    /// True ONLY when both temperature reaches ignition AND wetness is below 0.2.
    /// Keeps `burning` cleanly separated from hot non-igniting states (e.g. 75°C hot soup).
    pub fn can_ignite(&self) -> bool {
        self.temperature_c >= self.effective_ignition_c() && self.wetness_01 < 0.2
    }

    /// True when wet surface freezes at or below 0°C.
    pub fn can_freeze(&self) -> bool {
        self.wetness_01 >= 0.25 && self.temperature_c <= 0.0
    }

    /// Apply wear delta to equipment `durability_01` and return remaining normalized durability.
    pub fn apply_wear(&mut self, wear_delta: f32) -> f32 {
        if wear_delta.is_finite() && wear_delta > 0.0 {
            self.durability_01 = (self.durability_01 - wear_delta).clamp(0.0, 1.0);
        }
        self.durability_01
    }

    /// Repair equipment `durability_01` by `restore_delta`.
    pub fn repair(&mut self, restore_delta: f32) -> f32 {
        if restore_delta.is_finite() && restore_delta > 0.0 {
            self.durability_01 = (self.durability_01 + restore_delta).clamp(0.0, 1.0);
        }
        self.durability_01
    }
}

/// Deterministic elemental chemistry interaction kinds aligned with `chemistry_reactions.v1.json`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ChemistryReactionKind {
    SteamExtinguish,
    ChainArc,
    FlareBurst,
    MeltWet,
    ShatterBonus,
    FlashFreeze,
    WebIgnite,
}

/// Structured result emitted when a chemistry reaction resolves on a target.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ChemistryReactionOutcome {
    pub reaction: ChemistryReactionKind,
    pub cancelled_statuses: Vec<String>,
    pub spawned_statuses: Vec<String>,
    pub damage_multiplier: f32,
    pub chain_radius_m: f32,
    pub temp_delta_c: f32,
    pub vfx_cue: String,
}

/// Output from polymorphic `(PhysicalState × HostArchetype × InteractionChannel)` routing.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct ChannelResolution {
    pub proposals: Vec<StatusProposal>,
    pub contact_damage: f32,
    pub damage_kind: String,
    pub durability_delta: f32,
    pub notes: Vec<String>,
}

/// Resolve polymorphic status/damage/wear outcomes for `(state, target_archetype, channel)`.
pub fn resolve_channel_effect(
    state: &PhysicalState,
    target: TargetRef,
    target_archetype: HostArchetype,
    channel: InteractionChannel,
    payload_tag: &str,
    source_key: &str,
) -> ChannelResolution {
    let mut out = ChannelResolution::default();
    let tag = payload_tag.trim().to_ascii_lowercase().replace(['-', ' '], "_");
    let src = if source_key.trim().is_empty() {
        "channel:default".to_string()
    } else {
        source_key.to_string()
    };

    match channel {
        InteractionChannel::OnConsume => {
            if state.archetype == HostArchetype::FoodItem || state.matter_class == MatterClass::CulinaryFood {
                if state.temperature_c > 85.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "scalded".to_string(),
                        duration_ticks: Some(120),
                        potency: 1.0,
                        source_key: src.clone(),
                        reason: "consume_overheated_food".to_string(),
                    });
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "well_fed".to_string(),
                        duration_ticks: Some(300),
                        potency: 0.5,
                        source_key: src,
                        reason: "consume_food_reduced".to_string(),
                    });
                    out.contact_damage = 4.0;
                    out.damage_kind = "damage_scald".to_string();
                    out.notes.push("food_scalded".to_string());
                } else if state.temperature_c >= 45.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "warmed".to_string(),
                        duration_ticks: Some(360),
                        potency: 1.0,
                        source_key: src.clone(),
                        reason: "consume_hot_food".to_string(),
                    });
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "well_fed".to_string(),
                        duration_ticks: Some(720),
                        potency: 1.35,
                        source_key: src,
                        reason: "consume_hot_food_boosted".to_string(),
                    });
                    out.notes.push("food_warmed_boost".to_string());
                } else if state.temperature_c <= 8.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "refreshed".to_string(),
                        duration_ticks: Some(420),
                        potency: 1.0,
                        source_key: src.clone(),
                        reason: "consume_cold_drink".to_string(),
                    });
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "well_fed".to_string(),
                        duration_ticks: Some(600),
                        potency: 1.0,
                        source_key: src,
                        reason: "consume_chilled_food".to_string(),
                    });
                    out.notes.push("food_refreshed".to_string());
                } else {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "well_fed".to_string(),
                        duration_ticks: Some(600),
                        potency: 1.0,
                        source_key: src,
                        reason: "consume_food".to_string(),
                    });
                }
            }
        }
        InteractionChannel::OnContact => match state.archetype {
            HostArchetype::LiquidHazard => {
                if state.temperature_c >= 450.0 {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "burning".to_string(),
                        duration_ticks: Some(180),
                        potency: 1.4,
                        source_key: src,
                        reason: "contact_lava".to_string(),
                    });
                    out.contact_damage = 14.0;
                    out.damage_kind = "damage_fire".to_string();
                } else if state.temperature_c >= 75.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "scalded".to_string(),
                        duration_ticks: Some(140),
                        potency: 1.15,
                        source_key: src.clone(),
                        reason: "contact_boiling_liquid".to_string(),
                    });
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "wet".to_string(),
                        duration_ticks: Some(160),
                        potency: 0.85,
                        source_key: src,
                        reason: "contact_boiling_wet".to_string(),
                    });
                    out.contact_damage = 8.0;
                    out.damage_kind = "damage_scald".to_string();
                } else if state.temperature_c <= 0.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "wet".to_string(),
                        duration_ticks: Some(180),
                        potency: 0.9,
                        source_key: src.clone(),
                        reason: "contact_freezing_water".to_string(),
                    });
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "chilled".to_string(),
                        duration_ticks: Some(180),
                        potency: 1.0,
                        source_key: src,
                        reason: "contact_freezing_chill".to_string(),
                    });
                    out.contact_damage = 2.0;
                    out.damage_kind = "damage_cold".to_string();
                } else {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "wet".to_string(),
                        duration_ticks: Some(160),
                        potency: 0.75,
                        source_key: src,
                        reason: "contact_liquid".to_string(),
                    });
                }
            }
            HostArchetype::HearthProp | HostArchetype::WoodProp => {
                if state.can_ignite() {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "burning".to_string(),
                        duration_ticks: Some(140),
                        potency: 1.0,
                        source_key: src,
                        reason: "contact_ignited_hearth".to_string(),
                    });
                    out.contact_damage = 6.0;
                    out.damage_kind = "damage_fire".to_string();
                } else if state.temperature_c >= 40.0 {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "warmed".to_string(),
                        duration_ticks: Some(120),
                        potency: 1.0,
                        source_key: src,
                        reason: "contact_warm_hearth".to_string(),
                    });
                }
            }
            _ => {
                if state.can_ignite() {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "burning".to_string(),
                        duration_ticks: Some(120),
                        potency: 1.0,
                        source_key: src,
                        reason: "contact_ignited_surface".to_string(),
                    });
                    out.contact_damage = 5.0;
                    out.damage_kind = "damage_fire".to_string();
                }
            }
        },
        InteractionChannel::OnHit => {
            let mapped = match tag.as_str() {
                "slash" | "bleed" | "bleeding" => Some("bleeding"),
                "rend" | "grievous" | "grievous_wound" => Some("grievous_wound"),
                "lightning" | "shock" | "shocked" => Some("shocked"),
                "silence" | "silenced" | "mute" => Some("silenced"),
                "bash" | "concuss" | "stun" | "stunned" => Some("stunned"),
                "venom" | "envenomed" => Some("envenomed"),
                "poison" | "poisoned" => Some("poisoned"),
                "silk" | "web" | "webbed" => Some("webbed"),
                "oil" | "oiled" => Some("oiled"),
                "water" | "wet" => Some("wet"),
                "soak" | "soaked" => Some("soaked"),
                "frost" | "ice" => {
                    if state.wetness_01 >= 0.25 {
                        Some("frozen")
                    } else {
                        Some("chilled")
                    }
                }
                "fire" | "burning" => {
                    if state.wetness_01 < 0.2 {
                        Some("burning")
                    } else {
                        Some("steamed")
                    }
                }
                _ => None,
            };
            if let Some(status_id) = mapped {
                out.proposals.push(StatusProposal {
                    target,
                    status_id: status_id.to_string(),
                    duration_ticks: None,
                    potency: 1.0,
                    source_key: src,
                    reason: format!("on_hit:{tag}"),
                });
            }
        }
        InteractionChannel::OnTick => {
            if state.can_ignite() {
                out.proposals.push(StatusProposal {
                    target: target.clone(),
                    status_id: "burning".to_string(),
                    duration_ticks: Some(160),
                    potency: 1.0,
                    source_key: src.clone(),
                    reason: "thermal_ignition".to_string(),
                });
            }
            if state.can_freeze() {
                out.proposals.push(StatusProposal {
                    target: target.clone(),
                    status_id: "frozen".to_string(),
                    duration_ticks: Some(100),
                    potency: 1.0,
                    source_key: src.clone(),
                    reason: "thermal_freeze".to_string(),
                });
            } else if target_archetype == HostArchetype::LivingActor {
                if state.temperature_c <= -8.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "frostbitten".to_string(),
                        duration_ticks: Some(180),
                        potency: 1.0,
                        source_key: src.clone(),
                        reason: "thermal_frostbite".to_string(),
                    });
                } else if state.temperature_c <= 4.0 {
                    out.proposals.push(StatusProposal {
                        target: target.clone(),
                        status_id: "chilled".to_string(),
                        duration_ticks: Some(160),
                        potency: 1.0,
                        source_key: src.clone(),
                        reason: "thermal_chill".to_string(),
                    });
                } else if state.temperature_c >= 42.0 && !state.can_ignite() {
                    out.proposals.push(StatusProposal {
                        target,
                        status_id: "overheated".to_string(),
                        duration_ticks: Some(160),
                        potency: 1.0,
                        source_key: src,
                        reason: "thermal_overheat".to_string(),
                    });
                }
            }
        }
        InteractionChannel::OnWear => {
            let wear = match tag.as_str() {
                "weapon_strike" | "strike" => 0.015,
                "weapon_crit" | "crit" => 0.025,
                "tool_mine" | "mine" => 0.020,
                "shield_block" | "block" => 0.025,
                "shield_parry" | "parry" => 0.005,
                "shield_guard_break" | "guard_break" => 0.060,
                "armor_hit" | "hit" => 0.018,
                "garment_weather" | "weather" => 0.004,
                "acid_corrosion" | "acid" => 0.045,
                _ => match target_archetype {
                    HostArchetype::Shield => 0.025,
                    HostArchetype::Garment => 0.006,
                    HostArchetype::MetalEquipment => 0.015,
                    _ => 0.010,
                },
            };
            out.durability_delta = wear;
            out.notes.push(format!("wear:{tag}:{wear:.4}"));
        }
    }

    out
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct StatusRegistry {
    definitions: BTreeMap<String, StatusDefinition>,
}

impl StatusRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    /// Construct a registry preloaded with all 23 canonical statuses from
    /// `data/effects/status_effects.v1.json` plus backward-compatible built-ins
    /// (`warm_meal`, `warm_broth`, `frost_resist`, `warm_hearth`, `steamed`).
    pub fn with_builtin_rules() -> Self {
        let mut registry = Self::new();

        // --- Elemental / Thermal (10) ---
        registry.register(StatusDefinition {
            id: "wet".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 200,
            stat_mods: vec![
                StatMod {
                    stat_key: "shock_vulnerability".to_string(),
                    add: 0.0,
                    mul: 1.5,
                },
                StatMod {
                    stat_key: "fire_resist".to_string(),
                    add: 0.0,
                    mul: 1.25,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -4.0,
            vfx_cues: vec![VfxCue {
                cue_id: "water_droplets".to_string(),
                intensity: 0.6,
            }],
            tags: vec![
                "elemental".to_string(),
                "water".to_string(),
                "wet".to_string(),
            ],
            cancels_tags: vec!["fire".to_string(), "burning".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "soaked".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 260,
            stat_mods: vec![
                StatMod {
                    stat_key: "shock_vulnerability".to_string(),
                    add: 0.0,
                    mul: 2.0,
                },
                StatMod {
                    stat_key: "fire_resist".to_string(),
                    add: 0.0,
                    mul: 1.5,
                },
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.92,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -7.0,
            vfx_cues: vec![VfxCue {
                cue_id: "water_droplets".to_string(),
                intensity: 1.0,
            }],
            tags: vec![
                "elemental".to_string(),
                "water".to_string(),
                "wet".to_string(),
                "soaked".to_string(),
            ],
            cancels_tags: vec!["fire".to_string(), "burning".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "burning".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 160,
            stat_mods: Vec::new(),
            tick_effects: vec![TickEffect {
                kind: "damage_fire".to_string(),
                magnitude: 4.0,
                interval_ticks: 20,
            }],
            ambient_temp_delta_c: 45.0,
            vfx_cues: vec![VfxCue {
                cue_id: "flame_aura".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "elemental".to_string(),
                "fire".to_string(),
                "burning".to_string(),
            ],
            cancels_tags: vec![
                "frozen".to_string(),
                "chilled".to_string(),
                "cold".to_string(),
                "webbed".to_string(),
            ],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "chilled".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 180,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.75,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -12.0,
            vfx_cues: vec![VfxCue {
                cue_id: "frost_mist".to_string(),
                intensity: 0.5,
            }],
            tags: vec![
                "elemental".to_string(),
                "cold".to_string(),
                "chilled".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: vec!["warmth".to_string(), "fire".to_string()],
        });

        registry.register(StatusDefinition {
            id: "frostbitten".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 2,
            default_duration_ticks: 200,
            stat_mods: vec![
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.70,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 0.65,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "damage_cold".to_string(),
                magnitude: 2.5,
                interval_ticks: 25,
            }],
            ambient_temp_delta_c: -18.0,
            vfx_cues: vec![VfxCue {
                cue_id: "frost_mist".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "elemental".to_string(),
                "cold".to_string(),
                "frostbitten".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: vec!["warmth".to_string(), "fire".to_string()],
        });

        registry.register(StatusDefinition {
            id: "frozen".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 100,
            stat_mods: vec![
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.0,
                },
                StatMod {
                    stat_key: "shatter_vulnerability".to_string(),
                    add: 0.0,
                    mul: 1.8,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -25.0,
            vfx_cues: vec![VfxCue {
                cue_id: "ice_encase".to_string(),
                intensity: 1.0,
            }],
            tags: vec![
                "elemental".to_string(),
                "cold".to_string(),
                "frozen".to_string(),
                "crowd_control".to_string(),
            ],
            cancels_tags: vec![
                "wet".to_string(),
                "soaked".to_string(),
                "burning".to_string(),
                "fire".to_string(),
            ],
            blocked_by_tags: vec!["warmth".to_string()],
        });

        registry.register(StatusDefinition {
            id: "scalded".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 120,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.90,
            }],
            tick_effects: vec![TickEffect {
                kind: "damage_scald".to_string(),
                magnitude: 3.0,
                interval_ticks: 20,
            }],
            ambient_temp_delta_c: 18.0,
            vfx_cues: vec![VfxCue {
                cue_id: "steam_wisp".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "elemental".to_string(),
                "heat".to_string(),
                "scalded".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "frozen".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "oiled".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 240,
            stat_mods: vec![
                StatMod {
                    stat_key: "fire_vulnerability".to_string(),
                    add: 0.0,
                    mul: 1.8,
                },
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.90,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "oiled".to_string(),
                intensity: 0.75,
            }],
            tags: vec![
                "elemental".to_string(),
                "flammable".to_string(),
                "oiled".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "warmed".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 360,
            stat_mods: vec![
                StatMod {
                    stat_key: "cold_resist".to_string(),
                    add: 18.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.12,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 10.0,
            vfx_cues: vec![VfxCue {
                cue_id: "steam_wisp".to_string(),
                intensity: 0.35,
            }],
            tags: vec![
                "buff".to_string(),
                "warmth".to_string(),
                "warmed".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "cold".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "overheated".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 180,
            stat_mods: vec![
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 0.65,
                },
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.90,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "damage_heat".to_string(),
                magnitude: 1.8,
                interval_ticks: 30,
            }],
            ambient_temp_delta_c: 16.0,
            vfx_cues: vec![VfxCue {
                cue_id: "steam_wisp".to_string(),
                intensity: 0.45,
            }],
            tags: vec![
                "elemental".to_string(),
                "heat".to_string(),
                "overheated".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "frostbitten".to_string()],
            blocked_by_tags: vec!["cooled".to_string()],
        });

        // --- Combat / Skill / Ecology (8) ---
        registry.register(StatusDefinition {
            id: "bleeding".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 160,
            stat_mods: Vec::new(),
            tick_effects: vec![TickEffect {
                kind: "damage_bleed".to_string(),
                magnitude: 3.5,
                interval_ticks: 20,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "bleeding".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "combat".to_string(),
                "wound".to_string(),
                "bleeding".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "grievous_wound".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 200,
            stat_mods: vec![StatMod {
                stat_key: "healing_received".to_string(),
                add: 0.0,
                mul: 0.5,
            }],
            tick_effects: vec![TickEffect {
                kind: "damage_bleed".to_string(),
                magnitude: 1.5,
                interval_ticks: 30,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "grievous_wound".to_string(),
                intensity: 0.9,
            }],
            tags: vec![
                "combat".to_string(),
                "wound".to_string(),
                "grievous_wound".to_string(),
                "anti_heal".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "shocked".to_string(),
            stack_policy: StackPolicy::ReplaceStronger,
            max_stacks: 1,
            default_duration_ticks: 60,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.65,
            }],
            tick_effects: vec![TickEffect {
                kind: "damage_shock".to_string(),
                magnitude: 5.0,
                interval_ticks: 15,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "electric_arc".to_string(),
                intensity: 0.9,
            }],
            tags: vec![
                "elemental".to_string(),
                "electric".to_string(),
                "shocked".to_string(),
                "interrupt".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "silenced".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 100,
            stat_mods: vec![StatMod {
                stat_key: "spell_cast_allowed".to_string(),
                add: 0.0,
                mul: 0.0,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "silenced".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "combat".to_string(),
                "arcane".to_string(),
                "silenced".to_string(),
                "crowd_control".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "stunned".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 50,
            stat_mods: vec![
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 0.0,
                },
                StatMod {
                    stat_key: "action_allowed".to_string(),
                    add: 0.0,
                    mul: 0.0,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "stunned".to_string(),
                intensity: 1.0,
            }],
            tags: vec![
                "combat".to_string(),
                "stunned".to_string(),
                "crowd_control".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "poisoned".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 220,
            stat_mods: vec![StatMod {
                stat_key: "stamina_regen".to_string(),
                add: 0.0,
                mul: 0.88,
            }],
            tick_effects: vec![TickEffect {
                kind: "damage_poison".to_string(),
                magnitude: 2.8,
                interval_ticks: 25,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "poisoned".to_string(),
                intensity: 0.8,
            }],
            tags: vec![
                "ecology".to_string(),
                "toxin".to_string(),
                "poisoned".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "envenomed".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 240,
            stat_mods: vec![
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 0.80,
                },
                StatMod {
                    stat_key: "healing_received".to_string(),
                    add: 0.0,
                    mul: 0.75,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "damage_poison".to_string(),
                magnitude: 4.5,
                interval_ticks: 20,
            }],
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "poisoned".to_string(),
                intensity: 1.0,
            }],
            tags: vec![
                "ecology".to_string(),
                "toxin".to_string(),
                "envenomed".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "webbed".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 120,
            stat_mods: vec![StatMod {
                stat_key: "move_speed".to_string(),
                add: 0.0,
                mul: 0.25,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "webbed".to_string(),
                intensity: 0.85,
            }],
            tags: vec![
                "ecology".to_string(),
                "flammable".to_string(),
                "webbed".to_string(),
                "crowd_control".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: vec!["fire".to_string()],
        });

        // --- Sustenance / Boons (5) ---
        registry.register(StatusDefinition {
            id: "well_fed".to_string(),
            stack_policy: StackPolicy::Stack,
            max_stacks: 3,
            default_duration_ticks: 600,
            stat_mods: vec![
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.15,
                },
                StatMod {
                    stat_key: "attack_power".to_string(),
                    add: 4.0,
                    mul: 1.0,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "heal_hp".to_string(),
                magnitude: 1.5,
                interval_ticks: 40,
            }],
            ambient_temp_delta_c: 2.0,
            vfx_cues: vec![VfxCue {
                cue_id: "hearth_satiety".to_string(),
                intensity: 0.35,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "well_fed".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "refreshed".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 420,
            stat_mods: vec![
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.25,
                },
                StatMod {
                    stat_key: "heat_resist".to_string(),
                    add: 18.0,
                    mul: 1.0,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: -6.0,
            vfx_cues: vec![VfxCue {
                cue_id: "frost_mist".to_string(),
                intensity: 0.25,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "cooled".to_string(),
                "refreshed".to_string(),
            ],
            cancels_tags: vec!["overheated".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "hasted".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 240,
            stat_mods: vec![
                StatMod {
                    stat_key: "move_speed".to_string(),
                    add: 0.0,
                    mul: 1.28,
                },
                StatMod {
                    stat_key: "attack_speed".to_string(),
                    add: 0.0,
                    mul: 1.20,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "hasted".to_string(),
                intensity: 0.55,
            }],
            tags: vec!["buff".to_string(), "hasted".to_string()],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "fortified".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 300,
            stat_mods: vec![
                StatMod {
                    stat_key: "armor_rating".to_string(),
                    add: 20.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "damage_taken".to_string(),
                    add: 0.0,
                    mul: 0.80,
                },
            ],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "fortified".to_string(),
                intensity: 0.5,
            }],
            tags: vec!["buff".to_string(), "fortified".to_string()],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "blade_quenched".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 1200,
            stat_mods: vec![StatMod {
                stat_key: "attack_power".to_string(),
                add: 0.0,
                mul: 1.20,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 0.0,
            vfx_cues: vec![VfxCue {
                cue_id: "blade_quenched".to_string(),
                intensity: 0.5,
            }],
            tags: vec![
                "buff".to_string(),
                "weapon".to_string(),
                "blade_quenched".to_string(),
            ],
            cancels_tags: Vec::new(),
            blocked_by_tags: Vec::new(),
        });

        // --- Legacy / session built-ins preserved for 100% compatibility ---
        registry.register(StatusDefinition {
            id: "warm_meal".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 600,
            stat_mods: vec![
                StatMod {
                    stat_key: "cold_resist".to_string(),
                    add: 15.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.2,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "heal_hp".to_string(),
                magnitude: 2.0,
                interval_ticks: 40,
            }],
            ambient_temp_delta_c: 10.0,
            vfx_cues: vec![VfxCue {
                cue_id: "warm_steam".to_string(),
                intensity: 0.4,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "warmth".to_string(),
                "warm_meal".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "cold".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "warm_broth".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 500,
            stat_mods: vec![
                StatMod {
                    stat_key: "cold_resist".to_string(),
                    add: 20.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.25,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "heal_hp".to_string(),
                magnitude: 2.5,
                interval_ticks: 30,
            }],
            ambient_temp_delta_c: 12.0,
            vfx_cues: vec![VfxCue {
                cue_id: "warm_steam".to_string(),
                intensity: 0.5,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "warmth".to_string(),
                "warm_broth".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "cold".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "frost_resist".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 600,
            stat_mods: vec![StatMod {
                stat_key: "cold_resist".to_string(),
                add: 35.0,
                mul: 1.0,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 14.0,
            vfx_cues: vec![VfxCue {
                cue_id: "amber_ward".to_string(),
                intensity: 0.55,
            }],
            tags: vec![
                "food".to_string(),
                "buff".to_string(),
                "warmth".to_string(),
                "cold_resist".to_string(),
                "frost_resist".to_string(),
            ],
            cancels_tags: vec![
                "chilled".to_string(),
                "cold".to_string(),
                "frozen".to_string(),
            ],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "warm_hearth".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 120,
            stat_mods: vec![
                StatMod {
                    stat_key: "cold_resist".to_string(),
                    add: 25.0,
                    mul: 1.0,
                },
                StatMod {
                    stat_key: "stamina_regen".to_string(),
                    add: 0.0,
                    mul: 1.15,
                },
            ],
            tick_effects: vec![TickEffect {
                kind: "heal_hp".to_string(),
                magnitude: 1.0,
                interval_ticks: 40,
            }],
            ambient_temp_delta_c: 18.0,
            vfx_cues: vec![VfxCue {
                cue_id: "hearth_glow".to_string(),
                intensity: 0.45,
            }],
            tags: vec![
                "environment".to_string(),
                "warmth".to_string(),
                "warm_hearth".to_string(),
            ],
            cancels_tags: vec!["chilled".to_string(), "cold".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry.register(StatusDefinition {
            id: "steamed".to_string(),
            stack_policy: StackPolicy::Refresh,
            max_stacks: 1,
            default_duration_ticks: 120,
            stat_mods: vec![StatMod {
                stat_key: "cold_resist".to_string(),
                add: 10.0,
                mul: 1.0,
            }],
            tick_effects: Vec::new(),
            ambient_temp_delta_c: 6.0,
            vfx_cues: vec![VfxCue {
                cue_id: "steam_plume".to_string(),
                intensity: 0.7,
            }],
            tags: vec![
                "elemental".to_string(),
                "steam".to_string(),
                "steamed".to_string(),
            ],
            cancels_tags: vec!["frozen".to_string()],
            blocked_by_tags: Vec::new(),
        });

        registry
    }

    pub fn register(&mut self, def: StatusDefinition) {
        self.definitions.insert(def.id.clone(), def);
    }

    pub fn get(&self, status_id: &str) -> Option<&StatusDefinition> {
        self.definitions.get(status_id)
    }

    pub fn contains(&self, status_id: &str) -> bool {
        self.definitions.contains_key(status_id)
    }

    pub fn definitions(&self) -> &BTreeMap<String, StatusDefinition> {
        &self.definitions
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct StatusStore {
    next_instance_id: u64,
    instances: Vec<StatusInstance>,
    #[serde(default)]
    last_step_tick: Option<u64>,
    #[serde(default)]
    expired_instance_ids: BTreeSet<u64>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    physical_states: BTreeMap<String, PhysicalState>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    equipment_durability: BTreeMap<String, f32>,
}

impl StatusStore {
    pub fn new() -> Self {
        Self::default()
    }

    /// Apply a status to `target`, automatically resolving `blocked_by_tags`,
    /// `cancels_tags`, and elemental reactions such as `burning` melting `frozen` into `wet`.
    /// When `source` is provided, updates/stacking/replace-stronger/expiry are serialized per source.
    #[allow(clippy::too_many_arguments)]
    pub fn apply(
        &mut self,
        registry: &StatusRegistry,
        target: TargetRef,
        status_id: &str,
        now_tick: u64,
        duration_override: Option<u64>,
        potency: f32,
        source: Option<EntityId>,
    ) -> Result<StatusApplyOutcome, StatusError> {
        let source_key = source.map(|entity| format!("entity:{}", entity.0));
        self.apply_with_source(
            registry,
            target,
            status_id,
            now_tick,
            duration_override,
            potency,
            source,
            source_key,
        )
    }

    /// Apply a status with an explicit string `source_key`, enabling deterministic per-source
    /// refresh, stacking, replace-stronger, and independent expiry across sources.
    #[allow(clippy::too_many_arguments)]
    pub fn apply_with_source(
        &mut self,
        registry: &StatusRegistry,
        target: TargetRef,
        status_id: &str,
        now_tick: u64,
        duration_override: Option<u64>,
        potency: f32,
        source: Option<EntityId>,
        source_key: Option<String>,
    ) -> Result<StatusApplyOutcome, StatusError> {
        let def = registry
            .get(status_id)
            .ok_or_else(|| StatusError::UnknownStatus(status_id.to_string()))?;

        // 1. Check whether any active status on `target` blocks this status via `blocked_by_tags`.
        if !def.blocked_by_tags.is_empty() {
            for inst in &self.instances {
                if inst.target == target && inst.expires_tick > now_tick {
                    if let Some(existing_def) = registry.get(&inst.status_id) {
                        if has_tag_overlap(&existing_def.tags, &def.blocked_by_tags) {
                            return Ok(StatusApplyOutcome::Blocked {
                                blocked_by: inst.status_id.clone(),
                            });
                        }
                    }
                }
            }
        }

        // 2. Cancel existing statuses matching `cancels_tags`.
        let mut cancelled_status_ids = Vec::new();
        let mut melted_frozen = false;

        if !def.cancels_tags.is_empty() {
            self.instances.retain(|inst| {
                if inst.target != target {
                    return true;
                }
                let should_cancel = registry
                    .get(&inst.status_id)
                    .map(|existing_def| has_tag_overlap(&existing_def.tags, &def.cancels_tags))
                    .unwrap_or(false);
                if should_cancel {
                    if inst.status_id == "frozen"
                        || registry
                            .get(&inst.status_id)
                            .map(|d| d.tags.iter().any(|t| t == "frozen"))
                            .unwrap_or(false)
                    {
                        melted_frozen = true;
                    }
                    cancelled_status_ids.push(inst.status_id.clone());
                    false
                } else {
                    true
                }
            });
        }

        let clean_potency = if potency.is_finite() {
            potency.max(0.0)
        } else {
            1.0
        };

        // 3. Elemental reaction: fire/burning melting frozen converts the target to `wet`.
        let is_fire_like = def.id == "burning"
            || def.tags.iter().any(|t| t == "fire" || t == "burning");
        if melted_frozen && is_fire_like {
            if let Some(wet_def) = registry.get("wet") {
                let wet_duration = wet_def.default_duration_ticks.max(1);
                let wet_id = self.upsert_instance(
                    wet_def,
                    target,
                    now_tick,
                    wet_duration,
                    clean_potency.max(0.5),
                    source,
                    source_key,
                );
                return Ok(StatusApplyOutcome::Transformed {
                    instance_id: wet_id,
                    spawned_status_id: wet_def.id.clone(),
                    cancelled_status_ids,
                });
            }
        }

        // 4. Insert or merge according to `StackPolicy` serialized by `(target, status_id, source_key)`.
        let duration = duration_override
            .unwrap_or(def.default_duration_ticks)
            .max(1);

        if def.stack_policy == StackPolicy::ReplaceStronger {
            if let Some(existing) = self.instances.iter_mut().find(|inst| {
                inst.target == target
                    && inst.status_id == def.id
                    && inst.source_key == source_key
            }) {
                if clean_potency < existing.potency {
                    return Ok(StatusApplyOutcome::IgnoredWeaker {
                        existing_instance_id: existing.instance_id,
                    });
                }
                existing.potency = clean_potency;
                existing.applied_tick = now_tick;
                existing.expires_tick = existing
                    .expires_tick
                    .max(now_tick.saturating_add(duration));
                existing.source_entity = source;
                existing.source_key = source_key;
                return Ok(StatusApplyOutcome::Applied {
                    instance_id: existing.instance_id,
                    cancelled_status_ids,
                });
            }
        }

        let instance_id = self.upsert_instance(
            def,
            target,
            now_tick,
            duration,
            clean_potency,
            source,
            source_key,
        );

        Ok(StatusApplyOutcome::Applied {
            instance_id,
            cancelled_status_ids,
        })
    }

    /// Evaluate and execute deterministic chemistry reactions for `incoming_tag` against
    /// active statuses on `target` (`burning+wet`, `burning+oiled`, `shocked+wet`,
    /// `frozen+fire`, `frozen+blunt`, `wet+frost`, `webbed+fire`).
    pub fn evaluate_chemistry_reaction(
        &mut self,
        registry: &StatusRegistry,
        target: &TargetRef,
        incoming_tag: &str,
        now_tick: u64,
    ) -> Option<ChemistryReactionOutcome> {
        let tag = incoming_tag.trim().to_ascii_lowercase().replace(['-', ' '], "_");
        let has_burning = self.has_status(target, "burning");
        let has_wet = self.has_status(target, "wet") || self.has_status(target, "soaked");
        let has_oiled = self.has_status(target, "oiled");
        let has_frozen = self.has_status(target, "frozen");
        let has_shocked = self.has_status(target, "shocked");
        let has_webbed = self.has_status(target, "webbed");

        let is_water = matches!(tag.as_str(), "wet" | "soaked" | "water");
        let is_fire = matches!(tag.as_str(), "burning" | "fire");
        let is_shock = matches!(tag.as_str(), "shocked" | "lightning" | "electric");
        let is_oil = matches!(tag.as_str(), "oiled" | "oil");
        let is_blunt = matches!(
            tag.as_str(),
            "blunt" | "heavy_physical" | "bash" | "earth" | "hammer"
        );
        let is_frost = matches!(tag.as_str(), "frost" | "ice" | "frozen");

        // Priority 100: burning + wet -> steam_extinguish
        if (has_burning && is_water) || (has_wet && is_fire) {
            self.remove_status(target, "burning");
            if registry.contains("steamed") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "steamed",
                    now_tick,
                    Some(120),
                    1.0,
                    None,
                    Some("reaction:steam_extinguish".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::SteamExtinguish,
                cancelled_statuses: vec!["burning".to_string()],
                spawned_statuses: vec!["steamed".to_string()],
                damage_multiplier: 1.35,
                chain_radius_m: 0.0,
                temp_delta_c: -160.0,
                vfx_cue: "steam_wisp".to_string(),
            });
        }

        // Priority 95: burning + oiled -> flare_burst
        if (has_oiled && is_fire) || (has_burning && is_oil) {
            self.remove_status(target, "oiled");
            if registry.contains("burning") {
                for _ in 0..2 {
                    let _ = self.apply_with_source(
                        registry,
                        target.clone(),
                        "burning",
                        now_tick,
                        Some(180),
                        1.6,
                        None,
                        Some("reaction:flare_burst".to_string()),
                    );
                }
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::FlareBurst,
                cancelled_statuses: vec!["oiled".to_string()],
                spawned_statuses: vec!["burning".to_string()],
                damage_multiplier: 1.75,
                chain_radius_m: 3.5,
                temp_delta_c: 180.0,
                vfx_cue: "burning".to_string(),
            });
        }

        // Priority 90: shocked + wet -> chain_arc
        if (has_wet && is_shock) || (has_shocked && is_water) {
            if registry.contains("shocked") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "shocked",
                    now_tick,
                    Some(70),
                    1.5,
                    None,
                    Some("reaction:chain_arc".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::ChainArc,
                cancelled_statuses: Vec::new(),
                spawned_statuses: vec!["shocked".to_string()],
                damage_multiplier: 1.5,
                chain_radius_m: 6.5,
                temp_delta_c: 8.0,
                vfx_cue: "shocked".to_string(),
            });
        }

        // Priority 85: frozen + blunt -> shatter_bonus
        if has_frozen && is_blunt {
            self.remove_status(target, "frozen");
            if registry.contains("bleeding") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "bleeding",
                    now_tick,
                    Some(120),
                    1.0,
                    None,
                    Some("reaction:shatter_bonus".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::ShatterBonus,
                cancelled_statuses: vec!["frozen".to_string()],
                spawned_statuses: vec!["bleeding".to_string()],
                damage_multiplier: 1.8,
                chain_radius_m: 0.0,
                temp_delta_c: 4.0,
                vfx_cue: "frost_mist".to_string(),
            });
        }

        // Priority 80: frozen + fire -> melt_wet
        if has_frozen && is_fire {
            self.remove_status(target, "frozen");
            if registry.contains("wet") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "wet",
                    now_tick,
                    Some(180),
                    0.85,
                    None,
                    Some("reaction:melt_wet".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::MeltWet,
                cancelled_statuses: vec!["frozen".to_string()],
                spawned_statuses: vec!["wet".to_string()],
                damage_multiplier: 1.4,
                chain_radius_m: 0.0,
                temp_delta_c: 22.0,
                vfx_cue: "steam_wisp".to_string(),
            });
        }

        // Priority 75: wet + frost -> flash_freeze
        if has_wet && is_frost {
            self.remove_status(target, "wet");
            self.remove_status(target, "soaked");
            if registry.contains("frozen") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "frozen",
                    now_tick,
                    Some(100),
                    1.0,
                    None,
                    Some("reaction:flash_freeze".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::FlashFreeze,
                cancelled_statuses: vec!["wet".to_string(), "soaked".to_string()],
                spawned_statuses: vec!["frozen".to_string()],
                damage_multiplier: 1.25,
                chain_radius_m: 0.0,
                temp_delta_c: -24.0,
                vfx_cue: "frost_mist".to_string(),
            });
        }

        // Priority 70: webbed + fire -> web_ignite
        if has_webbed && is_fire {
            self.remove_status(target, "webbed");
            if registry.contains("burning") {
                let _ = self.apply_with_source(
                    registry,
                    target.clone(),
                    "burning",
                    now_tick,
                    Some(160),
                    1.2,
                    None,
                    Some("reaction:web_ignite".to_string()),
                );
            }
            return Some(ChemistryReactionOutcome {
                reaction: ChemistryReactionKind::WebIgnite,
                cancelled_statuses: vec!["webbed".to_string()],
                spawned_statuses: vec!["burning".to_string()],
                damage_multiplier: 1.35,
                chain_radius_m: 2.0,
                temp_delta_c: 95.0,
                vfx_cue: "burning".to_string(),
            });
        }

        None
    }

    /// Remove all instances of `status_id` from `target`.
    pub fn remove_status(&mut self, target: &TargetRef, status_id: &str) -> bool {
        let before = self.instances.len();
        self.instances
            .retain(|inst| !(&inst.target == target && inst.status_id == status_id));
        self.instances.len() != before
    }

    /// Apply a single chemistry/external `StatusProposal` through the authoritative store.
    pub fn apply_proposal(
        &mut self,
        registry: &StatusRegistry,
        proposal: &StatusProposal,
        now_tick: u64,
    ) -> Result<StatusApplyOutcome, StatusError> {
        self.apply_with_source(
            registry,
            proposal.target.clone(),
            &proposal.status_id,
            now_tick,
            proposal.duration_ticks,
            proposal.potency,
            None,
            Some(proposal.source_key.clone()),
        )
    }

    /// Apply a batch of status proposals serially in deterministic order.
    pub fn apply_proposals_serial(
        &mut self,
        registry: &StatusRegistry,
        proposals: &[StatusProposal],
        now_tick: u64,
    ) -> Result<Vec<StatusApplyOutcome>, StatusError> {
        let mut outcomes = Vec::with_capacity(proposals.len());
        for proposal in proposals {
            let outcome = self.apply_proposal(registry, proposal, now_tick)?;
            outcomes.push(outcome);
        }
        Ok(outcomes)
    }

    /// Remove a specific status instance matching `(target, status_id, source_key)`.
    pub fn remove_by_source(
        &mut self,
        target: &TargetRef,
        status_id: &str,
        source_key: &str,
    ) -> bool {
        let before = self.instances.len();
        self.instances.retain(|inst| {
            !(&inst.target == target
                && inst.status_id == status_id
                && inst.source_key.as_deref() == Some(source_key))
        });
        self.instances.len() != before
    }

    /// Track or update a continuous `PhysicalState` for `target_key`.
    pub fn set_physical_state(&mut self, target_key: impl Into<String>, mut state: PhysicalState) {
        state.clamp_in_place();
        self.physical_states.insert(target_key.into(), state);
    }

    pub fn physical_state(&self, target_key: &str) -> Option<&PhysicalState> {
        self.physical_states.get(target_key)
    }

    pub fn physical_state_mut(&mut self, target_key: &str) -> Option<&mut PhysicalState> {
        self.physical_states.get_mut(target_key)
    }

    pub fn physical_states(&self) -> &BTreeMap<String, PhysicalState> {
        &self.physical_states
    }

    /// Advance Newton thermal relaxation for all tracked `PhysicalState`s and return
    /// any deterministic thermal status proposals (ignition strictly requires `can_ignite()`).
    pub fn step_physical_states(
        &mut self,
        ambient_temp_c: f32,
        dt_s: f32,
    ) -> Vec<(String, ChannelResolution)> {
        let mut resolutions = Vec::new();
        for (key, phys) in &mut self.physical_states {
            phys.step_newton_thermal(ambient_temp_c, dt_s);
            let target = target_ref_from_key(key);
            let res = resolve_channel_effect(
                phys,
                target,
                phys.archetype,
                InteractionChannel::OnTick,
                "thermal_tick",
                "phys:thermal_tick",
            );
            if !res.proposals.is_empty() {
                resolutions.push((key.clone(), res));
            }
        }
        resolutions
    }

    /// Degrade normalized `durability_01` for an equipment slot (`weapon`, `shield`, `armor`, `tool`, `garment`).
    pub fn degrade_equipment(&mut self, slot_key: &str, wear_delta: f32) -> f32 {
        let cur = self.equipment_durability.get(slot_key).copied().unwrap_or(1.0);
        let delta = if wear_delta.is_finite() && wear_delta > 0.0 {
            wear_delta
        } else {
            0.0
        };
        let next = (cur - delta).clamp(0.0, 1.0);
        self.equipment_durability.insert(slot_key.to_string(), next);
        next
    }

    /// Restore normalized `durability_01` for an equipment slot.
    pub fn repair_equipment(&mut self, slot_key: &str, restore_delta: f32) -> f32 {
        let cur = self.equipment_durability.get(slot_key).copied().unwrap_or(1.0);
        let delta = if restore_delta.is_finite() && restore_delta > 0.0 {
            restore_delta
        } else {
            0.0
        };
        let next = (cur + delta).clamp(0.0, 1.0);
        self.equipment_durability.insert(slot_key.to_string(), next);
        next
    }

    pub fn equipment_durability_01(&self, slot_key: &str) -> f32 {
        self.equipment_durability
            .get(slot_key)
            .copied()
            .unwrap_or(1.0)
            .clamp(0.0, 1.0)
    }

    pub fn equipment_durabilities(&self) -> &BTreeMap<String, f32> {
        &self.equipment_durability
    }

    /// True if `target` is currently blocked from casting spells (`silenced` or `stunned`/`frozen`).
    pub fn is_silenced(&self, target: &TargetRef) -> bool {
        self.has_status(target, "silenced")
    }

    /// True if `target` is currently disabled from acting (`stunned` or `frozen`).
    pub fn is_stunned(&self, target: &TargetRef) -> bool {
        self.has_status(target, "stunned") || self.has_status(target, "frozen")
    }

    /// Combined healing received multiplier (`0.5` under `grievous_wound`).
    pub fn healing_multiplier(&self, registry: &StatusRegistry, target: &TargetRef) -> f32 {
        self.stat_multiplier(registry, target, "healing_received")
            .clamp(0.0, 4.0)
    }

    /// Advance status timers to `now_tick`, emit periodic tick effects, and prune expired statuses.
    ///
    /// Enforces an idempotent tick watermark (`last_step_tick`) and records expired instance IDs
    /// so re-stepping at the same or earlier tick (including immediately after snapshot restore)
    /// never emits duplicate expiries or duplicate periodic ticks.
    pub fn step(&mut self, registry: &StatusRegistry, now_tick: u64) -> Vec<StatusTickOutput> {
        if let Some(prev_tick) = self.last_step_tick {
            if now_tick <= prev_tick {
                return Vec::new();
            }
        }

        let mut outputs = Vec::new();

        for inst in &self.instances {
            if now_tick >= inst.expires_tick {
                if self.expired_instance_ids.insert(inst.instance_id) {
                    outputs.push(StatusTickOutput {
                        instance_id: inst.instance_id,
                        status_id: inst.status_id.clone(),
                        target: inst.target.clone(),
                        kind: "expired".to_string(),
                        magnitude: 0.0,
                        tick: now_tick,
                        expired: true,
                    });
                }
                continue;
            }

            if let Some(def) = registry.get(&inst.status_id) {
                for eff in &def.tick_effects {
                    if eff.interval_ticks > 0
                        && now_tick > inst.applied_tick
                        && (now_tick - inst.applied_tick) % eff.interval_ticks == 0
                    {
                        outputs.push(StatusTickOutput {
                            instance_id: inst.instance_id,
                            status_id: inst.status_id.clone(),
                            target: inst.target.clone(),
                            kind: eff.kind.clone(),
                            magnitude: eff.magnitude * (inst.stacks as f32) * inst.potency,
                            tick: now_tick,
                            expired: false,
                        });
                    }
                }
            }
        }

        self.instances.retain(|inst| now_tick < inst.expires_tick);
        self.last_step_tick = Some(now_tick);
        outputs
    }

    /// Return the highest tick processed by `step`, if any.
    pub fn last_step_tick(&self) -> Option<u64> {
        self.last_step_tick
    }

    /// Return `true` if `instance_id` has already been expired by `step`.
    pub fn is_expired_id(&self, instance_id: u64) -> bool {
        self.expired_instance_ids.contains(&instance_id)
    }

    /// Read-only view of all active status instances.
    pub fn instances(&self) -> &[StatusInstance] {
        &self.instances
    }

    /// Return all status instances currently attached to `target`.
    pub fn query_target(&self, target: &TargetRef) -> Vec<&StatusInstance> {
        self.instances
            .iter()
            .filter(|inst| &inst.target == target)
            .collect()
    }

    /// Check whether `target` currently has a status with `status_id`.
    pub fn has_status(&self, target: &TargetRef, status_id: &str) -> bool {
        self.instances
            .iter()
            .any(|inst| &inst.target == target && inst.status_id == status_id)
    }

    /// Compute the combined multiplicative modifier for `stat_key` across all statuses on `target`.
    pub fn stat_multiplier(
        &self,
        registry: &StatusRegistry,
        target: &TargetRef,
        stat_key: &str,
    ) -> f32 {
        let mut product = 1.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                for stat_mod in &def.stat_mods {
                    if stat_mod.stat_key == stat_key {
                        let stacks = inst.stacks.max(1).min(i32::MAX as u32) as i32;
                        product *= stat_mod.mul.powi(stacks);
                    }
                }
            }
        }
        product
    }

    /// Compute the combined additive modifier for `stat_key` across all statuses on `target`.
    pub fn stat_additive(
        &self,
        registry: &StatusRegistry,
        target: &TargetRef,
        stat_key: &str,
    ) -> f32 {
        let mut total = 0.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                for stat_mod in &def.stat_mods {
                    if stat_mod.stat_key == stat_key {
                        total += stat_mod.add * (inst.stacks as f32) * inst.potency;
                    }
                }
            }
        }
        total
    }

    /// Sum ambient temperature offsets contributed by active statuses on `target`.
    pub fn ambient_temp_delta_c(&self, registry: &StatusRegistry, target: &TargetRef) -> f32 {
        let mut total = 0.0_f32;
        for inst in &self.instances {
            if &inst.target != target {
                continue;
            }
            if let Some(def) = registry.get(&inst.status_id) {
                total += def.ambient_temp_delta_c * (inst.stacks as f32);
            }
        }
        total
    }

    pub fn len(&self) -> usize {
        self.instances.len()
    }

    pub fn is_empty(&self) -> bool {
        self.instances.is_empty()
    }

    #[allow(clippy::too_many_arguments)]
    fn upsert_instance(
        &mut self,
        def: &StatusDefinition,
        target: TargetRef,
        now_tick: u64,
        duration: u64,
        potency: f32,
        source: Option<EntityId>,
        source_key: Option<String>,
    ) -> u64 {
        let expires_tick = now_tick.saturating_add(duration);
        match def.stack_policy {
            StackPolicy::Refresh => {
                if let Some(existing) = self.instances.iter_mut().find(|inst| {
                    inst.target == target
                        && inst.status_id == def.id
                        && inst.source_key == source_key
                }) {
                    existing.applied_tick = now_tick;
                    existing.expires_tick = existing.expires_tick.max(expires_tick);
                    existing.potency = existing.potency.max(potency);
                    if source.is_some() {
                        existing.source_entity = source;
                    }
                    return existing.instance_id;
                }
            }
            StackPolicy::Stack => {
                if let Some(existing) = self.instances.iter_mut().find(|inst| {
                    inst.target == target
                        && inst.status_id == def.id
                        && inst.source_key == source_key
                }) {
                    let cap = def.max_stacks.max(1);
                    existing.stacks = existing.stacks.saturating_add(1).min(cap);
                    existing.applied_tick = now_tick;
                    existing.expires_tick = existing.expires_tick.max(expires_tick);
                    existing.potency = existing.potency.max(potency);
                    if source.is_some() {
                        existing.source_entity = source;
                    }
                    return existing.instance_id;
                }
            }
            StackPolicy::ReplaceStronger | StackPolicy::Independent => {}
        }

        self.next_instance_id = self.next_instance_id.saturating_add(1);
        let instance_id = self.next_instance_id;
        self.instances.push(StatusInstance {
            instance_id,
            status_id: def.id.clone(),
            target,
            stacks: 1,
            potency,
            applied_tick: now_tick,
            expires_tick,
            source_entity: source,
            source_key,
        });
        instance_id
    }
}

/// Pure proposal adapter: derives deterministic `StatusProposal` entries from a legacy
/// `ElementState` without mutating `StatusStore`.
pub fn propose_statuses_from_chemistry(
    target: TargetRef,
    element: &ElementState,
    source_key: impl Into<String>,
) -> Vec<StatusProposal> {
    let source = source_key.into();
    let mut proposals = Vec::new();
    if element.burning {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "burning".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_burning".to_string(),
        });
    }
    if element.wet01 >= 0.35 {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: element.wet01.clamp(0.35, 1.0),
            source_key: source.clone(),
            reason: "chemistry_wet".to_string(),
        });
    }
    if element.frozen {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "frozen".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_frozen".to_string(),
        });
    } else if element.temp_c <= 5.0 {
        proposals.push(StatusProposal {
            target: target.clone(),
            status_id: "chilled".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source.clone(),
            reason: "chemistry_cold".to_string(),
        });
    }
    if element.electrified {
        proposals.push(StatusProposal {
            target,
            status_id: "shocked".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_electrified".to_string(),
        });
    }
    proposals
}

/// Pure proposal adapter: converts a legacy `ChemistryEvent` into zero or more
/// `StatusProposal` values without directly mutating `StatusStore`.
pub fn propose_statuses_from_chemistry_event(
    target: TargetRef,
    event: &ChemistryEvent,
    source_key: impl Into<String>,
) -> Vec<StatusProposal> {
    let source = source_key.into();
    match event {
        ChemistryEvent::Ignited { .. } => vec![StatusProposal {
            target,
            status_id: "burning".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_event_ignited".to_string(),
        }],
        ChemistryEvent::ExtinguishedWithSteam {
            steam_intensity01, ..
        } => vec![StatusProposal {
            target,
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: steam_intensity01.clamp(0.35, 1.0),
            source_key: source,
            reason: "chemistry_event_extinguished".to_string(),
        }],
        ChemistryEvent::Frozen { .. } => vec![StatusProposal {
            target,
            status_id: "frozen".to_string(),
            duration_ticks: None,
            potency: 1.0,
            source_key: source,
            reason: "chemistry_event_frozen".to_string(),
        }],
        ChemistryEvent::Thawed { .. } => vec![StatusProposal {
            target,
            status_id: "wet".to_string(),
            duration_ticks: None,
            potency: 0.6,
            source_key: source,
            reason: "chemistry_event_thawed".to_string(),
        }],
        ChemistryEvent::ElectricConducted { conductivity01, .. } => vec![StatusProposal {
            target,
            status_id: "shocked".to_string(),
            duration_ticks: None,
            potency: conductivity01.clamp(0.2, 2.0),
            source_key: source,
            reason: "chemistry_event_electric".to_string(),
        }],
    }
}

/// Synchronize active elemental statuses in `StatusStore` for `target` at `now_tick`
/// into an `ElementState` from `crate::chemistry`.
pub fn bridge_status_to_chemistry(
    store: &StatusStore,
    target: &TargetRef,
    element: &mut ElementState,
    now_tick: u64,
) {
    let mut has_wet = false;
    let mut has_burning = false;
    let mut has_frozen = false;
    let mut has_shocked = false;
    let mut has_warm_meal = false;
    let mut has_chilled = false;
    let mut max_wet_potency = 0.0_f32;
    let mut max_burn_stacks = 0_u32;

    for inst in store.query_target(target) {
        if inst.expires_tick <= now_tick {
            continue;
        }
        match inst.status_id.as_str() {
            "wet" | "soaked" => {
                has_wet = true;
                max_wet_potency = max_wet_potency.max(inst.potency);
            }
            "burning" => {
                has_burning = true;
                max_burn_stacks = max_burn_stacks.max(inst.stacks);
            }
            "frozen" => {
                has_frozen = true;
            }
            "chilled" | "frostbitten" => {
                has_chilled = true;
            }
            "shocked" => {
                has_shocked = true;
            }
            "warm_meal" | "warmed" => {
                has_warm_meal = true;
            }
            _ => {}
        }
    }

    if has_wet {
        let target_wet = (0.5 * max_wet_potency.max(0.7)).clamp(0.35, 1.0);
        element.wet01 = element.wet01.max(target_wet);
        element.burning = false;
        if !has_frozen {
            element.frozen = false;
        }
    }

    if has_burning {
        element.burning = true;
        element.frozen = false;
        element.wet01 = 0.0;
        let burn_temp = 260.0 + 40.0 * (max_burn_stacks.max(1) as f32);
        element.temp_c = element.temp_c.max(burn_temp);
    } else if has_wet || has_frozen {
        element.burning = false;
    }

    if has_frozen {
        element.frozen = true;
        element.burning = false;
        element.temp_c = element.temp_c.min(-5.0);
    } else if has_warm_meal {
        element.frozen = false;
        element.temp_c = element.temp_c.max(24.0);
    } else if has_chilled {
        element.temp_c = element.temp_c.min(5.0);
    }

    element.electrified = has_shocked;
}

fn target_ref_from_key(key: &str) -> TargetRef {
    if let Some(rest) = key.strip_prefix("entity:") {
        if let Ok(id) = rest.parse::<u64>() {
            return TargetRef::Entity(EntityId(id));
        }
    }
    if let Some(rest) = key.strip_prefix("item:") {
        return TargetRef::ItemInstance(rest.to_string());
    }
    if let Some(rest) = key.strip_prefix("food:") {
        return TargetRef::FoodServing(rest.to_string());
    }
    TargetRef::Region(key.to_string())
}

fn sanitize_clamp(value: f32, min: f32, max: f32, fallback: f32) -> f32 {
    if value.is_finite() {
        value.clamp(min, max)
    } else {
        fallback.clamp(min, max)
    }
}

fn has_tag_overlap(lhs: &[String], rhs: &[String]) -> bool {
    lhs.iter().any(|tag| rhs.iter().any(|other| tag == other))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn registry_contains_all_23_canonical_statuses() {
        let reg = StatusRegistry::with_builtin_rules();
        let required = [
            "burning",
            "frozen",
            "chilled",
            "frostbitten",
            "scalded",
            "wet",
            "soaked",
            "oiled",
            "warmed",
            "overheated",
            "bleeding",
            "grievous_wound",
            "shocked",
            "silenced",
            "stunned",
            "poisoned",
            "envenomed",
            "webbed",
            "well_fed",
            "refreshed",
            "hasted",
            "fortified",
            "blade_quenched",
        ];
        assert!(reg.definitions().len() >= 23);
        for id in required {
            assert!(reg.contains(id), "missing required status definition: {id}");
        }
    }

    #[test]
    fn physical_state_newton_thermal_and_burning_separation() {
        let mut soup = PhysicalState::new(75.0, HostArchetype::FoodItem, MatterClass::CulinaryFood);
        assert!(!soup.can_ignite(), "75C hot soup must NOT ignite burning");
        assert!((soup.delta_t_c(-5.0) - 80.0).abs() < 1e-4);
        assert!((soup.delta_t_c(40.0) - 35.0).abs() < 1e-4);

        let initial_temp = soup.temperature_c;
        soup.step_newton_thermal(-5.0, 10.0);
        assert!(
            soup.temperature_c < initial_temp && soup.temperature_c > -5.0,
            "Newton cooling must exponentially decay toward ambient (-5C)"
        );

        let mut wet_wood = PhysicalState::new(260.0, HostArchetype::WoodProp, MatterClass::WoodFuel);
        wet_wood.wetness_01 = 0.6;
        assert!(
            !wet_wood.can_ignite(),
            "wetness >= 0.2 must block ignition even above 220C"
        );
        wet_wood.wetness_01 = 0.1;
        assert!(
            wet_wood.can_ignite(),
            "dry surface at >= ignition_c must ignite burning"
        );
    }

    #[test]
    fn chemistry_reactions_matrix_deterministic() {
        let reg = StatusRegistry::with_builtin_rules();
        let mut store = StatusStore::new();
        let target = TargetRef::Entity(EntityId(7));

        // 1. burning + wet -> steam_extinguish
        store.apply(&reg, target.clone(), "burning", 10, Some(100), 1.0, None).unwrap();
        let r1 = store.evaluate_chemistry_reaction(&reg, &target, "wet", 12).expect("steam extinguish");
        assert_eq!(r1.reaction, ChemistryReactionKind::SteamExtinguish);
        assert!(!store.has_status(&target, "burning"));
        assert!(store.has_status(&target, "steamed"));

        // 2. shocked + wet -> chain_arc
        store.apply(&reg, target.clone(), "wet", 15, Some(100), 1.0, None).unwrap();
        let r2 = store.evaluate_chemistry_reaction(&reg, &target, "shocked", 16).expect("chain arc");
        assert_eq!(r2.reaction, ChemistryReactionKind::ChainArc);
        assert!(r2.chain_radius_m > 0.0);
        assert!((r2.damage_multiplier - 1.5).abs() < 1e-5);

        // 3. burning + oiled -> flare_burst
        let target2 = TargetRef::Entity(EntityId(8));
        store.apply(&reg, target2.clone(), "oiled", 20, Some(100), 1.0, None).unwrap();
        let r3 = store.evaluate_chemistry_reaction(&reg, &target2, "burning", 21).expect("flare burst");
        assert_eq!(r3.reaction, ChemistryReactionKind::FlareBurst);
        assert!(!store.has_status(&target2, "oiled"));
        assert!(store.has_status(&target2, "burning"));
        assert!((r3.damage_multiplier - 1.75).abs() < 1e-5);

        // 4. frozen + blunt -> shatter_bonus
        let target3 = TargetRef::Entity(EntityId(9));
        store.apply(&reg, target3.clone(), "frozen", 30, Some(100), 1.0, None).unwrap();
        let r4 = store.evaluate_chemistry_reaction(&reg, &target3, "blunt", 31).expect("shatter bonus");
        assert_eq!(r4.reaction, ChemistryReactionKind::ShatterBonus);
        assert!(!store.has_status(&target3, "frozen"));
        assert!((r4.damage_multiplier - 1.8).abs() < 1e-5);

        // 5. frozen + fire -> melt_wet
        let target4 = TargetRef::Entity(EntityId(10));
        store.apply(&reg, target4.clone(), "frozen", 40, Some(100), 1.0, None).unwrap();
        let r5 = store.evaluate_chemistry_reaction(&reg, &target4, "fire", 41).expect("melt wet");
        assert_eq!(r5.reaction, ChemistryReactionKind::MeltWet);
        assert!(!store.has_status(&target4, "frozen"));
        assert!(store.has_status(&target4, "wet"));
    }

    #[test]
    fn polymorphic_channels_and_combat_constraints() {
        let reg = StatusRegistry::with_builtin_rules();
        let mut store = StatusStore::new();
        let hero = TargetRef::Entity(EntityId(1));

        // on_consume: warm food -> warmed + boosted well_fed
        let warm_soup = PhysicalState::new(72.0, HostArchetype::FoodItem, MatterClass::CulinaryFood);
        let c_warm = resolve_channel_effect(
            &warm_soup,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnConsume,
            "soup",
            "meal:soup",
        );
        assert!(c_warm.proposals.iter().any(|p| p.status_id == "warmed"));
        assert!(c_warm.proposals.iter().any(|p| p.status_id == "well_fed" && p.potency > 1.2));

        // on_consume: scorching food (>85C) -> scalded
        let hot_soup = PhysicalState::new(96.0, HostArchetype::FoodItem, MatterClass::CulinaryFood);
        let c_scald = resolve_channel_effect(
            &hot_soup,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnConsume,
            "soup",
            "meal:hot_soup",
        );
        assert!(c_scald.proposals.iter().any(|p| p.status_id == "scalded"));
        assert!(c_scald.contact_damage > 0.0);

        // on_contact: boiling liquid & lava
        let boiling = PhysicalState::new(94.0, HostArchetype::LiquidHazard, MatterClass::Liquid);
        let c_boil = resolve_channel_effect(
            &boiling,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnContact,
            "boiling",
            "env:boiling",
        );
        assert!(c_boil.proposals.iter().any(|p| p.status_id == "scalded"));
        assert!(c_boil.contact_damage >= 8.0);

        let lava = PhysicalState::new(900.0, HostArchetype::LiquidHazard, MatterClass::Liquid);
        let c_lava = resolve_channel_effect(
            &lava,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnContact,
            "lava",
            "env:lava",
        );
        assert!(c_lava.proposals.iter().any(|p| p.status_id == "burning"));
        assert!(c_lava.contact_damage >= 14.0);

        // on_hit: grievous_wound halves healing; silenced blocks cast; stunned disables action
        store.apply(&reg, hero.clone(), "grievous_wound", 10, Some(100), 1.0, None).unwrap();
        assert!((store.healing_multiplier(&reg, &hero) - 0.5).abs() < 1e-5);
        store.apply(&reg, hero.clone(), "silenced", 10, Some(100), 1.0, None).unwrap();
        assert!(store.is_silenced(&hero));
        store.apply(&reg, hero.clone(), "stunned", 10, Some(100), 1.0, None).unwrap();
        assert!(store.is_stunned(&hero));

        // on_wear: equipment durability degradation
        let shield_phys = PhysicalState::new(20.0, HostArchetype::Shield, MatterClass::Metal);
        let w_block = resolve_channel_effect(
            &shield_phys,
            TargetRef::ItemInstance("player_shield".to_string()),
            HostArchetype::Shield,
            InteractionChannel::OnWear,
            "shield_block",
            "combat:block",
        );
        assert!(w_block.durability_delta > 0.0);
        let after = store.degrade_equipment("shield", w_block.durability_delta);
        assert!(after < 1.0 && (after - (1.0 - w_block.durability_delta)).abs() < 1e-5);
    }

    #[test]
    fn chemistry_flash_freeze_reaction_deterministic() {
        let reg = StatusRegistry::with_builtin_rules();
        let mut store = StatusStore::new();

        // Case 1: wet + frost -> flash_freeze
        let target_wet = TargetRef::Entity(EntityId(21));
        store
            .apply(&reg, target_wet.clone(), "wet", 10, Some(120), 1.0, None)
            .unwrap();
        let rx = store
            .evaluate_chemistry_reaction(&reg, &target_wet, "frost", 11)
            .expect("wet + frost must trigger flash_freeze");
        assert_eq!(rx.reaction, ChemistryReactionKind::FlashFreeze);
        assert!(!store.has_status(&target_wet, "wet"));
        assert!(!store.has_status(&target_wet, "soaked"));
        assert!(store.has_status(&target_wet, "frozen"));
        assert!((rx.damage_multiplier - 1.25).abs() < 1e-5);
        assert!((rx.temp_delta_c - (-24.0)).abs() < 1e-5);
        assert_eq!(rx.vfx_cue, "frost_mist");
        assert!(rx.spawned_statuses.contains(&"frozen".to_string()));
        assert!(rx.cancelled_statuses.contains(&"wet".to_string()));
        assert!(store
            .query_target(&target_wet)
            .iter()
            .any(|inst| inst.status_id == "frozen"
                && inst.source_key.as_deref() == Some("reaction:flash_freeze")));

        // Case 2: soaked + non-canonical 'cold' does not match SSOT ["frost", "ice", "frozen"];
        // soaked + canonical 'ice' triggers flash_freeze and clears soaked
        let target_soaked = TargetRef::Entity(EntityId(22));
        store
            .apply(&reg, target_soaked.clone(), "soaked", 20, Some(120), 1.0, None)
            .unwrap();
        assert!(
            store
                .evaluate_chemistry_reaction(&reg, &target_soaked, "cold", 21)
                .is_none(),
            "non-canonical 'cold' token must not trigger flash_freeze per chemistry_reactions.v1.json"
        );
        let rx2 = store
            .evaluate_chemistry_reaction(&reg, &target_soaked, "ice", 22)
            .expect("soaked + ice must trigger flash_freeze");
        assert_eq!(rx2.reaction, ChemistryReactionKind::FlashFreeze);
        assert!(!store.has_status(&target_soaked, "soaked"));
        assert!(store.has_status(&target_soaked, "frozen"));
    }

    #[test]
    fn chemistry_web_ignite_reaction_deterministic() {
        let reg = StatusRegistry::with_builtin_rules();
        let mut store = StatusStore::new();
        let target = TargetRef::Entity(EntityId(25));

        store
            .apply(&reg, target.clone(), "webbed", 10, Some(160), 1.0, None)
            .unwrap();
        assert!(store.has_status(&target, "webbed"));

        let rx = store
            .evaluate_chemistry_reaction(&reg, &target, "fire", 12)
            .expect("webbed + fire must trigger web_ignite");
        assert_eq!(rx.reaction, ChemistryReactionKind::WebIgnite);
        assert!(!store.has_status(&target, "webbed"));
        assert!(store.has_status(&target, "burning"));
        assert!((rx.damage_multiplier - 1.35).abs() < 1e-5);
        assert!((rx.chain_radius_m - 2.0).abs() < 1e-5);
        assert!((rx.temp_delta_c - 95.0).abs() < 1e-5);
        assert_eq!(rx.vfx_cue, "burning");
        assert_eq!(rx.cancelled_statuses, vec!["webbed".to_string()]);
        assert_eq!(rx.spawned_statuses, vec!["burning".to_string()]);
        assert!(store
            .query_target(&target)
            .iter()
            .any(|inst| inst.status_id == "burning"
                && inst.source_key.as_deref() == Some("reaction:web_ignite")
                && (inst.potency - 1.2).abs() < 1e-5));
    }

    #[test]
    fn repair_equipment_full_partial_clamping_and_unknown_slot() {
        let mut store = StatusStore::new();

        // Unknown slot reads as pristine (1.0) without panicking and repair clamps at 1.0
        assert!((store.equipment_durability_01("unknown_cloak") - 1.0).abs() < 1e-6);
        assert!((store.repair_equipment("unknown_cloak", 0.5) - 1.0).abs() < 1e-6);
        assert!((store.equipment_durability_01("unknown_cloak") - 1.0).abs() < 1e-6);

        // Degrade weapon to broken (0.0), clamping negative/NaN wear safely
        assert!((store.degrade_equipment("weapon", -0.25) - 1.0).abs() < 1e-6);
        assert!((store.degrade_equipment("weapon", f32::NAN) - 1.0).abs() < 1e-6);
        let broken = store.degrade_equipment("weapon", 1.5);
        assert!((broken - 0.0).abs() < 1e-6);
        assert!((store.equipment_durability_01("weapon") - 0.0).abs() < 1e-6);

        // Non-finite / negative repair deltas must not mutate durability
        assert!((store.repair_equipment("weapon", -0.4) - 0.0).abs() < 1e-6);
        assert!((store.repair_equipment("weapon", f32::NAN) - 0.0).abs() < 1e-6);
        assert!((store.repair_equipment("weapon", f32::INFINITY) - 0.0).abs() < 1e-6);

        // Partial repair steps and upper clamping at 1.0
        let p1 = store.repair_equipment("weapon", 0.35);
        assert!((p1 - 0.35).abs() < 1e-5);
        let p2 = store.repair_equipment("weapon", 0.50);
        assert!((p2 - 0.85).abs() < 1e-5);
        let clamped = store.repair_equipment("weapon", 0.40);
        assert!((clamped - 1.0).abs() < 1e-6);

        // Full repair restores worn shield straight back to pristine
        store.degrade_equipment("shield", 0.78);
        assert!((store.equipment_durability_01("shield") - 0.22).abs() < 1e-5);
        let full = store.repair_equipment("shield", 1.0);
        assert!((full - 1.0).abs() < 1e-6);
        assert!((store.equipment_durability_01("shield") - 1.0).abs() < 1e-6);
    }

    #[test]
    fn on_wear_channel_thresholds_and_dispatch() {
        let mut store = StatusStore::new();
        let target = TargetRef::ItemInstance("worn_blade".to_string());
        let metal = PhysicalState::new(20.0, HostArchetype::MetalEquipment, MatterClass::Metal);

        let cases = [
            ("weapon_strike", HostArchetype::MetalEquipment, 0.015_f32),
            ("weapon_crit", HostArchetype::MetalEquipment, 0.025_f32),
            ("tool_mine", HostArchetype::MetalEquipment, 0.020_f32),
            ("shield_block", HostArchetype::Shield, 0.025_f32),
            ("shield_parry", HostArchetype::Shield, 0.005_f32),
            ("shield_guard_break", HostArchetype::Shield, 0.060_f32),
            ("armor_hit", HostArchetype::MetalEquipment, 0.018_f32),
            ("garment_weather", HostArchetype::Garment, 0.004_f32),
            ("acid_corrosion", HostArchetype::MetalEquipment, 0.045_f32),
            ("unmapped_tag", HostArchetype::Shield, 0.025_f32),
            ("unmapped_tag", HostArchetype::Garment, 0.006_f32),
            ("unmapped_tag", HostArchetype::MetalEquipment, 0.015_f32),
            ("unmapped_tag", HostArchetype::LivingActor, 0.010_f32),
        ];

        for (tag, arch, expected) in cases {
            let res = resolve_channel_effect(
                &metal,
                target.clone(),
                arch,
                InteractionChannel::OnWear,
                tag,
                "test:on_wear",
            );
            assert!(
                (res.durability_delta - expected).abs() < 1e-6,
                "OnWear tag={tag} arch={arch:?} expected={expected} got={}",
                res.durability_delta
            );
            assert!(res.notes.iter().any(|n| n.starts_with("wear:")));
        }

        // Accumulate acid_corrosion and guard_break events across worn (<0.55), damaged (<0.25), and broken (0.0)
        let acid = resolve_channel_effect(
            &metal,
            target.clone(),
            HostArchetype::Shield,
            InteractionChannel::OnWear,
            "acid_corrosion",
            "hazard:acid",
        );
        let mut dur = 1.0_f32;
        for _ in 0..11 {
            dur = store.degrade_equipment("shield", acid.durability_delta);
        }
        assert!(dur < 0.55 && dur > 0.25, "expected worn tier, got {dur}");

        for _ in 0..7 {
            dur = store.degrade_equipment("shield", acid.durability_delta);
        }
        assert!(dur < 0.25 && dur > 0.0, "expected damaged tier, got {dur}");

        for _ in 0..6 {
            dur = store.degrade_equipment("shield", acid.durability_delta);
        }
        assert!((dur - 0.0).abs() < 1e-6, "expected broken tier, got {dur}");
        assert!((store.repair_equipment("shield", 1.0) - 1.0).abs() < 1e-6);
    }

    #[test]
    fn thermal_ambient_relative_on_tick_thresholds_and_recovery() {
        let hero = TargetRef::Entity(EntityId(42));

        // Direct OnTick threshold verification for LivingActor
        let frost_phys = PhysicalState::new(-10.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        let r_frost = resolve_channel_effect(
            &frost_phys,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnTick,
            "thermal_tick",
            "env:tick",
        );
        assert!(r_frost.proposals.iter().any(|p| p.status_id == "frostbitten"));
        assert!(!r_frost.proposals.iter().any(|p| p.status_id == "chilled"));

        let chill_phys = PhysicalState::new(2.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        let r_chill = resolve_channel_effect(
            &chill_phys,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnTick,
            "thermal_tick",
            "env:tick",
        );
        assert!(r_chill.proposals.iter().any(|p| p.status_id == "chilled"));
        assert!(!r_chill.proposals.iter().any(|p| p.status_id == "frostbitten"));

        let comfort_phys = PhysicalState::new(20.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        let r_comfort = resolve_channel_effect(
            &comfort_phys,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnTick,
            "thermal_tick",
            "env:tick",
        );
        assert!(r_comfort.proposals.is_empty());

        let hot_phys = PhysicalState::new(50.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        assert!(!hot_phys.can_ignite(), "50C overheated living actor must not ignite");
        let r_hot = resolve_channel_effect(
            &hot_phys,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnTick,
            "thermal_tick",
            "env:tick",
        );
        assert!(r_hot.proposals.iter().any(|p| p.status_id == "overheated"));
        assert!(!r_hot.proposals.iter().any(|p| p.status_id == "burning"));

        // Wet + <= 0C freezes via can_freeze()
        let mut wet_cold = PhysicalState::new(-1.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        wet_cold.wetness_01 = 0.5;
        assert!(wet_cold.can_freeze());
        let r_freeze = resolve_channel_effect(
            &wet_cold,
            hero.clone(),
            HostArchetype::LivingActor,
            InteractionChannel::OnTick,
            "thermal_tick",
            "env:tick",
        );
        assert!(r_freeze.proposals.iter().any(|p| p.status_id == "frozen"));

        // Ambient-relative Newton relaxation recovery through StatusStore::step_physical_states
        let mut store = StatusStore::new();
        let mut cold_actor = PhysicalState::new(-12.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        cold_actor.thermal_rate_per_s = 0.25;
        assert!((cold_actor.delta_t_c(22.0) - (-34.0)).abs() < 1e-4);
        store.set_physical_state("entity:42", cold_actor);

        let res_initial = store.step_physical_states(22.0, 0.0);
        assert!(res_initial
            .iter()
            .any(|(k, r)| k == "entity:42" && r.proposals.iter().any(|p| p.status_id == "frostbitten")));

        // Relax toward 22C ambient until body passes into chilled band, then fully recovers
        let mut saw_chilled = false;
        for _ in 0..8 {
            let res = store.step_physical_states(22.0, 1.0);
            if res
                .iter()
                .any(|(k, r)| k == "entity:42" && r.proposals.iter().any(|p| p.status_id == "chilled"))
            {
                saw_chilled = true;
                break;
            }
        }
        assert!(saw_chilled, "warming from -12C in 22C ambient must transition through chilled");

        let res_recovered = store.step_physical_states(22.0, 20.0);
        assert!(
            res_recovered.is_empty(),
            "living actor equilibrated in 22C ambient must emit 0 thermal status proposals"
        );

        // Overheated recovery in cool ambient
        let mut hot_actor = PhysicalState::new(56.0, HostArchetype::LivingActor, MatterClass::OrganicFlesh);
        hot_actor.thermal_rate_per_s = 0.25;
        assert!((hot_actor.delta_t_c(18.0) - 38.0).abs() < 1e-4);
        store.set_physical_state("entity:43", hot_actor);

        let res_hot = store.step_physical_states(18.0, 0.0);
        assert!(res_hot
            .iter()
            .any(|(k, r)| k == "entity:43" && r.proposals.iter().any(|p| p.status_id == "overheated")));
        let res_hot_recovered = store.step_physical_states(18.0, 20.0);
        assert!(
            res_hot_recovered.is_empty(),
            "overheated actor equilibrated in 18C ambient must clear overheated proposal"
        );
    }
}
