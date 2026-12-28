//! Deterministic collective NPC social group and civic crowd behavior AI.
//!
//! Complements single-NPC choreography in [`crate::daily_jobs`] by computing
//! multi-actor group geometry, slot allocation, turn-taking, mood propagation,
//! shelter flocking, raid crowd splitting, and caravan convoy formations.
//!
//! Pure deterministic Rust with zero `unsafe`, zero `.unwrap()`, zero `.expect()`,
//! and zero `std::time` dependencies. All outputs are sorted by canonical IDs so
//! repeated evaluations and permuted input slices produce identical results.

use crate::daily_jobs::{NpcProfession, NpcSchedulePhase, NpcSocialMood, SocietyWeather, WarAlert};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::f32::consts::{PI, TAU};
use thiserror::Error;

/// Minimum NPC count required to form a gossip ring.
pub const MIN_GOSSIP_CLUSTER_SIZE: usize = 2;
/// Maximum NPC count allowed in a single gossip ring before splitting.
pub const MAX_GOSSIP_CLUSTER_SIZE: usize = 5;
/// Default search radius in meters for grouping idle NPCs around gossip focal points.
pub const DEFAULT_GOSSIP_RADIUS_M: f32 = 6.0;
/// Default standing ring radius in meters around a gossip focal point.
pub const DEFAULT_GOSSIP_RING_RADIUS_M: f32 = 1.45;
/// Default minimum chord separation in meters between NPCs in a gossip ring.
pub const DEFAULT_GOSSIP_MIN_SPACING_M: f32 = 0.95;
/// Default duration in simulation ticks before the active speaker rotates.
pub const DEFAULT_GOSSIP_TURN_TICKS: u64 = 120;
/// Default inner seating radius in meters around a tavern hearth or bard stage.
pub const DEFAULT_HEARTH_RING_RADIUS_M: f32 = 2.2;
/// Default minimum separation in meters between tavern hearth seated or standing slots.
pub const DEFAULT_HEARTH_MIN_SPACING_M: f32 = 1.05;
/// Default minimum separation in meters between civilians packed under a shelter.
pub const DEFAULT_MIN_SHELTER_SPACING_M: f32 = 0.95;
/// Default minimum separation in meters between defenders at a raid muster point.
pub const DEFAULT_MIN_MUSTER_SPACING_M: f32 = 1.4;
/// Default distance in meters from an evacuee to a safe fallback waypoint when no shelter exists.
pub const DEFAULT_EVAC_FALLBACK_DISTANCE_M: f32 = 12.0;
/// Default range in meters within which an artisan snaps to an explicit shop shutter anchor.
pub const DEFAULT_SHOP_SHUTTER_RANGE_M: f32 = 25.0;
/// Default longitudinal spacing in meters between caravan wagons.
pub const DEFAULT_CONVOY_WAGON_SPACING_M: f32 = 4.5;
/// Default lateral offset in meters for flanking caravan guards.
pub const DEFAULT_CONVOY_FLANK_OFFSET_M: f32 = 2.6;
/// Default longitudinal lead in meters for vanguard scouts ahead of the convoy center.
pub const DEFAULT_CONVOY_VANGUARD_OFFSET_M: f32 = 6.0;
/// Default longitudinal trail in meters for rearguard escorts behind the convoy center.
pub const DEFAULT_CONVOY_REARGUARD_OFFSET_M: f32 = 5.5;
/// Default longitudinal stagger in meters when multiple escorts share the same convoy role.
pub const DEFAULT_CONVOY_ROLE_STAGGER_M: f32 = 2.1;

/// Validation errors returned by collective crowd solvers with hard geometric preconditions.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum SocialGroupError {
    #[error("caravan corridor must contain at least 2 points (got {count})")]
    InsufficientCorridorPoints { count: usize },
    #[error("caravan corridor must have strictly positive finite XZ length")]
    DegenerateCorridor,
    #[error("spacing {spacing_m}m must be finite and strictly positive")]
    InvalidSpacing { spacing_m: f32 },
}

/// Civic anchor category used by gossip rings, tavern gatherings, shelters, and raid response.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocialAnchorKind {
    MarketStall,
    TownWell,
    BardStage,
    TavernHearth,
    Awning,
    InnShelter,
    KeepShelter,
    ShopShutter,
    GateMuster,
    PlazaMuster,
}

impl SocialAnchorKind {
    /// Canonical snake_case identifier.
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::MarketStall => "market_stall",
            Self::TownWell => "town_well",
            Self::BardStage => "bard_stage",
            Self::TavernHearth => "tavern_hearth",
            Self::Awning => "awning",
            Self::InnShelter => "inn_shelter",
            Self::KeepShelter => "keep_shelter",
            Self::ShopShutter => "shop_shutter",
            Self::GateMuster => "gate_muster",
            Self::PlazaMuster => "plaza_muster",
        }
    }

    /// Returns `true` if this anchor naturally attracts daytime/evening gossip rings.
    pub const fn is_gossip_focal_point(self) -> bool {
        matches!(self, Self::MarketStall | Self::TownWell | Self::BardStage)
    }

    /// Returns `true` if this anchor provides overhead protection from rain, storm, snow, or ashfall.
    pub const fn is_covered_shelter(self) -> bool {
        matches!(
            self,
            Self::Awning | Self::InnShelter | Self::KeepShelter | Self::TavernHearth
        )
    }

    /// Returns `true` if this anchor hosts evening/night hearth or bard gatherings.
    pub const fn is_tavern_anchor(self) -> bool {
        matches!(self, Self::TavernHearth | Self::BardStage)
    }

    /// Returns `true` if this anchor is a defensive muster anchor for guards and militia.
    pub const fn is_muster_anchor(self) -> bool {
        matches!(self, Self::GateMuster | Self::PlazaMuster)
    }
}

/// World-space anchor point describing a market stall, well, hearth, shelter, shutter, or gate.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SocialAnchor {
    pub anchor_id: String,
    pub kind: SocialAnchorKind,
    pub pos: [f32; 3],
    #[serde(default)]
    pub radius_m: f32,
    #[serde(default)]
    pub capacity: usize,
    #[serde(default)]
    pub facing_yaw_rad: f32,
    #[serde(default)]
    pub is_covered: bool,
    #[serde(default)]
    pub is_indoor: bool,
}

impl SocialAnchor {
    /// Returns `true` if this anchor protects occupants from precipitation or ashfall.
    pub fn protects_from_weather(&self) -> bool {
        self.is_covered || self.is_indoor || self.kind.is_covered_shelter()
    }
}

/// Per-NPC snapshot shared across collective social and crowd planners.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SocialNpcMember {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub pos: [f32; 3],
    #[serde(default)]
    pub mood: NpcSocialMood,
    #[serde(default)]
    pub is_on_duty: bool,
    #[serde(default = "default_true")]
    pub is_exposed: bool,
    #[serde(default)]
    pub injured: bool,
    #[serde(default)]
    pub preferred_anchor_id: Option<String>,
}

impl Default for SocialNpcMember {
    fn default() -> Self {
        Self {
            actor_id: String::new(),
            profession: NpcProfession::Townsfolk,
            pos: [0.0, 0.0, 0.0],
            mood: NpcSocialMood::Neutral,
            is_on_duty: false,
            is_exposed: true,
            injured: false,
            preferred_anchor_id: None,
        }
    }
}

fn default_true() -> bool {
    true
}

// ============================================================================
// 1. Market & Plaza Gossip Rings
// ============================================================================

/// Input parameters for [`evaluate_social_clusters`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SocialClusterInput {
    pub members: Vec<SocialNpcMember>,
    pub anchors: Vec<SocialAnchor>,
    pub schedule_phase: NpcSchedulePhase,
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_ashfall: bool,
    #[serde(default)]
    pub war_alert: WarAlert,
    #[serde(default)]
    pub tick: u64,
    #[serde(default = "default_gossip_radius")]
    pub gather_radius_m: f32,
    #[serde(default = "default_gossip_turn_ticks")]
    pub turn_duration_ticks: u64,
}

fn default_gossip_radius() -> f32 {
    DEFAULT_GOSSIP_RADIUS_M
}

fn default_gossip_turn_ticks() -> u64 {
    DEFAULT_GOSSIP_TURN_TICKS
}

impl Default for SocialClusterInput {
    fn default() -> Self {
        Self {
            members: Vec::new(),
            anchors: Vec::new(),
            schedule_phase: NpcSchedulePhase::Midday,
            weather: SocietyWeather::Clear,
            is_ashfall: false,
            war_alert: WarAlert::Peace,
            tick: 0,
            gather_radius_m: DEFAULT_GOSSIP_RADIUS_M,
            turn_duration_ticks: DEFAULT_GOSSIP_TURN_TICKS,
        }
    }
}

/// Resolved placement and conversational role for one member of a gossip ring.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GossipMemberSlot {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub world_pos: [f32; 3],
    pub facing_yaw_rad: f32,
    pub is_speaker: bool,
    pub base_mood: NpcSocialMood,
    pub effective_mood: NpcSocialMood,
    pub gesture_hint: String,
}

/// One 2 to 5 person gossip or bard-listening circle.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GossipCluster {
    pub cluster_id: String,
    pub anchor_id: Option<String>,
    pub anchor_kind: Option<SocialAnchorKind>,
    pub center: [f32; 3],
    pub ring_radius_m: f32,
    pub speaker_id: String,
    pub listener_ids: Vec<String>,
    pub propagated_mood: NpcSocialMood,
    pub slots: Vec<GossipMemberSlot>,
}

/// Collective output emitted by [`evaluate_social_clusters`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SocialClusterResult {
    pub clusters: Vec<GossipCluster>,
    pub unassigned_actor_ids: Vec<String>,
}

