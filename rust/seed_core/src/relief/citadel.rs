//! WP-060-O (`v0.6.0` Strike 2 Wave 3): Aldermere + Nest Capital Hybrid Citadel Crown
//! & Multi-Tier Acropolis Architectural Solver (`seed_core::relief::pipeline::citadel`).
//!
//! Declared as `#[path = "citadel.rs"] pub mod citadel;` inside `relief/pipeline.rs` so
//! `relief/mod.rs` remains untouched during Wave 3 parallel execution.
//!
//! Solves a genuine 4-tier monumental Citadel composition around locked `L17` (Civic Plaza
//! and Domed Hall), `L18` (Twin Bell and Observatory Spires), and `L20` (Eastern Cliffside
//! Keep and Outer Ridge Bastion):
//! - Council wing annexes (`wings`)
//! - Ceremonial grand fore-staircases (`grand_stairs`)
//! - Secondary bell & watch towers (`secondary_towers`)
//! - Corner bastions & ceremonial gatehouses (`bastions_and_gatehouses`)
//! - Multi-tier colonnades (`colonnades`)
//! - Steep pitched Aldermere slate-blue & terracotta roof clusters (`pitched_roof_clusters`)
//! - Lower vaulted arcade plinths solved via Wave 2 `arcade::solve_arcade_runs_on_field`
//! - Continuous stepped urban transition belt descending seamlessly into the upper blocks
//!
//! Enforces fail-closed catalog reference validation, exact `L17`/`L18`/`L20` identity
//! preservation, zero intrusion into `L19` high reservoir or `ProtectedVolume`s, and exact
//! H3 frustum projection + ray-cast visibility auditing (`>= 3` visible ascending tiers,
//! `18%..=30%` vertical H3 frame height, `>= 75%` `L18`/`L20` crown visibility).

use std::collections::{BTreeMap, BTreeSet};
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};

use super::super::composition_spec::{
    ArcadeWallSpec, CitadelClusterSpec, CitadelLandmarkAnchorSpec, CompositionSpec,
    V06_CROWN_HEIGHT_MAX_M, V06_CROWN_HEIGHT_MIN_M, V06_GENERATOR_VERSION,
    V06_HYBRID_STYLE_ID, V06_LOCKED_CITADEL_LANDMARKS, VisualCorridorV06Spec,
};
use super::super::retaining::arcade::{
    ARCADE_MAX_BLANK_WALL_RUN_M, ArcadeClearancePolicy, ArcadePlinthResolutionReport,
    SolvedArcadeRun, arcade_runs_digest, derive_openings_for_arcade_wall,
    resolve_arcade_plinth_bindings, solve_arcade_runs_on_field,
};
use super::super::site_contract::{
    BoundsXZ, PointQ, SiteError, SupportKind, SupportLink, V07_MAX_BEARING_GAP_Q,
    V07_STRUCTURAL_ROOT_ID, orient_2d_q, point_in_polygon_q, validate_polygon_q,
    validate_support_graph,
};
use super::super::types::{
    MacroField, ProtectedVolume, Q, ReliefError, Sha256, digest_to_hex, meters_to_q, q_to_meters,
};

// ---------------------------------------------------------------------------
// Authoritative WP-060-O Citadel Constants
// ---------------------------------------------------------------------------

/// Authoritative schema version for `godot/data/capital_citadel_v06.json`.
pub const V06_CITADEL_SCHEMA_VERSION: u32 = 1;

/// Authoritative generator version for v0.6.0 citadel composition plans.
pub const V06_CITADEL_GENERATOR_VERSION: u32 = V06_GENERATOR_VERSION;

/// Embedded authoritative `godot/data/capital_citadel_v06.json` specification.
pub const EMBEDDED_CAPITAL_CITADEL_V06_JSON: &str =
    include_str!("../../../../godot/data/capital_citadel_v06.json");

/// Minimum distinct ascending architectural tiers visible in H3 frustum (Astra Section 9 `060-O`).
pub const CITADEL_MIN_VISIBLE_TIERS: usize = 3;

/// Target minimum vertical H3 frame coverage for the complete Citadel complex (`18%`).
pub const CITADEL_TARGET_FRAME_MIN_01: f64 = 0.18;

/// Target maximum vertical H3 frame coverage for the complete Citadel complex (`30%`).
pub const CITADEL_TARGET_FRAME_MAX_01: f64 = 0.30;

/// Minimum required crown visibility fraction for `L18` and `L20` from H3 (`75%`).
pub const CITADEL_MIN_CROWN_VISIBILITY_01: f64 = 0.75;

/// Canonical v0.6 H3 Guild Corner viewpoint from `godot/data/relief_camera_probes.json`.
pub const CANONICAL_H3_CAMERA_XYZ: [f64; 3] = [-184.0, 60.12, -584.0];

/// Canonical v0.6 H3 Guild Corner look-at target from `godot/data/relief_camera_probes.json`.
pub const CANONICAL_H3_LOOK_AT_XYZ: [f64; 3] = [250.0, 155.0, -1150.0];

/// Canonical v0.6 H3 vertical FOV in degrees from `godot/data/relief_camera_probes.json`.
pub const CANONICAL_H3_FOV_Y_DEG: f64 = 72.0;

/// Authoritative locked coordinates of `L17`, `L18`, and `L20` from `capital_site_plan.json`.
pub const AUTHORITATIVE_LOCKED_LANDMARKS: [(&str, &str, [f64; 3], [f64; 3]); 3] = [
    (
        "L17",
        "l17_acropolis_colonnaded_civic_plaza",
        [344.0, 136.0, -1120.0],
        [64.0, 36.0, 88.0],
    ),
    (
        "L18",
        "l18_twin_bell_observatory_spires",
        [192.0, 136.0, -1144.0],
        [48.0, 44.0, 32.0],
    ),
    (
        "L20",
        "l20_eastern_cliffside_keep_outer",
        [544.0, 152.0, -1184.0],
        [64.0, 32.0, 56.0],
    ),
];

static EMBEDDED_CITADEL_CACHE: OnceLock<CapitalCitadelPlanV06> = OnceLock::new();

// ---------------------------------------------------------------------------
// Input Data Contracts (`godot/data/capital_citadel_v06.json`)
// ---------------------------------------------------------------------------

/// Named vertical architectural tier band defining the Citadel's stepped silhouette.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelTierBandSpec {
    pub tier_index: u8,
    pub id: String,
    pub name: String,
    pub elevation_band_m: [f64; 2],
    pub role: String,
}

/// Corner bastion or fortified ceremonial gatehouse flanking the Acropolis approaches.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelBastionSpec {
    pub id: String,
    pub role: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub size_m: [f64; 3],
    pub rotation_deg: f64,
    pub tier_index: u8,
    pub stone_palette: String,
    pub asset_id: String,
}

/// Steep pitched gable/hipped roof cluster crowning Council wings, cloisters, and Keep annexes.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelPitchedRoofSpec {
    pub id: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub size_m: [f64; 3],
    pub rotation_deg: f64,
    pub pitch_deg: f64,
    pub gable_count: u8,
    pub roof_palette: String,
    pub tier_index: u8,
    pub asset_id: String,
}

/// Stepped terraced building descending continuously from the Citadel plinth into upper blocks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelTransitionBuildingSpec {
    pub id: String,
    pub district_id: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub size_m: [f64; 3],
    pub rotation_deg: f64,
    pub storeys: u8,
    pub roof_palette: String,
    pub wall_palette: String,
    pub tier_index: u8,
    pub asset_id: String,
}

/// Protected adjacent landmark zone (such as `L19` high reservoir) that Citadel structures must
/// never intrude into.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelProtectedLandmarkExclusion {
    pub landmark_id: String,
    pub name: String,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    #[serde(rename = "minYM")]
    pub min_y_m: f64,
    #[serde(rename = "maxYM")]
    pub max_y_m: f64,
}

/// Authoritative v0.6.0 Citadel Crown architectural specification
/// (`godot/data/capital_citadel_v06.json`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CapitalCitadelPlanV06 {
    pub schema_version: u32,
    pub generator_version: u32,
    pub coordinate_space: String,
    pub region_id: String,
    pub base_composition_plan: String,
    pub tiers: Vec<CitadelTierBandSpec>,
    pub cluster: CitadelClusterSpec,
    pub bastions_and_gatehouses: Vec<CitadelBastionSpec>,
    pub pitched_roof_clusters: Vec<CitadelPitchedRoofSpec>,
    pub vaulted_arcade_plinths: Vec<ArcadeWallSpec>,
    pub urban_transition_belt: Vec<CitadelTransitionBuildingSpec>,
    #[serde(default)]
    pub protected_landmark_exclusions: Vec<CitadelProtectedLandmarkExclusion>,
    /// Optional authoritative v0.7.0 explicit 7-tier structural support graph, uniform-scale
    /// modular decomposition, and concrete `arcade_plinth` bindings (`WP-070-L`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub structural_support: Option<CitadelStructuralSupportSpec>,
}

