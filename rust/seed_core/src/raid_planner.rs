//! Four-squad raid tactical planner and command-authority enforcement
//! (Blueprint §3.4 `308B`).
//!
//! Coordinates up to 4 squads (24 shared seats via `raid_seats`) with strict
//! commander presence/authority enforcement: an absent, dead, or unauthorized
//! commander NEVER issues orders, causing squads to fall back cleanly to
//! autonomous decisions.

use crate::combat_tactics::{PlayerStrategyOverride, TacticalOrders, TacticsOrder};
use crate::raid_seats::{RaidPartySeats, SEATS_PER_SQUAD, SQUAD_COUNT};
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Maximum number of squads coordinated by `raid_planner` (4 squads x 6 seats = 24).
pub const MAX_PLANNER_SQUADS: usize = SQUAD_COUNT;
/// Maximum seats per squad.
pub const MAX_PLANNER_SEATS_PER_SQUAD: usize = SEATS_PER_SQUAD;

/// Errors returned by raid planning and direct commander issuance operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum RaidPlannerError {
    #[error("commander {commander_id} is absent or dead and cannot issue orders")]
    CommanderAbsent { commander_id: String },
    #[error("commander {commander_id} is not authorized to issue raid orders")]
    CommanderUnauthorized { commander_id: String },
    #[error("squad index {squad_index} is out of range (max {max_squads})")]
    InvalidSquadIndex {
        squad_index: usize,
        max_squads: usize,
    },
    #[error("identifier must not be empty")]
    EmptyIdentifier,
}

/// Live authority status of a raid commander.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CommanderStatus {
    pub commander_id: String,
    pub present_in_encounter: bool,
    pub alive: bool,
    pub authorized: bool,
    pub squad_index: usize,
}

impl CommanderStatus {
    /// Returns `true` only when the commander has a non-empty ID, is present in
    /// the encounter, is alive, and holds valid command authorization.
    pub fn is_valid_to_command(&self) -> bool {
        !self.commander_id.trim().is_empty()
            && self.present_in_encounter
            && self.alive
            && self.authorized
    }
}

/// High-level directive assigned to one of the four raid squads.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum SquadDirectiveKind {
    FocusTarget,
    ProtectVip,
    FlankManeuver,
    KiteAndHold,
    EnvTrapSetup,
    RallyRegroup,
    Autonomous,
}

impl SquadDirectiveKind {
    /// Canonical snake_case label for telemetry and deterministic fixtures.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::FocusTarget => "focus_target",
            Self::ProtectVip => "protect_vip",
            Self::FlankManeuver => "flank_maneuver",
            Self::KiteAndHold => "kite_and_hold",
            Self::EnvTrapSetup => "env_trap_setup",
            Self::RallyRegroup => "rally_regroup",
            Self::Autonomous => "autonomous",
        }
    }

    /// Maps a squad directive to the corresponding [`TacticsOrder`].
    pub fn to_tactics_order(self) -> TacticsOrder {
        match self {
            Self::FocusTarget => TacticsOrder::FocusHealer,
            Self::ProtectVip => TacticsOrder::ProtectAlly,
            Self::FlankManeuver => TacticsOrder::FlankTarget,
            Self::KiteAndHold => TacticsOrder::KiteBack,
            Self::EnvTrapSetup => TacticsOrder::TriggerEnvTrap,
            Self::RallyRegroup => TacticsOrder::CommanderRally,
            Self::Autonomous => TacticsOrder::ChargeNearest,
        }
    }
}

/// Per-squad tactical summary fed into [`plan_four_squad_raid`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SquadState {
    pub squad_index: usize,
    pub member_ids: Vec<String>,
    pub living_count: usize,
    pub has_healer: bool,
    pub has_tank: bool,
    pub avg_hp_ratio01: f32,
    pub reachable_to_primary: bool,
    pub flank_corridor_open: bool,
    pub trap_hazard_available: bool,
    pub friendly_fire_safe: bool,
}

/// Planned directive for a single squad.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SquadDirective {
    pub squad_index: usize,
    pub directive: SquadDirectiveKind,
    pub tactics_order: TacticsOrder,
    pub target_unit_id: Option<String>,
    pub protect_unit_id: Option<String>,
    pub issued_by_commander: Option<String>,
    pub reason: String,
}