/// Groups nearby idle/off-duty townsfolk into deterministic 2 to 5 person facing
/// circles around market stalls, town wells, or bards (with ad-hoc proximity rings
/// for idle clusters not near an anchor). Rotates `speaker_id` deterministically
/// over `tick / turn_duration_ticks` and propagates conversational mood to listeners.
pub fn evaluate_social_clusters(input: &SocialClusterInput) -> SocialClusterResult {
    let gather_radius = sanitize_positive(input.gather_radius_m, DEFAULT_GOSSIP_RADIUS_M);
    let turn_ticks = input.turn_duration_ticks.max(1);
    let inclement = is_inclement_weather(input.weather, input.is_ashfall);
    let is_night = input.schedule_phase == NpcSchedulePhase::Night;

    // Collect deduplicated members sorted by actor_id for permutation invariance.
    let all_members = sorted_unique_members(&input.members);
    if input.war_alert == WarAlert::Raid {
        return SocialClusterResult {
            clusters: Vec::new(),
            unassigned_actor_ids: all_members.iter().map(|m| m.actor_id.clone()).collect(),
        };
    }

    let mut eligible: Vec<&SocialNpcMember> = Vec::new();
    let mut unassigned: Vec<String> = Vec::new();
    for m in &all_members {
        if m.is_on_duty || m.injured {
            unassigned.push(m.actor_id.clone());
        } else {
            eligible.push(m);
        }
    }

    // Eligible focal anchors (during inclement weather or night, only covered anchors host rings).
    let mut focal_anchors: Vec<&SocialAnchor> = input
        .anchors
        .iter()
        .filter(|a| a.kind.is_gossip_focal_point())
        .filter(|a| (!inclement && !is_night) || a.protects_from_weather())
        .collect();
    focal_anchors.sort_by(|a, b| a.anchor_id.cmp(&b.anchor_id));

    // Match eligible NPCs to their nearest focal anchor within gather_radius.
    let mut by_anchor: BTreeMap<String, Vec<&SocialNpcMember>> = BTreeMap::new();
    let mut unanchored: Vec<&SocialNpcMember> = Vec::new();

    for m in eligible {
        let mut best: Option<(&SocialAnchor, f32)> = None;
        for anchor in &focal_anchors {
            let max_dist = if m.preferred_anchor_id.as_deref() == Some(anchor.anchor_id.as_str()) {
                gather_radius * 1.5
            } else {
                gather_radius
            };
            let dist = dist_xz(m.pos, anchor.pos);
            if dist > max_dist {
                continue;
            }
            let replace = match best {
                None => true,
                Some((prev_anchor, prev_dist)) => {
                    if (dist - prev_dist).abs() < 1e-4 {
                        anchor.anchor_id < prev_anchor.anchor_id
                    } else {
                        dist < prev_dist
                    }
                }
            };
            if replace {
                best = Some((anchor, dist));
            }
        }
        if let Some((anchor, _)) = best {
            by_anchor
                .entry(anchor.anchor_id.clone())
                .or_default()
                .push(m);
        } else {
            unanchored.push(m);
        }
    }

    let anchor_map: BTreeMap<&str, &SocialAnchor> = focal_anchors
        .iter()
        .map(|a| (a.anchor_id.as_str(), *a))
        .collect();

    let mut clusters: Vec<GossipCluster> = Vec::new();

    // 1. Anchor-centered gossip rings.
    for (anchor_id, mut group) in by_anchor {
        let Some(anchor) = anchor_map.get(anchor_id.as_str()).copied() else {
            for m in group {
                unassigned.push(m.actor_id.clone());
            }
            continue;
        };
        group.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
        let anchor_cap = if anchor.capacity == 0 {
            group.len()
        } else {
            anchor.capacity
        };
        let overflow_start = anchor_cap.min(group.len());
        for m in group.drain(overflow_start..) {
            unassigned.push(m.actor_id.clone());
        }

        let sizes = partition_cluster_sizes(group.len(), MAX_GOSSIP_CLUSTER_SIZE);
        if sizes.is_empty() {
            for m in group {
                unassigned.push(m.actor_id.clone());
            }
            continue;
        }

        let base_radius = sanitize_positive(anchor.radius_m, DEFAULT_GOSSIP_RING_RADIUS_M)
            .max(DEFAULT_GOSSIP_RING_RADIUS_M);
        let mut cursor = 0usize;
        let mut ring_radius = base_radius;
        for (ring_idx, size) in sizes.into_iter().enumerate() {
            let chunk = &group[cursor..cursor + size];
            cursor += size;

            let min_r = min_radius_for_chord(size, DEFAULT_GOSSIP_MIN_SPACING_M);
            let effective_radius = if ring_idx == 0 {
                ring_radius.max(min_r)
            } else {
                (ring_radius + DEFAULT_GOSSIP_MIN_SPACING_M * 1.25).max(min_r)
            };
            ring_radius = effective_radius;

            let cluster_id = format!("gossip:{anchor_id}:r{ring_idx}");
            let base_yaw = if anchor.kind == SocialAnchorKind::BardStage {
                normalize_yaw(anchor.facing_yaw_rad)
            } else {
                0.0
            };
            let phase_offset = base_yaw + (ring_idx as f32) * (PI / (size.max(1) as f32));
            let center = sanitize_pos(anchor.pos);
            let cluster = build_gossip_cluster(
                cluster_id,
                Some(anchor_id.clone()),
                Some(anchor.kind),
                center,
                effective_radius,
                phase_offset,
                base_yaw,
                chunk,
                input.tick,
                turn_ticks,
                input.war_alert,
            );
            clusters.push(cluster);
        }
    }

    // 2. Fallback ad-hoc proximity gossip rings (only in clear non-night conditions).
    if !inclement && !is_night {
        unanchored.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
        let mut used = BTreeSet::new();
        for seed in &unanchored {
            if used.contains(seed.actor_id.as_str()) {
                continue;
            }
            let mut near: Vec<&SocialNpcMember> = unanchored
                .iter()
                .copied()
                .filter(|cand| !used.contains(cand.actor_id.as_str()))
                .filter(|cand| dist_xz(seed.pos, cand.pos) <= gather_radius)
                .collect();
            near.sort_by(|a, b| {
                let da = dist_xz(seed.pos, a.pos);
                let db = dist_xz(seed.pos, b.pos);
                if (da - db).abs() < 1e-4 {
                    a.actor_id.cmp(&b.actor_id)
                } else {
                    da.total_cmp(&db)
                }
            });
            if near.len() < MIN_GOSSIP_CLUSTER_SIZE {
                continue;
            }
            let target_len = if near.len() == MAX_GOSSIP_CLUSTER_SIZE + 1 {
                3
            } else {
                near.len().min(MAX_GOSSIP_CLUSTER_SIZE)
            };
            near.truncate(target_len);
            near.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
            for m in &near {
                used.insert(m.actor_id.as_str());
            }
            let center = centroid_pos(&near);
            let ring_radius = DEFAULT_GOSSIP_RING_RADIUS_M
                .max(min_radius_for_chord(near.len(), DEFAULT_GOSSIP_MIN_SPACING_M));
            let cluster_id = format!("gossip:adhoc:{}", near[0].actor_id);
            let cluster = build_gossip_cluster(
                cluster_id,
                None,
                None,
                center,
                ring_radius,
                0.0,
                0.0,
                &near,
                input.tick,
                turn_ticks,
                input.war_alert,
            );
            clusters.push(cluster);
        }
        for m in unanchored {
            if !used.contains(m.actor_id.as_str()) {
                unassigned.push(m.actor_id.clone());
            }
        }
    } else {
        for m in unanchored {
            unassigned.push(m.actor_id.clone());
        }
    }

    clusters.sort_by(|a, b| a.cluster_id.cmp(&b.cluster_id));
    unassigned.sort();
    unassigned.dedup();

    SocialClusterResult {
        clusters,
        unassigned_actor_ids: unassigned,
    }
}

#[allow(clippy::too_many_arguments)]
fn build_gossip_cluster(
    cluster_id: String,
    anchor_id: Option<String>,
    anchor_kind: Option<SocialAnchorKind>,
    center: [f32; 3],
    ring_radius_m: f32,
    phase_offset_rad: f32,
    stage_yaw_rad: f32,
    members: &[&SocialNpcMember],
    tick: u64,
    turn_ticks: u64,
    war_alert: WarAlert,
) -> GossipCluster {
    let count = members.len().max(1);
    let bard_idx = members
        .iter()
        .position(|m| m.profession == NpcProfession::Bard);
    let speaker_idx = match bard_idx {
        Some(idx) => idx,
        None => {
            let offset = fnv1a_u64(cluster_id.as_bytes()) % (count as u64);
            let turn = tick / turn_ticks.max(1);
            (turn.wrapping_add(offset) % (count as u64)) as usize
        }
    };
    let speaker = members[speaker_idx];
    let speaker_is_bard = speaker.profession == NpcProfession::Bard;
    let propagated_mood = if speaker_is_bard
        && !matches!(speaker.mood, NpcSocialMood::Fearful | NpcSocialMood::Pained)
    {
        NpcSocialMood::Cheerful
    } else {
        speaker.mood
    };

    // Place speaker at anchor focal center when a Bard performs on a BardStage, otherwise on ring.
    let bard_on_stage = speaker_is_bard && anchor_kind == Some(SocialAnchorKind::BardStage);
    let mut slots: Vec<GossipMemberSlot> = Vec::with_capacity(members.len());
    let mut listener_ids: Vec<String> = Vec::with_capacity(members.len().saturating_sub(1));

    let ring_count = if bard_on_stage {
        count.saturating_sub(1).max(1)
    } else {
        count
    };

    let mut speaker_pos = center;
    if !bard_on_stage {
        let angle = phase_offset_rad + TAU * (speaker_idx as f32) / (ring_count as f32);
        speaker_pos = [
            round4(center[0] + angle.sin() * ring_radius_m),
            round4(center[1]),
            round4(center[2] + angle.cos() * ring_radius_m),
        ];
    }

    let mut ring_slot = 0usize;
    for (idx, m) in members.iter().enumerate() {
        let is_speaker = idx == speaker_idx;
        let world_pos = if is_speaker {
            speaker_pos
        } else {
            let slot_idx = if bard_on_stage { ring_slot } else { idx };
            ring_slot += 1;
            let angle = if bard_on_stage {
                // Arc of 200 degrees centered forward (+Z) around the stage.
                let span = (200.0_f32).to_radians();
                if ring_count == 1 {
                    phase_offset_rad
                } else {
                    phase_offset_rad - span * 0.5
                        + span * (slot_idx as f32) / ((ring_count - 1) as f32)
                }
            } else {
                phase_offset_rad + TAU * (slot_idx as f32) / (ring_count as f32)
            };
            [
                round4(center[0] + angle.sin() * ring_radius_m),
                round4(center[1]),
                round4(center[2] + angle.cos() * ring_radius_m),
            ]
        };

        let facing_yaw_rad = if is_speaker {
            if bard_on_stage {
                stage_yaw_rad
            } else {
                yaw_toward(world_pos, center)
            }
        } else {
            // Listeners face the speaker directly for natural conversation sightlines.
            yaw_toward(world_pos, speaker_pos)
        };

        let effective_mood = if is_speaker {
            propagated_mood
        } else {
            propagate_social_mood(propagated_mood, m.mood, speaker_is_bard, war_alert)
        };

        let gesture_hint = if is_speaker {
            if speaker_is_bard {
                "play_lute"
            } else {
                "talk_gesture"
            }
        } else if speaker_is_bard {
            "cheer_celebrate"
        } else {
            match effective_mood {
                NpcSocialMood::Cheerful | NpcSocialMood::Friendly => "nod_agree",
                NpcSocialMood::Suspicious | NpcSocialMood::Fearful => "shake_head",
                _ => "idle",
            }
        };

        if !is_speaker {
            listener_ids.push(m.actor_id.clone());
        }

        slots.push(GossipMemberSlot {
            actor_id: m.actor_id.clone(),
            profession: m.profession,
            world_pos,
            facing_yaw_rad: round4(facing_yaw_rad),
            is_speaker,
            base_mood: m.mood,
            effective_mood,
            gesture_hint: gesture_hint.to_string(),
        });
    }

    listener_ids.sort();
    slots.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));

    GossipCluster {
        cluster_id,
        anchor_id,
        anchor_kind,
        center: [round4(center[0]), round4(center[1]), round4(center[2])],
        ring_radius_m: round4(ring_radius_m),
        speaker_id: speaker.actor_id.clone(),
        listener_ids,
        propagated_mood,
        slots,
    }
}

