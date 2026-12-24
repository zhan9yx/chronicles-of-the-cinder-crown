//! Profession catalog, dual/multi-profession rosters, deterministic replayable
//! XP progression, resident/employee queries, gated profession switching, and
//! cross-save high-water passport merging.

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
    #[error("profession switch rejected: actor must be in a safe zone")]
    NotInSafeZone,
    #[error("profession switch rejected: active production job in progress")]
    ActiveProductionInProgress,
    #[error("profession switch rejected: actor is not eligible for '{0}'")]
    NotEligible(String),
    #[error("profession switch rejected: passport token mismatch")]
    PassportTokenMismatch,
}

/// Precondition gate required by [`ProfessionRoster::switch_profession_checked`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfessionSwitchGate {
    pub in_safe_zone: bool,
    pub has_active_production: bool,
    pub eligible: bool,
    pub passport_token: String,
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
    #[serde(default)]
    pub passport_token: String,
    #[serde(default)]
    pub high_water_xp: u64,
}

impl ProfessionRoster {
    /// Create an empty profession roster for `owner_id`.
    pub fn new(owner_id: impl Into<String>) -> Self {
        Self {
            owner_id: owner_id.into(),
            primary_profession: None,
            active_secondary_professions: Vec::new(),
            progress: BTreeMap::new(),
            passport_token: String::new(),
            high_water_xp: 0,
        }
    }

    /// Bind or update the authoritative passport token used by [`Self::switch_profession_checked`].
    pub fn set_passport_token(&mut self, token: impl Into<String>) {
        self.passport_token = token.into();
    }

    /// Return the sum of XP currently recorded across all professions in `progress`.
    pub fn total_xp(&self) -> u64 {
        self.progress
            .values()
            .fold(0u64, |acc, prog| acc.saturating_add(prog.xp))
    }

    /// Return the cumulative XP high-water mark, guaranteed monotonically non-decreasing
    /// across profession switches and reloads.
    pub fn high_water_xp(&self) -> u64 {
        self.high_water_xp.max(self.total_xp())
    }

