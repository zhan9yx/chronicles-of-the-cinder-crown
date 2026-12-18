//! Squad formation geometry, obstacle path-clearance checks, and friendly-fire
//! line-of-fire validation (Blueprint §3.4 `308B`).
//!
//! Deterministic pure math with zero `unsafe`, zero `.unwrap()`, and zero
//! `std::time` dependencies.

use crate::raid_seats::{SEATS_PER_SQUAD, SQUAD_COUNT};
use crate::taxonomy::CombatRole;
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Default half-width of a ranged firing corridor used for friendly-fire detection.
pub const DEFAULT_FRIENDLY_FIRE_CORRIDOR_M: f32 = 0.75;

/// Validation errors returned by formation computation.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum FormationError {
    #[error("formation spacing {spacing_m}m must be finite and strictly positive")]
    InvalidSpacing { spacing_m: f32 },
    #[error("squad index {squad_index} exceeds max squads ({max_squads})")]
    InvalidSquadIndex {
        squad_index: usize,
        max_squads: usize,
    },
    #[error("squad has {count} members, exceeding max seats per squad ({max})")]
    InvalidSeatCount { count: usize, max: usize },
    #[error("squad must contain at least one member")]
    EmptySquad,
}

/// Canonical tactical formation geometry patterns.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum FormationKind {
    Phalanx,
    Wedge,
    SkirmishLine,
    ProtectiveRing,
    FlankPincer,
    KiteStagger,
}

impl FormationKind {
    /// Canonical snake_case identifier.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Phalanx => "phalanx",
            Self::Wedge => "wedge",
            Self::SkirmishLine => "skirmish_line",
            Self::ProtectiveRing => "protective_ring",
            Self::FlankPincer => "flank_pincer",
            Self::KiteStagger => "kite_stagger",
        }
    }
}

/// World-space anchor and facing vector for a squad formation.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct FormationAnchor {
    pub origin: [f32; 3],
    pub facing_xz: [f32; 2],
    pub spacing_m: f32,
}

/// Squad member specification fed into [`compute_squad_formation`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FormationMemberSpec {
    pub member_id: String,
    pub role: CombatRole,
    pub alive: bool,
    pub legs_intact: bool,
}

/// Circular ground obstacle used to validate actual slot path clearance.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ObstacleCircle {
    pub center: [f32; 3],
    pub radius_m: f32,
}

/// Resolved world-space slot for one squad member.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FormationSlot {
    pub seat_index: usize,
    pub member_id: String,
    pub role: CombatRole,
    pub world_pos: [f32; 3],
    pub is_frontline: bool,
    pub path_clear: bool,
    pub line_of_fire_clear: bool,
}

/// Complete resolved squad formation with obstacle and friendly-fire diagnostics.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FormationLayout {
    pub kind: FormationKind,
    pub squad_index: usize,
    pub slots: Vec<FormationSlot>,
    pub blocked_slots: Vec<usize>,
    pub friendly_fire_conflicts: Vec<(String, String)>,
}