/// Deterministic conversational mood propagation from speaker to listener.
pub fn propagate_social_mood(
    speaker_mood: NpcSocialMood,
    listener_mood: NpcSocialMood,
    speaker_is_bard: bool,
    war_alert: WarAlert,
) -> NpcSocialMood {
    if matches!(listener_mood, NpcSocialMood::Pained) {
        return listener_mood;
    }
    if speaker_is_bard && !matches!(speaker_mood, NpcSocialMood::Fearful | NpcSocialMood::Pained) {
        return match listener_mood {
            NpcSocialMood::Neutral | NpcSocialMood::Friendly | NpcSocialMood::Cheerful => {
                NpcSocialMood::Cheerful
            }
            NpcSocialMood::Tired | NpcSocialMood::Focused => NpcSocialMood::Friendly,
            other => other,
        };
    }
    match speaker_mood {
        NpcSocialMood::Cheerful => match listener_mood {
            NpcSocialMood::Neutral | NpcSocialMood::Friendly => NpcSocialMood::Friendly,
            NpcSocialMood::Tired => NpcSocialMood::Neutral,
            other => other,
        },
        NpcSocialMood::Friendly => match listener_mood {
            NpcSocialMood::Neutral => NpcSocialMood::Friendly,
            other => other,
        },
        NpcSocialMood::Fearful => {
            if war_alert >= WarAlert::Alert {
                NpcSocialMood::Fearful
            } else {
                match listener_mood {
                    NpcSocialMood::Neutral
                    | NpcSocialMood::Friendly
                    | NpcSocialMood::Cheerful
                    | NpcSocialMood::Reverent => NpcSocialMood::Suspicious,
                    other => other,
                }
            }
        }
        NpcSocialMood::Suspicious => match listener_mood {
            NpcSocialMood::Neutral | NpcSocialMood::Friendly => NpcSocialMood::Suspicious,
            other => other,
        },
        _ => listener_mood,
    }
}

// ============================================================================
// 2. Tavern Hearth & Bard Circle Gathering
// ============================================================================

/// Slot category emitted by [`assign_tavern_hearth_seats`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TavernSlotKind {
    StagePerformer,
    SeatedHearth,
    StandingArc,
}

/// Input parameters for [`assign_tavern_hearth_seats`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TavernGatheringInput {
    pub members: Vec<SocialNpcMember>,
    pub hearths: Vec<SocialAnchor>,
    pub schedule_phase: NpcSchedulePhase,
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_ashfall: bool,
    #[serde(default)]
    pub war_alert: WarAlert,
    #[serde(default = "default_hearth_ring_radius")]
    pub ring_radius_m: f32,
    #[serde(default = "default_hearth_min_spacing")]
    pub min_spacing_m: f32,
}

fn default_hearth_ring_radius() -> f32 {
    DEFAULT_HEARTH_RING_RADIUS_M
}

fn default_hearth_min_spacing() -> f32 {
    DEFAULT_HEARTH_MIN_SPACING_M
}

impl Default for TavernGatheringInput {
    fn default() -> Self {
        Self {
            members: Vec::new(),
            hearths: Vec::new(),
            schedule_phase: NpcSchedulePhase::Evening,
            weather: SocietyWeather::Clear,
            is_ashfall: false,
            war_alert: WarAlert::Peace,
            ring_radius_m: DEFAULT_HEARTH_RING_RADIUS_M,
            min_spacing_m: DEFAULT_HEARTH_MIN_SPACING_M,
        }
    }
}

/// Deterministic seat or standing arc slot assigned to one tavern patron or bard.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TavernSeatAssignment {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub anchor_id: String,
    pub slot_kind: TavernSlotKind,
    pub slot_index: usize,
    pub ring_layer: u8,
    pub world_pos: [f32; 3],
    pub facing_yaw_rad: f32,
    pub activity_hint: String,
}

/// Collective output emitted by [`assign_tavern_hearth_seats`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TavernGatheringResult {
    pub is_active: bool,
    pub assignments: Vec<TavernSeatAssignment>,
    pub overflow_actor_ids: Vec<String>,
    pub on_duty_actor_ids: Vec<String>,
}

