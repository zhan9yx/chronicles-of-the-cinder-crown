//! Anti-clone town diversity tracking, local neighborhood collision windows,
//! weighted visual-difference candidate selection, honest capacity exhaustion
//! detection (`appearance_pool_exhausted`), and town diversity auditing
//! (WP-AC14, Astra §18.3).

use std::collections::{BTreeMap, BTreeSet, VecDeque};

use serde::{Deserialize, Serialize};
use thiserror::Error;

use super::appearance::{GeneratedNpcIdentity, UniformPolicy};
use super::types::{AppearanceSignature, MountSlot};

/// Canonical error reason code required by Astra §18.3 when legal combination capacity runs dry.
pub const APPEARANCE_POOL_EXHAUSTED_CODE: &str = "appearance_pool_exhausted";

/// Default local block/neighborhood window size required by Astra §18.3 ("连续 30 名普通 NPC").
pub const DEFAULT_NEIGHBORHOOD_WINDOW_SIZE: usize = 30;

/// Default deterministic candidate count generated per NPC before selecting the most visually distinct.
pub const DEFAULT_CANDIDATE_POOL_SIZE: u32 = 24;

/// Maximum deterministic fallback probes when resolving collisions inside small finite pools.
pub const DEFAULT_MAX_COLLISION_PROBES: u32 = 192;

/// Canonical chancellor surcoat ID historically causing whole-town clone saturation.
pub const LEGACY_CHANCELLOR_SURCOAT_ID: &str = "c3_ms_garment_suncrest_chancellor_surcoat";

/// Errors returned by town diversity enforcement and capacity accounting.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum DiversityError {
    #[error(
        "{reason_code}: population '{population_id}' (culture='{culture_id}', role='{role}') \
         exhausted unique legal appearance combinations at resident #{resident_index} ('{npc_id}'): \
         registered={registered_count}, effective_capacity={effective_capacity}, \
         candidates_evaluated={candidates_evaluated}, expand={recommended_expansions:?}"
    )]
    AppearancePoolExhausted {
        reason_code: &'static str,
        population_id: String,
        culture_id: String,
        role: String,
        npc_id: String,
        resident_index: usize,
        registered_count: usize,
        effective_capacity: u128,
        candidates_evaluated: u32,
        recommended_expansions: Vec<String>,
    },
    #[error("no legal appearance candidates supplied for npc '{0}'")]
    NoCandidates(String),
}

/// Configurable anti-clone and neighborhood visual-spread policy.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DiversityConfig {
    /// Local street/district window tracked for immediate visual distinctness (default 30).
    pub neighborhood_window_size: usize,
    /// Number of deterministic candidates evaluated per NPC on the primary pass.
    pub candidate_pool_size: u32,
    /// Upper bound on additional deterministic candidate indices probed when a small pool collides.
    pub max_collision_probes: u32,
    /// When `true`, roles with `UniformPolicy::Uniform` may share outfit silhouette while still
    /// enforcing unique facial, hair, body, palette, and accessory identity.
    pub allow_uniform_outfit_sharing: bool,
}

impl Default for DiversityConfig {
    fn default() -> Self {
        Self {
            neighborhood_window_size: DEFAULT_NEIGHBORHOOD_WINDOW_SIZE,
            candidate_pool_size: DEFAULT_CANDIDATE_POOL_SIZE,
            max_collision_probes: DEFAULT_MAX_COLLISION_PROBES,
            allow_uniform_outfit_sharing: true,
        }
    }
}

/// Per-dimension legal combinatorial capacity breakdown for honest exhaustion diagnostics.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PoolCapacityReport {
    pub culture_id: String,
    pub role: String,
    pub race_count: usize,
    pub face_count: usize,
    pub hair_count: usize,
    pub brow_count: usize,
    pub beard_count: usize,
    pub skin_palette_count: usize,
    pub iris_palette_count: usize,
    pub body_shape_count: usize,
    pub outfit_silhouette_count: usize,
    pub dye_palette_count: usize,
    pub head_accessory_count: usize,
    pub mark_count: usize,
    /// Total distinct complete 12-field visible signatures legally constructible for this pool.
    pub effective_capacity: u128,
    /// Distinct personal identity combinations excluding outfit silhouette and primary dye
    /// (relevant for `UniformPolicy::Uniform` squads).
    pub personal_identity_capacity: u128,
}

