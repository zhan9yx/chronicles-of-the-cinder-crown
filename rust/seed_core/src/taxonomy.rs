//! Orthogonal unit taxonomy: species x rank x combat role x sub-tags.
//!
//! Enforces the invariant that `Rank::Minion` units cannot carry an active
//! combat role and must use `CombatRole::None`.
//!
//! M3 Wave 306A extends taxonomy with deterministic `resolve_role`, strict
//! separation between permanent role and temporary injury/debuff impairment,
//! and mixed-camp role coexistence resolution.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Validation errors for [`UnitTaxonomy`].
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum TaxonomyError {
    #[error("species_id must not be empty")]
    EmptySpeciesId,
    #[error("minion rank units cannot have a combat role other than CombatRole::None")]
    MinionCannotHaveCombatRole,
    #[error("custom {field} label must not be empty")]
    EmptyCustomLabel { field: &'static str },
}

/// Threat tier / rank of a unit, orthogonal to its species and combat role.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum Rank {
    Minion,
    #[default]
    Common,
    Elite,
    Boss,
    Custom(String),
}

/// Tactical combat role of a unit.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum CombatRole {
    #[default]
    None,
    Warrior,
    Mage,
    Tank,
    Assassin,
    Healer,
    Ranger,
    Custom(String),
}

/// Orthogonal tactical or command sub-tags that can be attached to a unit.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum SubTag {
    Strategist,
    Commander,
    Custom(String),
}

/// Complete orthogonal classification of a world unit.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UnitTaxonomy {
    pub species_id: String,
    pub rank: Rank,
    pub role: CombatRole,
    #[serde(default)]
    pub sub_tags: Vec<SubTag>,
}

impl UnitTaxonomy {
    /// Construct and validate a new [`UnitTaxonomy`].
    ///
    /// Returns [`TaxonomyError::MinionCannotHaveCombatRole`] if `rank` is
    /// [`Rank::Minion`] and `role` is not [`CombatRole::None`].
    pub fn new(
        species_id: impl Into<String>,
        rank: Rank,
        role: CombatRole,
        sub_tags: Vec<SubTag>,
    ) -> Result<Self, TaxonomyError> {
        let taxonomy = Self {
            species_id: species_id.into(),
            rank,
            role,
            sub_tags,
        };
        taxonomy.validate()?;
        Ok(taxonomy)
    }

    /// Validate all structural and orthogonal taxonomy invariants.
    pub fn validate(&self) -> Result<(), TaxonomyError> {
        if self.species_id.trim().is_empty() {
            return Err(TaxonomyError::EmptySpeciesId);
        }

        if let Rank::Custom(label) = &self.rank {
            if label.trim().is_empty() {
                return Err(TaxonomyError::EmptyCustomLabel { field: "rank" });
            }
        }

        if let CombatRole::Custom(label) = &self.role {
            if label.trim().is_empty() {
                return Err(TaxonomyError::EmptyCustomLabel { field: "role" });
            }
        }

        if matches!(self.rank, Rank::Minion) && self.role != CombatRole::None {
            return Err(TaxonomyError::MinionCannotHaveCombatRole);
        }

        for tag in &self.sub_tags {
            if let SubTag::Custom(label) = tag {
                if label.trim().is_empty() {
                    return Err(TaxonomyError::EmptyCustomLabel { field: "sub_tag" });
                }
            }
        }

        Ok(())
    }

    /// Return true if the unit carries the specified sub-tag.
    pub fn has_sub_tag(&self, tag: &SubTag) -> bool {
        self.sub_tags.iter().any(|existing| existing == tag)
    }
}

// ============================================================================
// M3 Wave 306A: Role Policy, Injury Permanence Invariant & Mixed-Camp Support
// ============================================================================

/// Numeric capability / threat tier used by [`resolve_role`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
pub enum RoleTier {
    /// Minion / feral tier: permanent combat role is always `CombatRole::None`.
    Tier0,
    /// Standard combatant tier.
    #[default]
    Tier1,
    /// Veteran / specialist tier.
    Tier2,
    /// Elite / commander tier.
    Tier3,
    /// Apex / unique-seat sovereign tier.
    Tier4,
}

impl RoleTier {
    /// Map a [`Rank`] to its default [`RoleTier`].
    pub fn from_rank(rank: &Rank) -> Self {
        match rank {
            Rank::Minion => Self::Tier0,
            Rank::Common => Self::Tier1,
            Rank::Elite => Self::Tier3,
            Rank::Boss => Self::Tier4,
            Rank::Custom(_) => Self::Tier2,
        }
    }
}