/// Encounter-level brief used to coordinate all 4 raid squads.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RaidEncounterBrief {
    pub encounter_id: String,
    pub tick: u64,
    pub primary_target_id: Option<String>,
    pub enemy_healer_id: Option<String>,
    pub vip_ally_id: Option<String>,
    pub trap_target_id: Option<String>,
    pub commander: Option<CommanderStatus>,
    pub squads: Vec<SquadState>,
}

/// Coordinated 4-squad tactical plan output by [`plan_four_squad_raid`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RaidPlan {
    pub encounter_id: String,
    pub tick: u64,
    pub commander_active: bool,
    pub commander_id: Option<String>,
    pub squad_directives: Vec<SquadDirective>,
    pub warnings: Vec<String>,
}

/// Derives a [`CommanderStatus`] directly from a [`RaidPartySeats`] instance.
pub fn commander_from_raid_seats(
    seats: &RaidPartySeats,
    present_in_encounter: bool,
) -> Option<CommanderStatus> {
    let commander_id = seats.commander_id()?;
    let occ = seats.find_member(commander_id)?;
    let alive = occ.lifecycle.can_command();
    Some(CommanderStatus {
        commander_id: occ.member_id.clone(),
        present_in_encounter,
        alive,
        authorized: alive,
        squad_index: occ.squad_index,
    })
}

/// Explicitly issues a single squad directive from `commander`.
///
/// Strictly rejects absent, dead, or unauthorized commanders (enforcing
/// "absent commander never issues orders") and out-of-range squad indices.
pub fn issue_squad_directive(
    commander: &CommanderStatus,
    squad_index: usize,
    directive: SquadDirectiveKind,
    target_unit_id: Option<String>,
    protect_unit_id: Option<String>,
) -> Result<SquadDirective, RaidPlannerError> {
    if commander.commander_id.trim().is_empty() {
        return Err(RaidPlannerError::EmptyIdentifier);
    }
    if !commander.present_in_encounter || !commander.alive {
        return Err(RaidPlannerError::CommanderAbsent {
            commander_id: commander.commander_id.clone(),
        });
    }
    if !commander.authorized {
        return Err(RaidPlannerError::CommanderUnauthorized {
            commander_id: commander.commander_id.clone(),
        });
    }
    if squad_index >= MAX_PLANNER_SQUADS {
        return Err(RaidPlannerError::InvalidSquadIndex {
            squad_index,
            max_squads: MAX_PLANNER_SQUADS,
        });
    }

    Ok(SquadDirective {
        squad_index,
        directive,
        tactics_order: directive.to_tactics_order(),
        target_unit_id,
        protect_unit_id,
        issued_by_commander: Some(commander.commander_id.clone()),
        reason: format!("commander_issued:{}", directive.as_str()),
    })
}

