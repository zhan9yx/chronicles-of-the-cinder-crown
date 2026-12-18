//! Orthogonal unit taxonomy: species x rank x combat role x sub-tags.
//!
//! Enforces the invariant that `Rank::Minion` units cannot carry an active
//! combat role and must use `CombatRole::None`.

use serde::{Deserialize, Serialize};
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