impl CapitalCitadelPlanV06 {
    /// Strictly parse and fail-closed validate a `capital_citadel_v06.json` document.
    pub fn from_json_str(json: &str) -> Result<Self, ReliefError> {
        let plan: Self = serde_json::from_str(json).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })?;
        plan.validate()?;
        Ok(plan)
    }

    /// Return the embedded authoritative v0.6.0 Citadel specification singleton.
    pub fn embedded_v06() -> &'static Self {
        EMBEDDED_CITADEL_CACHE.get_or_init(|| {
            Self::from_json_str(EMBEDDED_CAPITAL_CITADEL_V06_JSON)
                .expect("embedded godot/data/capital_citadel_v06.json must be valid")
        })
    }

    /// Serialize to compact deterministic JSON.
    pub fn to_json_string(&self) -> Result<String, ReliefError> {
        serde_json::to_string(self).map_err(|err| ReliefError::JsonError {
            reason: err.to_string(),
        })
    }

    /// Validate all structural, tier, landmark-identity, pitch, and arcade invariants.
    pub fn validate(&self) -> Result<(), ReliefError> {
        if self.schema_version != V06_CITADEL_SCHEMA_VERSION {
            return Err(invalid_citadel(format!(
                "expected citadel schemaVersion {}, got {}",
                V06_CITADEL_SCHEMA_VERSION, self.schema_version
            )));
        }
        if self.generator_version != V06_CITADEL_GENERATOR_VERSION {
            return Err(invalid_citadel(format!(
                "expected citadel generatorVersion {}, got {}",
                V06_CITADEL_GENERATOR_VERSION, self.generator_version
            )));
        }
        if self.coordinate_space != "godot_world_m" {
            return Err(invalid_citadel(format!(
                "coordinateSpace must be 'godot_world_m', got '{}'",
                self.coordinate_space
            )));
        }
        if self.region_id.trim().is_empty() || self.base_composition_plan.trim().is_empty() {
            return Err(invalid_citadel(
                "regionId and baseCompositionPlan cannot be empty",
            ));
        }
        if self.tiers.len() < CITADEL_MIN_VISIBLE_TIERS {
            return Err(invalid_citadel(format!(
                "citadel plan requires >= {} ascending tiers, got {}",
                CITADEL_MIN_VISIBLE_TIERS,
                self.tiers.len()
            )));
        }
        let mut seen_tiers = BTreeSet::new();
        for t in &self.tiers {
            if t.id.trim().is_empty() || t.name.trim().is_empty() || t.role.trim().is_empty() {
                return Err(invalid_citadel("citadel tier requires non-empty id, name, role"));
            }
            if !seen_tiers.insert(t.tier_index) {
                return Err(ReliefError::DuplicateId {
                    kind: "citadelTier".to_string(),
                    id: t.tier_index.to_string(),
                });
            }
            if !t.elevation_band_m[0].is_finite()
                || !t.elevation_band_m[1].is_finite()
                || t.elevation_band_m[0] >= t.elevation_band_m[1]
            {
                return Err(invalid_citadel(format!(
                    "citadel tier '{}' has invalid elevationBandM {:?}",
                    t.id, t.elevation_band_m
                )));
            }
        }

        // Validate core cluster metadata, style, crown target, and locked L17/L18/L20 identities.
        let cl = &self.cluster;
        if cl.id.trim().is_empty() {
            return Err(invalid_citadel("cluster.id cannot be empty"));
        }
        if cl.style != V06_HYBRID_STYLE_ID {
            return Err(invalid_citadel(format!(
                "citadel cluster '{}' must use hybrid style '{}', got '{}'",
                cl.id, V06_HYBRID_STYLE_ID, cl.style
            )));
        }
        if !cl.crown_height_target_m.is_finite()
            || !(V06_CROWN_HEIGHT_MIN_M..=V06_CROWN_HEIGHT_MAX_M)
                .contains(&cl.crown_height_target_m)
        {
            return Err(invalid_citadel(format!(
                "citadel crownHeightTargetM {:.1} outside [{:.1}, {:.1}]m",
                cl.crown_height_target_m, V06_CROWN_HEIGHT_MIN_M, V06_CROWN_HEIGHT_MAX_M
            )));
        }

        let mut locked_by_id: BTreeMap<&str, &CitadelLandmarkAnchorSpec> = BTreeMap::new();
        for lm in &cl.locked_landmarks {
            if !lm.locked_identity {
                return Err(invalid_citadel(format!(
                    "locked landmark '{}' must have lockedIdentity=true",
                    lm.landmark_id
                )));
            }
            if !lm.position_xyz.iter().all(|v| v.is_finite())
                || !lm.envelope_m.iter().all(|v| v.is_finite() && *v > 0.0)
            {
                return Err(invalid_citadel(format!(
                    "locked landmark '{}' has invalid positionXYZ or envelopeM",
                    lm.landmark_id
                )));
            }
            if locked_by_id.insert(lm.landmark_id.as_str(), lm).is_some() {
                return Err(ReliefError::DuplicateId {
                    kind: "citadelLockedLandmark".to_string(),
                    id: lm.landmark_id.clone(),
                });
            }
        }
        for req_lm in V06_LOCKED_CITADEL_LANDMARKS {
            if !locked_by_id.contains_key(req_lm) {
                return Err(invalid_citadel(format!(
                    "citadel plan missing required locked landmark '{}'",
                    req_lm
                )));
            }
        }

        // All 8 required structural families must be populated (never an isolated tower on a box).
        if cl.wings.is_empty()
            || cl.secondary_towers.is_empty()
            || cl.grand_stairs.is_empty()
            || cl.colonnades.is_empty()
            || self.bastions_and_gatehouses.is_empty()
            || self.pitched_roof_clusters.is_empty()
            || self.vaulted_arcade_plinths.is_empty()
            || self.urban_transition_belt.is_empty()
        {
            return Err(invalid_citadel(
                "citadel plan requires non-empty wings, secondaryTowers, grandStairs, colonnades, bastionsAndGatehouses, pitchedRoofClusters, vaultedArcadePlinths, and urbanTransitionBelt",
            ));
        }

        let mut seen_ids = BTreeSet::new();
        let mut check_unique_id = |kind: &str, id: &str| -> Result<(), ReliefError> {
            if id.trim().is_empty() {
                return Err(invalid_citadel(format!("{kind} id cannot be empty")));
            }
            if !seen_ids.insert(id.to_string()) {
                return Err(ReliefError::DuplicateId {
                    kind: kind.to_string(),
                    id: id.to_string(),
                });
            }
            Ok(())
        };

        for w in &cl.wings {
            check_unique_id("citadelWing", &w.id)?;
            if !w.position_xyz.iter().all(|v| v.is_finite())
                || !w.size_m.iter().all(|v| v.is_finite() && *v > 0.0)
                || !w.rotation_deg.is_finite()
            {
                return Err(invalid_citadel(format!("citadelWing '{}' invalid geometry", w.id)));
            }
        }
        let mut max_tower_peak_y = f64::NEG_INFINITY;
        for t in &cl.secondary_towers {
            check_unique_id("citadelTower", &t.id)?;
            if !t.position_xyz.iter().all(|v| v.is_finite())
                || !t.base_radius_m.is_finite()
                || t.base_radius_m <= 0.0
                || !t.height_m.is_finite()
                || t.height_m <= 0.0
            {
                return Err(invalid_citadel(format!("citadelTower '{}' invalid geometry", t.id)));
            }
            max_tower_peak_y = max_tower_peak_y.max(t.position_xyz[1] + t.height_m);
        }
        if max_tower_peak_y + 10.0 < cl.crown_height_target_m {
            return Err(invalid_citadel(format!(
                "highest tower peak {:.1}m fails to back crownHeightTargetM {:.1}m",
                max_tower_peak_y, cl.crown_height_target_m
            )));
        }
        for s in &cl.grand_stairs {
            check_unique_id("citadelStair", &s.id)?;
            if !s.from_xyz.iter().all(|v| v.is_finite())
                || !s.to_xyz.iter().all(|v| v.is_finite())
                || !s.width_m.is_finite()
                || s.width_m < 2.0
            {
                return Err(invalid_citadel(format!("citadelStair '{}' invalid geometry", s.id)));
            }
        }
        for c in &cl.colonnades {
            check_unique_id("citadelColonnade", &c.id)?;
            if c.polyline_xz.len() < 2
                || !c.floor_y_m.is_finite()
                || !c.height_m.is_finite()
                || c.height_m <= 0.0
                || !c.bay_spacing_m.is_finite()
                || c.bay_spacing_m <= 0.0
                || c.tier_count == 0
            {
                return Err(invalid_citadel(format!(
                    "citadelColonnade '{}' invalid geometry",
                    c.id
                )));
            }
        }
        for b in &self.bastions_and_gatehouses {
            check_unique_id("citadelBastion", &b.id)?;
            if !b.position_xyz.iter().all(|v| v.is_finite())
                || !b.size_m.iter().all(|v| v.is_finite() && *v > 0.0)
                || !b.rotation_deg.is_finite()
            {
                return Err(invalid_citadel(format!(
                    "citadelBastion '{}' invalid geometry",
                    b.id
                )));
            }
            if !seen_tiers.contains(&b.tier_index) {
                return Err(invalid_citadel(format!(
                    "citadelBastion '{}' references unknown tierIndex {}",
                    b.id, b.tier_index
                )));
            }
        }
        for r in &self.pitched_roof_clusters {
            check_unique_id("citadelPitchedRoof", &r.id)?;
            if !r.position_xyz.iter().all(|v| v.is_finite())
                || !r.size_m.iter().all(|v| v.is_finite() && *v > 0.0)
                || !r.pitch_deg.is_finite()
                || !(30.0..=72.0).contains(&r.pitch_deg)
                || r.gable_count == 0
            {
                return Err(invalid_citadel(format!(
                    "citadelPitchedRoof '{}' invalid geometry or pitchDeg outside [30, 72]",
                    r.id
                )));
            }
            if !seen_tiers.contains(&r.tier_index) {
                return Err(invalid_citadel(format!(
                    "citadelPitchedRoof '{}' references unknown tierIndex {}",
                    r.id, r.tier_index
                )));
            }
        }
        for p in &self.vaulted_arcade_plinths {
            check_unique_id("citadelArcadePlinth", &p.id)?;
            if p.polyline_xz.len() < 2
                || !p.base_elevation_m.is_finite()
                || !p.top_elevation_m.is_finite()
                || p.base_elevation_m >= p.top_elevation_m
                || p.max_blank_run_m > ARCADE_MAX_BLANK_WALL_RUN_M
                || !(6.0..=12.0).contains(&p.arch_span_m)
                || !(0.8..=1.2).contains(&p.recess_depth_m)
                || p.tier_count == 0
            {
                return Err(invalid_citadel(format!(
                    "citadelArcadePlinth '{}' violates monumental vaulted arcade contract",
                    p.id
                )));
            }
        }
        for tb in &self.urban_transition_belt {
            check_unique_id("citadelTransitionBuilding", &tb.id)?;
            if !tb.position_xyz.iter().all(|v| v.is_finite())
                || !tb.size_m.iter().all(|v| v.is_finite() && *v > 0.0)
                || !tb.rotation_deg.is_finite()
                || tb.storeys == 0
            {
                return Err(invalid_citadel(format!(
                    "citadelTransitionBuilding '{}' invalid geometry",
                    tb.id
                )));
            }
            if !seen_tiers.contains(&tb.tier_index) {
                return Err(invalid_citadel(format!(
                    "citadelTransitionBuilding '{}' references unknown tierIndex {}",
                    tb.id, tb.tier_index
                )));
            }
        }
        for ex in &self.protected_landmark_exclusions {
            if ex.landmark_id.trim().is_empty()
                || !ex.bounds_xz.iter().all(|v| v.is_finite())
                || ex.bounds_xz[0] >= ex.bounds_xz[2]
                || ex.bounds_xz[1] >= ex.bounds_xz[3]
                || !ex.min_y_m.is_finite()
                || !ex.max_y_m.is_finite()
                || ex.min_y_m >= ex.max_y_m
            {
                return Err(invalid_citadel(format!(
                    "protectedLandmarkExclusion '{}' has invalid bounds",
                    ex.landmark_id
                )));
            }
        }
        if let Some(support) = &self.structural_support {
            support.validate_schema()?;
        }
        Ok(())
    }

    /// Fail-closed cross-validation against [`CompositionSpec`]: verifies EVERY asset reference
    /// exists in `comp.asset_envelopes`, verifies `districtId`s exist, and verifies locked
    /// `L17`/`L18`/`L20` positions, envelopes, and `entryId`s match `comp.citadel_clusters` 1:1.
    pub fn validate_against_composition(&self, comp: &CompositionSpec) -> Result<(), ReliefError> {
        self.validate()?;
        comp.validate()?;

        let require_asset = |owner: &str, asset_id: &str| -> Result<(), ReliefError> {
            if comp.envelope_for(asset_id).is_none() {
                return Err(invalid_citadel(format!(
                    "citadel element '{owner}' references unknown catalog asset '{asset_id}' (not in CompositionSpec.assetEnvelopes)"
                )));
            }
            Ok(())
        };

        for lm in &self.cluster.locked_landmarks {
            require_asset(&lm.landmark_id, &lm.entry_id)?;
        }
        for w in &self.cluster.wings {
            require_asset(&w.id, &w.asset_id)?;
        }
        for t in &self.cluster.secondary_towers {
            require_asset(&t.id, &t.asset_id)?;
        }
        for s in &self.cluster.grand_stairs {
            require_asset(&s.id, &s.asset_id)?;
        }
        for c in &self.cluster.colonnades {
            require_asset(&c.id, &c.asset_id)?;
        }
        for b in &self.bastions_and_gatehouses {
            require_asset(&b.id, &b.asset_id)?;
        }
        for r in &self.pitched_roof_clusters {
            require_asset(&r.id, &r.asset_id)?;
        }
        for p in &self.vaulted_arcade_plinths {
            if comp.district_for(&p.district_id).is_none() {
                return Err(invalid_citadel(format!(
                    "citadelArcadePlinth '{}' references unknown districtId '{}'",
                    p.id, p.district_id
                )));
            }
            for aid in &p.module_asset_ids {
                require_asset(&p.id, aid)?;
            }
        }
        for tb in &self.urban_transition_belt {
            if comp.district_for(&tb.district_id).is_none() {
                return Err(invalid_citadel(format!(
                    "citadelTransitionBuilding '{}' references unknown districtId '{}'",
                    tb.id, tb.district_id
                )));
            }
            require_asset(&tb.id, &tb.asset_id)?;
        }
        if let Some(support) = &self.structural_support {
            for s in &support.structures {
                require_asset(&s.id, &s.asset_id)?;
            }
        }

        // Verify locked L17/L18/L20 exact identity & coordinate parity against CompositionSpec.
        if let Some(comp_cl) = comp.citadel_clusters.first() {
            for lm in &self.cluster.locked_landmarks {
                let Some(comp_lm) = comp_cl
                    .locked_landmarks
                    .iter()
                    .find(|c| c.landmark_id == lm.landmark_id)
                else {
                    return Err(invalid_citadel(format!(
                        "locked landmark '{}' missing from CompositionSpec.citadelClusters",
                        lm.landmark_id
                    )));
                };
                if comp_lm.entry_id != lm.entry_id {
                    return Err(invalid_citadel(format!(
                        "locked landmark '{}' entryId mismatch: '{}' vs '{}'",
                        lm.landmark_id, lm.entry_id, comp_lm.entry_id
                    )));
                }
                for axis in 0..3 {
                    if (comp_lm.position_xyz[axis] - lm.position_xyz[axis]).abs() > 1e-3 {
                        return Err(invalid_citadel(format!(
                            "locked landmark '{}' positionXYZ[{axis}] drifted ({:.2} vs {:.2})",
                            lm.landmark_id, lm.position_xyz[axis], comp_lm.position_xyz[axis]
                        )));
                    }
                    if (comp_lm.envelope_m[axis] - lm.envelope_m[axis]).abs() > 1e-3 {
                        return Err(invalid_citadel(format!(
                            "locked landmark '{}' envelopeM[{axis}] drifted ({:.2} vs {:.2})",
                            lm.landmark_id, lm.envelope_m[axis], comp_lm.envelope_m[axis]
                        )));
                    }
                }
            }
        }

        Ok(())
    }

    /// Resolve a validated [`CapitalCitadelPlanV06`] for a [`CompositionSpec`]: uses the embedded
    /// authoritative `capital_citadel_v06.json` when it cross-validates cleanly against `comp`
    /// (preserving exact `L17`/`L18`/`L20` parity), and otherwise derives a complete 4-tier plan
    /// directly from `comp.citadel_clusters[0]` and `comp.arcade_walls` for custom test specs.
    pub fn resolve_for_composition(comp: &CompositionSpec) -> Result<Self, ReliefError> {
        comp.validate()?;
        let embedded = Self::embedded_v06();
        if embedded.validate_against_composition(comp).is_ok() {
            return Ok(embedded.clone());
        }
        Self::synthesize_from_composition(comp)
    }

    fn synthesize_from_composition(comp: &CompositionSpec) -> Result<Self, ReliefError> {
        let cluster = comp
            .citadel_clusters
            .first()
            .ok_or_else(|| invalid_citadel("CompositionSpec.citadelClusters cannot be empty"))?
            .clone();

        let fallback_asset = cluster
            .wings
            .first()
            .map(|w| w.asset_id.clone())
            .or_else(|| comp.asset_envelopes.first().map(|e| e.asset_id.clone()))
            .ok_or_else(|| invalid_citadel("no fallback asset available in CompositionSpec"))?;
        let fallback_district = comp
            .districts
            .last()
            .map(|d| d.id.clone())
            .ok_or_else(|| invalid_citadel("CompositionSpec.districts cannot be empty"))?;

        let l17 = cluster
            .locked_landmarks
            .iter()
            .find(|l| l.landmark_id == "L17")
            .ok_or_else(|| invalid_citadel("missing locked landmark L17"))?;

        let bastions = vec![CitadelBastionSpec {
            id: "bastion_synthesized_gatehouse".to_string(),
            role: "gatehouse".to_string(),
            position_xyz: [l17.position_xyz[0] - 24.0, l17.position_xyz[1] - 12.0, l17.position_xyz[2] + 56.0],
            size_m: [20.0, 20.0, 16.0],
            rotation_deg: 0.0,
            tier_index: 1,
            stone_palette: cluster.stone_palette.clone(),
            asset_id: fallback_asset.clone(),
        }];
        let pitched_roofs = cluster
            .wings
            .iter()
            .map(|w| CitadelPitchedRoofSpec {
                id: format!("roof_{}", w.id),
                position_xyz: [w.position_xyz[0], w.position_xyz[1] + w.size_m[1] - 2.0, w.position_xyz[2]],
                size_m: [w.size_m[0], 18.0, w.size_m[2]],
                rotation_deg: w.rotation_deg,
                pitch_deg: 50.0,
                gable_count: 4,
                roof_palette: w.roof_palette.clone(),
                tier_index: 2,
                asset_id: w.asset_id.clone(),
            })
            .collect();
        let plinths = comp.arcade_walls.clone();
        let transition = vec![CitadelTransitionBuildingSpec {
            id: "tr_synthesized_upper_01".to_string(),
            district_id: fallback_district,
            position_xyz: [l17.position_xyz[0], l17.position_xyz[1] - 24.0, l17.position_xyz[2] + 108.0],
            size_m: [12.0, 11.0, 9.0],
            rotation_deg: 0.0,
            storeys: 3,
            roof_palette: cluster.roof_sea_palette.clone(),
            wall_palette: cluster.stone_palette.clone(),
            tier_index: 0,
            asset_id: fallback_asset,
        }];
        let tiers = vec![
            CitadelTierBandSpec {
                tier_index: 0,
                id: "tier0_transition".to_string(),
                name: "Lower Transition and Arcade".to_string(),
                elevation_band_m: [56.0, 112.0],
                role: "urban_transition_and_lower_arcade".to_string(),
            },
            CitadelTierBandSpec {
                tier_index: 1,
                id: "tier1_podium".to_string(),
                name: "Podium and Bastions".to_string(),
                elevation_band_m: [96.0, 152.0],
                role: "vaulted_podium_and_bastions".to_string(),
            },
            CitadelTierBandSpec {
                tier_index: 2,
                id: "tier2_halls".to_string(),
                name: "Civic Halls and Roof Clusters".to_string(),
                elevation_band_m: [136.0, 198.0],
                role: "monumental_halls_and_roof_clusters".to_string(),
            },
            CitadelTierBandSpec {
                tier_index: 3,
                id: "tier3_spires".to_string(),
                name: "Crown Spires".to_string(),
                elevation_band_m: [180.0, 260.0],
                role: "crown_spires".to_string(),
            },
        ];

        let plan = Self {
            schema_version: V06_CITADEL_SCHEMA_VERSION,
            generator_version: V06_CITADEL_GENERATOR_VERSION,
            coordinate_space: comp.coordinate_space.clone(),
            region_id: format!("{}_citadel", comp.region_id),
            base_composition_plan: "synthesized_from_composition_spec".to_string(),
            tiers,
            cluster,
            bastions_and_gatehouses: bastions,
            pitched_roof_clusters: pitched_roofs,
            vaulted_arcade_plinths: plinths,
            urban_transition_belt: transition,
            protected_landmark_exclusions: Vec::new(),
            structural_support: None,
        };
        plan.validate_against_composition(comp)?;
        Ok(plan)
    }
}

// ---------------------------------------------------------------------------
// Solved Citadel Composition Output Types
// ---------------------------------------------------------------------------

/// Semantic architectural role of a placed structure inside the solved Citadel complex.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CitadelStructureRole {
    LockedLandmark,
    CouncilWing,
    CloisterWing,
    BastionCurtain,
    SecondaryTower,
    CornerBastion,
    Gatehouse,
    GrandStair,
    Colonnade,
    PitchedRoofCluster,
    ArcadePlinth,
    UrbanTransitionBuilding,
    BedrockSubstrate,
    MainPlinth,
    TowerPlinth,
    TowerShaft,
    SpireCrown,
}

impl CitadelStructureRole {
    #[inline]
    const fn code(self) -> u8 {
        match self {
            Self::LockedLandmark => 0,
            Self::CouncilWing => 1,
            Self::CloisterWing => 2,
            Self::BastionCurtain => 3,
            Self::SecondaryTower => 4,
            Self::CornerBastion => 5,
            Self::Gatehouse => 6,
            Self::GrandStair => 7,
            Self::Colonnade => 8,
            Self::PitchedRoofCluster => 9,
            Self::ArcadePlinth => 10,
            Self::UrbanTransitionBuilding => 11,
            Self::BedrockSubstrate => 12,
            Self::MainPlinth => 13,
            Self::TowerPlinth => 14,
            Self::TowerShaft => 15,
            Self::SpireCrown => 16,
        }
    }