/// Routes off-duty NPCs toward open tavern hearth and bard-stage rings during
/// `Evening`, `Night`, rain, storm, snow, or ashfall. Uses concentric seated
/// inner rings and staggered standing outer arcs with chord-separation guarantees
/// so crowds never stack on a single coordinate.
pub fn assign_tavern_hearth_seats(input: &TavernGatheringInput) -> TavernGatheringResult {
    let all_members = sorted_unique_members(&input.members);
    let trigger = matches!(
        input.schedule_phase,
        NpcSchedulePhase::Evening | NpcSchedulePhase::Night
    ) || is_inclement_weather(input.weather, input.is_ashfall);

    if !trigger || input.war_alert == WarAlert::Raid {
        return TavernGatheringResult {
            is_active: false,
            assignments: Vec::new(),
            overflow_actor_ids: Vec::new(),
            on_duty_actor_ids: all_members
                .iter()
                .filter(|m| m.is_on_duty)
                .map(|m| m.actor_id.clone())
                .collect(),
        };
    }

    let base_radius = sanitize_positive(input.ring_radius_m, DEFAULT_HEARTH_RING_RADIUS_M);
    let min_spacing = sanitize_positive(input.min_spacing_m, DEFAULT_HEARTH_MIN_SPACING_M);

    let mut on_duty_actor_ids: Vec<String> = Vec::new();
    let mut patrons: Vec<&SocialNpcMember> = Vec::new();
    for m in &all_members {
        if m.is_on_duty {
            on_duty_actor_ids.push(m.actor_id.clone());
        } else {
            patrons.push(m);
        }
    }

    let mut anchors: Vec<&SocialAnchor> = input
        .hearths
        .iter()
        .filter(|a| a.kind.is_tavern_anchor() && a.capacity > 0)
        .collect();
    anchors.sort_by(|a, b| a.anchor_id.cmp(&b.anchor_id));

    if anchors.is_empty() {
        return TavernGatheringResult {
            is_active: true,
            assignments: Vec::new(),
            overflow_actor_ids: patrons.iter().map(|m| m.actor_id.clone()).collect(),
            on_duty_actor_ids,
        };
    }

    // Track remaining capacity and assigned members per anchor.
    let mut assigned_by_anchor: BTreeMap<String, Vec<&SocialNpcMember>> = BTreeMap::new();
    let mut performers: BTreeMap<String, &SocialNpcMember> = BTreeMap::new();
    let mut used_actors: BTreeSet<&str> = BTreeSet::new();

    // 1. Assign eligible Bards to BardStage anchors first.
    let mut bards: Vec<&SocialNpcMember> = patrons
        .iter()
        .copied()
        .filter(|m| m.profession == NpcProfession::Bard)
        .collect();
    bards.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
    for anchor in &anchors {
        if anchor.kind != SocialAnchorKind::BardStage {
            continue;
        }
        let best_bard = bards
            .iter()
            .copied()
            .filter(|b| !used_actors.contains(b.actor_id.as_str()))
            .min_by(|a, b| {
                let da = dist_xz(a.pos, anchor.pos);
                let db = dist_xz(b.pos, anchor.pos);
                if (da - db).abs() < 1e-4 {
                    a.actor_id.cmp(&b.actor_id)
                } else {
                    da.total_cmp(&db)
                }
            });
        if let Some(bard) = best_bard {
            used_actors.insert(bard.actor_id.as_str());
            performers.insert(anchor.anchor_id.clone(), bard);
        }
    }

    // 2. Remaining patrons sorted with injured priority, then actor_id for determinism.
    let mut remaining_patrons: Vec<&SocialNpcMember> = patrons
        .into_iter()
        .filter(|m| !used_actors.contains(m.actor_id.as_str()))
        .collect();
    remaining_patrons.sort_by(|a, b| {
        b.injured
            .cmp(&a.injured)
            .then_with(|| a.actor_id.cmp(&b.actor_id))
    });

    let mut overflow_actor_ids: Vec<String> = Vec::new();
    for m in remaining_patrons {
        let mut best_anchor: Option<&SocialAnchor> = None;
        let mut best_score = f32::INFINITY;
        for anchor in &anchors {
            let performer_used = usize::from(performers.contains_key(anchor.anchor_id.as_str()));
            let current_count = assigned_by_anchor
                .get(anchor.anchor_id.as_str())
                .map_or(0, Vec::len);
            if performer_used + current_count >= anchor.capacity {
                continue;
            }
            let raw_dist = dist_xz(m.pos, anchor.pos);
            let score = if m.preferred_anchor_id.as_deref() == Some(anchor.anchor_id.as_str()) {
                raw_dist * 0.25
            } else {
                raw_dist
            };
            let replace = match best_anchor {
                None => true,
                Some(prev) => {
                    if (score - best_score).abs() < 1e-4 {
                        anchor.anchor_id < prev.anchor_id
                    } else {
                        score < best_score
                    }
                }
            };
            if replace {
                best_score = score;
                best_anchor = Some(anchor);
            }
        }
        if let Some(anchor) = best_anchor {
            assigned_by_anchor
                .entry(anchor.anchor_id.clone())
                .or_default()
                .push(m);
        } else {
            overflow_actor_ids.push(m.actor_id.clone());
        }
    }

    // 3. Emit non-overlapping stage, seated ring, and staggered standing arc slots.
    let mut assignments: Vec<TavernSeatAssignment> = Vec::new();
    for anchor in &anchors {
        let center = sanitize_pos(anchor.pos);
        let stage_yaw = normalize_yaw(anchor.facing_yaw_rad);
        let mut slot_index = 0usize;

        if let Some(bard) = performers.get(anchor.anchor_id.as_str()).copied() {
            assignments.push(TavernSeatAssignment {
                actor_id: bard.actor_id.clone(),
                profession: bard.profession,
                anchor_id: anchor.anchor_id.clone(),
                slot_kind: TavernSlotKind::StagePerformer,
                slot_index,
                ring_layer: 0,
                world_pos: [round4(center[0]), round4(center[1]), round4(center[2])],
                facing_yaw_rad: round4(stage_yaw),
                activity_hint: "play_lute".to_string(),
            });
            slot_index += 1;
        }

        let Some(guests) = assigned_by_anchor.get(anchor.anchor_id.as_str()) else {
            continue;
        };
        let is_stage = anchor.kind == SocialAnchorKind::BardStage;
        let arc_span = if is_stage {
            (200.0_f32).to_radians()
        } else {
            TAU
        };
        let start_radius = sanitize_positive(anchor.radius_m, base_radius).max(min_spacing);
        let mut ring_layer: u8 = 1;
        let mut cursor = 0usize;

        // First ring prefers seated slots; subsequent rings are standing arcs.
        while cursor < guests.len() {
            let is_seated = ring_layer == 1;
            let ring_r = start_radius + ((ring_layer - 1) as f32) * (min_spacing * 1.25);
            let max_in_ring = max_arc_slots(ring_r, arc_span, min_spacing, !is_stage).max(1);
            let batch_len = (guests.len() - cursor).min(max_in_ring);
            let batch = &guests[cursor..cursor + batch_len];
            cursor += batch_len;

            let stagger = if ring_layer % 2 == 0 {
                if batch_len > 1 {
                    (arc_span / (batch_len as f32)) * 0.5
                } else {
                    0.35
                }
            } else {
                0.0
            };

            for (i, guest) in batch.iter().enumerate() {
                let angle = if is_stage {
                    let frac = if batch_len == 1 {
                        0.5
                    } else {
                        (i as f32) / ((batch_len - 1) as f32)
                    };
                    stage_yaw - arc_span * 0.5 + arc_span * frac + stagger * 0.25
                } else {
                    stage_yaw + stagger + TAU * (i as f32) / (batch_len as f32)
                };
                let pos = [
                    round4(center[0] + angle.sin() * ring_r),
                    round4(center[1]),
                    round4(center[2] + angle.cos() * ring_r),
                ];
                let slot_kind = if is_seated {
                    TavernSlotKind::SeatedHearth
                } else {
                    TavernSlotKind::StandingArc
                };
                let activity_hint = if is_seated {
                    if is_stage {
                        "sit_chair"
                    } else {
                        "warm_hands_fire"
                    }
                } else if is_stage {
                    "cheer_celebrate"
                } else {
                    "drink_mug"
                };

                assignments.push(TavernSeatAssignment {
                    actor_id: guest.actor_id.clone(),
                    profession: guest.profession,
                    anchor_id: anchor.anchor_id.clone(),
                    slot_kind,
                    slot_index,
                    ring_layer,
                    world_pos: pos,
                    facing_yaw_rad: round4(yaw_toward(pos, center)),
                    activity_hint: activity_hint.to_string(),
                });
                slot_index += 1;
            }
            ring_layer = ring_layer.saturating_add(1);
        }
    }

    assignments.sort_by(|a, b| {
        a.anchor_id
            .cmp(&b.anchor_id)
            .then_with(|| a.slot_index.cmp(&b.slot_index))
    });
    overflow_actor_ids.sort();
    on_duty_actor_ids.sort();

    TavernGatheringResult {
        is_active: true,
        assignments,
        overflow_actor_ids,
        on_duty_actor_ids,
    }
}

// ============================================================================
// 3. Weather Shelter-Seeking Flocking
// ============================================================================

/// Directive emitted per NPC by [`compute_shelter_migration`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ShelterDirective {
    ContinueRoutine,
    AlreadySheltered,
    SeekShelter,
    PatrolInCloak,
    AwaitOverflow,
}

/// Input parameters for [`compute_shelter_migration`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ShelterMigrationInput {
    pub members: Vec<SocialNpcMember>,
    pub shelters: Vec<SocialAnchor>,
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_ashfall: bool,
    #[serde(default = "default_min_shelter_spacing")]
    pub min_spacing_m: f32,
}

fn default_min_shelter_spacing() -> f32 {
    DEFAULT_MIN_SHELTER_SPACING_M
}

impl Default for ShelterMigrationInput {
    fn default() -> Self {
        Self {
            members: Vec::new(),
            shelters: Vec::new(),
            weather: SocietyWeather::Clear,
            is_ashfall: false,
            min_spacing_m: DEFAULT_MIN_SHELTER_SPACING_M,
        }
    }
}

/// Resolved shelter migration order for one NPC.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ShelterAssignment {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub directive: ShelterDirective,
    pub target_shelter_id: Option<String>,
    pub target_pos: [f32; 3],
    pub facing_yaw_rad: f32,
    pub cloak_raised: bool,
    pub distance_m: f32,
    pub activity_hint: String,
}

/// Collective output emitted by [`compute_shelter_migration`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ShelterMigrationResult {
    pub shelter_active: bool,
    pub assignments: Vec<ShelterAssignment>,
    pub sheltered_count: usize,
    pub guard_patrol_count: usize,
    pub overflow_actor_ids: Vec<String>,
}

/// Redirects exposed outdoor civilians to the nearest covered shelter/awning/inn
/// slot during `Rain`, `Storm`, `Snow`, or ashfall while keeping uninjured
/// armored `Guard` patrols on duty under raised cloaks.
pub fn compute_shelter_migration(input: &ShelterMigrationInput) -> ShelterMigrationResult {
    let all_members = sorted_unique_members(&input.members);
    let shelter_active = is_inclement_weather(input.weather, input.is_ashfall);
    let min_spacing = sanitize_positive(input.min_spacing_m, DEFAULT_MIN_SHELTER_SPACING_M);

    if !shelter_active {
        let assignments = all_members
            .iter()
            .map(|m| ShelterAssignment {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                directive: ShelterDirective::ContinueRoutine,
                target_shelter_id: None,
                target_pos: sanitize_pos_round4(m.pos),
                facing_yaw_rad: 0.0,
                cloak_raised: false,
                distance_m: 0.0,
                activity_hint: "work".to_string(),
            })
            .collect();
        return ShelterMigrationResult {
            shelter_active: false,
            assignments,
            sheltered_count: 0,
            guard_patrol_count: 0,
            overflow_actor_ids: Vec::new(),
        };
    }

    let mut shelters: Vec<&SocialAnchor> = input
        .shelters
        .iter()
        .filter(|s| s.protects_from_weather() && s.capacity > 0)
        .collect();
    shelters.sort_by(|a, b| a.anchor_id.cmp(&b.anchor_id));

    let mut remaining_cap: BTreeMap<&str, usize> = shelters
        .iter()
        .map(|s| (s.anchor_id.as_str(), s.capacity))
        .collect();
    let mut occupied_count: BTreeMap<&str, usize> = BTreeMap::new();

    let mut assignments: Vec<ShelterAssignment> = Vec::with_capacity(all_members.len());
    let mut exposed_civilians: Vec<&SocialNpcMember> = Vec::new();
    let mut guard_patrol_count = 0usize;
    let mut sheltered_count = 0usize;

    for m in &all_members {
        if m.profession == NpcProfession::Guard && !m.injured {
            guard_patrol_count += 1;
            assignments.push(ShelterAssignment {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                directive: ShelterDirective::PatrolInCloak,
                target_shelter_id: None,
                target_pos: sanitize_pos_round4(m.pos),
                facing_yaw_rad: 0.0,
                cloak_raised: true,
                distance_m: 0.0,
                activity_hint: "patrol_cloak".to_string(),
            });
        } else if !m.is_exposed {
            sheltered_count += 1;
            assignments.push(ShelterAssignment {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                directive: ShelterDirective::AlreadySheltered,
                target_shelter_id: None,
                target_pos: sanitize_pos_round4(m.pos),
                facing_yaw_rad: 0.0,
                cloak_raised: false,
                distance_m: 0.0,
                activity_hint: "warm_hands_fire".to_string(),
            });
        } else {
            exposed_civilians.push(m);
        }
    }

    // Order exposed civilians by distance to their nearest shelter so closer citizens
    // claim nearby awnings deterministically before farther ones overflow to inns.
    exposed_civilians.sort_by(|a, b| {
        let da = nearest_anchor_distance(a.pos, &shelters);
        let db = nearest_anchor_distance(b.pos, &shelters);
        if (da - db).abs() < 1e-4 {
            a.actor_id.cmp(&b.actor_id)
        } else {
            da.total_cmp(&db)
        }
    });

    let mut overflow_actor_ids: Vec<String> = Vec::new();
    let mut overflow_idx = 0usize;

    for m in exposed_civilians {
        let mut chosen: Option<(&SocialAnchor, f32)> = None;
        for s in &shelters {
            let cap_left = remaining_cap.get(s.anchor_id.as_str()).copied().unwrap_or(0);
            if cap_left == 0 {
                continue;
            }
            let d = dist_xz(m.pos, s.pos);
            let replace = match chosen {
                None => true,
                Some((prev, prev_d)) => {
                    if (d - prev_d).abs() < 1e-4 {
                        s.anchor_id < prev.anchor_id
                    } else {
                        d < prev_d
                    }
                }
            };
            if replace {
                chosen = Some((s, d));
            }
        }

        if let Some((shelter, dist_m)) = chosen {
            if let Some(left) = remaining_cap.get_mut(shelter.anchor_id.as_str()) {
                *left = left.saturating_sub(1);
            }
            let slot_idx = occupied_count
                .entry(shelter.anchor_id.as_str())
                .or_insert(0);
            let current_slot = *slot_idx;
            *slot_idx += 1;

            let target_pos = packed_cluster_slot(shelter.pos, current_slot, min_spacing);
            sheltered_count += 1;
            assignments.push(ShelterAssignment {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                directive: ShelterDirective::SeekShelter,
                target_shelter_id: Some(shelter.anchor_id.clone()),
                target_pos,
                facing_yaw_rad: round4(yaw_toward(m.pos, target_pos)),
                cloak_raised: false,
                distance_m: round4(dist_m),
                activity_hint: if input.weather == SocietyWeather::Storm {
                    "cower_rain".to_string()
                } else {
                    "seek_shelter".to_string()
                },
            });
        } else {
            let base_pos = sanitize_pos(m.pos);
            let fallback_pos = packed_cluster_slot(base_pos, overflow_idx, min_spacing);
            overflow_idx += 1;
            overflow_actor_ids.push(m.actor_id.clone());
            assignments.push(ShelterAssignment {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                directive: ShelterDirective::AwaitOverflow,
                target_shelter_id: None,
                target_pos: fallback_pos,
                facing_yaw_rad: round4(yaw_toward(base_pos, fallback_pos)),
                cloak_raised: true,
                distance_m: round4(dist_xz(base_pos, fallback_pos)),
                activity_hint: "cower_rain".to_string(),
            });
        }
    }

    assignments.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
    overflow_actor_ids.sort();

    ShelterMigrationResult {
        shelter_active: true,
        assignments,
        sheltered_count,
        guard_patrol_count,
        overflow_actor_ids,
    }
}

