//! Profession catalog, dual/multi-profession rosters, deterministic replayable
//! XP progression, resident/employee queries, and cross-save high-water passport
//! merging.

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors returned by profession catalog or roster operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum ProfessionError {
    #[error("profession id must not be empty")]
    EmptyProfessionId,
    #[error("profession '{0}' is already registered")]
    DuplicateProfession(String),
    #[error("unknown profession id: '{0}'")]
    UnknownProfession(String),
    #[error("profession '{0}' is already set as primary profession")]
    AlreadyPrimary(String),
}

/// Broad classification of a profession or title.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ProfessionCategory {
    Production,
    RolePlay,
    Title,
    Exploration,
    Social,
    Custom(String),
}

/// Static definition of a profession and its unlocked recipes and skills.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfessionDef {
    pub id: String,
    pub name_zh: String,
    pub category: ProfessionCategory,
    #[serde(default)]
    pub unlocked_recipes: Vec<String>,
    #[serde(default)]
    pub unlocked_skills: Vec<String>,
}

/// Deterministic mastery state for a single profession on an actor.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfessionProgress {
    pub profession_id: String,
    pub rank: u32,
    pub xp: u64,
    #[serde(default)]
    pub mastery_flags: Vec<String>,
}

impl ProfessionProgress {
    /// Construct a fresh zero-progress entry for `profession_id`.
    pub fn new(profession_id: impl Into<String>) -> Self {
        Self {
            profession_id: profession_id.into(),
            rank: 0,
            xp: 0,
            mastery_flags: Vec::new(),
        }
    }
}

/// Extensible catalog of built-in and custom professions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfessionCatalog {
    definitions: BTreeMap<String, ProfessionDef>,
}

impl Default for ProfessionCatalog {
    fn default() -> Self {
        Self::with_builtins()
    }
}

impl ProfessionCatalog {
    /// Create an empty profession catalog.
    pub fn new() -> Self {
        Self {
            definitions: BTreeMap::new(),
        }
    }

    /// Create a catalog pre-populated with common production, exploration,
    /// roleplay, social, and title professions.
    pub fn with_builtins() -> Self {
        let mut catalog = Self::new();
        let builtins = [
            ProfessionDef {
                id: "blacksmith".to_string(),
                name_zh: "铁匠".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec![
                    "recipe_iron_ingot".to_string(),
                    "recipe_tempered_blade".to_string(),
                ],
                unlocked_skills: vec!["skill_forge_temper".to_string()],
            },
            ProfessionDef {
                id: "alchemist".to_string(),
                name_zh: "炼金术师".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec![
                    "recipe_healing_draught".to_string(),
                    "recipe_silver_oil".to_string(),
                ],
                unlocked_skills: vec!["skill_reagent_distill".to_string()],
            },
            ProfessionDef {
                id: "cook".to_string(),
                name_zh: "厨师".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec![
                    "recipe_hearth_stew".to_string(),
                    "recipe_trail_ration".to_string(),
                ],
                unlocked_skills: vec!["skill_hearty_feast".to_string()],
            },
            ProfessionDef {
                id: "carpenter".to_string(),
                name_zh: "木匠".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec![
                    "recipe_oak_plank".to_string(),
                    "recipe_timber_frame".to_string(),
                ],
                unlocked_skills: vec!["skill_precision_joinery".to_string()],
            },
            ProfessionDef {
                id: "herbalist".to_string(),
                name_zh: "采药师".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: vec!["recipe_dried_poultice".to_string()],
                unlocked_skills: vec!["skill_botanical_sense".to_string()],
            },
            ProfessionDef {
                id: "cartographer".to_string(),
                name_zh: "制图师".to_string(),
                category: ProfessionCategory::Exploration,
                unlocked_recipes: vec!["recipe_survey_scroll".to_string()],
                unlocked_skills: vec!["skill_landmark_triangulation".to_string()],
            },
            ProfessionDef {
                id: "tracker".to_string(),
                name_zh: "寻迹猎手".to_string(),
                category: ProfessionCategory::Exploration,
                unlocked_recipes: vec!["recipe_snare_trap".to_string()],
                unlocked_skills: vec!["skill_spoor_reading".to_string()],
            },
            ProfessionDef {
                id: "spelunker".to_string(),
                name_zh: "探洞者".to_string(),
                category: ProfessionCategory::Exploration,
                unlocked_recipes: vec!["recipe_piton_bundle".to_string()],
                unlocked_skills: vec!["skill_echo_sounding".to_string()],
            },
            ProfessionDef {
                id: "bard".to_string(),
                name_zh: "吟游诗人".to_string(),
                category: ProfessionCategory::RolePlay,
                unlocked_recipes: vec!["recipe_lyre_strings".to_string()],
                unlocked_skills: vec!["skill_ballad_of_embers".to_string()],
            },
            ProfessionDef {
                id: "scribe".to_string(),
                name_zh: "抄录官".to_string(),
                category: ProfessionCategory::RolePlay,
                unlocked_recipes: vec!["recipe_wax_seal_folio".to_string()],
                unlocked_skills: vec!["skill_archival_cipher".to_string()],
            },
            ProfessionDef {
                id: "innkeeper".to_string(),
                name_zh: "旅店掌柜".to_string(),
                category: ProfessionCategory::RolePlay,
                unlocked_recipes: vec!["recipe_spiced_cider".to_string()],
                unlocked_skills: vec!["skill_rumor_ledger".to_string()],
            },
            ProfessionDef {
                id: "merchant".to_string(),
                name_zh: "行商".to_string(),
                category: ProfessionCategory::Social,
                unlocked_recipes: vec!["recipe_trade_manifest".to_string()],
                unlocked_skills: vec!["skill_appraise_goods".to_string()],
            },
            ProfessionDef {
                id: "diplomat".to_string(),
                name_zh: "调停使".to_string(),
                category: ProfessionCategory::Social,
                unlocked_recipes: vec![],
                unlocked_skills: vec!["skill_faction_truce".to_string()],
            },
            ProfessionDef {
                id: "cinder_warden".to_string(),
                name_zh: "烬火守望者".to_string(),
                category: ProfessionCategory::Title,
                unlocked_recipes: vec![],
                unlocked_skills: vec!["skill_cinder_oath".to_string()],
            },
        ];

        for def in builtins {
            catalog.definitions.insert(def.id.clone(), def);
        }
        catalog
    }