    /// Returns `true` iff this role represents a windowed/arched architectural structure whose
    /// visual proportion MUST be preserved via uniform isotropic scaling + modular assembly.
    #[inline]
    pub const fn requires_uniform_scale(self) -> bool {
        !matches!(
            self,
            Self::BedrockSubstrate | Self::MainPlinth | Self::ArcadePlinth
        )
    }
}

/// Deterministic 3D architectural massing placement inside [`SolvedCitadelCluster`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedCitadelStructure {
    pub id: String,
    pub role: CitadelStructureRole,
    pub tier_index: u8,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub landmark_id: Option<String>,
    pub locked_identity: bool,
    pub asset_id: String,
    #[serde(rename = "positionXYZ")]
    pub position_xyz: [f64; 3],
    pub size_m: [f64; 3],
    pub rotation_deg: f64,
    pub base_y_m: f64,
    pub peak_y_m: f64,
    pub foundation_embed_m: f64,
    pub palette: String,
    #[serde(rename = "aabbMinXYZ")]
    pub aabb_min_xyz: [f64; 3],
    #[serde(rename = "aabbMaxXYZ")]
    pub aabb_max_xyz: [f64; 3],
}

/// Per-tier vertical projection & structure summary inside the H3 camera frustum.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedCitadelTier {
    pub tier_index: u8,
    pub id: String,
    pub name: String,
    pub role: String,
    pub structure_count: usize,
    pub min_y_m: f64,
    pub max_y_m: f64,
    pub projected_ndc_y_min: f64,
    pub projected_ndc_y_max: f64,
    pub vertical_frame_fraction: f64,
    pub visible_in_h3: bool,
}

/// Exact 3D perspective projection & ray-cast visibility audit of the Citadel crown from H3.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CitadelFrustumAudit {
    pub camera_id: String,
    #[serde(rename = "cameraXYZ")]
    pub camera_xyz: [f64; 3],
    #[serde(rename = "lookAtXYZ")]
    pub look_at_xyz: [f64; 3],
    pub fov_y_deg: f64,
    pub visible_tier_count: usize,
    pub vertical_frame_fraction: f64,
    pub horizontal_frame_fraction: f64,
    pub ndc_y_min: f64,
    pub ndc_y_max: f64,
    pub crown_peak_y_m: f64,
    pub l17_visibility_01: f64,
    pub l18_crown_visibility_01: f64,
    pub l20_crown_visibility_01: f64,
    pub external_occluder_count: usize,
    pub is_multi_tier_silhouette: bool,
}

/// Complete deterministic output of the WP-060-O Aldermere + Nest Capital Hybrid Citadel solver.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SolvedCitadelCluster {
    pub cluster_id: String,
    pub style: String,
    pub stone_palette: String,
    pub spire_palette: String,
    pub roof_sea_palette: String,
    pub crown_height_target_m: f64,
    pub locked_landmarks: Vec<CitadelLandmarkAnchorSpec>,
    pub structures: Vec<SolvedCitadelStructure>,
    pub arcade_plinth_runs: Vec<SolvedArcadeRun>,
    pub tiers: Vec<SolvedCitadelTier>,
    pub frustum_audit: CitadelFrustumAudit,
    #[serde(rename = "boundsXZ")]
    pub bounds_xz: [f64; 4],
    pub protected_intrusion_count: usize,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub support_report: Option<SupportReport>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub support_links: Vec<SupportLink>,
    pub digest: [u8; 32],
    pub digest_hex: String,
}

/// External 3D AABB occluder passed from solved urban blocks/buildings when auditing H3 visibility.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ExternalOccluderAabb {
    pub min_xyz: [f64; 3],
    pub max_xyz: [f64; 3],
}

// ---------------------------------------------------------------------------
// Primary Entry Points
// ---------------------------------------------------------------------------