impl PoolCapacityReport {
    /// Returns the narrowest visual dimensions that should be expanded to increase pool capacity.
    pub fn recommended_expansions(&self) -> Vec<String> {
        let dims: [(&str, usize); 11] = [
            ("faces", self.face_count),
            ("hairstyles", self.hair_count),
            ("eyebrows", self.brow_count),
            ("beards", self.beard_count),
            ("skin_palettes", self.skin_palette_count),
            ("iris_palettes", self.iris_palette_count),
            ("body_shapes", self.body_shape_count),
            ("outfits", self.outfit_silhouette_count),
            ("dye_palettes", self.dye_palette_count),
            ("head_accessories", self.head_accessory_count),
            ("surface_marks", self.mark_count),
        ];
        let mut narrow: Vec<String> = dims
            .iter()
            .filter(|(_, count)| *count <= 2)
            .map(|(name, count)| format!("{name}={count}"))
            .collect();
        if narrow.is_empty() {
            narrow.push("expand_cultural_wardrobe_and_facial_presets".to_string());
        }
        narrow
    }
}

/// 10-field personal visible identity excluding outfit silhouette and primary dye.
/// Used to guarantee uniform-wearing NPCs (e.g., Freeport Harbor Watch) never share one face.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PersonalIdentityKey {
    pub race: String,
    pub face: String,
    pub hair: String,
    pub brow: String,
    pub beard: String,
    pub skin_palette: String,
    pub iris_palette: String,
    pub body_shape: String,
    pub head_accessory: String,
    pub visible_marks: String,
}

impl PersonalIdentityKey {
    pub fn from_signature(sig: &AppearanceSignature) -> Self {
        Self {
            race: sig.race.clone(),
            face: sig.face.clone(),
            hair: sig.hair.clone(),
            brow: sig.brow.clone(),
            beard: sig.beard.clone(),
            skin_palette: sig.skin_palette.clone(),
            iris_palette: sig.iris_palette.clone(),
            body_shape: sig.body_shape.clone(),
            head_accessory: sig.head_accessory.clone(),
            visible_marks: sig.visible_marks.clone(),
        }
    }
}