/// Unit baseline capabilities and temporary injury/debuff state evaluated by [`resolve_role`].
///
/// Temporary injuries and debuffs affect only effective runtime execution and
/// NEVER mutate a unit's permanent role.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct UnitCapabilities {
    #[serde(default)]
    pub can_wield_melee: bool,
    #[serde(default)]
    pub can_wield_ranged: bool,
    #[serde(default)]
    pub can_channel_magic: bool,
    #[serde(default)]
    pub can_heal: bool,
    #[serde(default)]
    pub can_tank: bool,
    #[serde(default)]
    pub can_stealth: bool,
    #[serde(default)]
    pub can_command: bool,
    #[serde(default)]
    pub preferred_role: Option<CombatRole>,
    #[serde(default)]
    pub temporary_injuries: Vec<String>,
    #[serde(default)]
    pub temporary_debuffs: Vec<String>,
    #[serde(default)]
    pub impaired_melee: bool,
    #[serde(default)]
    pub impaired_ranged: bool,
    #[serde(default)]
    pub impaired_magic: bool,
    #[serde(default)]
    pub impaired_healing: bool,
    #[serde(default)]
    pub camp_id: Option<String>,
}

impl UnitCapabilities {
    /// Attach a temporary injury label (e.g. `"arm_fracture"`).
    pub fn with_injury(mut self, injury: impl Into<String>) -> Self {
        let label = injury.into();
        if !label.trim().is_empty() {
            self.temporary_injuries.push(label);
        }
        self
    }

    /// Attach a temporary debuff label (e.g. `"silenced"`).
    pub fn with_debuff(mut self, debuff: impl Into<String>) -> Self {
        let label = debuff.into();
        if !label.trim().is_empty() {
            self.temporary_debuffs.push(label);
        }
        self
    }

    /// Return true if any temporary injury or debuff is currently active.
    pub fn has_temporary_impairment(&self) -> bool {
        !self.temporary_injuries.is_empty()
            || !self.temporary_debuffs.is_empty()
            || self.impaired_melee
            || self.impaired_ranged
            || self.impaired_magic
            || self.impaired_healing
    }

    fn supports_baseline(&self, role: &CombatRole) -> bool {
        match role {
            CombatRole::None => true,
            CombatRole::Warrior => self.can_wield_melee,
            CombatRole::Ranger => self.can_wield_ranged,
            CombatRole::Mage => self.can_channel_magic,
            CombatRole::Healer => self.can_heal,
            CombatRole::Tank => self.can_tank || self.can_wield_melee,
            CombatRole::Assassin => self.can_stealth || self.can_wield_melee,
            CombatRole::Custom(label) => !label.trim().is_empty(),
        }
    }

    fn is_role_currently_blocked(&self, role: &CombatRole) -> bool {
        match role {
            CombatRole::None => false,
            CombatRole::Warrior => self.impaired_melee,
            CombatRole::Tank => self.impaired_melee,
            CombatRole::Assassin => self.impaired_melee,
            CombatRole::Ranger => self.impaired_ranged,
            CombatRole::Mage => self.impaired_magic,
            CombatRole::Healer => self.impaired_healing,
            CombatRole::Custom(_) => false,
        }
    }

    fn first_baseline_role(&self) -> CombatRole {
        if self.can_heal {
            CombatRole::Healer
        } else if self.can_tank {
            CombatRole::Tank
        } else if self.can_channel_magic {
            CombatRole::Mage
        } else if self.can_wield_ranged {
            CombatRole::Ranger
        } else if self.can_stealth {
            CombatRole::Assassin
        } else if self.can_wield_melee {
            CombatRole::Warrior
        } else {
            CombatRole::None
        }
    }

    fn first_unimpaired_fallback(&self) -> CombatRole {
        if self.can_heal && !self.impaired_healing {
            CombatRole::Healer
        } else if self.can_tank && !self.impaired_melee {
            CombatRole::Tank
        } else if self.can_channel_magic && !self.impaired_magic {
            CombatRole::Mage
        } else if self.can_wield_ranged && !self.impaired_ranged {
            CombatRole::Ranger
        } else if self.can_stealth && !self.impaired_melee {
            CombatRole::Assassin
        } else if self.can_wield_melee && !self.impaired_melee {
            CombatRole::Warrior
        } else {
            CombatRole::None
        }
    }

    fn collect_impairment_reasons(&self) -> Vec<String> {
        let mut reasons = Vec::new();
        for item in &self.temporary_injuries {
            let trimmed = item.trim();
            if !trimmed.is_empty() {
                reasons.push(format!("injury:{trimmed}"));
            }
        }
        for item in &self.temporary_debuffs {
            let trimmed = item.trim();
            if !trimmed.is_empty() {
                reasons.push(format!("debuff:{trimmed}"));
            }
        }
        if self.impaired_melee {
            reasons.push("impaired:melee".to_string());
        }
        if self.impaired_ranged {
            reasons.push("impaired:ranged".to_string());
        }
        if self.impaired_magic {
            reasons.push("impaired:magic".to_string());
        }
        if self.impaired_healing {
            reasons.push("impaired:healing".to_string());
        }
        reasons
    }
}

/// Separation between a unit's permanent role and its current injured/debuffed execution state.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum EffectiveRoleState {
    FullCapacity,
    Impaired {
        active_role: CombatRole,
        reasons: Vec<String>,
    },
    Incapacitated {
        reasons: Vec<String>,
    },
}