/// Solve the full multi-tier Aldermere + Nest Capital Hybrid Citadel Crown from an explicit
/// [`CapitalCitadelPlanV06`] cross-validated against [`CompositionSpec`].
pub fn solve_citadel_plan(
    plan: &CapitalCitadelPlanV06,
    comp: &CompositionSpec,
    field: Option<&dyn MacroField>,
    external_occluders: &[ExternalOccluderAabb],
    seed: u64,
) -> Result<SolvedCitadelCluster, ReliefError> {
    plan.validate_against_composition(comp)?;

    let mut structures: Vec<SolvedCitadelStructure> = Vec::new();
    let cl = &plan.cluster;

    // 1. Locked primary landmarks (L17, L18, L20) — exact identity & position preservation.
    let mut locked_landmarks = cl.locked_landmarks.clone();
    locked_landmarks.sort_by(|a, b| a.landmark_id.cmp(&b.landmark_id));
    for lm in &locked_landmarks {
        let base_y = lm.position_xyz[1];
        let peak_y = base_y + lm.envelope_m[1];
        let (aabb_min, aabb_max) = centered_box_aabb(lm.position_xyz, lm.envelope_m, 0.0);
        structures.push(SolvedCitadelStructure {
            id: lm.landmark_id.clone(),
            role: CitadelStructureRole::LockedLandmark,
            tier_index: 2,
            landmark_id: Some(lm.landmark_id.clone()),
            locked_identity: true,
            asset_id: lm.entry_id.clone(),
            position_xyz: lm.position_xyz,
            size_m: lm.envelope_m,
            rotation_deg: 0.0,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: compute_embed_m(lm.position_xyz[0], base_y, lm.position_xyz[2], field),
            palette: cl.stone_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 2. Council wing annexes, cloister wings & curtain galleries.
    for w in &cl.wings {
        let role = match w.role.as_str() {
            "council_wing" => CitadelStructureRole::CouncilWing,
            "cloister_wing" => CitadelStructureRole::CloisterWing,
            _ => CitadelStructureRole::BastionCurtain,
        };
        let base_y = w.position_xyz[1];
        let peak_y = base_y + w.size_m[1];
        let (aabb_min, aabb_max) = centered_box_aabb(w.position_xyz, w.size_m, w.rotation_deg);
        structures.push(SolvedCitadelStructure {
            id: w.id.clone(),
            role,
            tier_index: 2,
            landmark_id: None,
            locked_identity: false,
            asset_id: w.asset_id.clone(),
            position_xyz: w.position_xyz,
            size_m: w.size_m,
            rotation_deg: w.rotation_deg,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: compute_embed_m(w.position_xyz[0], base_y, w.position_xyz[2], field),
            palette: w.roof_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 3. Secondary bell towers, watch towers, and Aldermere slate-blue crown spires.
    for t in &cl.secondary_towers {
        let base_y = t.position_xyz[1];
        let peak_y = base_y + t.height_m;
        let diam = t.base_radius_m * 2.0;
        let size = [diam, t.height_m, diam];
        let (aabb_min, aabb_max) = centered_box_aabb(t.position_xyz, size, 0.0);
        structures.push(SolvedCitadelStructure {
            id: t.id.clone(),
            role: CitadelStructureRole::SecondaryTower,
            tier_index: 3,
            landmark_id: None,
            locked_identity: false,
            asset_id: t.asset_id.clone(),
            position_xyz: t.position_xyz,
            size_m: size,
            rotation_deg: 0.0,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: compute_embed_m(t.position_xyz[0], base_y, t.position_xyz[2], field),
            palette: t.spire_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 4. Ceremonial grand fore-staircases.
    for s in &cl.grand_stairs {
        let mid_x = 0.5 * (s.from_xyz[0] + s.to_xyz[0]);
        let mid_z = 0.5 * (s.from_xyz[2] + s.to_xyz[2]);
        let lo_y = s.from_xyz[1].min(s.to_xyz[1]);
        let hi_y = s.from_xyz[1].max(s.to_xyz[1]);
        let dx = s.to_xyz[0] - s.from_xyz[0];
        let dz = s.to_xyz[2] - s.from_xyz[2];
        let run_len = (dx * dx + dz * dz).sqrt().max(2.0);
        let rot_deg = dz.atan2(dx).to_degrees();
        let size = [run_len, (hi_y - lo_y).max(2.0), s.width_m];
        let pos = [mid_x, lo_y, mid_z];
        let (aabb_min, aabb_max) = centered_box_aabb(pos, size, rot_deg);
        structures.push(SolvedCitadelStructure {
            id: s.id.clone(),
            role: CitadelStructureRole::GrandStair,
            tier_index: 1,
            landmark_id: None,
            locked_identity: false,
            asset_id: s.asset_id.clone(),
            position_xyz: pos,
            size_m: size,
            rotation_deg: rot_deg,
            base_y_m: lo_y,
            peak_y_m: hi_y,
            foundation_embed_m: 0.5,
            palette: cl.stone_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 5. Multi-tier colonnades framing civic plazas and spire galleries.
    for c in &cl.colonnades {
        let (aabb_min, aabb_max, center, size, rot_deg) =
            polyline_structure_bounds(&c.polyline_xz, c.floor_y_m, c.floor_y_m + c.height_m, 6.0);
        structures.push(SolvedCitadelStructure {
            id: c.id.clone(),
            role: CitadelStructureRole::Colonnade,
            tier_index: 2,
            landmark_id: None,
            locked_identity: false,
            asset_id: c.asset_id.clone(),
            position_xyz: center,
            size_m: size,
            rotation_deg: rot_deg,
            base_y_m: c.floor_y_m,
            peak_y_m: c.floor_y_m + c.height_m,
            foundation_embed_m: 0.5,
            palette: cl.stone_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 6. Corner bastions & fortified ceremonial gatehouses.
    for b in &plan.bastions_and_gatehouses {
        let role = if b.role.contains("gate") {
            CitadelStructureRole::Gatehouse
        } else {
            CitadelStructureRole::CornerBastion
        };
        let base_y = b.position_xyz[1];
        let peak_y = base_y + b.size_m[1];
        let (aabb_min, aabb_max) = centered_box_aabb(b.position_xyz, b.size_m, b.rotation_deg);
        structures.push(SolvedCitadelStructure {
            id: b.id.clone(),
            role,
            tier_index: b.tier_index,
            landmark_id: None,
            locked_identity: false,
            asset_id: b.asset_id.clone(),
            position_xyz: b.position_xyz,
            size_m: b.size_m,
            rotation_deg: b.rotation_deg,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: compute_embed_m(b.position_xyz[0], base_y, b.position_xyz[2], field),
            palette: b.stone_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 7. Steep pitched Aldermere & terracotta roof clusters.
    for r in &plan.pitched_roof_clusters {
        let base_y = r.position_xyz[1];
        let peak_y = base_y + r.size_m[1];
        let (aabb_min, aabb_max) = centered_box_aabb(r.position_xyz, r.size_m, r.rotation_deg);
        structures.push(SolvedCitadelStructure {
            id: r.id.clone(),
            role: CitadelStructureRole::PitchedRoofCluster,
            tier_index: r.tier_index,
            landmark_id: None,
            locked_identity: false,
            asset_id: r.asset_id.clone(),
            position_xyz: r.position_xyz,
            size_m: r.size_m,
            rotation_deg: r.rotation_deg,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: 0.0,
            palette: r.roof_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // 8. Lower vaulted arcade plinths solved cleanly via Wave 2 `arcade::solve_arcade_runs_on_field`.
    let clearance = ArcadeClearancePolicy::with_protected_volumes(comp.protected_volumes.clone());
    let mut plinth_specs: Vec<&ArcadeWallSpec> = plan.vaulted_arcade_plinths.iter().collect();
    plinth_specs.sort_by(|a, b| a.id.cmp(&b.id));
    let mut arcade_plinth_runs: Vec<SolvedArcadeRun> = Vec::new();
    for wall in plinth_specs {
        let openings = derive_openings_for_arcade_wall(
            wall,
            &comp.street_frontages,
            &cl.grand_stairs,
            None,
        );
        let runs = solve_arcade_runs_on_field(wall, &openings, &clearance, field);
        for run in runs {
            run.validate()?;
            arcade_plinth_runs.push(run);
        }

        let plinth_tier = if wall.top_elevation_m <= 106.0 { 0 } else { 1 };
        let (aabb_min, aabb_max, center, size, rot_deg) = polyline_structure_bounds(
            &wall.polyline_xz,
            wall.base_elevation_m,
            wall.top_elevation_m,
            3.6,
        );
        let asset_id = wall
            .module_asset_ids
            .first()
            .cloned()
            .unwrap_or_else(|| "mc13_colossal_blind_arcade_retaining_wall".to_string());
        structures.push(SolvedCitadelStructure {
            id: wall.id.clone(),
            role: CitadelStructureRole::ArcadePlinth,
            tier_index: plinth_tier,
            landmark_id: None,
            locked_identity: false,
            asset_id,
            position_xyz: center,
            size_m: size,
            rotation_deg: rot_deg,
            base_y_m: wall.base_elevation_m,
            peak_y_m: wall.top_elevation_m,
            foundation_embed_m: 0.5,
            palette: wall.material_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }
    arcade_plinth_runs.sort_by(|a, b| a.id.cmp(&b.id));

    // 9. Continuous urban transition belt descending from Citadel into upper city blocks.
    for tb in &plan.urban_transition_belt {
        let base_y = tb.position_xyz[1];
        let peak_y = base_y + tb.size_m[1];
        let (aabb_min, aabb_max) = centered_box_aabb(tb.position_xyz, tb.size_m, tb.rotation_deg);
        structures.push(SolvedCitadelStructure {
            id: tb.id.clone(),
            role: CitadelStructureRole::UrbanTransitionBuilding,
            tier_index: tb.tier_index,
            landmark_id: None,
            locked_identity: false,
            asset_id: tb.asset_id.clone(),
            position_xyz: tb.position_xyz,
            size_m: tb.size_m,
            rotation_deg: tb.rotation_deg,
            base_y_m: base_y,
            peak_y_m: peak_y,
            foundation_embed_m: compute_embed_m(tb.position_xyz[0], base_y, tb.position_xyz[2], field),
            palette: tb.roof_palette.clone(),
            aabb_min_xyz: aabb_min,
            aabb_max_xyz: aabb_max,
        });
    }

    // Deterministic canonical sorting by (tier_index, id).
    structures.sort_by(|a, b| a.tier_index.cmp(&b.tier_index).then_with(|| a.id.cmp(&b.id)));

    // 10. Check zero intrusion against protected volumes & protected adjacent landmarks (L19).
    let protected_intrusion_count = count_protected_intrusions(
        &structures,
        &comp.protected_volumes,
        &plan.protected_landmark_exclusions,
    );
    if protected_intrusion_count > 0 {
        return Err(invalid_citadel(format!(
            "citadel cluster '{}' has {} protected volume or L19 reservoir intrusions",
            cl.id, protected_intrusion_count
        )));
    }

    // 11. Compute aggregate XZ bounds.
    let mut bounds_xz = [f64::INFINITY, f64::INFINITY, f64::NEG_INFINITY, f64::NEG_INFINITY];
    for s in &structures {
        bounds_xz[0] = bounds_xz[0].min(s.aabb_min_xyz[0]);
        bounds_xz[1] = bounds_xz[1].min(s.aabb_min_xyz[2]);
        bounds_xz[2] = bounds_xz[2].max(s.aabb_max_xyz[0]);
        bounds_xz[3] = bounds_xz[3].max(s.aabb_max_xyz[2]);
    }

    // 12. Resolve H3 camera from `comp.visual_corridors` (fallback to canonical H3 probe).
    let (cam_id, cam_xyz, look_xyz, fov_y_deg) = resolve_h3_camera(&comp.visual_corridors);

    // 13. Evaluate exact H3 frustum tier projection & ray-cast landmark crown visibility.
    let (tiers, frustum_audit) = evaluate_citadel_frustum_and_visibility(
        plan,
        &structures,
        external_occluders,
        &cam_id,
        cam_xyz,
        look_xyz,
        fov_y_deg,
    );

    // 14. Validate explicit v0.7.0 7-tier structural support graph & arcade plinth bindings when authored.
    let (support_report, support_links) = if plan.structural_support.is_some() {
        let (v07_structs, v07_links) = plan
            .build_v07_support_model(&arcade_plinth_runs, Some(comp))
            .map_err(|err| invalid_citadel(format!("v0.7 citadel support build failed: {err}")))?;
        let report = plan
            .validate_v07_support(&arcade_plinth_runs, Some(comp))
            .map_err(|err| {
                invalid_citadel(format!("v0.7 citadel support validation failed: {err}"))
            })?;
        let _ = v07_structs;
        (Some(report), v07_links)
    } else {
        (None, Vec::new())
    };

    let mut solved = SolvedCitadelCluster {
        cluster_id: cl.id.clone(),
        style: cl.style.clone(),
        stone_palette: cl.stone_palette.clone(),
        spire_palette: cl.spire_palette.clone(),
        roof_sea_palette: cl.roof_sea_palette.clone(),
        crown_height_target_m: cl.crown_height_target_m,
        locked_landmarks,
        structures,
        arcade_plinth_runs,
        tiers,
        frustum_audit,
        bounds_xz,
        protected_intrusion_count,
        support_report,
        support_links,
        digest: [0u8; 32],
        digest_hex: String::new(),
    };
    solved.digest = compute_citadel_digest(seed, &solved);
    solved.digest_hex = digest_to_hex(&solved.digest);
    Ok(solved)
}

/// Convenience entry point solving the Citadel directly from a [`CompositionSpec`] (auto-loading
/// `godot/data/capital_citadel_v06.json` when compatible).
pub fn solve_citadel_from_composition(
    comp: &CompositionSpec,
    field: Option<&dyn MacroField>,
    external_occluders: &[ExternalOccluderAabb],
    seed: u64,
) -> Result<SolvedCitadelCluster, ReliefError> {
    let plan = CapitalCitadelPlanV06::resolve_for_composition(comp)?;
    solve_citadel_plan(&plan, comp, field, external_occluders, seed)
}

// ---------------------------------------------------------------------------
// Frustum Projection & Ray-Cast Visibility Auditor
// ---------------------------------------------------------------------------

fn resolve_h3_camera(corridors: &[VisualCorridorV06Spec]) -> (String, [f64; 3], [f64; 3], f64) {
    if let Some(h3) = corridors
        .iter()
        .find(|c| c.id.to_ascii_lowercase().contains("h3"))
    {
        return (
            h3.id.clone(),
            h3.camera_xyz,
            h3.look_at_xyz,
            h3.fov_deg,
        );
    }
    (
        "H3".to_string(),
        CANONICAL_H3_CAMERA_XYZ,
        CANONICAL_H3_LOOK_AT_XYZ,
        CANONICAL_H3_FOV_Y_DEG,
    )
}

struct CameraBasis {
    pos: [f64; 3],
    forward: [f64; 3],
    right: [f64; 3],
    up: [f64; 3],
    tan_half_y: f64,
    tan_half_x: f64,
}

impl CameraBasis {
    fn new(pos: [f64; 3], look_at: [f64; 3], fov_y_deg: f64, aspect: f64) -> Self {
        let forward = normalize3(sub3(look_at, pos));
        let right = normalize3(cross3(forward, [0.0, 1.0, 0.0]));
        let up = normalize3(cross3(right, forward));
        let tan_half_y = (fov_y_deg.to_radians() * 0.5).tan().max(1e-4);
        let tan_half_x = tan_half_y * aspect.max(0.5);
        Self {
            pos,
            forward,
            right,
            up,
            tan_half_y,
            tan_half_x,
        }
    }

    fn project_ndc(&self, pt: [f64; 3]) -> Option<(f64, f64, f64)> {
        let v = sub3(pt, self.pos);
        let depth = dot3(v, self.forward);
        if depth <= 0.1 {
            return None;
        }
        let ndc_x = dot3(v, self.right) / (depth * self.tan_half_x);
        let ndc_y = dot3(v, self.up) / (depth * self.tan_half_y);
        Some((depth, ndc_x, ndc_y))
    }
}

fn evaluate_citadel_frustum_and_visibility(
    plan: &CapitalCitadelPlanV06,
    structures: &[SolvedCitadelStructure],
    external_occluders: &[ExternalOccluderAabb],
    cam_id: &str,
    cam_xyz: [f64; 3],
    look_xyz: [f64; 3],
    fov_y_deg: f64,
) -> (Vec<SolvedCitadelTier>, CitadelFrustumAudit) {
    let cam = CameraBasis::new(cam_xyz, look_xyz, fov_y_deg, 16.0 / 9.0);

    let mut tier_specs: Vec<&CitadelTierBandSpec> = plan.tiers.iter().collect();
    tier_specs.sort_by_key(|t| t.tier_index);

    let mut global_ndc_x_min = f64::INFINITY;
    let mut global_ndc_x_max = f64::NEG_INFINITY;
    let mut global_ndc_y_min = f64::INFINITY;
    let mut global_ndc_y_max = f64::NEG_INFINITY;
    let mut crown_peak_y_m = f64::NEG_INFINITY;

    let mut solved_tiers: Vec<SolvedCitadelTier> = Vec::with_capacity(tier_specs.len());
    for ts in tier_specs {
        let mut count = 0usize;
        let mut min_y = f64::INFINITY;
        let mut max_y = f64::NEG_INFINITY;
        let mut t_ndc_y_min = f64::INFINITY;
        let mut t_ndc_y_max = f64::NEG_INFINITY;
        let mut any_in_frustum = false;

        for s in structures.iter().filter(|s| s.tier_index == ts.tier_index) {
            count += 1;
            min_y = min_y.min(s.base_y_m);
            max_y = max_y.max(s.peak_y_m);
            crown_peak_y_m = crown_peak_y_m.max(s.peak_y_m);

            for ix in 0..2 {
                for iy in 0..2 {
                    for iz in 0..2 {
                        let corner = [
                            if ix == 0 { s.aabb_min_xyz[0] } else { s.aabb_max_xyz[0] },
                            if iy == 0 { s.aabb_min_xyz[1] } else { s.aabb_max_xyz[1] },
                            if iz == 0 { s.aabb_min_xyz[2] } else { s.aabb_max_xyz[2] },
                        ];
                        if let Some((_depth, nx, ny)) = cam.project_ndc(corner) {
                            if (-1.05..=1.05).contains(&nx) && (-1.05..=1.05).contains(&ny) {
                                any_in_frustum = true;
                            }
                            t_ndc_y_min = t_ndc_y_min.min(ny);
                            t_ndc_y_max = t_ndc_y_max.max(ny);
                            global_ndc_x_min = global_ndc_x_min.min(nx);
                            global_ndc_x_max = global_ndc_x_max.max(nx);
                            global_ndc_y_min = global_ndc_y_min.min(ny);
                            global_ndc_y_max = global_ndc_y_max.max(ny);
                        }
                    }
                }
            }
        }

        let frac = if t_ndc_y_min.is_finite() && t_ndc_y_max.is_finite() {
            ((t_ndc_y_max.min(1.0) - t_ndc_y_min.max(-1.0)).max(0.0)) * 0.5
        } else {
            0.0
        };
        let visible_in_h3 = count > 0 && any_in_frustum && frac >= 0.015;
        solved_tiers.push(SolvedCitadelTier {
            tier_index: ts.tier_index,
            id: ts.id.clone(),
            name: ts.name.clone(),
            role: ts.role.clone(),
            structure_count: count,
            min_y_m: if min_y.is_finite() { min_y } else { ts.elevation_band_m[0] },
            max_y_m: if max_y.is_finite() { max_y } else { ts.elevation_band_m[1] },
            projected_ndc_y_min: if t_ndc_y_min.is_finite() { t_ndc_y_min } else { 0.0 },
            projected_ndc_y_max: if t_ndc_y_max.is_finite() { t_ndc_y_max } else { 0.0 },
            vertical_frame_fraction: frac,
            visible_in_h3,
        });
    }

    let visible_tier_count = solved_tiers.iter().filter(|t| t.visible_in_h3).count();
    let vertical_frame_fraction = if global_ndc_y_min.is_finite() && global_ndc_y_max.is_finite() {
        ((global_ndc_y_max.min(1.0) - global_ndc_y_min.max(-1.0)).max(0.0)) * 0.5
    } else {
        0.0
    };
    let horizontal_frame_fraction = if global_ndc_x_min.is_finite() && global_ndc_x_max.is_finite() {
        ((global_ndc_x_max.min(1.0) - global_ndc_x_min.max(-1.0)).max(0.0)) * 0.5
    } else {
        0.0
    };

    // Ray-cast visibility for locked L17, L18, and L20 against all other Citadel structures
    // plus all external solved urban buildings/occluders strictly between H3 and the landmark.
    let l17_vis = measure_landmark_crown_visibility("L17", cam_xyz, structures, external_occluders);
    let l18_vis = measure_landmark_crown_visibility("L18", cam_xyz, structures, external_occluders);
    let l20_vis = measure_landmark_crown_visibility("L20", cam_xyz, structures, external_occluders);

    let wing_count = structures
        .iter()
        .filter(|s| {
            matches!(
                s.role,
                CitadelStructureRole::CouncilWing
                    | CitadelStructureRole::CloisterWing
                    | CitadelStructureRole::BastionCurtain
            )
        })
        .count();
    let tower_count = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::SecondaryTower)
        .count();
    let bastion_gate_count = structures
        .iter()
        .filter(|s| {
            matches!(
                s.role,
                CitadelStructureRole::CornerBastion | CitadelStructureRole::Gatehouse
            )
        })
        .count();
    let colonnade_count = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::Colonnade)
        .count();
    let roof_cluster_count = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::PitchedRoofCluster)
        .count();
    let plinth_count = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::ArcadePlinth)
        .count();
    let transition_count = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::UrbanTransitionBuilding)
        .count();

    let is_multi_tier_silhouette = visible_tier_count >= CITADEL_MIN_VISIBLE_TIERS
        && wing_count >= 2
        && tower_count >= 2
        && bastion_gate_count >= 1
        && colonnade_count >= 2
        && roof_cluster_count >= 2
        && plinth_count >= 1
        && transition_count >= 1;

    let audit = CitadelFrustumAudit {
        camera_id: cam_id.to_string(),
        camera_xyz: cam_xyz,
        look_at_xyz: look_xyz,
        fov_y_deg,
        visible_tier_count,
        vertical_frame_fraction,
        horizontal_frame_fraction,
        ndc_y_min: if global_ndc_y_min.is_finite() { global_ndc_y_min } else { 0.0 },
        ndc_y_max: if global_ndc_y_max.is_finite() { global_ndc_y_max } else { 0.0 },
        crown_peak_y_m: if crown_peak_y_m.is_finite() { crown_peak_y_m } else { 0.0 },
        l17_visibility_01: l17_vis,
        l18_crown_visibility_01: l18_vis,
        l20_crown_visibility_01: l20_vis,
        external_occluder_count: external_occluders.len(),
        is_multi_tier_silhouette,
    };
    (solved_tiers, audit)
}

fn measure_landmark_crown_visibility(
    landmark_id: &str,
    cam_xyz: [f64; 3],
    structures: &[SolvedCitadelStructure],
    external_occluders: &[ExternalOccluderAabb],
) -> f64 {
    let Some(target) = structures
        .iter()
        .find(|s| s.landmark_id.as_deref() == Some(landmark_id))
    else {
        return 0.0;
    };
    let bmin = target.aabb_min_xyz;
    let bmax = target.aabb_max_xyz;

    // Sample 8x8 rays across the upper 75% (crown + upper facade) of the south face toward H3.
    const GRID: usize = 8;
    let mut visible = 0usize;
    let mut total = 0usize;
    for iu in 0..GRID {
        for iv in 0..GRID {
            let u = (iu as f64 + 0.5) / (GRID as f64);
            let v = 0.25 + 0.70 * ((iv as f64 + 0.5) / (GRID as f64));
            let px = bmin[0] + u * (bmax[0] - bmin[0]);
            let py = bmin[1] + v * (bmax[1] - bmin[1]);
            let pz = bmax[2];
            let ray_vec = sub3([px, py, pz], cam_xyz);
            let dist = len3(ray_vec);
            if dist <= 1e-3 {
                continue;
            }
            let dir = [ray_vec[0] / dist, ray_vec[1] / dist, ray_vec[2] / dist];
            let mut blocked = false;
            for occ in structures {
                if occ.id == target.id {
                    continue;
                }
                if ray_intersects_aabb(cam_xyz, dir, dist, occ.aabb_min_xyz, occ.aabb_max_xyz) {
                    blocked = true;
                    break;
                }
            }
            if !blocked {
                for occ in external_occluders {
                    if ray_intersects_aabb(cam_xyz, dir, dist, occ.min_xyz, occ.max_xyz) {
                        blocked = true;
                        break;
                    }
                }
            }
            total += 1;
            if !blocked {
                visible += 1;
            }
        }
    }
    if total == 0 {
        0.0
    } else {
        visible as f64 / total as f64
    }
}

fn ray_intersects_aabb(
    origin: [f64; 3],
    dir: [f64; 3],
    max_t: f64,
    bmin: [f64; 3],
    bmax: [f64; 3],
) -> bool {
    let mut tmin = 0.05_f64;
    let mut tmax = (max_t - 0.05).max(0.05);
    for axis in 0..3 {
        if dir[axis].abs() < 1e-10 {
            if origin[axis] < bmin[axis] || origin[axis] > bmax[axis] {
                return false;
            }
        } else {
            let inv = 1.0 / dir[axis];
            let mut t1 = (bmin[axis] - origin[axis]) * inv;
            let mut t2 = (bmax[axis] - origin[axis]) * inv;
            if t1 > t2 {
                std::mem::swap(&mut t1, &mut t2);
            }
            tmin = tmin.max(t1);
            tmax = tmax.min(t2);
            if tmin > tmax {
                return false;
            }
        }
    }
    tmax >= tmin
}

// ---------------------------------------------------------------------------
// Geometry, Protected Volume & Digest Helpers
// ---------------------------------------------------------------------------

fn centered_box_aabb(center_base: [f64; 3], size: [f64; 3], rot_deg: f64) -> ([f64; 3], [f64; 3]) {
    let rad = rot_deg.to_radians();
    let c = rad.cos().abs();
    let s = rad.sin().abs();
    let half_x = 0.5 * (size[0] * c + size[2] * s);
    let half_z = 0.5 * (size[0] * s + size[2] * c);
    (
        [center_base[0] - half_x, center_base[1], center_base[2] - half_z],
        [
            center_base[0] + half_x,
            center_base[1] + size[1],
            center_base[2] + half_z,
        ],
    )
}

fn polyline_structure_bounds(
    pts: &[[f64; 2]],
    lo_y: f64,
    hi_y: f64,
    thickness_m: f64,
) -> ([f64; 3], [f64; 3], [f64; 3], [f64; 3], f64) {
    let mut min_x = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in pts {
        min_x = min_x.min(p[0]);
        max_x = max_x.max(p[0]);
        min_z = min_z.min(p[1]);
        max_z = max_z.max(p[1]);
    }
    let half_t = 0.5 * thickness_m;
    let aabb_min = [min_x - half_t, lo_y, min_z - half_t];
    let aabb_max = [max_x + half_t, hi_y, max_z + half_t];
    let center = [0.5 * (min_x + max_x), lo_y, 0.5 * (min_z + max_z)];
    let size = [
        (max_x - min_x).max(thickness_m),
        (hi_y - lo_y).max(1.0),
        (max_z - min_z).max(thickness_m),
    ];
    let rot_deg = if let (Some(a), Some(b)) = (pts.first(), pts.last()) {
        (b[1] - a[1]).atan2(b[0] - a[0]).to_degrees()
    } else {
        0.0
    };
    (aabb_min, aabb_max, center, size, rot_deg)
}

fn compute_embed_m(x: f64, base_y: f64, z: f64, field: Option<&dyn MacroField>) -> f64 {
    let Some(f) = field else {
        return 0.5;
    };
    let ground_y = f.sample_macro(x, z).elevation;
    ((base_y - ground_y).max(0.0) + 0.5).clamp(0.5, 16.0)
}

fn count_protected_intrusions(
    structures: &[SolvedCitadelStructure],
    protected_volumes: &[ProtectedVolume],
    landmark_exclusions: &[CitadelProtectedLandmarkExclusion],
) -> usize {
    let mut intrusions = 0usize;
    for s in structures {
        let cx = 0.5 * (s.aabb_min_xyz[0] + s.aabb_max_xyz[0]);
        let cy = 0.5 * (s.aabb_min_xyz[1] + s.aabb_max_xyz[1]);
        let cz = 0.5 * (s.aabb_min_xyz[2] + s.aabb_max_xyz[2]);
        if protected_volumes
            .iter()
            .any(|pv| pv.contains_point(cx, cy, cz))
        {
            intrusions += 1;
        }
        for ex in landmark_exclusions {
            let overlap_x = s.aabb_min_xyz[0] < ex.bounds_xz[2] && s.aabb_max_xyz[0] > ex.bounds_xz[0];
            let overlap_z = s.aabb_min_xyz[2] < ex.bounds_xz[3] && s.aabb_max_xyz[2] > ex.bounds_xz[1];
            let overlap_y = s.aabb_min_xyz[1] < ex.max_y_m && s.aabb_max_xyz[1] > ex.min_y_m;
            if overlap_x && overlap_z && overlap_y {
                intrusions += 1;
            }
        }
    }
    intrusions
}

fn compute_citadel_digest(seed: u64, solved: &SolvedCitadelCluster) -> [u8; 32] {
    let mut h = Sha256::new();
    h.update(b"SEED_CITADEL_CLUSTER_V6\0");
    h.update(&seed.to_le_bytes());
    hash_str(&mut h, &solved.cluster_id);
    hash_str(&mut h, &solved.style);
    h.update(&q_mm(solved.crown_height_target_m).to_le_bytes());

    h.update(&(solved.locked_landmarks.len() as u32).to_le_bytes());
    for lm in &solved.locked_landmarks {
        hash_str(&mut h, &lm.landmark_id);
        hash_str(&mut h, &lm.entry_id);
        for v in lm.position_xyz {
            h.update(&q_mm(v).to_le_bytes());
        }
    }

    h.update(&(solved.structures.len() as u32).to_le_bytes());
    for s in &solved.structures {
        hash_str(&mut h, &s.id);
        hash_str(&mut h, &s.asset_id);
        h.update(&[s.role.code(), s.tier_index, u8::from(s.locked_identity)]);
        for v in s.position_xyz {
            h.update(&q_mm(v).to_le_bytes());
        }
        for v in s.size_m {
            h.update(&q_mm(v).to_le_bytes());
        }
        h.update(&q_mm(s.base_y_m).to_le_bytes());
        h.update(&q_mm(s.peak_y_m).to_le_bytes());
    }

    h.update(&arcade_runs_digest(&solved.arcade_plinth_runs));
    if let Some(sr) = &solved.support_report {
        hash_str(&mut h, &sr.digest_hex);
    }
    h.update(&(solved.frustum_audit.visible_tier_count as u32).to_le_bytes());
    h.update(&q_mm(solved.frustum_audit.vertical_frame_fraction * 1000.0).to_le_bytes());
    h.update(&q_mm(solved.frustum_audit.l18_crown_visibility_01 * 1000.0).to_le_bytes());
    h.update(&q_mm(solved.frustum_audit.l20_crown_visibility_01 * 1000.0).to_le_bytes());
    h.finalize()
}

#[inline]
fn q_mm(v: f64) -> i64 {
    (v * 1000.0).round() as i64
}

fn hash_str(h: &mut Sha256, s: &str) {
    h.update(&(s.len() as u32).to_le_bytes());
    h.update(s.as_bytes());
}

#[inline]
fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

#[inline]
fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn cross3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

#[inline]
fn len3(v: [f64; 3]) -> f64 {
    dot3(v, v).sqrt()
}

#[inline]
fn normalize3(v: [f64; 3]) -> [f64; 3] {
    let l = len3(v).max(1e-12);
    [v[0] / l, v[1] / l, v[2] / l]
}

fn invalid_citadel(reason: impl Into<String>) -> ReliefError {
    ReliefError::InvalidSitePlan {
        reason: reason.into(),
    }
}

// ---------------------------------------------------------------------------
// WP-070-L (`v0.7.0`): Grounded 7-Tier Citadel Support Graph & Validator
// ---------------------------------------------------------------------------

/// Authoritative schema version for the v0.7.0 Citadel structural support contract.
pub const V07_CITADEL_SUPPORT_VERSION: u16 = 1;

/// Maximum permitted per-axis scale ratio `max(sx, sy, sz) / min(sx, sy, sz)` for uniform scaling.
pub const V07_UNIFORM_SCALE_RATIO_MAX: f64 = 1.001;

/// Minimum uniform architectural module scale factor permitted in Citadel massing.
pub const V07_MIN_UNIFORM_ARCHITECTURAL_SCALE: f64 = 0.50;

/// Maximum uniform architectural module scale factor permitted in Citadel massing.
pub const V07_MAX_UNIFORM_ARCHITECTURAL_SCALE: f64 = 2.00;

/// Canonical structural bedrock root identifier (`"natural_bedrock"`).
pub const V07_DEFAULT_BEDROCK_ROOT_ID: &str = V07_STRUCTURAL_ROOT_ID;

/// Explicit 7-tier grounded structural load-transfer hierarchy for the Citadel Crown
/// (Astra Plan Section 6.5 & WP-070-L):
/// `Bedrock -> MountainCityMainPlinth -> WallsAndArcadeTier -> InnerCourtAndKeep ->
/// TowerPlinths -> TowerShafts -> RoofsAndSpires`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CitadelSupportTier {
    Bedrock = 0,
    MountainCityMainPlinth = 1,
    WallsAndArcadeTier = 2,
    InnerCourtAndKeep = 3,
    TowerPlinths = 4,
    TowerShafts = 5,
    RoofsAndSpires = 6,
}

impl CitadelSupportTier {
    /// All 7 grounded Citadel tiers in bottom-to-top load-bearing order.
    pub const ALL: [Self; 7] = [
        Self::Bedrock,
        Self::MountainCityMainPlinth,
        Self::WallsAndArcadeTier,
        Self::InnerCourtAndKeep,
        Self::TowerPlinths,
        Self::TowerShafts,
        Self::RoofsAndSpires,
    ];

    /// Numeric tier rank (`0 = Bedrock .. 6 = RoofsAndSpires`).
    #[inline]
    pub const fn rank(self) -> u8 {
        self as u8
    }

    /// Returns `true` iff this tier is the natural bedrock root substrate.
    #[inline]
    pub const fn is_bedrock(self) -> bool {
        matches!(self, Self::Bedrock)
    }

    /// Verify whether a child on `self` may legally rest upon a parent on `parent`.
    #[inline]
    pub const fn allows_parent_tier(self, parent: Self) -> bool {
        match self {
            Self::Bedrock => false,
            Self::MountainCityMainPlinth => {
                matches!(parent, Self::Bedrock | Self::MountainCityMainPlinth)
            }
            Self::WallsAndArcadeTier => matches!(
                parent,
                Self::Bedrock | Self::MountainCityMainPlinth | Self::WallsAndArcadeTier
            ),
            Self::InnerCourtAndKeep => matches!(
                parent,
                Self::MountainCityMainPlinth | Self::WallsAndArcadeTier | Self::InnerCourtAndKeep
            ),
            Self::TowerPlinths => matches!(
                parent,
                Self::MountainCityMainPlinth | Self::WallsAndArcadeTier | Self::InnerCourtAndKeep
            ),
            Self::TowerShafts => matches!(
                parent,
                Self::TowerPlinths | Self::InnerCourtAndKeep | Self::TowerShafts
            ),
            Self::RoofsAndSpires => matches!(
                parent,
                Self::WallsAndArcadeTier
                    | Self::InnerCourtAndKeep
                    | Self::TowerPlinths
                    | Self::TowerShafts
            ),
        }
    }
}

/// Scaling contract governing whether an asset may use non-uniform parametric dimensions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Default, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ScalePolicy {
    /// Strictly isotropic architectural proportion (`sx == sy == sz`, ratio `<= 1.001`).
    #[default]
    Uniform,
    /// Explicitly declared parametric slab (ONLY permitted for bedrock/main plinth/procedural
    /// arcade masonry massing, strictly forbidden on windowed/arched architectural GLBs).
    DeclaredParametricSlab,
}

/// Explicit modular architectural assembly replacing distorted XYZ box-stretching.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ModularAssemblySpec {
    pub uniform_scale: f64,
    pub bay_count_x: u16,
    pub story_or_segment_count_y: u16,
    pub bay_count_z: u16,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub native_asset_bounds_m: Option<[f64; 3]>,
}

impl ModularAssemblySpec {
    /// Single 1:1 unstretched catalog module (`uniform_scale = 1.0`, `1 x 1 x 1`).
    #[inline]
    pub const fn single_unit(native_asset_bounds_m: Option<[f64; 3]>) -> Self {
        Self {
            uniform_scale: 1.0,
            bay_count_x: 1,
            story_or_segment_count_y: 1,
            bay_count_z: 1,
            native_asset_bounds_m,
        }
    }

    /// Uniformly scaled modular assembly with explicit horizontal bays and vertical stories/segments.
    #[inline]
    pub const fn modular(
        uniform_scale: f64,
        bay_count_x: u16,
        story_or_segment_count_y: u16,
        bay_count_z: u16,
        native_asset_bounds_m: Option<[f64; 3]>,
    ) -> Self {
        Self {
            uniform_scale,
            bay_count_x,
            story_or_segment_count_y,
            bay_count_z,
            native_asset_bounds_m,
        }
    }
}

/// Concrete `arcade.rs` vault resolution proof attached to an `arcade_plinth` structure.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ArcadePlinthResolutionRef {
    pub plinth_id: String,
    pub resolved_run_ids: Vec<String>,
    pub vault_bay_ids: Vec<String>,
    pub passable_arch_count: usize,
    pub recessed_vault_count: usize,
}

/// Canonical v0.7.0 structural Citadel node validated by [`validate_structure_support`].
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CitadelStructure {
    pub id: String,
    pub role: CitadelStructureRole,
    pub support_tier: CitadelSupportTier,
    pub asset_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub landmark_id: Option<String>,
    #[serde(default)]
    pub locked_identity: bool,
    /// Grounded horizontal footprint polygon of this structure in quantized [`PointQ`].
    pub footprint_polygon: Vec<PointQ>,
    /// Top bearing deck polygon available to support upper child structures.
    pub bearing_polygon: Vec<PointQ>,
    /// Seated base elevation in fixed-point `Q`.
    pub base_y_q: Q,
    /// Top bearing deck or peak elevation in fixed-point `Q`.
    pub top_y_q: Q,
    /// Applied per-axis XYZ scale factor (strictly isotropic under [`ScalePolicy::Uniform`]).
    pub scale_xyz: [f64; 3],
    #[serde(default)]
    pub scale_policy: ScalePolicy,
    /// Explicit uniform-scale bay/story/segment assembly producing monumental volume cleanly.
    pub modular_assembly: ModularAssemblySpec,
    /// Concrete generated `arcade.rs` vault bays backing an `arcade_plinth` node.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub arcade_plinth_ref: Option<ArcadePlinthResolutionRef>,
}

/// Deterministic structural audit report returned by [`validate_structure_support`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SupportReport {
    pub topological_order: Vec<String>,
    pub reached_roots: Vec<String>,
    pub max_support_depth: u32,
    pub structure_count: usize,
    pub built_structure_count: usize,
    pub link_count: usize,
    pub tier_counts: BTreeMap<CitadelSupportTier, usize>,
    pub unsupported_structure_count: usize,
    pub missing_arcade_plinth_count: usize,
    pub resolved_arcade_vault_bay_count: usize,
    pub cycle_count: usize,
    pub undeclared_non_uniform_stretch_count: usize,
    pub duplicate_crown_identity_count: usize,
    pub verified_locked_landmarks: Vec<String>,
    pub max_socket_gap_q: Q,
    pub digest_hex: String,
}

// ---------------------------------------------------------------------------
// Authored Meter-Space JSON Spec Types (`godot/data/capital_citadel_v06.json`)
// ---------------------------------------------------------------------------

/// Explicit `arcade_plinth` binding authored in `capital_citadel_v06.json`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelArcadePlinthSpecV07 {
    pub plinth_id: String,
    pub target_arcade_wall_id: String,
    pub min_vault_bay_count: usize,
}

/// Meter-space structural node authored in `capital_citadel_v06.json::structuralSupport`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelStructureSpecV07 {
    pub id: String,
    pub role: CitadelStructureRole,
    pub support_tier: CitadelSupportTier,
    pub asset_id: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub landmark_id: Option<String>,
    #[serde(default)]
    pub locked_identity: bool,
    #[serde(rename = "footprintXZ")]
    pub footprint_xz: Vec<[f64; 2]>,
    #[serde(rename = "bearingXZ")]
    pub bearing_xz: Vec<[f64; 2]>,
    #[serde(rename = "baseYM")]
    pub base_y_m: f64,
    #[serde(rename = "topYM")]
    pub top_y_m: f64,
    #[serde(rename = "scaleXYZ")]
    pub scale_xyz: [f64; 3],
    #[serde(default)]
    pub scale_policy: ScalePolicy,
    pub modular_assembly: ModularAssemblySpec,
}

/// Meter-space directed support link authored in `capital_citadel_v06.json::structuralSupport`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelSupportLinkSpecV07 {
    pub child_id: String,
    pub parent_id: String,
    #[serde(rename = "bearingXZ")]
    pub bearing_xz: Vec<[f64; 2]>,
    #[serde(rename = "socketYM")]
    pub socket_y_m: f64,
    pub kind: SupportKind,
}

/// Top-level v0.7.0 structural support hierarchy authored in `godot/data/capital_citadel_v06.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CitadelStructuralSupportSpec {
    pub contract_version: u16,
    pub bedrock_root_id: String,
    pub structures: Vec<CitadelStructureSpecV07>,
    pub support_links: Vec<CitadelSupportLinkSpecV07>,
    pub arcade_plinth_bindings: Vec<CitadelArcadePlinthSpecV07>,
}

impl CitadelStructuralSupportSpec {
    fn validate_schema(&self) -> Result<(), ReliefError> {
        if self.contract_version != V07_CITADEL_SUPPORT_VERSION {
            return Err(invalid_citadel(format!(
                "structuralSupport.contractVersion must be {}, got {}",
                V07_CITADEL_SUPPORT_VERSION, self.contract_version
            )));
        }
        if self.bedrock_root_id.trim().is_empty() {
            return Err(invalid_citadel(
                "structuralSupport.bedrockRootId cannot be empty",
            ));
        }
        if self.structures.is_empty() || self.support_links.is_empty() {
            return Err(invalid_citadel(
                "structuralSupport requires non-empty structures and supportLinks",
            ));
        }
        if self.arcade_plinth_bindings.is_empty() {
            return Err(invalid_citadel(
                "structuralSupport.arcadePlinthBindings cannot be empty",
            ));
        }
        for s in &self.structures {
            if s.id.trim().is_empty() || s.asset_id.trim().is_empty() {
                return Err(invalid_citadel(
                    "structuralSupport structure requires non-empty id and assetId",
                ));
            }
            if !s.base_y_m.is_finite()
                || !s.top_y_m.is_finite()
                || !s.scale_xyz.iter().all(|v| v.is_finite() && *v > 0.0)
            {
                return Err(invalid_citadel(format!(
                    "structuralSupport structure '{}' has non-finite elevation or scaleXYZ",
                    s.id
                )));
            }
        }
        for l in &self.support_links {
            if l.child_id.trim().is_empty()
                || l.parent_id.trim().is_empty()
                || !l.socket_y_m.is_finite()
            {
                return Err(invalid_citadel(
                    "structuralSupport supportLink requires non-empty ids and finite socketYM",
                ));
            }
        }
        Ok(())
    }
}

// ---------------------------------------------------------------------------
// Canonical `validate_structure_support` Entry Point (`WP-070-L`)
// ---------------------------------------------------------------------------

/// Validate a complete multi-tier Citadel Crown structural graph (`WP-070-L`, Astra Plan §6.5 & §11).
///
/// Enforces fail-closed:
/// 1. **Acyclic grounded hierarchy**: every non-bedrock structure traces via [`SupportLink`]s
///    to an explicit [`CitadelSupportTier::Bedrock`] root with zero cycles, zero orphans, and
///    legal downward tier progression (`Bedrock <- MountainCityMainPlinth <- WallsAndArcadeTier <-
///    InnerCourtAndKeep <- TowerPlinths <- TowerShafts <- RoofsAndSpires`).
/// 2. **Geometric bearing polygon containment & zero vertical floating**: every support link's
///    `bearing_polygon` lies strictly inside/on both its child's footprint and its parent's top
///    bearing area (handling convex and concave polygons in exact integer `PointQ` math), every
///    non-spanning single-parent structure's full footprint rests inside its parent's bearing area,
///    and vertical socket air gaps remain `<= 25 mm` (`V07_MAX_BEARING_GAP_Q`).
/// 3. **Zero missing `arcade_plinth`s**: every [`CitadelStructureRole::ArcadePlinth`] carries
///    concrete generated `arcade.rs` run & vault bay references (`resolved_run_ids`, `vault_bay_ids`).
/// 4. **Uniform architectural scaling**: zero undeclared non-uniform XYZ box-stretching
///    (`max_axis / min_axis <= 1.001`) and zero hidden envelope over-stretching beyond declared
///    modular bay/story/segment assemblies.
/// 5. **Locked `L17 / L18 / L20` identity preservation**: strictly forbids duplicate landmark IDs,
///    duplicate locked landmark GLB cloning, or scale inflation of `L17`/`L18`/`L20`.
pub fn validate_structure_support(
    structures: &[CitadelStructure],
    links: &[SupportLink],
) -> Result<SupportReport, SiteError> {
    if structures.is_empty() {
        return Err(SiteError::OutOfBounds {
            field: "citadel.structures".to_string(),
            reason: "structures slice cannot be empty".to_string(),
        });
    }

    // 1. Canonical structure map, geometry, uniform scale, modular assembly, arcade plinth, & L17/L18/L20 checks.
    let mut struct_by_id: BTreeMap<&str, &CitadelStructure> = BTreeMap::new();
    let mut tier_counts: BTreeMap<CitadelSupportTier, usize> = BTreeMap::new();
    for tier in CitadelSupportTier::ALL {
        tier_counts.insert(tier, 0);
    }

    let mut bedrock_roots: BTreeSet<&str> = BTreeSet::new();
    let mut seen_locked_landmark_ids: BTreeSet<&str> = BTreeSet::new();
    let mut seen_locked_glbs: BTreeMap<&str, &str> = BTreeMap::new();
    let mut verified_locked_landmarks: BTreeSet<String> = BTreeSet::new();
    let mut resolved_arcade_vault_bay_count: usize = 0;
    let mut built_structure_count: usize = 0;

    // Sort structure references canonically by ID so validation & error messages are order-invariant.
    let mut sorted_structs: Vec<&CitadelStructure> = structures.iter().collect();
    sorted_structs.sort_by(|a, b| a.id.cmp(&b.id));

    for &s in &sorted_structs {
        if s.id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: "citadel_structure.id".to_string(),
                reason: "structure id cannot be empty".to_string(),
            });
        }
        if s.asset_id.trim().is_empty() {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.asset_id", s.id),
                reason: "asset_id cannot be empty".to_string(),
            });
        }
        if struct_by_id.insert(s.id.as_str(), s).is_some() {
            return Err(SiteError::OutOfBounds {
                field: "citadel_structure.id".to_string(),
                reason: format!("duplicate citadel structure id '{}'", s.id),
            });
        }

        validate_polygon_q(&s.id, &s.footprint_polygon)?;
        validate_polygon_q(&format!("{}.bearing_polygon", s.id), &s.bearing_polygon)?;

        if s.base_y_q >= s.top_y_q {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.vertical_span", s.id),
                reason: format!(
                    "base_y_q {} must be strictly less than top_y_q {}",
                    s.base_y_q.0, s.top_y_q.0
                ),
            });
        }

        // Uniform scaling & modular assembly verification (zero undeclared XYZ box-stretching!).
        validate_structure_scale_and_modules(s)?;

        // Locked L17 / L18 / L20 identity & anti-duplicate-GLB-inflation verification.
        validate_locked_crown_identity(
            s,
            &mut seen_locked_landmark_ids,
            &mut seen_locked_glbs,
            &mut verified_locked_landmarks,
        )?;

        // Concrete `arcade_plinth` vault resolution check (zero dangling skipped plinths!).
        if s.role == CitadelStructureRole::ArcadePlinth || s.arcade_plinth_ref.is_some() {
            let Some(aref) = &s.arcade_plinth_ref else {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' is missing concrete resolved vault bays from arcade.rs",
                        s.id
                    ),
                });
            };
            if aref.plinth_id.trim().is_empty() {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: "arcade_plinth_ref.plinth_id cannot be empty".to_string(),
                });
            }
            if s.role == CitadelStructureRole::ArcadePlinth && aref.plinth_id != s.id {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' ref plinth_id '{}' mismatch",
                        s.id, aref.plinth_id
                    ),
                });
            }
            if aref.resolved_run_ids.is_empty()
                || aref.resolved_run_ids.iter().any(|r| r.trim().is_empty())
            {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' resolved_run_ids is empty (dangling skipped plinth)",
                        s.id
                    ),
                });
            }
            if aref.vault_bay_ids.is_empty()
                || aref.vault_bay_ids.iter().any(|b| b.trim().is_empty())
            {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' has 0 concrete generated vault/arcade bays",
                        s.id
                    ),
                });
            }
            if aref.passable_arch_count + aref.recessed_vault_count == 0
                || aref.passable_arch_count + aref.recessed_vault_count > aref.vault_bay_ids.len()
            {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' inconsistent bay counts (passable={}, recessed={}, total={})",
                        s.id,
                        aref.passable_arch_count,
                        aref.recessed_vault_count,
                        aref.vault_bay_ids.len()
                    ),
                });
            }
            resolved_arcade_vault_bay_count =
                resolved_arcade_vault_bay_count.saturating_add(aref.vault_bay_ids.len());
        }

        *tier_counts.entry(s.support_tier).or_insert(0) += 1;
        if s.support_tier.is_bedrock() {
            bedrock_roots.insert(s.id.as_str());
        } else {
            built_structure_count += 1;
        }
    }

    // 2. Canonicalize links and check child/parent existence & structural root reachability.
    let mut canonical_links: Vec<&SupportLink> = links.iter().collect();
    canonical_links.sort_by(|a, b| {
        a.child_id
            .cmp(&b.child_id)
            .then_with(|| a.parent_id.cmp(&b.parent_id))
            .then_with(|| a.socket_y_q.cmp(&b.socket_y_q))
            .then_with(|| a.kind.cmp(&b.kind))
    });

    let mut effective_roots: BTreeSet<&str> = bedrock_roots.clone();
    let mut links_by_child: BTreeMap<&str, Vec<&SupportLink>> = BTreeMap::new();

    for &link in &canonical_links {
        link.validate()?;
        let Some(&child) = struct_by_id.get(link.child_id.as_str()) else {
            return Err(SiteError::OutOfBounds {
                field: "support_links.child_id".to_string(),
                reason: format!(
                    "support link references unknown child structure '{}'",
                    link.child_id
                ),
            });
        };
        if child.support_tier.is_bedrock() {
            return Err(SiteError::UnsupportedBearing {
                id: child.id.clone(),
                reason: format!(
                    "bedrock root '{}' cannot depend on parent '{}'",
                    child.id, link.parent_id
                ),
            });
        }
        if !struct_by_id.contains_key(link.parent_id.as_str()) {
            // Permit implicit canonical bedrock root ONLY when no explicit Bedrock structure exists
            // and the link is a legal ground-contact BedrockAnchor.
            let implicit_bedrock_ok = bedrock_roots.is_empty()
                && link.parent_id == V07_STRUCTURAL_ROOT_ID
                && link.kind == SupportKind::BedrockAnchor
                && matches!(
                    child.support_tier,
                    CitadelSupportTier::MountainCityMainPlinth
                        | CitadelSupportTier::WallsAndArcadeTier
                );
            if implicit_bedrock_ok {
                effective_roots.insert(V07_STRUCTURAL_ROOT_ID);
            } else {
                return Err(SiteError::MissingSupportRoot {
                    node_id: link.child_id.clone(),
                    missing_parent_id: link.parent_id.clone(),
                });
            }
        }
        links_by_child
            .entry(link.child_id.as_str())
            .or_default()
            .push(link);
    }

    // 3. Enforce strict DAG acyclicity & root reachability via WP-070-A `validate_support_graph`.
    let root_vec: Vec<&str> = effective_roots.iter().copied().collect();
    let graph_summary = validate_support_graph(links, &root_vec)?;

    // 4. Enforce ZERO orphaned non-bedrock structures (every built structure MUST have >= 1 link).
    for &s in &sorted_structs {
        if s.support_tier.is_bedrock() {
            continue;
        }
        if !links_by_child.contains_key(s.id.as_str()) {
            return Err(SiteError::MissingSupportRoot {
                node_id: s.id.clone(),
                missing_parent_id: "unlinked_orphan".to_string(),
            });
        }
    }

    // 5. Enforce per-link tier hierarchy, 2D bearing containment, and vertical socket alignment.
    let mut max_socket_gap_q = Q::ZERO;
    let max_seat_embed_q = meters_to_q(2.0)?;

    for (&child_id, child_links) in &links_by_child {
        let child = struct_by_id[child_id];
        let is_multi_parent = child_links.len() >= 2;
        let mut min_link_socket_y_q = Q::MAX;

        for &link in child_links {
            min_link_socket_y_q = min_link_socket_y_q.min(link.socket_y_q);

            // Bearing contact patch must actually lie inside/on the child's own footprint.
            if !polygon_contained_in_polygon_q(&link.bearing_polygon, &child.footprint_polygon) {
                return Err(SiteError::UnsupportedBearing {
                    id: child.id.clone(),
                    reason: format!(
                        "support link bearing_polygon for '{}' -> '{}' lies outside child footprint",
                        child.id, link.parent_id
                    ),
                });
            }

            if let Some(&parent) = struct_by_id.get(link.parent_id.as_str()) {
                // Tier progression check (no tier inversion, no spire jumping straight to bedrock!).
                if !child.support_tier.allows_parent_tier(parent.support_tier) {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "illegal tier support: '{child_id}' ({:?}) cannot be supported by '{}' ({:?})",
                            child.support_tier, parent.id, parent.support_tier
                        ),
                    });
                }

                // SupportKind semantic consistency checks.
                if link.kind == SupportKind::BedrockAnchor && !parent.support_tier.is_bedrock() {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "SupportKind::BedrockAnchor on '{}' requires Bedrock parent, got '{}' ({:?})",
                            child.id, parent.id, parent.support_tier
                        ),
                    });
                }
                if link.kind == SupportKind::SpireMount
                    && child.support_tier != CitadelSupportTier::RoofsAndSpires
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "SupportKind::SpireMount requires RoofsAndSpires child, got '{}' ({:?})",
                            child.id, child.support_tier
                        ),
                    });
                }

                // Same-tier stacking must progress upward (no horizontal peer drift or downward loop),
                // except climbing multi-parent BridgeSeat landings whose upper end seats on an upper terrace deck.
                if parent.support_tier == child.support_tier
                    && link.kind != SupportKind::BridgeSeat
                    && child.base_y_q < parent.base_y_q
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "same-tier support '{}' (base {} Q) cannot sit below parent '{}' (base {} Q)",
                            child.id, child.base_y_q.0, parent.id, parent.base_y_q.0
                        ),
                    });
                }
                if parent.support_tier == child.support_tier
                    && matches!(
                        child.support_tier,
                        CitadelSupportTier::TowerShafts | CitadelSupportTier::InnerCourtAndKeep
                    )
                    && child.base_y_q <= parent.base_y_q
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "stacked same-tier '{}' must sit strictly above parent '{}'",
                            child.id, parent.id
                        ),
                    });
                }

                // Exact 2D bearing containment: link bearing polygon MUST rest inside parent bearing area!
                if !polygon_contained_in_polygon_q(&link.bearing_polygon, &parent.bearing_polygon) {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "child '{}' bearing_polygon overhangs parent '{}' bearing area",
                            child.id, parent.id
                        ),
                    });
                }

                // Single-parent non-spanning structures must keep their ENTIRE footprint inside
                // their parent's bearing area (zero cantilevered/overhanging towers or spires!).
                if !is_multi_parent
                    && !polygon_contained_in_polygon_q(
                        &child.footprint_polygon,
                        &parent.bearing_polygon,
                    )
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "structure '{}' footprint overhangs parent '{}' bearing polygon",
                            child.id, parent.id
                        ),
                    });
                }

                // Vertical socket elevation bounds against parent [base_y_q, top_y_q + 25 mm].
                if link.socket_y_q < parent.base_y_q {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "support socket {} Q lies below parent '{}' base_y_q {} Q",
                            link.socket_y_q.0, parent.id, parent.base_y_q.0
                        ),
                    });
                }
                let socket_above_parent_q =
                    Q(link.socket_y_q.0.saturating_sub(parent.top_y_q.0).max(0));
                if socket_above_parent_q > V07_MAX_BEARING_GAP_Q {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "support socket {} Q floats {} Q above parent '{}' top_y_q {} Q (max {} Q)",
                            link.socket_y_q.0,
                            socket_above_parent_q.0,
                            parent.id,
                            parent.top_y_q.0,
                            V07_MAX_BEARING_GAP_Q.0
                        ),
                    });
                }

                // Deck-mounted structural kinds must seat on parent's top deck (not buried inside wall!).
                if matches!(
                    link.kind,
                    SupportKind::ArcadeDeck
                        | SupportKind::CourtyardDeck
                        | SupportKind::TowerPodium
                        | SupportKind::TowerShaft
                        | SupportKind::SpireMount
                ) && link.socket_y_q < Q(parent.top_y_q.0.saturating_sub(max_seat_embed_q.0))
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "deck-mounted '{}' socket {} Q sits too far below parent '{}' top_y_q {} Q",
                            child.id, link.socket_y_q.0, parent.id, parent.top_y_q.0
                        ),
                    });
                }

                max_socket_gap_q = max_socket_gap_q.max(socket_above_parent_q);
            }

            // Vertical contact check between child elevation range and support socket.
            if is_multi_parent {
                if link.socket_y_q < Q(child.base_y_q.0.saturating_sub(V07_MAX_BEARING_GAP_Q.0))
                    || link.socket_y_q
                        > Q(child.top_y_q.0.saturating_add(V07_MAX_BEARING_GAP_Q.0))
                {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "spanning structure '{}' vertical span [{}, {}] Q misses support socket {} Q on '{}'",
                            child.id,
                            child.base_y_q.0,
                            child.top_y_q.0,
                            link.socket_y_q.0,
                            link.parent_id
                        ),
                    });
                }
            } else {
                let child_float_q = Q(child.base_y_q.0.saturating_sub(link.socket_y_q.0).max(0));
                if child_float_q > V07_MAX_BEARING_GAP_Q {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "structure '{}' base_y_q {} Q floats {} Q above support socket {} Q on '{}' (max 25 mm)",
                            child.id,
                            child.base_y_q.0,
                            child_float_q.0,
                            link.socket_y_q.0,
                            link.parent_id
                        ),
                    });
                }
                if child.base_y_q < Q(link.socket_y_q.0.saturating_sub(max_seat_embed_q.0)) {
                    return Err(SiteError::UnsupportedBearing {
                        id: child.id.clone(),
                        reason: format!(
                            "structure '{}' base_y_q {} Q sinks > 2.0 m below socket {} Q on '{}'",
                            child.id, child.base_y_q.0, link.socket_y_q.0, link.parent_id
                        ),
                    });
                }
                max_socket_gap_q = max_socket_gap_q.max(child_float_q);
            }
        }

        if is_multi_parent {
            let foot_float_q = Q(child.base_y_q.0.saturating_sub(min_link_socket_y_q.0).max(0));
            if foot_float_q > V07_MAX_BEARING_GAP_Q {
                return Err(SiteError::UnsupportedBearing {
                    id: child.id.clone(),
                    reason: format!(
                        "spanning structure '{}' base_y_q {} Q floats {} Q above lowest support socket {} Q",
                        child.id, child.base_y_q.0, foot_float_q.0, min_link_socket_y_q.0
                    ),
                });
            }
            max_socket_gap_q = max_socket_gap_q.max(foot_float_q);
        }
    }

    let digest_hex = compute_support_graph_digest(&sorted_structs, &canonical_links);

    Ok(SupportReport {
        topological_order: graph_summary.topological_order,
        reached_roots: graph_summary.reached_roots,
        max_support_depth: graph_summary.max_depth,
        structure_count: sorted_structs.len(),
        built_structure_count,
        link_count: canonical_links.len(),
        tier_counts,
        unsupported_structure_count: 0,
        missing_arcade_plinth_count: 0,
        resolved_arcade_vault_bay_count,
        cycle_count: 0,
        undeclared_non_uniform_stretch_count: 0,
        duplicate_crown_identity_count: 0,
        verified_locked_landmarks: verified_locked_landmarks.into_iter().collect(),
        max_socket_gap_q,
        digest_hex,
    })
}