/// Weighted visual distance between two 12-field `AppearanceSignature`s.
/// Prioritizes silhouette, face, and hair contrast per Astra §18.3.
pub fn signature_visual_distance(
    a: &AppearanceSignature,
    b: &AppearanceSignature,
    uniform_policy: UniformPolicy,
) -> u32 {
    let mut score = 0u32;
    if a.outfit_silhouette != b.outfit_silhouette {
        score += match uniform_policy {
            UniformPolicy::Uniform => 6,
            UniformPolicy::Partial => 24,
            UniformPolicy::None => 30,
        };
    }
    if a.face != b.face {
        score += 24;
    }
    if a.hair != b.hair {
        score += 22;
    }
    if a.primary_dye != b.primary_dye {
        score += match uniform_policy {
            UniformPolicy::Uniform => 4,
            UniformPolicy::Partial | UniformPolicy::None => 14,
        };
    }
    if a.race != b.race {
        score += 12;
    }
    if a.beard != b.beard {
        score += 10;
    }
    if a.skin_palette != b.skin_palette {
        score += 10;
    }
    if a.body_shape != b.body_shape {
        score += 10;
    }
    if a.head_accessory != b.head_accessory {
        score += 8;
    }
    if a.brow != b.brow {
        score += 6;
    }
    if a.iris_palette != b.iris_palette {
        score += 6;
    }
    if a.visible_marks != b.visible_marks {
        score += 5;
    }
    score
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct WindowRecord {
    stable_npc_id: String,
    outfit_id: String,
    signature: AppearanceSignature,
    personal: PersonalIdentityKey,
}

/// Two-tier settlement & neighborhood diversity tracker (Astra §18.3):
/// 1. Permanent resident population registry guaranteeing zero exact 12-field signature clones
///    (unless `plot_authorized_twin == true`).
/// 2. Bounded district and town sliding windows (default 30) scoring candidates to maximize
///    silhouette, face, hair, and palette contrast among adjacent citizens.
#[derive(Debug, Clone)]
pub struct DiversityTracker {
    population_id: String,
    config: DiversityConfig,
    /// Permanent population exact visible signature index: `signature -> first stable_npc_id`.
    registered_signatures: BTreeMap<AppearanceSignature, String>,
    /// Personal identity index for uniformed squads: `(culture_id, role, personal_key) -> npc_id`.
    registered_uniform_personals: BTreeMap<(String, String, PersonalIdentityKey), String>,
    /// Count of non-plot-authorized residents registered per `(culture_id, role)` pool.
    pool_registered_counts: BTreeMap<(String, String), usize>,
    /// Bounded neighborhood collision windows keyed by district ID.
    district_windows: BTreeMap<String, VecDeque<WindowRecord>>,
    /// Town-wide recent window for global street spread.
    town_window: VecDeque<WindowRecord>,
}

impl DiversityTracker {
    pub fn new(population_id: impl Into<String>, config: DiversityConfig) -> Self {
        Self {
            population_id: population_id.into(),
            config,
            registered_signatures: BTreeMap::new(),
            registered_uniform_personals: BTreeMap::new(),
            pool_registered_counts: BTreeMap::new(),
            district_windows: BTreeMap::new(),
            town_window: VecDeque::new(),
        }
    }

    pub fn population_id(&self) -> &str {
        &self.population_id
    }

    pub fn config(&self) -> &DiversityConfig {
        &self.config
    }

    pub fn registered_total(&self) -> usize {
        self.registered_signatures.len()
    }

    pub fn pool_registered_count(&self, culture_id: &str, role: &str) -> usize {
        self.pool_registered_counts
            .get(&(culture_id.to_string(), role.to_string()))
            .copied()
            .unwrap_or(0)
    }

    pub fn is_signature_registered(&self, sig: &AppearanceSignature) -> bool {
        self.registered_signatures.contains_key(sig)
    }

    /// Frequency map of outfit IDs currently present in the local district (or town) window,
    /// fed into Astra §18.2's `W_diversity` integer multiplier.
    pub fn recent_outfit_counts(&self, district_id: Option<&str>) -> BTreeMap<String, u32> {
        let mut counts = BTreeMap::new();
        let source: &VecDeque<WindowRecord> = match district_id {
            Some(d) => self
                .district_windows
                .get(d)
                .unwrap_or(&self.town_window),
            None => &self.town_window,
        };
        for rec in source {
            *counts.entry(rec.outfit_id.clone()).or_insert(0) += 1;
        }
        counts
    }

    /// Check whether a candidate violates Tier-1 exact clone ban or uniformed personal-clone ban.
    pub fn is_candidate_duplicate(&self, candidate: &GeneratedNpcIdentity) -> bool {
        if candidate.plot_authorized_twin {
            return false;
        }
        if self.registered_signatures.contains_key(&candidate.signature) {
            return true;
        }
        if candidate.uniform_policy == UniformPolicy::Uniform
            && self.config.allow_uniform_outfit_sharing
        {
            let personal = PersonalIdentityKey::from_signature(&candidate.signature);
            let key = (
                candidate.culture_id.clone(),
                candidate.role.clone(),
                personal,
            );
            if self.registered_uniform_personals.contains_key(&key) {
                return true;
            }
        }
        false
    }

    /// Evaluate and pick the highest-contrast legal candidate against local neighborhood windows.
    /// Returns `Err(DiversityError::AppearancePoolExhausted)` if every candidate collides.
    pub fn select_best_candidate<'a>(
        &self,
        candidates: &'a [GeneratedNpcIdentity],
        capacity: &PoolCapacityReport,
    ) -> Result<&'a GeneratedNpcIdentity, DiversityError> {
        let first = candidates
            .first()
            .ok_or_else(|| DiversityError::NoCandidates(self.population_id.clone()))?;

        let pool_count = self.pool_registered_count(&first.culture_id, &first.role);
        let effective_limit = if first.uniform_policy == UniformPolicy::Uniform
            && self.config.allow_uniform_outfit_sharing
        {
            capacity
                .effective_capacity
                .min(capacity.personal_identity_capacity)
        } else {
            capacity.effective_capacity
        };

        if !first.plot_authorized_twin && (pool_count as u128) >= effective_limit {
            return Err(DiversityError::AppearancePoolExhausted {
                reason_code: APPEARANCE_POOL_EXHAUSTED_CODE,
                population_id: self.population_id.clone(),
                culture_id: first.culture_id.clone(),
                role: first.role.clone(),
                npc_id: first.stable_npc_id.clone(),
                resident_index: pool_count,
                registered_count: pool_count,
                effective_capacity: effective_limit,
                candidates_evaluated: candidates.len() as u32,
                recommended_expansions: capacity.recommended_expansions(),
            });
        }

        let district_window = first
            .district_id
            .as_deref()
            .and_then(|d| self.district_windows.get(d));

        let mut best: Option<(&GeneratedNpcIdentity, (u32, i64, u64, std::cmp::Reverse<u32>))> =
            None;

        for cand in candidates {
            if self.is_candidate_duplicate(cand) {
                continue;
            }
            let score = self.score_candidate(cand, district_window);
            match best {
                None => best = Some((cand, score)),
                Some((_, best_score)) => {
                    if score > best_score {
                        best = Some((cand, score));
                    }
                }
            }
        }

        match best {
            Some((winner, _)) => Ok(winner),
            None => Err(DiversityError::AppearancePoolExhausted {
                reason_code: APPEARANCE_POOL_EXHAUSTED_CODE,
                population_id: self.population_id.clone(),
                culture_id: first.culture_id.clone(),
                role: first.role.clone(),
                npc_id: first.stable_npc_id.clone(),
                resident_index: pool_count,
                registered_count: pool_count,
                effective_capacity: effective_limit,
                candidates_evaluated: candidates.len() as u32,
                recommended_expansions: capacity.recommended_expansions(),
            }),
        }
    }

    fn score_candidate(
        &self,
        cand: &GeneratedNpcIdentity,
        district_window: Option<&VecDeque<WindowRecord>>,
    ) -> (u32, i64, u64, std::cmp::Reverse<u32>) {
        let primary_window: &VecDeque<WindowRecord> = match district_window {
            Some(w) if !w.is_empty() => w,
            _ => &self.town_window,
        };

        if primary_window.is_empty() {
            return (
                u32::MAX,
                0,
                0,
                std::cmp::Reverse(cand.candidate_index_selected),
            );
        }

        let mut min_dist = u32::MAX;
        let mut sum_dist = 0u64;
        let mut overlap_penalty = 0i64;

        for rec in primary_window {
            let d = signature_visual_distance(&cand.signature, &rec.signature, cand.uniform_policy);
            if d < min_dist {
                min_dist = d;
            }
            sum_dist += u64::from(d);

            if cand.uniform_policy != UniformPolicy::Uniform
                && cand.signature.outfit_silhouette == rec.signature.outfit_silhouette
            {
                overlap_penalty += 18;
            }
            if cand.signature.face == rec.signature.face {
                overlap_penalty += 12;
            }
            if cand.signature.hair == rec.signature.hair {
                overlap_penalty += 12;
            }
            if cand.signature.primary_dye == rec.signature.primary_dye
                && cand.uniform_policy != UniformPolicy::Uniform
            {
                overlap_penalty += 8;
            }
            if cand.signature.beard != "none" && cand.signature.beard == rec.signature.beard {
                overlap_penalty += 5;
            }
            if cand.signature.head_accessory != "none"
                && cand.signature.head_accessory == rec.signature.head_accessory
            {
                overlap_penalty += 5;
            }
        }

        // Also factor town-wide overlap lightly so adjacent districts don't converge.
        for rec in &self.town_window {
            if cand.uniform_policy != UniformPolicy::Uniform
                && cand.signature.outfit_silhouette == rec.signature.outfit_silhouette
            {
                overlap_penalty += 4;
            }
            if cand.signature.hair == rec.signature.hair {
                overlap_penalty += 2;
            }
            if cand.signature.face == rec.signature.face {
                overlap_penalty += 2;
            }
        }

        (
            min_dist,
            -overlap_penalty,
            sum_dist,
            std::cmp::Reverse(cand.candidate_index_selected),
        )
    }

    /// Commit a chosen NPC identity into both Tier-1 permanent registry and Tier-2 windows.
    pub fn register_identity(&mut self, identity: &GeneratedNpcIdentity) {
        let personal = PersonalIdentityKey::from_signature(&identity.signature);
        if !identity.plot_authorized_twin {
            self.registered_signatures
                .entry(identity.signature.clone())
                .or_insert_with(|| identity.stable_npc_id.clone());
            if identity.uniform_policy == UniformPolicy::Uniform {
                self.registered_uniform_personals
                    .entry((
                        identity.culture_id.clone(),
                        identity.role.clone(),
                        personal.clone(),
                    ))
                    .or_insert_with(|| identity.stable_npc_id.clone());
            }
            *self
                .pool_registered_counts
                .entry((identity.culture_id.clone(), identity.role.clone()))
                .or_insert(0) += 1;
        }

        let record = WindowRecord {
            stable_npc_id: identity.stable_npc_id.clone(),
            outfit_id: identity.outfit_id.clone(),
            signature: identity.signature.clone(),
            personal,
        };
        let cap = self.config.neighborhood_window_size.max(1);

        if let Some(district) = &identity.district_id {
            let win = self
                .district_windows
                .entry(district.clone())
                .or_default();
            if win.len() >= cap {
                win.pop_front();
            }
            win.push_back(record.clone());
        }

        if self.town_window.len() >= cap {
            self.town_window.pop_front();
        }
        self.town_window.push_back(record);
    }
}