    /// Refresh `high_water_xp` so it never decreases below `self.total_xp()`.
    fn refresh_high_water_xp(&mut self) {
        let current_total = self.total_xp();
        if current_total > self.high_water_xp {
            self.high_water_xp = current_total;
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
        self.refresh_high_water_xp();
        Ok(())
    }

    /// Strictly gated primary profession switch (Seat 303A).
    ///
    /// Requires:
    /// - `gate.in_safe_zone == true`
    /// - `gate.has_active_production == false`
    /// - `gate.eligible == true`
    /// - exact non-empty `gate.passport_token == self.passport_token`
    /// - `target_profession_id` exists in `catalog`
    ///
    /// Rejects without mutating `self` if any precondition fails. Preserves all
    /// prior profession XP and guarantees `high_water_xp` is monotonically non-decreasing.
    pub fn switch_profession_checked(
        &mut self,
        catalog: &ProfessionCatalog,
        target_profession_id: &str,
        gate: &ProfessionSwitchGate,
    ) -> Result<(), ProfessionError> {
        if !gate.in_safe_zone {
            return Err(ProfessionError::NotInSafeZone);
        }
        if gate.has_active_production {
            return Err(ProfessionError::ActiveProductionInProgress);
        }
        if !gate.eligible {
            return Err(ProfessionError::NotEligible(
                target_profession_id.to_string(),
            ));
        }
        if self.passport_token.trim().is_empty() || gate.passport_token != self.passport_token {
            return Err(ProfessionError::PassportTokenMismatch);
        }
        if catalog.get(target_profession_id).is_none() {
            return Err(ProfessionError::UnknownProfession(
                target_profession_id.to_string(),
            ));
        }

        let prev_high_water = self.high_water_xp();
        self.active_secondary_professions
            .retain(|id| id != target_profession_id);
        self.primary_profession = Some(target_profession_id.to_string());
        self.progress
            .entry(target_profession_id.to_string())
            .or_insert_with(|| ProfessionProgress::new(target_profession_id));
        self.high_water_xp = prev_high_water.max(self.total_xp());
        Ok(())
    }

    /// Reload a snapshot into `self` while enforcing strictly monotonically
    /// non-decreasing cumulative `high_water_xp` and per-profession high-water progress.
    pub fn reload_preserving_high_water(&mut self, reloaded: &ProfessionRoster) {
        let prev_high_water = self.high_water_xp();
        let merged = merge_passports_high_water(&[self.clone(), reloaded.clone()]);
        self.primary_profession = reloaded
            .primary_profession
            .clone()
            .or(merged.primary_profession);
        self.active_secondary_professions = merged.active_secondary_professions;
        self.progress = merged.progress;
        if !reloaded.passport_token.trim().is_empty() {
            self.passport_token = reloaded.passport_token.clone();
        }
        self.high_water_xp = prev_high_water
            .max(reloaded.high_water_xp())
            .max(self.total_xp());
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
        self.refresh_high_water_xp();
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
        self.refresh_high_water_xp();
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
    /// its rank and cumulative `high_water_xp` monotonically based on `xp_per_rank`.
    pub fn add_xp(
        &mut self,
        profession_id: &str,
        delta_xp: u64,
        xp_per_rank: u64,
    ) -> Result<&ProfessionProgress, ProfessionError> {
        if profession_id.trim().is_empty() {
            return Err(ProfessionError::EmptyProfessionId);
        }
        {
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
        }
        self.refresh_high_water_xp();
        self.progress
            .get(profession_id)
            .ok_or_else(|| ProfessionError::UnknownProfession(profession_id.to_string()))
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
/// - `mastery_flags` is the deduplicated sorted union across all passports;
/// - `high_water_xp` is the maximum across all passports and merged cumulative XP.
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

    let passport_token = passports
        .iter()
        .find(|p| !p.passport_token.trim().is_empty())
        .map(|p| p.passport_token.clone())
        .unwrap_or_default();

    let mut merged_progress: BTreeMap<String, ProfessionProgress> = BTreeMap::new();
    let mut flag_sets: BTreeMap<String, BTreeSet<String>> = BTreeMap::new();
    let mut secondary_union: BTreeSet<String> = BTreeSet::new();
    let mut primary_candidates: BTreeSet<String> = BTreeSet::new();
    let mut max_high_water_xp: u64 = 0;

    for passport in passports {
        max_high_water_xp = max_high_water_xp.max(passport.high_water_xp());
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

    let merged_total_xp = merged_progress
        .values()
        .fold(0u64, |acc, prog| acc.saturating_add(prog.xp));
    let high_water_xp = max_high_water_xp.max(merged_total_xp);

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
        passport_token,
        high_water_xp,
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

pub const ECONOMY_XP_PER_RANK: u64 = 100;
pub const RECIPE_MASTERY_RANK: u32 = 2;

impl ProfessionCatalog {
    /// Extend the legacy profession catalog with regional economy occupations
    /// and the recipes in the shared trophy and workshop catalogs.
    pub fn with_regional_economy() -> Self {
        let mut catalog = Self::with_builtins();
        for (id, name_zh, category) in [
            ("tailor", "裁缝", ProfessionCategory::Production),
            ("hunter", "猎人", ProfessionCategory::Exploration),
            ("harvester", "采集者", ProfessionCategory::Production),
        ] {
            catalog.definitions.insert(
                id.into(),
                ProfessionDef {
                    id: id.into(),
                    name_zh: name_zh.into(),
                    category,
                    unlocked_recipes: Vec::new(),
                    unlocked_skills: Vec::new(),
                },
            );
        }
        for recipe in crate::production::regional_recipes().values() {
            let recipes = &mut catalog
                .definitions
                .get_mut(recipe.profession())
                .expect("regional recipe profession is registered")
                .unlocked_recipes;
            if !recipes.contains(&recipe.id) {
                recipes.push(recipe.id.clone());
            }
        }
        catalog
    }
}

impl ProfessionRoster {
    pub fn is_active(&self, profession_id: &str) -> bool {
        self.primary_profession.as_deref() == Some(profession_id)
            || self
                .active_secondary_professions
                .iter()
                .any(|id| id == profession_id)
    }

    pub fn has_recipe_mastery(&self, profession_id: &str, recipe_id: &str) -> bool {
        let flag = format!("mastered:{recipe_id}");
        self.get_progress(profession_id)
            .is_some_and(|progress| progress.mastery_flags.contains(&flag))
    }

    pub(crate) fn record_economy_work(
        &mut self,
        profession_id: &str,
        xp: u64,
        recipe: Option<&str>,
    ) {
        if !self.is_active(profession_id) {
            return;
        }
        let progress = self
            .add_xp(profession_id, xp, ECONOMY_XP_PER_RANK)
            .expect("regional recipes and activities have profession IDs");
        if let Some(recipe_id) = recipe {
            if progress.rank >= RECIPE_MASTERY_RANK {
                self.add_mastery_flag(profession_id, format!("mastered:{recipe_id}"));
            }
        }
    }
}