    /// Register a new profession definition in the catalog.
    pub fn register(&mut self, def: ProfessionDef) -> Result<(), ProfessionError> {
        if def.id.trim().is_empty() {
            return Err(ProfessionError::EmptyProfessionId);
        }
        if self.definitions.contains_key(&def.id) {
            return Err(ProfessionError::DuplicateProfession(def.id));
        }
        self.definitions.insert(def.id.clone(), def);
        Ok(())
    }

    /// Look up a profession definition by ID.
    pub fn get(&self, id: &str) -> Option<&ProfessionDef> {
        self.definitions.get(id)
    }

    /// Return the total number of registered professions.
    pub fn len(&self) -> usize {
        self.definitions.len()
    }

    /// Return true when the catalog contains no definitions.
    pub fn is_empty(&self) -> bool {
        self.definitions.is_empty()
    }

    /// Return all profession definitions matching `category` in ID order.
    pub fn by_category(&self, category: &ProfessionCategory) -> Vec<&ProfessionDef> {
        self.definitions
            .values()
            .filter(|def| &def.category == category)
            .collect()
    }
}

/// Primary plus multiple switchable/concurrent secondary professions for a
/// player, resident, or hired employee.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfessionRoster {
    pub owner_id: String,
    #[serde(default)]
    pub primary_profession: Option<String>,
    #[serde(default)]
    pub active_secondary_professions: Vec<String>,
    #[serde(default)]
    pub progress: BTreeMap<String, ProfessionProgress>,
}

impl ProfessionRoster {
    /// Create an empty profession roster for `owner_id`.
    pub fn new(owner_id: impl Into<String>) -> Self {
        Self {
            owner_id: owner_id.into(),
            primary_profession: None,
            active_secondary_professions: Vec::new(),
            progress: BTreeMap::new(),
        }
    }

    /// Set the primary profession, validating against `catalog` and ensuring a
    /// progress entry exists.
    pub fn set_primary(
        &mut self,
        catalog: &ProfessionCatalog,
        profession_id: &str,
    ) -> Result<(), ProfessionError> {
        if catalog.get(profession_id).is_none() {
            return Err(ProfessionError::UnknownProfession(
                profession_id.to_string(),
            ));
        }
        self.active_secondary_professions
            .retain(|id| id != profession_id);
        self.primary_profession = Some(profession_id.to_string());
        self.progress
            .entry(profession_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(profession_id));
        Ok(())
    }

    /// Add an active secondary profession (concurrently usable with primary).
    pub fn add_secondary(
        &mut self,
        catalog: &ProfessionCatalog,
        profession_id: &str,
    ) -> Result<(), ProfessionError> {
        if catalog.get(profession_id).is_none() {
            return Err(ProfessionError::UnknownProfession(
                profession_id.to_string(),
            ));
        }
        if self.primary_profession.as_deref() == Some(profession_id) {
            return Err(ProfessionError::AlreadyPrimary(profession_id.to_string()));
        }
        if !self
            .active_secondary_professions
            .iter()
            .any(|id| id == profession_id)
        {
            self.active_secondary_professions
                .push(profession_id.to_string());
            self.active_secondary_professions.sort();
        }
        self.progress
            .entry(profession_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(profession_id));
        Ok(())
    }