/// Quantitative diversity audit metrics across a generated town population (Astra §18.3).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PopulationDiversityReport {
    pub total_npcs: usize,
    pub unique_full_signatures: usize,
    pub duplicate_full_signature_count: usize,
    pub unique_races: usize,
    pub unique_faces: usize,
    pub unique_hairstyles: usize,
    pub unique_eyebrows: usize,
    pub unique_beards: usize,
    pub unique_skin_palettes: usize,
    pub unique_hair_colors: usize,
    pub unique_iris_palettes: usize,
    pub unique_height_cm: usize,
    pub unique_body_shapes: usize,
    pub unique_outfit_ids: usize,
    pub unique_outfit_silhouettes: usize,
    pub unique_upper_garments: usize,
    pub unique_primary_dyes: usize,
    pub unique_head_accessories: usize,
    pub chancellor_surcoat_count: usize,
    pub max_single_upper_garment_count: usize,
    pub max_single_upper_garment_share_pct: f64,
    pub max_identical_visible_in_window: usize,
    pub outfit_id_histogram: BTreeMap<String, usize>,
}

/// Audit a generated population for anti-clone compliance, visual variety, and zero surcoat dominance.
pub fn audit_population_diversity(
    identities: &[GeneratedNpcIdentity],
    block_window_size: usize,
) -> PopulationDiversityReport {
    let mut full_sigs = BTreeSet::new();
    let mut dup_full = 0usize;
    let mut races = BTreeSet::new();
    let mut faces = BTreeSet::new();
    let mut hairs = BTreeSet::new();
    let mut brows = BTreeSet::new();
    let mut beards = BTreeSet::new();
    let mut skins = BTreeSet::new();
    let mut hair_colors = BTreeSet::new();
    let mut irises = BTreeSet::new();
    let mut heights = BTreeSet::new();
    let mut body_shapes = BTreeSet::new();
    let mut outfit_ids = BTreeSet::new();
    let mut silhouettes = BTreeSet::new();
    let mut upper_garments = BTreeSet::new();
    let mut dyes = BTreeSet::new();
    let mut head_accessories = BTreeSet::new();
    let mut upper_counts: BTreeMap<String, usize> = BTreeMap::new();
    let mut outfit_id_histogram: BTreeMap<String, usize> = BTreeMap::new();
    let mut chancellor_surcoat_count = 0usize;

    for id in identities {
        if !id.plot_authorized_twin && !full_sigs.insert(id.signature.clone()) {
            dup_full += 1;
        } else if id.plot_authorized_twin {
            full_sigs.insert(id.signature.clone());
        }
        races.insert(id.recipe.race_id.clone());
        faces.insert(id.recipe.face_preset_id.clone());
        hairs.insert(id.recipe.hairstyle_id.clone());
        brows.insert(id.recipe.eyebrow_id.clone());
        beards.insert(id.signature.beard.clone());
        skins.insert(id.signature.skin_palette.clone());
        hair_colors.insert(id.recipe.hair_color_hex.clone());
        irises.insert(id.signature.iris_palette.clone());
        heights.insert(id.recipe.height_cm);
        body_shapes.insert(id.signature.body_shape.clone());
        outfit_ids.insert(id.outfit_id.clone());
        silhouettes.insert(id.signature.outfit_silhouette.clone());
        dyes.insert(id.signature.primary_dye.clone());
        head_accessories.insert(id.signature.head_accessory.clone());
        *outfit_id_histogram.entry(id.outfit_id.clone()).or_insert(0) += 1;

        for (_layer, slot, item) in id.loadout.worn_layers.iter_all() {
            if matches!(slot, MountSlot::OuterTop | MountSlot::ArmorChest) {
                upper_garments.insert(item.garment_id.clone());
                *upper_counts.entry(item.garment_id.clone()).or_insert(0) += 1;
            }
            if item.garment_id == LEGACY_CHANCELLOR_SURCOAT_ID {
                chancellor_surcoat_count += 1;
            }
        }
    }

    let max_single_upper_garment_count = upper_counts.values().copied().max().unwrap_or(0);
    let max_single_upper_garment_share_pct = if identities.is_empty() {
        0.0
    } else {
        (max_single_upper_garment_count as f64) * 100.0 / (identities.len() as f64)
    };

    // Check every consecutive block window of size `block_window_size` per district (and globally).
    let mut by_district: BTreeMap<String, Vec<&GeneratedNpcIdentity>> = BTreeMap::new();
    for id in identities {
        let key = id
            .district_id
            .clone()
            .unwrap_or_else(|| "__default__".to_string());
        by_district.entry(key).or_default().push(id);
    }

    let mut max_identical_visible_in_window = 0usize;
    let win = block_window_size.max(1);
    for group in by_district.values() {
        for start in 0..group.len() {
            let end = (start + win).min(group.len());
            let mut seen = BTreeSet::new();
            let mut dups = 0usize;
            for member in &group[start..end] {
                if !member.plot_authorized_twin && !seen.insert(&member.signature) {
                    dups += 1;
                }
            }
            if dups > max_identical_visible_in_window {
                max_identical_visible_in_window = dups;
            }
        }
    }

    PopulationDiversityReport {
        total_npcs: identities.len(),
        unique_full_signatures: full_sigs.len(),
        duplicate_full_signature_count: dup_full,
        unique_races: races.len(),
        unique_faces: faces.len(),
        unique_hairstyles: hairs.len(),
        unique_eyebrows: brows.len(),
        unique_beards: beards.len(),
        unique_skin_palettes: skins.len(),
        unique_hair_colors: hair_colors.len(),
        unique_iris_palettes: irises.len(),
        unique_height_cm: heights.len(),
        unique_body_shapes: body_shapes.len(),
        unique_outfit_ids: outfit_ids.len(),
        unique_outfit_silhouettes: silhouettes.len(),
        unique_upper_garments: upper_garments.len(),
        unique_primary_dyes: dyes.len(),
        unique_head_accessories: head_accessories.len(),
        chancellor_surcoat_count,
        max_single_upper_garment_count,
        max_single_upper_garment_share_pct,
        max_identical_visible_in_window,
        outfit_id_histogram,
    }
}