// ============================================================================
// 4. Town-Bell Raid Muster & Civilian Evacuation
// ============================================================================

/// Crowd role assigned by [`compute_raid_civilian_response`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RaidResponseRole {
    ContinueRoutine,
    EvacuateShelter,
    BarricadeShop,
    MusterDefense,
}

/// Input parameters for [`compute_raid_civilian_response`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RaidResponseInput {
    pub members: Vec<SocialNpcMember>,
    pub anchors: Vec<SocialAnchor>,
    pub war_alert: WarAlert,
    #[serde(default)]
    pub threat_origin: Option<[f32; 3]>,
    #[serde(default)]
    pub militia_actor_ids: BTreeSet<String>,
    #[serde(default = "default_min_muster_spacing")]
    pub min_muster_spacing_m: f32,
    #[serde(default = "default_min_shelter_spacing")]
    pub min_shelter_spacing_m: f32,
}

fn default_min_muster_spacing() -> f32 {
    DEFAULT_MIN_MUSTER_SPACING_M
}

impl Default for RaidResponseInput {
    fn default() -> Self {
        Self {
            members: Vec::new(),
            anchors: Vec::new(),
            war_alert: WarAlert::Peace,
            threat_origin: None,
            militia_actor_ids: BTreeSet::new(),
            min_muster_spacing_m: DEFAULT_MIN_MUSTER_SPACING_M,
            min_shelter_spacing_m: DEFAULT_MIN_SHELTER_SPACING_M,
        }
    }
}

/// Per-NPC emergency directive emitted by [`compute_raid_civilian_response`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RaidMemberOrder {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub response: RaidResponseRole,
    pub target_anchor_id: Option<String>,
    pub target_pos: [f32; 3],
    pub safe_direction_xz: [f32; 2],
    pub facing_yaw_rad: f32,
    pub urgency01: f32,
    pub activity_hint: String,
}

/// Collective output emitted by [`compute_raid_civilian_response`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RaidResponseResult {
    pub war_alert: WarAlert,
    pub alert_active: bool,
    pub bell_rung: bool,
    pub orders: Vec<RaidMemberOrder>,
    pub evacuee_count: usize,
    pub barricade_count: usize,
    pub defender_count: usize,
    pub overflow_shelter_actor_ids: Vec<String>,
}