    /// Switch an active secondary profession from `old_id` to `new_id` while
    /// preserving historical XP/rank progress for `old_id`.
    pub fn switch_secondary(
        &mut self,
        catalog: &ProfessionCatalog,
        old_id: &str,
        new_id: &str,
    ) -> Result<(), ProfessionError> {
        if catalog.get(new_id).is_none() {
            return Err(ProfessionError::UnknownProfession(new_id.to_string()));
        }
        if self.primary_profession.as_deref() == Some(new_id) {
            return Err(ProfessionError::AlreadyPrimary(new_id.to_string()));
        }
        self.active_secondary_professions.retain(|id| id != old_id);
        if !self.active_secondary_professions.iter().any(|id| id == new_id) {
            self.active_secondary_professions.push(new_id.to_string());
            self.active_secondary_professions.sort();
        }
        self.progress
            .entry(new_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(new_id));
        Ok(())
    }

    /// Deactivate a secondary profession without erasing its accumulated progress.
    pub fn remove_secondary(&mut self, profession_id: &str) -> bool {
        let before = self.active_secondary_professions.len();
        self.active_secondary_professions
            .retain(|id| id != profession_id);
        self.active_secondary_professions.len() < before
    }

    /// Deterministically accumulate replayable XP for a profession and update
    /// its rank monotonically based on `xp_per_rank`.
    pub fn add_xp(
        &mut self,
        profession_id: &str,
        delta_xp: u64,
        xp_per_rank: u64,
    ) -> Result<&ProfessionProgress, ProfessionError> {
        if profession_id.trim().is_empty() {
            return Err(ProfessionError::EmptyProfessionId);
        }
        let entry = self
            .progress
            .entry(profession_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(profession_id));
        entry.xp = entry.xp.saturating_add(delta_xp);
        if xp_per_rank > 0 {
            let computed_rank = u32::try_from(entry.xp / xp_per_rank).unwrap_or(u32::MAX);
            if computed_rank > entry.rank {
                entry.rank = computed_rank;
            }
        }
        Ok(entry)
    }

    /// Record a mastery flag for `profession_id` in deterministic sorted order.
    pub fn add_mastery_flag(&mut self, profession_id: &str, flag: impl Into<String>) {
        let flag_str = flag.into();
        if profession_id.trim().is_empty() || flag_str.trim().is_empty() {
            return;
        }
        let entry = self
            .progress
            .entry(profession_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(profession_id));
        if !entry.mastery_flags.iter().any(|f| f == &flag_str) {
            entry.mastery_flags.push(flag_str);
            entry.mastery_flags.sort();
        }
    }

    /// Return true if this roster actively holds or has recorded progress in
    /// `profession_id`.
    pub fn has_profession(&self, profession_id: &str) -> bool {
        self.primary_profession.as_deref() == Some(profession_id)
            || self
                .active_secondary_professions
                .iter()
                .any(|id| id == profession_id)
            || self.progress.contains_key(profession_id)
    }

    /// Return all unique recipe IDs unlocked by this roster's professions,
    /// sorted deterministically.
    pub fn unlocked_recipes_for(&self, catalog: &ProfessionCatalog) -> Vec<String> {
        let mut recipes = BTreeSet::new();
        for profession_id in self.held_profession_ids() {
            if let Some(def) = catalog.get(profession_id) {
                for recipe in &def.unlocked_recipes {
                    recipes.insert(recipe.clone());
                }
            }
        }
        recipes.into_iter().collect()
    }

    /// Return all unique skill IDs unlocked by this roster's professions,
    /// sorted deterministically.
    pub fn unlocked_skills_for(&self, catalog: &ProfessionCatalog) -> Vec<String> {
        let mut skills = BTreeSet::new();
        for profession_id in self.held_profession_ids() {
            if let Some(def) = catalog.get(profession_id) {
                for skill in &def.unlocked_skills {
                    skills.insert(skill.clone());
                }
            }
        }
        skills.into_iter().collect()
    }

    /// Return progress record for a specific profession, if any.
    pub fn get_progress(&self, profession_id: &str) -> Option<&ProfessionProgress> {
        self.progress.get(profession_id)
    }

    /// Cross-save passport high-water merge (convenience alias for
    /// [`merge_passports_high_water`]).
    pub fn merge_passports_high_water(passports: &[ProfessionRoster]) -> ProfessionRoster {
        merge_passports_high_water(passports)
    }

    fn held_profession_ids(&self) -> BTreeSet<&str> {
        let mut ids = BTreeSet::new();
        if let Some(primary) = &self.primary_profession {
            ids.insert(primary.as_str());
        }
        for sec in &self.active_secondary_professions {
            ids.insert(sec.as_str());
        }
        for key in self.progress.keys() {
            ids.insert(key.as_str());
        }
        ids
    }
}