/// Output of [`resolve_role`], explicitly separating permanent role from temporary
/// injured/debuffed runtime state.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RoleResolution {
    pub tier: RoleTier,
    pub permanent_role: CombatRole,
    pub effective_role: CombatRole,
    pub effective_state: EffectiveRoleState,
    pub is_injured_or_debuffed: bool,
    pub permanent_role_preserved: bool,
    #[serde(default)]
    pub camp_id: Option<String>,
}

/// Deterministically resolve a unit's permanent role and effective runtime state.
///
/// Invariants:
/// - `RoleTier::Tier0` always resolves to `CombatRole::None` (matching `Rank::Minion`).
/// - Temporary injuries and debuffs NEVER alter `permanent_role`. If `previous`
///   holds an established non-`None` permanent role, it is preserved verbatim even
///   when the unit is injured, debuffed, or temporarily incapacitated.
/// - `effective_role` and `effective_state` reflect temporary impairment without
///   corrupting permanent identity.
pub fn resolve_role(
    tier: RoleTier,
    capabilities: &UnitCapabilities,
    previous: Option<&CombatRole>,
) -> RoleResolution {
    let reasons = capabilities.collect_impairment_reasons();
    let is_injured_or_debuffed = capabilities.has_temporary_impairment();

    if tier == RoleTier::Tier0 {
        let effective_state = if is_injured_or_debuffed {
            EffectiveRoleState::Impaired {
                active_role: CombatRole::None,
                reasons,
            }
        } else {
            EffectiveRoleState::FullCapacity
        };
        return RoleResolution {
            tier,
            permanent_role: CombatRole::None,
            effective_role: CombatRole::None,
            effective_state,
            is_injured_or_debuffed,
            permanent_role_preserved: previous.is_some_and(|r| *r == CombatRole::None),
            camp_id: capabilities.camp_id.clone(),
        };
    }

    let (permanent_role, permanent_role_preserved) = match previous {
        Some(prev) if *prev != CombatRole::None => (prev.clone(), true),
        _ => {
            let chosen = match &capabilities.preferred_role {
                Some(pref) if *pref != CombatRole::None && capabilities.supports_baseline(pref) => {
                    pref.clone()
                }
                _ => capabilities.first_baseline_role(),
            };
            (chosen, false)
        }
    };

    let (effective_role, effective_state) = if !is_injured_or_debuffed {
        (permanent_role.clone(), EffectiveRoleState::FullCapacity)
    } else if !capabilities.is_role_currently_blocked(&permanent_role) {
        (
            permanent_role.clone(),
            EffectiveRoleState::Impaired {
                active_role: permanent_role.clone(),
                reasons,
            },
        )
    } else {
        let fallback = capabilities.first_unimpaired_fallback();
        if fallback == CombatRole::None {
            (
                CombatRole::None,
                EffectiveRoleState::Incapacitated { reasons },
            )
        } else {
            (
                fallback.clone(),
                EffectiveRoleState::Impaired {
                    active_role: fallback,
                    reasons,
                },
            )
        }
    };

    RoleResolution {
        tier,
        permanent_role,
        effective_role,
        effective_state,
        is_injured_or_debuffed,
        permanent_role_preserved,
        camp_id: capabilities.camp_id.clone(),
    }
}

/// Member descriptor used when resolving a mixed-species, mixed-tier camp.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampMemberSpec {
    pub unit_id: String,
    pub species_id: String,
    pub tier: RoleTier,
    pub capabilities: UnitCapabilities,
    #[serde(default)]
    pub previous_role: Option<CombatRole>,
}

/// Deterministic mixed-camp role coexistence summary.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MixedCampResolution {
    pub camp_id: String,
    pub member_roles: BTreeMap<String, RoleResolution>,
    pub species_present: BTreeSet<String>,
    pub distinct_permanent_roles: BTreeSet<CombatRole>,
    pub injured_member_ids: Vec<String>,
}

/// Resolve roles for all members of a mixed-species / mixed-tier camp without
/// cross-contaminating permanent roles or losing injured members' permanent roles.
pub fn resolve_mixed_camp(
    camp_id: impl Into<String>,
    members: &[CampMemberSpec],
) -> MixedCampResolution {
    let camp_id_str = camp_id.into();
    let mut member_roles = BTreeMap::new();
    let mut species_present = BTreeSet::new();
    let mut distinct_permanent_roles = BTreeSet::new();
    let mut injured_member_ids = Vec::new();

    for member in members {
        let mut caps = member.capabilities.clone();
        if caps.camp_id.is_none() {
            caps.camp_id = Some(camp_id_str.clone());
        }
        let resolved = resolve_role(member.tier, &caps, member.previous_role.as_ref());
        species_present.insert(member.species_id.clone());
        if resolved.permanent_role != CombatRole::None {
            distinct_permanent_roles.insert(resolved.permanent_role.clone());
        }
        if resolved.is_injured_or_debuffed {
            injured_member_ids.push(member.unit_id.clone());
        }
        member_roles.insert(member.unit_id.clone(), resolved);
    }

    injured_member_ids.sort();
    injured_member_ids.dedup();

    MixedCampResolution {
        camp_id: camp_id_str,
        member_roles,
        species_present,
        distinct_permanent_roles,
        injured_member_ids,
    }
}