/// Deterministically splits a settlement crowd when [`WarAlert`] escalates to
/// `WarAlert::Alert` (heightened caution) or `WarAlert::Raid` (town bell rung):
/// civilians and merchants evacuate away from `threat_origin` toward keep/shelter
/// anchors, blacksmiths/artisans barricade shop shutters, and guards/militia
/// converge onto defensive gate or plaza muster points.
pub fn compute_raid_civilian_response(input: &RaidResponseInput) -> RaidResponseResult {
    let all_members = sorted_unique_members(&input.members);
    if input.war_alert == WarAlert::Peace {
        let orders = all_members
            .iter()
            .map(|m| RaidMemberOrder {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                response: RaidResponseRole::ContinueRoutine,
                target_anchor_id: None,
                target_pos: sanitize_pos_round4(m.pos),
                safe_direction_xz: [0.0, 1.0],
                facing_yaw_rad: 0.0,
                urgency01: 0.0,
                activity_hint: "work".to_string(),
            })
            .collect();
        return RaidResponseResult {
            war_alert: input.war_alert,
            alert_active: false,
            bell_rung: false,
            orders,
            evacuee_count: 0,
            barricade_count: 0,
            defender_count: 0,
            overflow_shelter_actor_ids: Vec::new(),
        };
    }

    let bell_rung = input.war_alert == WarAlert::Raid;
    let urgency01 = if bell_rung { 1.0 } else { 0.65 };
    let muster_spacing = sanitize_positive(input.min_muster_spacing_m, DEFAULT_MIN_MUSTER_SPACING_M);
    let shelter_spacing = sanitize_positive(input.min_shelter_spacing_m, DEFAULT_MIN_SHELTER_SPACING_M);
    let threat = input.threat_origin.map(sanitize_pos);

    let mut evac_anchors: Vec<&SocialAnchor> = input
        .anchors
        .iter()
        .filter(|a| a.kind.is_covered_shelter() && a.capacity > 0)
        .collect();
    evac_anchors.sort_by(|a, b| {
        evac_anchor_priority(a.kind)
            .cmp(&evac_anchor_priority(b.kind))
            .then_with(|| a.anchor_id.cmp(&b.anchor_id))
    });

    let mut muster_anchors: Vec<&SocialAnchor> = input
        .anchors
        .iter()
        .filter(|a| a.kind.is_muster_anchor() && a.capacity > 0)
        .collect();
    muster_anchors.sort_by(|a, b| {
        let gate_cmp = (a.kind != SocialAnchorKind::GateMuster)
            .cmp(&(b.kind != SocialAnchorKind::GateMuster));
        gate_cmp
            .then_with(|| match threat {
                Some(t) => dist_xz(a.pos, t).total_cmp(&dist_xz(b.pos, t)),
                None => std::cmp::Ordering::Equal,
            })
            .then_with(|| a.anchor_id.cmp(&b.anchor_id))
    });

    let mut shutter_anchors: Vec<&SocialAnchor> = input
        .anchors
        .iter()
        .filter(|a| a.kind == SocialAnchorKind::ShopShutter)
        .collect();
    shutter_anchors.sort_by(|a, b| a.anchor_id.cmp(&b.anchor_id));

    let mut shelter_cap_left: BTreeMap<&str, usize> = evac_anchors
        .iter()
        .map(|a| (a.anchor_id.as_str(), a.capacity))
        .collect();
    let mut shelter_slots_used: BTreeMap<&str, usize> = BTreeMap::new();
    let mut muster_cap_left: BTreeMap<&str, usize> = muster_anchors
        .iter()
        .map(|a| (a.anchor_id.as_str(), a.capacity))
        .collect();
    let mut muster_slots_used: BTreeMap<&str, usize> = BTreeMap::new();
    let mut shutter_slots_used: BTreeMap<&str, usize> = BTreeMap::new();

    let mut orders: Vec<RaidMemberOrder> = Vec::with_capacity(all_members.len());
    let mut overflow_shelter_actor_ids: Vec<String> = Vec::new();
    let mut evacuee_count = 0usize;
    let mut barricade_count = 0usize;
    let mut defender_count = 0usize;
    let mut fallback_evac_slot = 0usize;
    let mut fallback_muster_slot = 0usize;

    for m in &all_members {
        let is_defender = !m.injured
            && (m.profession == NpcProfession::Guard
                || input.militia_actor_ids.contains(m.actor_id.as_str()));
        let is_artisan_barricader = !m.injured
            && !is_defender
            && matches!(
                m.profession,
                NpcProfession::Blacksmith | NpcProfession::Alchemist | NpcProfession::Innkeeper
            );

        if is_defender {
            defender_count += 1;
            let chosen = muster_anchors.iter().copied().find(|a| {
                muster_cap_left
                    .get(a.anchor_id.as_str())
                    .copied()
                    .unwrap_or(0)
                    > 0
            });
            if let Some(anchor) = chosen {
                if let Some(left) = muster_cap_left.get_mut(anchor.anchor_id.as_str()) {
                    *left = left.saturating_sub(1);
                }
                let used = muster_slots_used
                    .entry(anchor.anchor_id.as_str())
                    .or_insert(0);
                let idx = *used;
                *used += 1;
                let fwd = match threat {
                    Some(t) => normalize_xz([t[0] - anchor.pos[0], t[2] - anchor.pos[2]]),
                    None => yaw_to_dir_xz(anchor.facing_yaw_rad),
                };
                let target_pos = muster_line_slot(anchor.pos, fwd, idx, muster_spacing);
                orders.push(RaidMemberOrder {
                    actor_id: m.actor_id.clone(),
                    profession: m.profession,
                    response: RaidResponseRole::MusterDefense,
                    target_anchor_id: Some(anchor.anchor_id.clone()),
                    target_pos,
                    safe_direction_xz: fwd,
                    facing_yaw_rad: round4(dir_xz_to_yaw(fwd)),
                    urgency01,
                    activity_hint: if bell_rung {
                        "salute_guard".to_string()
                    } else {
                        "point_direction".to_string()
                    },
                });
            } else {
                let fwd = match threat {
                    Some(t) => normalize_xz([t[0] - m.pos[0], t[2] - m.pos[2]]),
                    None => [0.0, 1.0],
                };
                let target_pos = muster_line_slot(m.pos, fwd, fallback_muster_slot, muster_spacing);
                fallback_muster_slot += 1;
                orders.push(RaidMemberOrder {
                    actor_id: m.actor_id.clone(),
                    profession: m.profession,
                    response: RaidResponseRole::MusterDefense,
                    target_anchor_id: None,
                    target_pos,
                    safe_direction_xz: fwd,
                    facing_yaw_rad: round4(dir_xz_to_yaw(fwd)),
                    urgency01,
                    activity_hint: "salute_guard".to_string(),
                });
            }
        } else if is_artisan_barricader {
            barricade_count += 1;
            let nearest_shutter = shutter_anchors
                .iter()
                .copied()
                .filter(|a| dist_xz(m.pos, a.pos) <= DEFAULT_SHOP_SHUTTER_RANGE_M)
                .min_by(|a, b| {
                    let da = dist_xz(m.pos, a.pos);
                    let db = dist_xz(m.pos, b.pos);
                    if (da - db).abs() < 1e-4 {
                        a.anchor_id.cmp(&b.anchor_id)
                    } else {
                        da.total_cmp(&db)
                    }
                });
            let (anchor_id, target_pos, face_yaw) = if let Some(shutter) = nearest_shutter {
                let used = shutter_slots_used
                    .entry(shutter.anchor_id.as_str())
                    .or_insert(0);
                let idx = *used;
                *used += 1;
                let pos = packed_cluster_slot(shutter.pos, idx, shelter_spacing);
                let yaw = match threat {
                    Some(t) => yaw_toward(pos, t),
                    None => normalize_yaw(shutter.facing_yaw_rad),
                };
                (Some(shutter.anchor_id.clone()), pos, yaw)
            } else {
                let pos = sanitize_pos_round4(m.pos);
                let yaw = match threat {
                    Some(t) => yaw_toward(pos, t),
                    None => 0.0,
                };
                (None, pos, yaw)
            };
            let dir = yaw_to_dir_xz(face_yaw);
            orders.push(RaidMemberOrder {
                actor_id: m.actor_id.clone(),
                profession: m.profession,
                response: RaidResponseRole::BarricadeShop,
                target_anchor_id: anchor_id,
                target_pos,
                safe_direction_xz: [round4(dir[0]), round4(dir[1])],
                facing_yaw_rad: round4(face_yaw),
                urgency01,
                activity_hint: "pull_lever".to_string(),
            });
        } else {
            // Civilians, merchants, and wounded personnel flee away from threat to keep/shelter anchors.
            evacuee_count += 1;
            let chosen = evac_anchors
                .iter()
                .copied()
                .filter(|a| {
                    shelter_cap_left
                        .get(a.anchor_id.as_str())
                        .copied()
                        .unwrap_or(0)
                        > 0
                })
                .min_by(|a, b| {
                    let sa = score_evac_shelter(m.pos, a, threat);
                    let sb = score_evac_shelter(m.pos, b, threat);
                    if (sa - sb).abs() < 1e-4 {
                        a.anchor_id.cmp(&b.anchor_id)
                    } else {
                        sa.total_cmp(&sb)
                    }
                });

            if let Some(shelter) = chosen {
                if let Some(left) = shelter_cap_left.get_mut(shelter.anchor_id.as_str()) {
                    *left = left.saturating_sub(1);
                }
                let used = shelter_slots_used
                    .entry(shelter.anchor_id.as_str())
                    .or_insert(0);
                let idx = *used;
                *used += 1;
                let target_pos = packed_cluster_slot(shelter.pos, idx, shelter_spacing);
                let flee_dir = normalize_xz([target_pos[0] - m.pos[0], target_pos[2] - m.pos[2]]);
                orders.push(RaidMemberOrder {
                    actor_id: m.actor_id.clone(),
                    profession: m.profession,
                    response: RaidResponseRole::EvacuateShelter,
                    target_anchor_id: Some(shelter.anchor_id.clone()),
                    target_pos,
                    safe_direction_xz: [round4(flee_dir[0]), round4(flee_dir[1])],
                    facing_yaw_rad: round4(dir_xz_to_yaw(flee_dir)),
                    urgency01,
                    activity_hint: if bell_rung {
                        "run".to_string()
                    } else {
                        "jog".to_string()
                    },
                });
            } else {
                overflow_shelter_actor_ids.push(m.actor_id.clone());
                let flee_dir = match threat {
                    Some(t) => normalize_xz([m.pos[0] - t[0], m.pos[2] - t[2]]),
                    None => [0.0, -1.0],
                };
                let origin = sanitize_pos(m.pos);
                let fallback_center = [
                    origin[0] + flee_dir[0] * DEFAULT_EVAC_FALLBACK_DISTANCE_M,
                    origin[1],
                    origin[2] + flee_dir[1] * DEFAULT_EVAC_FALLBACK_DISTANCE_M,
                ];
                let target_pos =
                    packed_cluster_slot(fallback_center, fallback_evac_slot, shelter_spacing);
                fallback_evac_slot += 1;
                orders.push(RaidMemberOrder {
                    actor_id: m.actor_id.clone(),
                    profession: m.profession,
                    response: RaidResponseRole::EvacuateShelter,
                    target_anchor_id: None,
                    target_pos,
                    safe_direction_xz: [round4(flee_dir[0]), round4(flee_dir[1])],
                    facing_yaw_rad: round4(dir_xz_to_yaw(flee_dir)),
                    urgency01,
                    activity_hint: if bell_rung {
                        "run".to_string()
                    } else {
                        "jog".to_string()
                    },
                });
            }
        }
    }

    orders.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
    overflow_shelter_actor_ids.sort();

    RaidResponseResult {
        war_alert: input.war_alert,
        alert_active: true,
        bell_rung,
        orders,
        evacuee_count,
        barricade_count,
        defender_count,
        overflow_shelter_actor_ids,
    }
}

fn evac_anchor_priority(kind: SocialAnchorKind) -> u8 {
    match kind {
        SocialAnchorKind::KeepShelter => 0,
        SocialAnchorKind::InnShelter => 1,
        SocialAnchorKind::TavernHearth => 2,
        SocialAnchorKind::Awning => 3,
        _ => 4,
    }
}

fn score_evac_shelter(
    evacuee_pos: [f32; 3],
    anchor: &SocialAnchor,
    threat: Option<[f32; 3]>,
) -> f32 {
    let dist = dist_xz(evacuee_pos, anchor.pos);
    let tier_bias = (evac_anchor_priority(anchor.kind) as f32) * 8.0;
    let threat_penalty = match threat {
        Some(t) => {
            let to_threat = normalize_xz([t[0] - evacuee_pos[0], t[2] - evacuee_pos[2]]);
            let to_shelter = normalize_xz([
                anchor.pos[0] - evacuee_pos[0],
                anchor.pos[2] - evacuee_pos[2],
            ]);
            let dot = to_threat[0] * to_shelter[0] + to_threat[1] * to_shelter[1];
            if dot > 0.2 {
                dot * 40.0
            } else {
                0.0
            }
        }
        None => 0.0,
    };
    dist + tier_bias + threat_penalty
}

// ============================================================================
// 5. Caravan Escort Convoy Formation
// ============================================================================

/// Convoy slot role assigned to an inter-settlement caravan member.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CaravanRole {
    VanguardScout,
    MerchantLead,
    WagonDriver,
    FlankLeft,
    FlankRight,
    Rearguard,
}

/// Specification for one caravan member fed into [`compute_caravan_convoy_slots`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CaravanMemberSpec {
    pub actor_id: String,
    pub profession: NpcProfession,
    #[serde(default)]
    pub preferred_role: Option<CaravanRole>,
    #[serde(default = "default_true")]
    pub alive: bool,
}

/// Input parameters for [`compute_caravan_convoy_slots`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CaravanConvoyInput {
    pub caravan_id: String,
    pub corridor_points: Vec<[f32; 3]>,
    pub progress_distance_m: f32,
    pub members: Vec<CaravanMemberSpec>,
    #[serde(default = "default_wagon_count")]
    pub wagon_count: usize,
    #[serde(default = "default_convoy_wagon_spacing")]
    pub spacing_m: f32,
    #[serde(default = "default_convoy_flank_offset")]
    pub flank_offset_m: f32,
    #[serde(default = "default_convoy_vanguard_offset")]
    pub vanguard_offset_m: f32,
    #[serde(default = "default_convoy_rearguard_offset")]
    pub rearguard_offset_m: f32,
}

fn default_wagon_count() -> usize {
    1
}

fn default_convoy_wagon_spacing() -> f32 {
    DEFAULT_CONVOY_WAGON_SPACING_M
}

fn default_convoy_flank_offset() -> f32 {
    DEFAULT_CONVOY_FLANK_OFFSET_M
}

fn default_convoy_vanguard_offset() -> f32 {
    DEFAULT_CONVOY_VANGUARD_OFFSET_M
}

fn default_convoy_rearguard_offset() -> f32 {
    DEFAULT_CONVOY_REARGUARD_OFFSET_M
}

/// Resolved world-space slot for one caravan wagon or pack beast.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ConvoyWagonSlot {
    pub wagon_index: usize,
    pub arc_distance_m: f32,
    pub world_pos: [f32; 3],
    pub heading_yaw_rad: f32,
}

/// Resolved world-space slot for one escort guard, merchant lead, or driver.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CaravanSlot {
    pub actor_id: String,
    pub profession: NpcProfession,
    pub role: CaravanRole,
    pub arc_distance_m: f32,
    pub longitudinal_offset_m: f32,
    pub lateral_offset_m: f32,
    pub world_pos: [f32; 3],
    pub heading_yaw_rad: f32,
}