/// Cross-validate every `ArcadePlinth` structure (and any explicit `arcade_plinth_ref`) against
/// live [`SolvedArcadeRun`]s produced by `arcade.rs`, proving zero dangling skipped plinths.
pub fn validate_citadel_arcade_bindings(
    structures: &[CitadelStructure],
    solved_runs: &[SolvedArcadeRun],
) -> Result<ArcadePlinthResolutionReport, SiteError> {
    let required_ids: Vec<&str> = structures
        .iter()
        .filter(|s| s.role == CitadelStructureRole::ArcadePlinth)
        .map(|s| s.id.as_str())
        .collect();
    let report = resolve_arcade_plinth_bindings(&required_ids, solved_runs)?;

    // Also verify every `arcade_plinth_ref` attached to structures references real run & bay IDs.
    let mut bay_ids_by_run: BTreeMap<&str, BTreeSet<&str>> = BTreeMap::new();
    for run in solved_runs {
        let entry = bay_ids_by_run.entry(run.id.as_str()).or_default();
        for bay in &run.bays {
            if bay.kind.is_monumental_arch() {
                entry.insert(bay.id.as_str());
            }
        }
    }

    for s in structures {
        if s.role == CitadelStructureRole::ArcadePlinth {
            let Some(aref) = &s.arcade_plinth_ref else {
                return Err(SiteError::UnsupportedBearing {
                    id: s.id.clone(),
                    reason: format!(
                        "arcade_plinth '{}' has no attached ArcadePlinthResolutionRef",
                        s.id
                    ),
                });
            };
            let mut valid_bays: BTreeSet<&str> = BTreeSet::new();
            for run_id in &aref.resolved_run_ids {
                let Some(run_bays) = bay_ids_by_run.get(run_id.as_str()) else {
                    return Err(SiteError::UnsupportedBearing {
                        id: s.id.clone(),
                        reason: format!(
                            "arcade_plinth '{}' references missing SolvedArcadeRun '{}'",
                            s.id, run_id
                        ),
                    });
                };
                valid_bays.extend(run_bays.iter().copied());
            }
            for bay_id in &aref.vault_bay_ids {
                if !valid_bays.contains(bay_id.as_str()) {
                    return Err(SiteError::UnsupportedBearing {
                        id: s.id.clone(),
                        reason: format!(
                            "arcade_plinth '{}' references nonexistent vault bay '{}'",
                            s.id, bay_id
                        ),
                    });
                }
            }
        }
    }
    Ok(report)
}

