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
    ARCADE_MAX_BLANK_WALL_RUN_M, ArcadeClearancePolicy, SolvedArcadeRun, arcade_runs_digest,
    derive_openings_for_arcade_wall, solve_arcade_runs_on_field,
};
use super::super::types::{MacroField, ProtectedVolume, ReliefError, Sha256, digest_to_hex};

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
        }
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