/// Complete resolved caravan convoy layout emitted by [`compute_caravan_convoy_slots`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct CaravanConvoyLayout {
    pub caravan_id: String,
    pub corridor_length_m: f32,
    pub progress_distance_m: f32,
    pub center_pos: [f32; 3],
    pub center_heading_yaw_rad: f32,
    pub wagon_slots: Vec<ConvoyWagonSlot>,
    pub member_slots: Vec<CaravanSlot>,
    pub inactive_actor_ids: Vec<String>,
}

/// Computes deterministic longitudinal vanguard, merchant lead, wagon, flank,
/// and rearguard world positions and travel headings along a corridor polyline.
/// Uses the same right-handed XZ basis (`right = (-fwd_z, fwd_x)`) as [`crate::formation`].
pub fn compute_caravan_convoy_slots(
    input: &CaravanConvoyInput,
) -> Result<CaravanConvoyLayout, SocialGroupError> {
    if input.corridor_points.len() < 2 {
        return Err(SocialGroupError::InsufficientCorridorPoints {
            count: input.corridor_points.len(),
        });
    }
    if !input.spacing_m.is_finite() || input.spacing_m <= 0.0 {
        return Err(SocialGroupError::InvalidSpacing {
            spacing_m: input.spacing_m,
        });
    }

    let polyline = build_polyline(&input.corridor_points)?;
    let total_len = polyline.total_length_m;
    let progress = finite_or(input.progress_distance_m, 0.0).clamp(0.0, total_len);
    let flank_offset = sanitize_positive(input.flank_offset_m, DEFAULT_CONVOY_FLANK_OFFSET_M);
    let vanguard_offset = sanitize_positive(
        input.vanguard_offset_m,
        DEFAULT_CONVOY_VANGUARD_OFFSET_M,
    );
    let rearguard_offset = sanitize_positive(
        input.rearguard_offset_m,
        DEFAULT_CONVOY_REARGUARD_OFFSET_M,
    );
    let wagon_spacing = input.spacing_m;

    let (center_pos, center_fwd) = polyline.sample(progress);
    let center_yaw = dir_xz_to_yaw(center_fwd);

    // Core wagon slots centered on `progress`.
    let mut wagon_slots: Vec<ConvoyWagonSlot> = Vec::with_capacity(input.wagon_count);
    let half_span = if input.wagon_count > 1 {
        ((input.wagon_count - 1) as f32) * wagon_spacing * 0.5
    } else {
        0.0
    };
    for idx in 0..input.wagon_count {
        let long_off = half_span - (idx as f32) * wagon_spacing;
        let arc_d = (progress + long_off).clamp(0.0, total_len);
        let (pos, fwd) = polyline.sample(arc_d);
        wagon_slots.push(ConvoyWagonSlot {
            wagon_index: idx,
            arc_distance_m: round4(arc_d),
            world_pos: [round4(pos[0]), round4(pos[1]), round4(pos[2])],
            heading_yaw_rad: round4(dir_xz_to_yaw(fwd)),
        });
    }

    // Deduplicate and sort members by actor_id for permutation invariance.
    let mut by_id: BTreeMap<&str, &CaravanMemberSpec> = BTreeMap::new();
    for m in &input.members {
        by_id.entry(m.actor_id.as_str()).or_insert(m);
    }

    let mut inactive_actor_ids: Vec<String> = Vec::new();
    let mut explicit_roles: Vec<(&CaravanMemberSpec, CaravanRole)> = Vec::new();
    let mut unassigned_merchants: Vec<&CaravanMemberSpec> = Vec::new();
    let mut unassigned_guards: Vec<&CaravanMemberSpec> = Vec::new();
    let mut unassigned_others: Vec<&CaravanMemberSpec> = Vec::new();

    for m in by_id.into_values() {
        if !m.alive {
            inactive_actor_ids.push(m.actor_id.clone());
            continue;
        }
        if let Some(role) = m.preferred_role {
            explicit_roles.push((m, role));
        } else if m.profession == NpcProfession::Merchant {
            unassigned_merchants.push(m);
        } else if m.profession == NpcProfession::Guard {
            unassigned_guards.push(m);
        } else {
            unassigned_others.push(m);
        }
    }

    let mut assigned_roles: Vec<(&CaravanMemberSpec, CaravanRole)> = explicit_roles;
    let has_merchant_lead = assigned_roles
        .iter()
        .any(|(_, role)| *role == CaravanRole::MerchantLead);

    let mut merchant_lead_placed = has_merchant_lead;
    for m in unassigned_merchants {
        if !merchant_lead_placed {
            assigned_roles.push((m, CaravanRole::MerchantLead));
            merchant_lead_placed = true;
        } else {
            assigned_roles.push((m, CaravanRole::WagonDriver));
        }
    }
    for m in unassigned_others {
        if !merchant_lead_placed {
            assigned_roles.push((m, CaravanRole::MerchantLead));
            merchant_lead_placed = true;
        } else {
            assigned_roles.push((m, CaravanRole::WagonDriver));
        }
    }

    // Balanced guard escort rotation: vanguard, rearguard, left flank, right flank.
    let guard_cycle = [
        CaravanRole::VanguardScout,
        CaravanRole::Rearguard,
        CaravanRole::FlankLeft,
        CaravanRole::FlankRight,
    ];
    for (idx, g) in unassigned_guards.into_iter().enumerate() {
        let role = guard_cycle[idx % guard_cycle.len()];
        assigned_roles.push((g, role));
    }

    assigned_roles.sort_by(|a, b| a.1.cmp(&b.1).then_with(|| a.0.actor_id.cmp(&b.0.actor_id)));

    let mut role_counts: BTreeMap<CaravanRole, usize> = BTreeMap::new();
    let mut member_slots: Vec<CaravanSlot> = Vec::with_capacity(assigned_roles.len());

    for (member, role) in assigned_roles {
        let counter = role_counts.entry(role).or_insert(0);
        let role_idx = *counter;
        *counter += 1;

        let stagger = (role_idx as f32) * DEFAULT_CONVOY_ROLE_STAGGER_M;
        let (base_long, base_lat) = match role {
            CaravanRole::VanguardScout => (
                half_span + vanguard_offset + stagger,
                if role_idx % 2 == 0 {
                    0.0
                } else {
                    1.2
                },
            ),
            CaravanRole::MerchantLead => (
                half_span + wagon_spacing * 0.55 + stagger * 0.5,
                if role_idx == 0 { 0.0 } else { -1.1 },
            ),
            CaravanRole::WagonDriver => (
                half_span - (role_idx as f32) * wagon_spacing * 0.85,
                if role_idx % 2 == 0 { -1.4 } else { 1.4 },
            ),
            // Right-hand basis: right = (-fwd_z, fwd_x), left = -right.
            CaravanRole::FlankLeft => (-stagger * 0.85, -flank_offset),
            CaravanRole::FlankRight => (-stagger * 0.85, flank_offset),
            CaravanRole::Rearguard => (
                -(half_span + rearguard_offset + stagger),
                if role_idx % 2 == 0 {
                    0.0
                } else {
                    -1.2
                },
            ),
        };

        let raw_arc = progress + base_long;
        let arc_d = raw_arc.clamp(0.0, total_len);
        // Preserve separation laterally if longitudinal arc clamps against corridor start or end.
        let clamped_overflow = raw_arc - arc_d;
        let (base_pos, fwd) = polyline.sample(arc_d);
        let right = [-fwd[1], fwd[0]];
        let pref_sign: f32 = match role {
            CaravanRole::FlankLeft => -1.0,
            CaravanRole::FlankRight => 1.0,
            CaravanRole::VanguardScout => 1.0,
            CaravanRole::MerchantLead => -1.0,
            CaravanRole::WagonDriver => {
                if role_idx % 2 == 0 {
                    -1.0
                } else {
                    1.0
                }
            }
            CaravanRole::Rearguard => {
                if role_idx % 2 == 0 {
                    1.0
                } else {
                    -1.0
                }
            }
        };
        let mut effective_lat = base_lat;
        let min_sep_m = 1.15_f32;
        let mut world_pos = [
            round4(base_pos[0] + right[0] * effective_lat),
            round4(base_pos[1]),
            round4(base_pos[2] + right[1] * effective_lat),
        ];
        if clamped_overflow.abs() > 1e-4
            || member_slots
                .iter()
                .any(|s| dist_xz(s.world_pos, world_pos) < min_sep_m)
        {
            for step in 0..64usize {
                let candidate_lat = if step == 0 {
                    base_lat
                } else {
                    let alt_sign = if step % 2 == 1 { pref_sign } else { -pref_sign };
                    let mag = step.div_ceil(2) as f32;
                    base_lat + alt_sign * mag * (min_sep_m + 0.1)
                };
                let cand_pos = [
                    round4(base_pos[0] + right[0] * candidate_lat),
                    round4(base_pos[1]),
                    round4(base_pos[2] + right[1] * candidate_lat),
                ];
                let clear = member_slots
                    .iter()
                    .all(|s| dist_xz(s.world_pos, cand_pos) >= min_sep_m);
                if clear {
                    effective_lat = candidate_lat;
                    world_pos = cand_pos;
                    break;
                }
            }
        }

        member_slots.push(CaravanSlot {
            actor_id: member.actor_id.clone(),
            profession: member.profession,
            role,
            arc_distance_m: round4(arc_d),
            longitudinal_offset_m: round4(base_long),
            lateral_offset_m: round4(effective_lat),
            world_pos,
            heading_yaw_rad: round4(dir_xz_to_yaw(fwd)),
        });
    }

    member_slots.sort_by(|a, b| a.actor_id.cmp(&b.actor_id));
    inactive_actor_ids.sort();

    Ok(CaravanConvoyLayout {
        caravan_id: input.caravan_id.clone(),
        corridor_length_m: round4(total_len),
        progress_distance_m: round4(progress),
        center_pos: [
            round4(center_pos[0]),
            round4(center_pos[1]),
            round4(center_pos[2]),
        ],
        center_heading_yaw_rad: round4(center_yaw),
        wagon_slots,
        member_slots,
        inactive_actor_ids,
    })
}