impl CapitalCitadelPlanV06 {
    /// Materialize the authored v0.7.0 structural support hierarchy from `self.structural_support`,
    /// binding every `arcade_plinth` strictly to concrete generated [`SolvedArcadeRun`] bays from
    /// `arcade.rs` and cross-checking asset native bounds against `comp` when supplied.
    pub fn build_v07_support_model(
        &self,
        solved_runs: &[SolvedArcadeRun],
        comp: Option<&CompositionSpec>,
    ) -> Result<(Vec<CitadelStructure>, Vec<SupportLink>), SiteError> {
        let Some(spec) = &self.structural_support else {
            return Err(SiteError::OutOfBounds {
                field: "capital_citadel_plan.structural_support".to_string(),
                reason: "plan does not declare v0.7 structuralSupport hierarchy".to_string(),
            });
        };

        // 1. Resolve ALL declared arcade plinth bindings against live `SolvedArcadeRun`s!
        let mut required_plinth_walls: Vec<&str> = Vec::new();
        let mut binding_spec_by_plinth: BTreeMap<&str, &CitadelArcadePlinthSpecV07> =
            BTreeMap::new();
        for b in &spec.arcade_plinth_bindings {
            if binding_spec_by_plinth.insert(b.plinth_id.as_str(), b).is_some() {
                return Err(SiteError::OutOfBounds {
                    field: "structural_support.arcade_plinth_bindings".to_string(),
                    reason: format!("duplicate arcade_plinth binding '{}'", b.plinth_id),
                });
            }
            required_plinth_walls.push(b.target_arcade_wall_id.as_str());
        }
        // Every v0.6 vaulted arcade plinth MUST also have an explicit binding!
        for wall in &self.vaulted_arcade_plinths {
            if !binding_spec_by_plinth.contains_key(wall.id.as_str()) {
                return Err(SiteError::UnsupportedBearing {
                    id: wall.id.clone(),
                    reason: format!(
                        "vaultedArcadePlinth '{}' is missing from structuralSupport.arcadePlinthBindings",
                        wall.id
                    ),
                });
            }
            required_plinth_walls.push(wall.id.as_str());
        }

        let arcade_report = resolve_arcade_plinth_bindings(&required_plinth_walls, solved_runs)?;

        // 2. Convert every authored meter-space structure spec into exact quantized `CitadelStructure`.
        let mut structures = Vec::with_capacity(spec.structures.len());
        for raw in &spec.structures {
            let mut footprint_polygon = points_from_meters(&raw.id, &raw.footprint_xz)?;
            let mut bearing_polygon = points_from_meters(&raw.id, &raw.bearing_xz)?;
            let mut base_y_q = meters_to_q(raw.base_y_m)?;
            let mut top_y_q = meters_to_q(raw.top_y_m)?;

            let mut modular_assembly = raw.modular_assembly.clone();
            if modular_assembly.native_asset_bounds_m.is_none() {
                if let Some(c) = comp {
                    if let Some(env) = c.envelope_for(&raw.asset_id) {
                        modular_assembly.native_asset_bounds_m = Some(env.real_bounds_m);
                    }
                }
            }

            let arcade_plinth_ref = if raw.role == CitadelStructureRole::ArcadePlinth {
                let Some(bspec) = binding_spec_by_plinth.get(raw.id.as_str()) else {
                    return Err(SiteError::UnsupportedBearing {
                        id: raw.id.clone(),
                        reason: format!(
                            "arcade_plinth structure '{}' has no binding in arcadePlinthBindings",
                            raw.id
                        ),
                    });
                };
                let Some(resolved) = arcade_report.binding_for(&bspec.target_arcade_wall_id) else {
                    return Err(SiteError::UnsupportedBearing {
                        id: raw.id.clone(),
                        reason: format!(
                            "arcade_plinth '{}' target '{}' failed to resolve in arcade.rs",
                            raw.id, bspec.target_arcade_wall_id
                        ),
                    });
                };
                if resolved.vault_bay_ids.len() < bspec.min_vault_bay_count.max(1) {
                    return Err(SiteError::UnsupportedBearing {
                        id: raw.id.clone(),
                        reason: format!(
                            "arcade_plinth '{}' resolved {} vault bays, below required minimum {}",
                            raw.id,
                            resolved.vault_bay_ids.len(),
                            bspec.min_vault_bay_count.max(1)
                        ),
                    });
                }
                // Bind footprint/bearing/elevations directly to the concrete solved arcade geometry!
                footprint_polygon = resolved.bearing_deck_polygon.clone();
                bearing_polygon = resolved.bearing_deck_polygon.clone();
                base_y_q = resolved.base_y_q;
                top_y_q = resolved.deck_y_q;
                Some(ArcadePlinthResolutionRef {
                    plinth_id: raw.id.clone(),
                    resolved_run_ids: resolved.resolved_run_ids.clone(),
                    vault_bay_ids: resolved.vault_bay_ids.clone(),
                    passable_arch_count: resolved.passable_arch_bay_ids.len(),
                    recessed_vault_count: resolved.recessed_vault_bay_ids.len(),
                })
            } else {
                None
            };

            structures.push(CitadelStructure {
                id: raw.id.clone(),
                role: raw.role,
                support_tier: raw.support_tier,
                asset_id: raw.asset_id.clone(),
                landmark_id: raw.landmark_id.clone(),
                locked_identity: raw.locked_identity,
                footprint_polygon,
                bearing_polygon,
                base_y_q,
                top_y_q,
                scale_xyz: raw.scale_xyz,
                scale_policy: raw.scale_policy,
                modular_assembly,
                arcade_plinth_ref,
            });
        }

        // 3. Convert every authored meter-space support link into exact quantized `SupportLink`.
        let mut links = Vec::with_capacity(spec.support_links.len());
        for raw in &spec.support_links {
            // For `arcade_plinth` children, bind link bearing polygon directly to the concrete
            // solved arcade deck polygon so geometry stays 100% single-source-of-truth.
            let bearing_polygon = if let Some(bspec) = binding_spec_by_plinth.get(raw.child_id.as_str()) {
                if let Some(resolved) = arcade_report.binding_for(&bspec.target_arcade_wall_id) {
                    resolved.bearing_deck_polygon.clone()
                } else {
                    points_from_meters(&raw.child_id, &raw.bearing_xz)?
                }
            } else {
                points_from_meters(&raw.child_id, &raw.bearing_xz)?
            };
            links.push(SupportLink {
                child_id: raw.child_id.clone(),
                parent_id: raw.parent_id.clone(),
                bearing_polygon,
                socket_y_q: meters_to_q(raw.socket_y_m)?,
                kind: raw.kind,
            });
        }

        Ok((structures, links))
    }