/// Computes deterministic 3D slot positions for a squad of up to `SEATS_PER_SQUAD`
/// members, sorting frontline roles (Tank/Warrior/Assassin) ahead of backline
/// roles (Healer/Mage/Ranger), checking obstacle path clearance, and detecting
/// friendly-fire line-of-fire intersections toward `target_pos`.
pub fn compute_squad_formation(
    kind: FormationKind,
    squad_index: usize,
    anchor: &FormationAnchor,
    members: &[FormationMemberSpec],
    obstacles: &[ObstacleCircle],
    target_pos: Option<[f32; 3]>,
) -> Result<FormationLayout, FormationError> {
    if squad_index >= SQUAD_COUNT {
        return Err(FormationError::InvalidSquadIndex {
            squad_index,
            max_squads: SQUAD_COUNT,
        });
    }
    if !anchor.spacing_m.is_finite() || anchor.spacing_m <= 0.0 {
        return Err(FormationError::InvalidSpacing {
            spacing_m: anchor.spacing_m,
        });
    }
    if members.is_empty() {
        return Err(FormationError::EmptySquad);
    }
    if members.len() > SEATS_PER_SQUAD {
        return Err(FormationError::InvalidSeatCount {
            count: members.len(),
            max: SEATS_PER_SQUAD,
        });
    }

    let (fwd_x, fwd_z) = normalize_xz(anchor.facing_xz);
    // Right-hand perpendicular on XZ plane.
    let right_x = -fwd_z;
    let right_z = fwd_x;

    // Sort members deterministically: frontline first, then backline, then member_id.
    let mut ordered: Vec<&FormationMemberSpec> = members.iter().collect();
    ordered.sort_by(|a, b| {
        role_frontline_priority(&a.role)
            .cmp(&role_frontline_priority(&b.role))
            .then_with(|| a.member_id.cmp(&b.member_id))
    });

    let mut slots: Vec<FormationSlot> = Vec::with_capacity(ordered.len());
    let mut blocked_slots: Vec<usize> = Vec::new();

    for (idx, member) in ordered.iter().enumerate() {
        let (local_right, local_fwd, is_frontline) = local_offset_for_slot(kind, idx);
        let sx = local_right * anchor.spacing_m;
        let sz = local_fwd * anchor.spacing_m;

        let world_pos = [
            round4(anchor.origin[0] + right_x * sx + fwd_x * sz),
            round4(anchor.origin[1]),
            round4(anchor.origin[2] + right_z * sx + fwd_z * sz),
        ];

        let inside_obstacle = obstacles.iter().any(|obs| {
            let dx = world_pos[0] - obs.center[0];
            let dz = world_pos[2] - obs.center[2];
            let r = if obs.radius_m.is_finite() && obs.radius_m > 0.0 {
                obs.radius_m
            } else {
                0.0
            };
            dx * dx + dz * dz <= r * r
        });
        let path_clear = !inside_obstacle && member.alive && member.legs_intact;
        if !path_clear {
            blocked_slots.push(idx);
        }

        slots.push(FormationSlot {
            seat_index: idx,
            member_id: member.member_id.clone(),
            role: member.role.clone(),
            world_pos,
            is_frontline,
            path_clear,
            line_of_fire_clear: true,
        });
    }

    let mut friendly_fire_conflicts: Vec<(String, String)> = Vec::new();
    if let Some(target) = target_pos {
        let positions: Vec<(String, [f32; 3])> = slots
            .iter()
            .map(|s| (s.member_id.clone(), s.world_pos))
            .collect();
        for slot in &mut slots {
            if matches!(slot.role, CombatRole::Ranger | CombatRole::Mage) {
                let others: Vec<(String, [f32; 3])> = positions
                    .iter()
                    .filter(|(id, _)| id != &slot.member_id)
                    .cloned()
                    .collect();
                let blockers = has_friendly_fire_on_segment(
                    slot.world_pos,
                    target,
                    &others,
                    DEFAULT_FRIENDLY_FIRE_CORRIDOR_M,
                );
                if !blockers.is_empty() {
                    slot.line_of_fire_clear = false;
                    for ally_id in blockers {
                        friendly_fire_conflicts.push((slot.member_id.clone(), ally_id));
                    }
                }
            }
        }
    }

    Ok(FormationLayout {
        kind,
        squad_index,
        slots,
        blocked_slots,
        friendly_fire_conflicts,
    })
}