// ============================================================================
// Pure Deterministic Geometry & Partition Helpers
// ============================================================================

struct Polyline {
    points: Vec<[f32; 3]>,
    cum_lengths: Vec<f32>,
    total_length_m: f32,
}

impl Polyline {
    fn sample(&self, distance_m: f32) -> ([f32; 3], [f32; 2]) {
        let d = distance_m.clamp(0.0, self.total_length_m);
        for seg in 0..(self.points.len().saturating_sub(1)) {
            let s0 = self.cum_lengths[seg];
            let s1 = self.cum_lengths[seg + 1];
            let seg_len = s1 - s0;
            if seg_len <= 1e-5 {
                continue;
            }
            if d <= s1 || seg + 2 == self.points.len() {
                let t = ((d - s0) / seg_len).clamp(0.0, 1.0);
                let p0 = self.points[seg];
                let p1 = self.points[seg + 1];
                let pos = [
                    p0[0] + (p1[0] - p0[0]) * t,
                    p0[1] + (p1[1] - p0[1]) * t,
                    p0[2] + (p1[2] - p0[2]) * t,
                ];
                let fwd = normalize_xz([p1[0] - p0[0], p1[2] - p0[2]]);
                return (pos, fwd);
            }
        }
        let first = self.points.first().copied().unwrap_or([0.0, 0.0, 0.0]);
        (first, [0.0, 1.0])
    }
}

fn build_polyline(raw_points: &[[f32; 3]]) -> Result<Polyline, SocialGroupError> {
    let mut points: Vec<[f32; 3]> = Vec::with_capacity(raw_points.len());
    let mut cum_lengths: Vec<f32> = Vec::with_capacity(raw_points.len());
    let mut total = 0.0_f32;

    for raw in raw_points {
        let p = sanitize_pos(*raw);
        if let Some(prev) = points.last().copied() {
            let d = dist_xz(prev, p);
            if d <= 1e-5 {
                continue;
            }
            total += d;
        }
        points.push(p);
        cum_lengths.push(total);
    }

    if points.len() < 2 || total <= 1e-4 {
        return Err(SocialGroupError::DegenerateCorridor);
    }
    Ok(Polyline {
        points,
        cum_lengths,
        total_length_m: total,
    })
}

fn is_inclement_weather(weather: SocietyWeather, is_ashfall: bool) -> bool {
    is_ashfall
        || matches!(
            weather,
            SocietyWeather::Rain | SocietyWeather::Storm | SocietyWeather::Snow
        )
}

fn sorted_unique_members(members: &[SocialNpcMember]) -> Vec<&SocialNpcMember> {
    let mut map: BTreeMap<&str, &SocialNpcMember> = BTreeMap::new();
    for m in members {
        map.entry(m.actor_id.as_str()).or_insert(m);
    }
    map.into_values().collect()
}

/// Splits `total` into chunk sizes strictly in `2..=max_size` whenever `total >= 2`.
fn partition_cluster_sizes(total: usize, max_size: usize) -> Vec<usize> {
    let cap = max_size.clamp(MIN_GOSSIP_CLUSTER_SIZE, MAX_GOSSIP_CLUSTER_SIZE);
    if total < MIN_GOSSIP_CLUSTER_SIZE {
        return Vec::new();
    }
    let mut out = Vec::new();
    let mut rem = total;
    while rem > cap {
        if rem == cap + 1 {
            let half = rem / 2;
            out.push(half);
            rem -= half;
        } else {
            out.push(cap);
            rem -= cap;
        }
    }
    if rem >= MIN_GOSSIP_CLUSTER_SIZE {
        out.push(rem);
    }
    out
}

fn min_radius_for_chord(count: usize, min_chord_m: f32) -> f32 {
    if count <= 1 {
        return 0.0;
    }
    let sin_half = (PI / (count as f32)).sin().max(0.05);
    min_chord_m / (2.0 * sin_half)
}

fn max_arc_slots(radius_m: f32, arc_span_rad: f32, min_spacing_m: f32, closed: bool) -> usize {
    if radius_m <= 1e-4 || min_spacing_m <= 1e-4 {
        return 1;
    }
    let ratio = (min_spacing_m / (2.0 * radius_m)).clamp(0.0, 1.0);
    if ratio >= 1.0 {
        return 1;
    }
    let min_step_rad = (2.0 * ratio.asin()).max(1e-4);
    let raw = (arc_span_rad / min_step_rad).floor() as usize;
    if closed {
        raw.max(1)
    } else {
        raw.saturating_add(1).max(1)
    }
}

/// Places slot `index` inside a deterministic non-overlapping concentric ring packing.
fn packed_cluster_slot(center: [f32; 3], index: usize, min_spacing_m: f32) -> [f32; 3] {
    let c = sanitize_pos(center);
    if index == 0 {
        return [round4(c[0]), round4(c[1]), round4(c[2])];
    }
    let spacing = sanitize_positive(min_spacing_m, DEFAULT_MIN_SHELTER_SPACING_M);
    let mut rem = index - 1;
    let mut ring = 1usize;
    loop {
        let r = (ring as f32) * spacing * 1.1;
        let cap = ((TAU * r) / spacing).floor().max(6.0) as usize;
        if rem < cap {
            let phase = (ring as f32) * 0.37;
            let angle = phase + TAU * (rem as f32) / (cap as f32);
            return [
                round4(c[0] + angle.sin() * r),
                round4(c[1]),
                round4(c[2] + angle.cos() * r),
            ];
        }
        rem -= cap;
        ring += 1;
    }
}

/// Places defenders in staggered ranks along the right-hand axis perpendicular to `fwd`.
fn muster_line_slot(
    anchor_pos: [f32; 3],
    fwd_xz: [f32; 2],
    index: usize,
    spacing_m: f32,
) -> [f32; 3] {
    const PER_RANK: usize = 5;
    let c = sanitize_pos(anchor_pos);
    let fwd = normalize_xz(fwd_xz);
    let right = [-fwd[1], fwd[0]];
    let rank = index / PER_RANK;
    let pos_in_rank = index % PER_RANK;
    // Center alternating slots: 0, -1, +1, -2, +2.
    let signed_col = if pos_in_rank == 0 {
        0.0
    } else {
        let mag = pos_in_rank.div_ceil(2) as f32;
        if pos_in_rank % 2 == 1 {
            -mag
        } else {
            mag
        }
    };
    let lat = signed_col * spacing_m;
    let back = -(rank as f32) * spacing_m * 1.15;
    [
        round4(c[0] + right[0] * lat + fwd[0] * back),
        round4(c[1]),
        round4(c[2] + right[1] * lat + fwd[1] * back),
    ]
}

fn nearest_anchor_distance(pos: [f32; 3], anchors: &[&SocialAnchor]) -> f32 {
    let mut best = f32::INFINITY;
    for a in anchors {
        let d = dist_xz(pos, a.pos);
        if d < best {
            best = d;
        }
    }
    best
}

fn centroid_pos(members: &[&SocialNpcMember]) -> [f32; 3] {
    if members.is_empty() {
        return [0.0, 0.0, 0.0];
    }
    let mut sx = 0.0_f32;
    let mut sy = 0.0_f32;
    let mut sz = 0.0_f32;
    for m in members {
        let p = sanitize_pos(m.pos);
        sx += p[0];
        sy += p[1];
        sz += p[2];
    }
    let inv = 1.0 / (members.len() as f32);
    [sx * inv, sy * inv, sz * inv]
}

fn dist_xz(a: [f32; 3], b: [f32; 3]) -> f32 {
    let pa = sanitize_pos(a);
    let pb = sanitize_pos(b);
    let dx = pa[0] - pb[0];
    let dz = pa[2] - pb[2];
    (dx * dx + dz * dz).sqrt()
}

fn normalize_xz(v: [f32; 2]) -> [f32; 2] {
    let x = finite_or(v[0], 0.0);
    let z = finite_or(v[1], 1.0);
    let len = (x * x + z * z).sqrt();
    if len <= 1e-6 {
        [0.0, 1.0]
    } else {
        [x / len, z / len]
    }
}

fn yaw_toward(from: [f32; 3], to: [f32; 3]) -> f32 {
    let a = sanitize_pos(from);
    let b = sanitize_pos(to);
    let dx = b[0] - a[0];
    let dz = b[2] - a[2];
    if dx * dx + dz * dz <= 1e-8 {
        0.0
    } else {
        dx.atan2(dz)
    }
}

fn dir_xz_to_yaw(dir: [f32; 2]) -> f32 {
    let n = normalize_xz(dir);
    n[0].atan2(n[1])
}

fn yaw_to_dir_xz(yaw_rad: f32) -> [f32; 2] {
    let y = finite_or(yaw_rad, 0.0);
    [y.sin(), y.cos()]
}

fn normalize_yaw(yaw_rad: f32) -> f32 {
    let y = finite_or(yaw_rad, 0.0);
    let wrapped = (y + PI).rem_euclid(TAU) - PI;
    if wrapped.is_finite() { wrapped } else { 0.0 }
}

fn sanitize_pos(pos: [f32; 3]) -> [f32; 3] {
    [
        finite_or(pos[0], 0.0),
        finite_or(pos[1], 0.0),
        finite_or(pos[2], 0.0),
    ]
}

fn sanitize_pos_round4(pos: [f32; 3]) -> [f32; 3] {
    let p = sanitize_pos(pos);
    [round4(p[0]), round4(p[1]), round4(p[2])]
}

fn sanitize_positive(value: f32, fallback: f32) -> f32 {
    if value.is_finite() && value > 0.0 {
        value
    } else {
        fallback
    }
}

fn finite_or(value: f32, fallback: f32) -> f32 {
    if value.is_finite() { value } else { fallback }
}

fn round4(value: f32) -> f32 {
    if value.is_finite() {
        (value * 10000.0).round() / 10000.0
    } else {
        0.0
    }
}

fn fnv1a_u64(bytes: &[u8]) -> u64 {
    let mut hash: u64 = 0xCBF2_9CE4_8422_2325;
    for &b in bytes {
        hash ^= u64::from(b);
        hash = hash.wrapping_mul(0x0000_0100_0000_01B3);
    }
    hash
}