/// Deterministically plans coordinated orders across up to 4 squads.
///
/// If the commander is missing, absent from the encounter, dead, or unauthorized,
/// `commander_active` is `false`, zero commander orders are issued
/// (`issued_by_commander: None`), and every squad falls back to
/// [`SquadDirectiveKind::Autonomous`].
pub fn plan_four_squad_raid(brief: &RaidEncounterBrief) -> RaidPlan {
    let mut warnings: Vec<String> = Vec::new();
    let valid_commander = brief
        .commander
        .as_ref()
        .filter(|c| c.is_valid_to_command());

    let mut ordered_squads: Vec<&SquadState> = brief
        .squads
        .iter()
        .filter(|s| s.squad_index < MAX_PLANNER_SQUADS)
        .collect();
    ordered_squads.sort_by_key(|s| s.squad_index);

    if valid_commander.is_none() {
        warnings.push("commander_absent_no_orders_issued".to_string());
        let squad_directives = ordered_squads
            .into_iter()
            .map(|sq| SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::Autonomous,
                tactics_order: TacticsOrder::ChargeNearest,
                target_unit_id: None,
                protect_unit_id: None,
                issued_by_commander: None,
                reason: "autonomous_no_commander".to_string(),
            })
            .collect();
        return RaidPlan {
            encounter_id: brief.encounter_id.clone(),
            tick: brief.tick,
            commander_active: false,
            commander_id: None,
            squad_directives,
            warnings,
        };
    }

    let commander_id = valid_commander.map(|c| c.commander_id.clone());
    let mut vip_assigned = false;
    let mut trap_assigned = false;
    let mut flank_assigned = false;
    let mut squad_directives: Vec<SquadDirective> = Vec::with_capacity(ordered_squads.len());

    for sq in ordered_squads {
        if sq.living_count == 0 {
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::Autonomous,
                tactics_order: TacticsOrder::KiteBack,
                target_unit_id: None,
                protect_unit_id: None,
                issued_by_commander: commander_id.clone(),
                reason: "squad_eliminated".to_string(),
            });
            continue;
        }

        if sq.avg_hp_ratio01.is_finite() && sq.avg_hp_ratio01 < 0.45 {
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::RallyRegroup,
                tactics_order: TacticsOrder::CommanderRally,
                target_unit_id: None,
                protect_unit_id: brief.vip_ally_id.clone(),
                issued_by_commander: commander_id.clone(),
                reason: "low_squad_hp_rally".to_string(),
            });
        } else if !vip_assigned && brief.vip_ally_id.is_some() && sq.has_tank {
            vip_assigned = true;
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::ProtectVip,
                tactics_order: TacticsOrder::ProtectAlly,
                target_unit_id: None,
                protect_unit_id: brief.vip_ally_id.clone(),
                issued_by_commander: commander_id.clone(),
                reason: "tank_squad_guards_vip".to_string(),
            });
        } else if !trap_assigned
            && brief.trap_target_id.is_some()
            && sq.trap_hazard_available
            && sq.friendly_fire_safe
        {
            trap_assigned = true;
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::EnvTrapSetup,
                tactics_order: TacticsOrder::TriggerEnvTrap,
                target_unit_id: brief.trap_target_id.clone(),
                protect_unit_id: None,
                issued_by_commander: commander_id.clone(),
                reason: "safe_env_trap_execution".to_string(),
            });
        } else if !flank_assigned
            && brief.enemy_healer_id.is_some()
            && sq.flank_corridor_open
        {
            flank_assigned = true;
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::FlankManeuver,
                tactics_order: TacticsOrder::FlankTarget,
                target_unit_id: brief.enemy_healer_id.clone(),
                protect_unit_id: None,
                issued_by_commander: commander_id.clone(),
                reason: "open_corridor_flank_healer".to_string(),
            });
        } else if sq.reachable_to_primary && brief.primary_target_id.is_some() {
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::FocusTarget,
                tactics_order: TacticsOrder::FocusHealer,
                target_unit_id: brief.primary_target_id.clone(),
                protect_unit_id: None,
                issued_by_commander: commander_id.clone(),
                reason: "focus_primary_reachable".to_string(),
            });
        } else {
            squad_directives.push(SquadDirective {
                squad_index: sq.squad_index,
                directive: SquadDirectiveKind::KiteAndHold,
                tactics_order: TacticsOrder::KiteBack,
                target_unit_id: brief.primary_target_id.clone(),
                protect_unit_id: None,
                issued_by_commander: commander_id.clone(),
                reason: "hold_and_kite_path_blocked".to_string(),
            });
        }
    }

    RaidPlan {
        encounter_id: brief.encounter_id.clone(),
        tick: brief.tick,
        commander_active: true,
        commander_id,
        squad_directives,
        warnings,
    }
}

/// Converts a squad's planned directive in [`RaidPlan`] into [`TacticalOrders`]
/// for direct consumption by `combat_tactics::decide(...)`.
pub fn directive_to_tactical_orders(
    plan: &RaidPlan,
    squad_index: usize,
    player_override: Option<PlayerStrategyOverride>,
) -> TacticalOrders {
    let maybe_dir = plan
        .squad_directives
        .iter()
        .find(|d| d.squad_index == squad_index);

    match (plan.commander_active, maybe_dir) {
        (true, Some(dir)) if dir.issued_by_commander.is_some() => TacticalOrders {
            commander_id: dir.issued_by_commander.clone(),
            commander_present: true,
            commander_alive: true,
            commander_authorized: true,
            assigned_order: Some(dir.tactics_order),
            focus_target_id: dir.target_unit_id.clone(),
            protect_ally_id: dir.protect_unit_id.clone(),
            avoid_friendly_fire: true,
            player_override,
        },
        _ => TacticalOrders {
            commander_id: plan.commander_id.clone(),
            commander_present: false,
            commander_alive: false,
            commander_authorized: false,
            assigned_order: None,
            focus_target_id: None,
            protect_ally_id: None,
            avoid_friendly_fire: true,
            player_override,
        },
    }
}