/// Returns the sorted IDs of any allies standing within `corridor_radius_m` of
/// the XZ firing segment from `shooter_pos` to `target_pos` (excluding endpoints).
pub fn has_friendly_fire_on_segment(
    shooter_pos: [f32; 3],
    target_pos: [f32; 3],
    ally_positions: &[(String, [f32; 3])],
    corridor_radius_m: f32,
) -> Vec<String> {
    let radius = if corridor_radius_m.is_finite() && corridor_radius_m > 0.0 {
        corridor_radius_m
    } else {
        DEFAULT_FRIENDLY_FIRE_CORRIDOR_M
    };
    let radius_sq = radius * radius;

    let ab_x = target_pos[0] - shooter_pos[0];
    let ab_z = target_pos[2] - shooter_pos[2];
    let ab_len_sq = ab_x * ab_x + ab_z * ab_z;
    if !ab_len_sq.is_finite() || ab_len_sq <= 1e-6 {
        return Vec::new();
    }

    let mut blockers: Vec<String> = Vec::new();
    for (ally_id, pos) in ally_positions {
        let ap_x = pos[0] - shooter_pos[0];
        let ap_z = pos[2] - shooter_pos[2];
        let t = (ap_x * ab_x + ap_z * ab_z) / ab_len_sq;
        // Strictly between shooter and target so allies behind the shooter or behind target do not block.
        if t <= 0.05 || t >= 0.98 {
            continue;
        }
        let closest_x = shooter_pos[0] + ab_x * t;
        let closest_z = shooter_pos[2] + ab_z * t;
        let dx = pos[0] - closest_x;
        let dz = pos[2] - closest_z;
        if dx * dx + dz * dz <= radius_sq {
            blockers.push(ally_id.clone());
        }
    }
    blockers.sort();
    blockers.dedup();
    blockers
}

fn role_frontline_priority(role: &CombatRole) -> u8 {
    match role {
        CombatRole::Tank => 0,
        CombatRole::Warrior => 1,
        CombatRole::Assassin => 2,
        CombatRole::None | CombatRole::Custom(_) => 3,
        CombatRole::Ranger => 4,
        CombatRole::Mage => 5,
        CombatRole::Healer => 6,
    }
}

/// Returns `(local_right, local_forward, is_frontline)` in spacing units for slot `idx` (0..6).
fn local_offset_for_slot(kind: FormationKind, idx: usize) -> (f32, f32, bool) {
    match kind {
        FormationKind::Phalanx => match idx {
            0 => (0.0, 1.0, true),
            1 => (-1.0, 1.0, true),
            2 => (1.0, 1.0, true),
            3 => (-0.8, -1.0, false),
            4 => (0.8, -1.0, false),
            _ => (0.0, -1.6, false),
        },
        FormationKind::Wedge => match idx {
            0 => (0.0, 1.5, true),
            1 => (-1.0, 0.5, true),
            2 => (1.0, 0.5, true),
            3 => (-1.8, -0.5, false),
            4 => (1.8, -0.5, false),
            _ => (0.0, -1.0, false),
        },
        FormationKind::SkirmishLine => match idx {
            0 => (-1.5, 0.5, true),
            1 => (0.0, 0.5, true),
            2 => (1.5, 0.5, true),
            3 => (-1.2, -1.2, false),
            4 => (1.2, -1.2, false),
            _ => (0.0, -1.5, false),
        },
        FormationKind::ProtectiveRing => match idx {
            0 => (0.0, 1.2, true),
            1 => (-1.2, 0.4, true),
            2 => (1.2, 0.4, true),
            3 => (-0.9, -1.0, true),
            4 => (0.9, -1.0, true),
            _ => (0.0, 0.0, false),
        },
        FormationKind::FlankPincer => match idx {
            0 => (-2.0, 1.0, true),
            1 => (2.0, 1.0, true),
            2 => (-2.2, 0.0, true),
            3 => (2.2, 0.0, true),
            4 => (-1.2, -1.0, false),
            _ => (1.2, -1.0, false),
        },
        FormationKind::KiteStagger => match idx {
            0 => (-0.8, 0.2, true),
            1 => (0.8, -0.2, true),
            2 => (-1.4, -1.0, false),
            3 => (1.4, -1.0, false),
            4 => (-0.6, -1.8, false),
            _ => (0.6, -2.0, false),
        },
    }
}

fn normalize_xz(facing: [f32; 2]) -> (f32, f32) {
    let x = if facing[0].is_finite() { facing[0] } else { 0.0 };
    let z = if facing[1].is_finite() { facing[1] } else { 1.0 };
    let len = (x * x + z * z).sqrt();
    if len <= 1e-6 {
        (0.0, 1.0)
    } else {
        (x / len, z / len)
    }
}

fn round4(value: f32) -> f32 {
    (value * 10000.0).round() / 10000.0
}