    /// Run full fail-closed v0.7.0 structural support validation over this plan + live solved
    /// arcade runs: verifies every authored Citadel element is represented, all 7 tiers are
    /// grounded to bedrock, all 3 locked `L17`/`L18`/`L20` identities are unique, and zero
    /// `arcade_plinth`s are missing.
    pub fn validate_v07_support(
        &self,
        solved_runs: &[SolvedArcadeRun],
        comp: Option<&CompositionSpec>,
    ) -> Result<SupportReport, SiteError> {
        let (structures, links) = self.build_v07_support_model(solved_runs, comp)?;
        validate_citadel_arcade_bindings(&structures, solved_runs)?;
        let report = validate_structure_support(&structures, &links)?;

        // Verify ALL 7 grounded tiers are populated in the full Capital Citadel Crown.
        for tier in CitadelSupportTier::ALL {
            if report.tier_counts.get(&tier).copied().unwrap_or(0) == 0 {
                return Err(SiteError::UnsupportedBearing {
                    id: self.cluster.id.clone(),
                    reason: format!(
                        "full Citadel Crown support graph missing required tier {:?}",
                        tier
                    ),
                });
            }
        }

        // Verify ALL 3 locked crown identities (`L17`, `L18`, `L20`) are present & unique.
        let expected_locked: Vec<String> = V06_LOCKED_CITADEL_LANDMARKS
            .iter()
            .map(|s| (*s).to_string())
            .collect();
        if report.verified_locked_landmarks != expected_locked {
            return Err(SiteError::OutOfBounds {
                field: "locked_landmark_identity".to_string(),
                reason: format!(
                    "expected locked landmarks {:?}, verified {:?}",
                    expected_locked, report.verified_locked_landmarks
                ),
            });
        }

        // Verify EVERY authored Citadel element from the v0.6 plan is accounted for in the v0.7 graph.
        let present_ids: BTreeSet<&str> = structures.iter().map(|s| s.id.as_str()).collect();
        let mut required_ids: Vec<&str> = Vec::new();
        for lm in &self.cluster.locked_landmarks {
            required_ids.push(lm.landmark_id.as_str());
        }
        for w in &self.cluster.wings {
            required_ids.push(w.id.as_str());
        }
        for t in &self.cluster.secondary_towers {
            required_ids.push(t.id.as_str());
        }
        for s in &self.cluster.grand_stairs {
            required_ids.push(s.id.as_str());
        }
        for c in &self.cluster.colonnades {
            required_ids.push(c.id.as_str());
        }
        for b in &self.bastions_and_gatehouses {
            required_ids.push(b.id.as_str());
        }
        for r in &self.pitched_roof_clusters {
            required_ids.push(r.id.as_str());
        }
        for p in &self.vaulted_arcade_plinths {
            required_ids.push(p.id.as_str());
        }
        for tb in &self.urban_transition_belt {
            required_ids.push(tb.id.as_str());
        }
        for req_id in required_ids {
            if !present_ids.contains(req_id) {
                return Err(SiteError::MissingSupportRoot {
                    node_id: req_id.to_string(),
                    missing_parent_id: "missing_from_structural_support".to_string(),
                });
            }
        }

        Ok(report)
    }
}

/// Construct a quantized 4-vertex rotated XZ rectangle polygon centered at `(center_x_m, center_z_m)`.
pub fn rect_polygon_q(
    center_x_m: f64,
    center_z_m: f64,
    size_x_m: f64,
    size_z_m: f64,
    rot_deg: f64,
) -> Result<Vec<PointQ>, SiteError> {
    if !center_x_m.is_finite()
        || !center_z_m.is_finite()
        || !size_x_m.is_finite()
        || !size_z_m.is_finite()
        || !rot_deg.is_finite()
    {
        return Err(SiteError::NonFiniteValue {
            field: "rect_polygon_q".to_string(),
        });
    }
    if size_x_m <= 0.0 || size_z_m <= 0.0 {
        return Err(SiteError::EmptyPolygon {
            id: "rect_polygon_q".to_string(),
            reason: "rectangle dimensions must be strictly positive".to_string(),
        });
    }
    let hx = 0.5 * size_x_m;
    let hz = 0.5 * size_z_m;
    let rad = rot_deg.to_radians();
    let c = rad.cos();
    let s = rad.sin();
    let local = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
    let mut pts = Vec::with_capacity(4);
    for [lx, lz] in local {
        let wx = center_x_m + lx * c - lz * s;
        let wz = center_z_m + lx * s + lz * c;
        pts.push(PointQ::from_meters(wx, wz)?);
    }
    validate_polygon_q("rect_polygon_q", &pts)?;
    Ok(pts)
}