/// Merge multiple cross-save [`ProfessionRoster`] passports using high-water
/// semantics.
///
/// For every `profession_id` present in any passport:
/// - `rank` is the maximum across all passports;
/// - `xp` is the maximum across all passports;
/// - `mastery_flags` is the deduplicated sorted union across all passports.
///
/// Never falls back to returning `passports[0]`.
pub fn merge_passports_high_water(passports: &[ProfessionRoster]) -> ProfessionRoster {
    if passports.is_empty() {
        return ProfessionRoster::new("");
    }

    let owner_id = passports
        .iter()
        .find(|p| !p.owner_id.trim().is_empty())
        .map(|p| p.owner_id.clone())
        .unwrap_or_default();

    let mut merged_progress: BTreeMap<String, ProfessionProgress> = BTreeMap::new();
    let mut flag_sets: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    let mut secondary_union: BTreeSet<String> = BTreeSet::new();
    let mut primary_candidates: BTreeSet<String> = BTreeSet::new();

    for passport in passports {
        if let Some(primary) = &passport.primary_profession {
            if !primary.trim().is_empty() {
                primary_candidates.insert(primary.clone());
            }
        }
        for sec in &passport.active_secondary_professions {
            if !sec.trim().is_empty() {
                secondary_union.insert(sec.clone());
            }
        }
        for (prof_id, prog) in &passport.progress {
            let entry = merged_progress
                .entry(prof_id.clone())
                .or_insert_with(|| ProfessionProgress::new(prof_id.clone()));
            if prog.rank > entry.rank {
                entry.rank = prog.rank;
            }
            if prog.xp > entry.xp {
                entry.xp = prog.xp;
            }
            let flags = flag_sets.entry(prof_id.clone()).or_default();
            for flag in &prog.mastery_flags {
                if !flag.trim().is_empty() {
                    flags.insert(flag.clone());
                }
            }
        }
    }

    for (prof_id, flags) in flag_sets {
        if let Some(entry) = merged_progress.get_mut(&prof_id) {
            entry.mastery_flags = flags.into_iter().collect();
        }
    }

    let primary_profession = primary_candidates
        .into_iter()
        .max_by(|a, b| {
            let score_a = merged_progress
                .get(a)
                .map(|p| (p.rank, p.xp))
                .unwrap_or((0, 0));
            let score_b = merged_progress
                .get(b)
                .map(|p| (p.rank, p.xp))
                .unwrap_or((0, 0));
            score_a.cmp(&score_b).then_with(|| b.cmp(a))
        });

    if let Some(ref primary) = primary_profession {
        secondary_union.remove(primary);
    }

    ProfessionRoster {
        owner_id,
        primary_profession,
        active_secondary_professions: secondary_union.into_iter().collect(),
        progress: merged_progress,
    }
}

/// Role of a settlement actor tracked in [`ResidentProfessionDirectory`].
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ResidentRole {
    Resident,
    Employee,
    Companion,
    Custom(String),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct DirectoryEntry {
    role: ResidentRole,
    roster: ProfessionRoster,
}

/// Settlement directory for querying resident and employee professions.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct ResidentProfessionDirectory {
    entries: BTreeMap<String, DirectoryEntry>,
}

impl ResidentProfessionDirectory {
    /// Create an empty resident/employee profession directory.
    pub fn new() -> Self {
        Self {
            entries: BTreeMap::new(),
        }
    }

    /// Register or replace a resident or employee profession roster.
    pub fn register_roster(&mut self, role: ResidentRole, roster: ProfessionRoster) {
        self.entries
            .insert(roster.owner_id.clone(), DirectoryEntry { role, roster });
    }

    /// Look up a roster by actor ID.
    pub fn get_roster(&self, owner_id: &str) -> Option<&ProfessionRoster> {
        self.entries.get(owner_id).map(|entry| &entry.roster)
    }

    /// Query all residents and employees who hold `profession_id`.
    pub fn find_by_profession(&self, profession_id: &str) -> Vec<&ProfessionRoster> {
        self.entries
            .values()
            .filter(|entry| entry.roster.has_profession(profession_id))
            .map(|entry| &entry.roster)
            .collect()
    }

    /// Query actors matching both `role` and `profession_id`.
    pub fn find_by_role_and_profession(
        &self,
        role: &ResidentRole,
        profession_id: &str,
    ) -> Vec<&ProfessionRoster> {
        self.entries
            .values()
            .filter(|entry| &entry.role == role && entry.roster.has_profession(profession_id))
            .map(|entry| &entry.roster)
            .collect()
    }
}