/// Exact overflow-free integer test returning `true` iff simple polygon `child` rests entirely
/// inside (or on the boundary of) simple polygon `parent` in XZ.
///
/// Handles both convex and concave simple parent polygons by checking:
/// 1. Every vertex of `child` lies inside/on `parent` (`point_in_polygon_q`).
/// 2. No edge of `child` properly crosses any edge of `parent`.
/// 3. Every sub-segment midpoint of every edge of `child` (split at collinear touching vertices of
///    `parent`) lies inside/on `parent` using exact doubled-integer midpoint arithmetic.
pub fn polygon_contained_in_polygon_q(child: &[PointQ], parent: &[PointQ]) -> bool {
    if child.len() < 3 || parent.len() < 3 {
        return false;
    }

    // 1. All child vertices must lie inside or on the boundary of parent.
    for &v in child {
        if !point_in_polygon_q(v, parent) {
            return false;
        }
    }

    // 2. No child edge may properly cross any parent edge, and every sub-segment midpoint must
    //    stay inside/on parent (prevents bridging across a concave notch of parent).
    let cn = child.len();
    let pn = parent.len();
    for i in 0..cn {
        let c0 = child[i];
        let c1 = child[(i + 1) % cn];

        let mut split_pts: Vec<PointQ> = Vec::with_capacity(4);
        split_pts.push(c0);
        split_pts.push(c1);

        for j in 0..pn {
            let p0 = parent[j];
            let p1 = parent[(j + 1) % pn];
            let o1 = orient_2d_q(c0, c1, p0);
            let o2 = orient_2d_q(c0, c1, p1);
            let o3 = orient_2d_q(p0, p1, c0);
            let o4 = orient_2d_q(p0, p1, c1);

            if ((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))
                && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))
            {
                return false;
            }
            if o1 == 0 && point_on_segment_q(c0, c1, p0) {
                split_pts.push(p0);
            }
            if o2 == 0 && point_on_segment_q(c0, c1, p1) {
                split_pts.push(p1);
            }
        }

        split_pts.sort_by_key(|p| {
            u128::from(p.x_q.abs_diff(c0.x_q)).saturating_add(u128::from(p.z_q.abs_diff(c0.z_q)))
        });
        split_pts.dedup();

        for seg in split_pts.windows(2) {
            let mid_x2 = i128::from(seg[0].x_q.0) + i128::from(seg[1].x_q.0);
            let mid_z2 = i128::from(seg[0].z_q.0) + i128::from(seg[1].z_q.0);
            if !point_in_polygon_doubled_q(mid_x2, mid_z2, parent) {
                return false;
            }
        }
    }

    true
}

fn validate_structure_scale_and_modules(s: &CitadelStructure) -> Result<(), SiteError> {
    for (axis, &val) in s.scale_xyz.iter().enumerate() {
        if !val.is_finite() {
            return Err(SiteError::NonFiniteValue {
                field: format!("{}.scale_xyz[{axis}]", s.id),
            });
        }
        if val <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.scale_xyz[{axis}]", s.id),
                reason: format!("scale_xyz[{axis}] ({val}) must be > 0.0"),
            });
        }
    }

    let ma = &s.modular_assembly;
    if !ma.uniform_scale.is_finite() {
        return Err(SiteError::NonFiniteValue {
            field: format!("{}.modular_assembly.uniform_scale", s.id),
        });
    }
    if ma.uniform_scale <= 0.0 {
        return Err(SiteError::OutOfBounds {
            field: format!("{}.modular_assembly.uniform_scale", s.id),
            reason: "uniform_scale must be > 0.0".to_string(),
        });
    }
    if ma.bay_count_x == 0 || ma.story_or_segment_count_y == 0 || ma.bay_count_z == 0 {
        return Err(SiteError::OutOfBounds {
            field: format!("{}.modular_assembly", s.id),
            reason: "bay_count_x, story_or_segment_count_y, and bay_count_z must be >= 1"
                .to_string(),
        });
    }

    // Architectural roles MUST use strict uniform isotropic scaling (never non-uniform slab distortion!).
    if s.role.requires_uniform_scale() && s.scale_policy != ScalePolicy::Uniform {
        return Err(SiteError::OutOfBounds {
            field: format!("{}.scale_policy", s.id),
            reason: format!(
                "architectural role {:?} forbids non-uniform {:?}; use ScalePolicy::Uniform with modular stacking",
                s.role, s.scale_policy
            ),
        });
    }

    let min_s = s.scale_xyz[0].min(s.scale_xyz[1]).min(s.scale_xyz[2]);
    let max_s = s.scale_xyz[0].max(s.scale_xyz[1]).max(s.scale_xyz[2]);
    let ratio = max_s / min_s;

    if s.scale_policy == ScalePolicy::Uniform {
        if ratio > V07_UNIFORM_SCALE_RATIO_MAX {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.scale_xyz", s.id),
                reason: format!(
                    "undeclared non-uniform XYZ stretch [{:.3}, {:.3}, {:.3}] (ratio {:.3} > {:.3}); achieve monumental volume via modular stacking/bays",
                    s.scale_xyz[0],
                    s.scale_xyz[1],
                    s.scale_xyz[2],
                    ratio,
                    V07_UNIFORM_SCALE_RATIO_MAX
                ),
            });
        }
        if (s.scale_xyz[0] - ma.uniform_scale).abs() > 1e-3 {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.modular_assembly.uniform_scale", s.id),
                reason: format!(
                    "scale_xyz[0] {:.3} disagrees with modular_assembly.uniform_scale {:.3}",
                    s.scale_xyz[0], ma.uniform_scale
                ),
            });
        }
        if s.role.requires_uniform_scale()
            && !(V07_MIN_UNIFORM_ARCHITECTURAL_SCALE..=V07_MAX_UNIFORM_ARCHITECTURAL_SCALE)
                .contains(&ma.uniform_scale)
        {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.scale_xyz", s.id),
                reason: format!(
                    "uniform architectural scale {:.3} outside [{:.2}, {:.2}]",
                    ma.uniform_scale,
                    V07_MIN_UNIFORM_ARCHITECTURAL_SCALE,
                    V07_MAX_UNIFORM_ARCHITECTURAL_SCALE
                ),
            });
        }
    }

    // Guard against hidden implicit box-stretching when native asset bounds are known!
    if let Some([nx, ny, nz]) = ma.native_asset_bounds_m {
        if !nx.is_finite() || !ny.is_finite() || !nz.is_finite() || nx <= 0.0 || ny <= 0.0 || nz <= 0.0 {
            return Err(SiteError::OutOfBounds {
                field: format!("{}.modular_assembly.native_asset_bounds_m", s.id),
                reason: "native_asset_bounds_m must be finite and positive".to_string(),
            });
        }
        if s.role.requires_uniform_scale() {
            let actual_h = q_to_meters(Q(s.top_y_q.0.saturating_sub(s.base_y_q.0)));
            let cap_h = ny * ma.uniform_scale * f64::from(ma.story_or_segment_count_y);
            if actual_h > cap_h * 1.05 + 0.05 {
                return Err(SiteError::OutOfBounds {
                    field: format!("{}.vertical_span", s.id),
                    reason: format!(
                        "implicit vertical box-stretch: height {:.2}m exceeds native {:.2}m * scale {:.2} * {} segments ({:.2}m)",
                        actual_h, ny, ma.uniform_scale, ma.story_or_segment_count_y, cap_h
                    ),
                });
            }
            let bounds = BoundsXZ::from_points(&s.footprint_polygon)?;
            let max_horiz = bounds.width_m().max(bounds.depth_m());
            let max_module_span = (nx * f64::from(ma.bay_count_x))
                .hypot(nz * f64::from(ma.bay_count_z))
                * ma.uniform_scale;
            if max_horiz > max_module_span * 1.05 + 0.25 {
                return Err(SiteError::OutOfBounds {
                    field: format!("{}.footprint_polygon", s.id),
                    reason: format!(
                        "implicit horizontal box-stretch: footprint span {:.2}m exceeds modular capacity {:.2}m",
                        max_horiz, max_module_span
                    ),
                });
            }
        }
    }

    Ok(())
}

fn validate_locked_crown_identity<'a>(
    s: &'a CitadelStructure,
    seen_locked_landmark_ids: &mut BTreeSet<&'a str>,
    seen_locked_glbs: &mut BTreeMap<&'a str, &'a str>,
    verified_locked_landmarks: &mut BTreeSet<String>,
) -> Result<(), SiteError> {
    // Check if `s.asset_id` is one of the authoritative locked crown landmark GLBs (`L17`/`L18`/`L20`).
    let matched_glb = AUTHORITATIVE_LOCKED_LANDMARKS
        .iter()
        .find(|&&(_, entry_id, _, _)| entry_id == s.asset_id);

    if let Some(&(expected_lm_id, entry_id, _, _)) = matched_glb {
        if let Some(&existing_owner) = seen_locked_glbs.get(entry_id) {
            return Err(SiteError::OutOfBounds {
                field: "locked_landmark_identity".to_string(),
                reason: format!(
                    "duplicate crown landmark GLB inflation: '{}' reused by '{}' (already locked to '{}')",
                    entry_id, s.id, existing_owner
                ),
            });
        }
        seen_locked_glbs.insert(entry_id, s.id.as_str());

        if s.landmark_id.as_deref() != Some(expected_lm_id)
            || !s.locked_identity
            || s.role != CitadelStructureRole::LockedLandmark
        {
            return Err(SiteError::OutOfBounds {
                field: "locked_landmark_identity".to_string(),
                reason: format!(
                    "locked landmark GLB '{}' may only appear on locked {} landmark, not '{}' (role={:?}, landmark_id={:?}, locked={})",
                    entry_id, expected_lm_id, s.id, s.role, s.landmark_id, s.locked_identity
                ),
            });
        }
    }

    if let Some(lm_id) = s.landmark_id.as_deref() {
        if !seen_locked_landmark_ids.insert(lm_id) {
            return Err(SiteError::OutOfBounds {
                field: "locked_landmark_identity".to_string(),
                reason: format!("duplicate locked crown landmark identity '{}'", lm_id),
            });
        }
        if let Some(&(_, expected_entry_id, _, _)) = AUTHORITATIVE_LOCKED_LANDMARKS
            .iter()
            .find(|&&(id, _, _, _)| id == lm_id)
        {
            if !s.locked_identity {
                return Err(SiteError::OutOfBounds {
                    field: "locked_landmark_identity".to_string(),
                    reason: format!("landmark '{}' must keep locked_identity=true", lm_id),
                });
            }
            if s.asset_id != expected_entry_id {
                return Err(SiteError::OutOfBounds {
                    field: "locked_landmark_identity".to_string(),
                    reason: format!(
                        "landmark '{}' asset_id '{}' drifted from locked '{}'",
                        lm_id, s.asset_id, expected_entry_id
                    ),
                });
            }
            // Locked L17/L18/L20 must remain strict 1:1 true scale (`1.0x`, `1x1x1`) — zero scale inflation!
            if (s.scale_xyz[0] - 1.0).abs() > 1e-3
                || (s.scale_xyz[1] - 1.0).abs() > 1e-3
                || (s.scale_xyz[2] - 1.0).abs() > 1e-3
                || s.modular_assembly.bay_count_x != 1
                || s.modular_assembly.story_or_segment_count_y != 1
                || s.modular_assembly.bay_count_z != 1
            {
                return Err(SiteError::OutOfBounds {
                    field: "locked_landmark_identity".to_string(),
                    reason: format!(
                        "locked landmark '{}' must remain true 1:1 scale (1.0x, 1x1x1), got scale {:?} and {}x{}x{}",
                        lm_id,
                        s.scale_xyz,
                        s.modular_assembly.bay_count_x,
                        s.modular_assembly.story_or_segment_count_y,
                        s.modular_assembly.bay_count_z
                    ),
                });
            }
            verified_locked_landmarks.insert(lm_id.to_string());
        }
    } else if s.locked_identity {
        return Err(SiteError::OutOfBounds {
            field: "locked_landmark_identity".to_string(),
            reason: format!(
                "structure '{}' has locked_identity=true without a landmark_id",
                s.id
            ),
        });
    }

    Ok(())
}

fn points_from_meters(id: &str, pts: &[[f64; 2]]) -> Result<Vec<PointQ>, SiteError> {
    let mut out = Vec::with_capacity(pts.len());
    for &[x, z] in pts {
        out.push(PointQ::from_meters(x, z)?);
    }
    validate_polygon_q(id, &out)?;
    Ok(out)
}

#[inline]
fn point_on_segment_q(a: PointQ, b: PointQ, p: PointQ) -> bool {
    p.x_q >= a.x_q.min(b.x_q)
        && p.x_q <= a.x_q.max(b.x_q)
        && p.z_q >= a.z_q.min(b.z_q)
        && p.z_q <= a.z_q.max(b.z_q)
}

/// Exact doubled-coordinate integer point-in-polygon check (`px2 = 2 * x_q, pz2 = 2 * z_q`),
/// allowing exact midpoint queries with zero rounding error.
fn point_in_polygon_doubled_q(px2: i128, pz2: i128, poly: &[PointQ]) -> bool {
    let n = poly.len();
    if n < 3 {
        return false;
    }
    let mut winding: i32 = 0;
    for i in 0..n {
        let ax2 = i128::from(poly[i].x_q.0) * 2;
        let az2 = i128::from(poly[i].z_q.0) * 2;
        let bx2 = i128::from(poly[(i + 1) % n].x_q.0) * 2;
        let bz2 = i128::from(poly[(i + 1) % n].z_q.0) * 2;

        let cross = (bx2 - ax2).checked_mul(pz2 - az2).and_then(|p1| {
            (bz2 - az2)
                .checked_mul(px2 - ax2)
                .and_then(|p2| p1.checked_sub(p2))
        });
        let o: i8 = match cross {
            Some(c) if c > 0 => 1,
            Some(c) if c < 0 => -1,
            Some(_) => 0,
            None => {
                // Fallback for extreme coordinates (> 10^14 m): use quantized midpoint.
                let mid = PointQ::new(Q((px2 / 2) as i64), Q((pz2 / 2) as i64));
                orient_2d_q(poly[i], poly[(i + 1) % n], mid)
            }
        };

        if o == 0
            && px2 >= ax2.min(bx2)
            && px2 <= ax2.max(bx2)
            && pz2 >= az2.min(bz2)
            && pz2 <= az2.max(bz2)
        {
            return true;
        }
        if az2 <= pz2 {
            if bz2 > pz2 && o > 0 {
                winding += 1;
            }
        } else if bz2 <= pz2 && o < 0 {
            winding -= 1;
        }
    }
    winding != 0
}

fn compute_support_graph_digest(
    sorted_structs: &[&CitadelStructure],
    canonical_links: &[&SupportLink],
) -> String {
    let mut h = Sha256::new();
    h.update(b"SEED_CITADEL_SUPPORT_V07\0");
    h.update(&(sorted_structs.len() as u64).to_le_bytes());
    for s in sorted_structs {
        hash_str(&mut h, &s.id);
        hash_str(&mut h, &s.asset_id);
        h.update(&[s.role.code(), s.support_tier.rank(), u8::from(s.locked_identity)]);
        if let Some(lm) = &s.landmark_id {
            hash_str(&mut h, lm);
        }
        h.update(&s.base_y_q.0.to_le_bytes());
        h.update(&s.top_y_q.0.to_le_bytes());
        for &v in &s.scale_xyz {
            h.update(&q_mm(v).to_le_bytes());
        }
        h.update(&s.modular_assembly.bay_count_x.to_le_bytes());
        h.update(&s.modular_assembly.story_or_segment_count_y.to_le_bytes());
        h.update(&s.modular_assembly.bay_count_z.to_le_bytes());
        h.update(&(s.footprint_polygon.len() as u32).to_le_bytes());
        for pt in &s.footprint_polygon {
            h.update(&pt.x_q.0.to_le_bytes());
            h.update(&pt.z_q.0.to_le_bytes());
        }
        h.update(&(s.bearing_polygon.len() as u32).to_le_bytes());
        for pt in &s.bearing_polygon {
            h.update(&pt.x_q.0.to_le_bytes());
            h.update(&pt.z_q.0.to_le_bytes());
        }
        if let Some(aref) = &s.arcade_plinth_ref {
            hash_str(&mut h, &aref.plinth_id);
            h.update(&(aref.vault_bay_ids.len() as u32).to_le_bytes());
        }
    }
    h.update(&(canonical_links.len() as u64).to_le_bytes());
    for l in canonical_links {
        h.update(&l.canonical_digest());
    }
    digest_to_hex(&h.finalize())
}
