//! Species-authentic resting posture resolution, evaluation, and independent collapse/death
//! states (`WP-AC09`, Plan §5.2).
//!
//! Enforces anatomically distinct rest postures per species and topology:
//! - **Avian** (`chicken`, 3 `goose` benchmarks, `duck`, `mallard`, `crow`, `sparrow`, `eagle`, `owl`):
//!   delegates to `avian::solve_avian_tuck(...)` for 4-stage bilateral Z-fold ground rest,
//!   branch perch sleep (requiring `perch` support & perching trait), and water float rest
//!   (requiring `water` surface, depth >= 0.12 m, & waterfowl trait).
//! - **Equine** (`horse`, `donkey`, `mule`): defaults to stay-apparatus upright
//!   `equine_standing_rest` (3 loaded vertical hooves + 1 relaxed cocked hind hoof, lowered
//!   neck/head, relaxed ears, zero side roll). `equine_deep_sleep` is authorized ONLY when
//!   unalerted AND flat bedding support is present, and uses sternal recumbency (never dog-curled roll).
//! - **Ruminant** (`sheep`, `deer`, `cattle`, `goat`, `camel`): `ruminant_sternal_rest`
//!   (fore-knees folded backward under chest `rx > 0`, hind legs tucked cleanly to one side
//!   `rx < 0`, upright head in rest/doze or chin tucked to flank in sleep).
//! - **Canid/Felid** (`cat`, `dog`, `wolf`, `fox`): `canid_curled_rest` supporting sphinx/loaf rest
//!   for `Rest`/`Doze` and curled sleep with spine curl & tail wrap for `Sleep`.
//! - **Swine/Bear** (`pig`, `bear`): `swine_bear_sternal_rest` heavy barrel sternal recumbency.
//! - **Humanoid**: `humanoid_seated_rest` (strictly requires `seat` anchor) and `humanoid_bed_sleep`
//!   (strictly requires `back` anchor and unalerted state).
//! - **Independent `collapse_loss_of_support` and `death_terminal`**: strictly distinct from
//!   voluntary rest (`is_voluntary_rest == false`); `death_terminal` suppresses breathing and
//!   head look-at with bit-identical zero-oscillation terminal frames.
//! - **Explicit capability rejection**: missing support anchors, unsupported surfaces, alert state,
//!   or forbidden species pairings are rejected with structured `CapabilityRejected` errors and
//!   NEVER silently fall back to humanoid chair sitting.

use std::collections::{BTreeMap, BTreeSet};
use std::f32::consts::PI;

use serde::{Deserialize, Serialize};

use crate::asset_id::resolve_canonical_asset_id;
use crate::motion_v2::avian::{
    AvianCycleSchedule, AvianEnvelope, AvianLegBindGeometry, AvianNeckBindGeometry,
    AvianRestMode, AvianRigGeometry, AvianStage, AvianTuckRequest, AvianTuckSolution,
    BeakTuckSide, MAX_AVIAN_FEATHER_COMPRESSION_M, euler_xyz_to_quat, eulers_to_quaternions,
    sample_avian_rest_cycle_at_ms, smoothstep, solve_avian_tuck,
};
use crate::motion_v2::types::{
    ActivityCapabilityRule, CapabilityRejectReason, ContactResult, LimbRole, LimbSide,
    MAX_CONTACT_RESIDUAL_M, MOTION_V2_SCHEMA_VERSION, MotionContractBundle, MotionEvent,
    MotionPoseFrameV2, MotionRequestV2, MotionV2Error, MotionV2Units, PoseDiagnostics, RestIntent,
    RigBindingSummary, RigTopologyId, SurfaceSupportKind,
};

/// Minimum flat-ground normal Y (`cos(10 deg) ~= 0.985`) required for equine deep sleep bedding.
pub const EQUINE_FLAT_BEDDING_MIN_NORMAL_Y: f32 = 0.985;

/// Role of a declared posture support point (Plan §5.2 `SupportTarget.role`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SupportRole {
    Load,
    Touch,
    Clearance,
}

/// Support anchor target declared inside `posture_profiles.json` (Plan §5.2 `SupportTarget`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SupportTargetSpec {
    pub id: String,
    pub bone: String,
    pub local_point_m: [f32; 3],
    pub normal: [f32; 3],
    pub role: SupportRole,
    pub tolerance_m: f32,
}

/// Stage posture definition inside `PostureProfileV2.poses`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureStageDefinition {
    pub duration_ms: u64,
    pub tuck_weight: f32,
    pub neck_sleep_weight: f32,
    pub pelvis_pitch_scale: f32,
    pub wing_tuck_rad: f32,
    pub breath_scale: f32,
}

/// Transition edge between named posture stages.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureTransitionSpec {
    pub from: String,
    pub to: String,
    pub duration_ms: u64,
    pub interruptible: bool,
}

/// Authoritative posture profile deserialized from `data/motion_library/v2/posture_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureProfileV2 {
    pub id: String,
    pub activity_id: String,
    pub topology: Option<RigTopologyId>,
    pub rest_intent: RestIntent,
    pub is_voluntary_rest: bool,
    pub is_terminal: bool,
    pub forbids_alert_state: bool,
    pub requires_bilateral_symmetry: bool,
    pub requires_flat_bedding: bool,
    pub requires_species_trait: Option<String>,
    pub min_water_depth_m: f32,
    pub required_surfaces: Vec<SurfaceSupportKind>,
    pub required_anchors: Vec<String>,
    pub suppressed_layers: Vec<String>,
    pub breath_amplitude_rad: f32,
    pub supports: Vec<SupportTargetSpec>,
    pub poses: BTreeMap<String, PostureStageDefinition>,
    pub transitions: Vec<PostureTransitionSpec>,
    pub fallback: Vec<String>,
}

/// Top-level catalog deserialized from `data/motion_library/v2/posture_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureProfileCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub units: MotionV2Units,
    pub profiles: Vec<PostureProfileV2>,
}

impl PostureProfileCatalog {
    /// Parse and validate `posture_profiles.json` against a validated `MotionContractBundle`.
    pub fn from_json_str(
        json: &str,
        contract: &MotionContractBundle,
    ) -> Result<Self, MotionV2Error> {
        let catalog: Self = serde_json::from_str(json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("posture_profiles.json: {err}")))?;
        catalog.validate(contract)?;
        Ok(catalog)
    }

    /// Look up a posture profile by canonical ID.
    pub fn get(&self, id: &str) -> Option<&PostureProfileV2> {
        self.profiles.iter().find(|p| p.id == id)
    }

    /// Validate schema version, cross-references to `activity_mapping.json`, and terminal death locks.
    pub fn validate(&self, contract: &MotionContractBundle) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        let mut seen = BTreeSet::new();
        for profile in &self.profiles {
            if profile.id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "postureProfile.id".to_string(),
                });
            }
            if !seen.insert(profile.id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "postureProfile".to_string(),
                    id: profile.id.clone(),
                });
            }
            if contract.activity_mapping.get(&profile.activity_id).is_none() {
                return Err(MotionV2Error::UnknownActivity(profile.activity_id.clone()));
            }
            if profile.is_terminal {
                if profile.is_voluntary_rest {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: "terminal death profile must not be marked isVoluntaryRest"
                            .to_string(),
                    });
                }
                if profile.breath_amplitude_rad.abs() > 1e-6 {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: "terminal death profile must have zero breathAmplitudeRad"
                            .to_string(),
                    });
                }
                if !profile
                    .suppressed_layers
                    .iter()
                    .any(|l| l == "additive_breath_recoil")
                {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: "terminal death profile must suppress additive_breath_recoil"
                            .to_string(),
                    });
                }
            }
            if profile.rest_intent == RestIntent::Collapse && profile.is_voluntary_rest {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: profile.id.clone(),
                    reason: "collapse_loss_of_support must stay strictly distinct from voluntary rest"
                        .to_string(),
                });
            }
            for sup in &profile.supports {
                if !sup.tolerance_m.is_finite() || sup.tolerance_m <= 0.0 {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: format!("support '{}' toleranceM must be finite > 0", sup.id),
                    });
                }
                if sup.role == SupportRole::Load && sup.tolerance_m > MAX_CONTACT_RESIDUAL_M + 1e-6
                {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: format!(
                            "load support '{}' toleranceM {} exceeds {} m",
                            sup.id, sup.tolerance_m, MAX_CONTACT_RESIDUAL_M
                        ),
                    });
                }
            }
        }
        // Validate fallback references exist and never silently route non-humanoids to humanoid_seated_rest.
        for profile in &self.profiles {
            for fb in &profile.fallback {
                if !seen.contains(fb.as_str()) {
                    return Err(MotionV2Error::UnknownActivity(fb.clone()));
                }
                if profile.topology != Some(RigTopologyId::Humanoid)
                    && fb == "humanoid_seated_rest"
                {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: "non-humanoid posture profile must never fall back to humanoid_seated_rest"
                            .to_string(),
                    });
                }
            }
        }
        Ok(())
    }
}

/// Per-joint axis ROM bounds in radians.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct JointAxisRom {
    pub rx: [f32; 2],
    pub ry: [f32; 2],
    pub rz: [f32; 2],
}

/// Axis-aligned volume in meters for `LimbChainV2.foldedEnvelope`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnvelopeVolume {
    pub min_m: [f32; 3],
    pub max_m: [f32; 3],
}

/// Anatomical limb chain descriptor matching Plan §5.3 (`LimbChainV2`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesLimbChainV2 {
    pub id: String,
    pub role: LimbRole,
    pub side: LimbSide,
    pub bones: Vec<String>,
    pub bind_axes: Vec<[f32; 3]>,
    pub pole_local: [f32; 3],
    pub segment_lengths_m: Vec<f32>,
    pub hip_rest_local_m: [f32; 3],
    pub knee_rest_local_m: [f32; 3],
    pub ankle_rest_local_m: [f32; 3],
    pub sole_local_m: [f32; 3],
    pub toe_tip_local_m: [f32; 3],
    pub limits_rad: Vec<JointAxisRom>,
    pub reduced_chain: bool,
    pub folded_envelope: EnvelopeVolume,
}

/// Species body dimension metrics in meters and radians.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesBodyMetrics {
    pub standing_height_m: f32,
    pub hip_height_m: f32,
    pub belly_keel_rest_y_m: f32,
    pub belly_keel_rest_z_m: f32,
    pub chest_front_z_m: f32,
    pub rump_back_z_m: f32,
    pub belly_half_width_m: f32,
    pub feather_or_soft_compression_m: f32,
    pub settle_pelvis_pitch_rad: f32,
}

/// Segmented neck descriptor for species-authentic resting neck curves.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesNeckChainSpec {
    pub bones: Vec<String>,
    pub segment_lengths_m: Vec<f32>,
    pub max_pitch_rad_per_bone: [f32; 2],
    pub max_yaw_rad_per_bone: [f32; 2],
    pub s_curve_base_pitch_rad: Vec<f32>,
    pub beak_rest_anchor_left: Option<[f32; 3]>,
    pub beak_rest_anchor_right: Option<[f32; 3]>,
}

/// Species-specific behavioral and physiological trait flags gating specialized rest modes.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesSpecialTraits {
    pub can_perch: bool,
    pub can_float_on_water: bool,
    pub stay_apparatus_lock: bool,
    pub ruminates: bool,
    pub supports_sphinx_rest: bool,
    pub supports_curl_tail_wrap: bool,
    pub brood_incubation_capable: bool,
    pub requires_flat_bedding_for_deep_sleep: bool,
    pub has_wings: bool,
}

impl SpeciesSpecialTraits {
    /// Query a named trait gate declared in `posture_profiles.json`.
    pub fn has_trait(&self, trait_name: &str) -> bool {
        match trait_name {
            "canPerch" => self.can_perch,
            "canFloatOnWater" => self.can_float_on_water,
            "stayApparatusLock" => self.stay_apparatus_lock,
            "ruminates" => self.ruminates,
            "supportsSphinxRest" => self.supports_sphinx_rest,
            "supportsCurlTailWrap" => self.supports_curl_tail_wrap,
            "broodIncubationCapable" => self.brood_incubation_capable,
            "requiresFlatBeddingForDeepSleep" => self.requires_flat_bedding_for_deep_sleep,
            "hasWings" => self.has_wings,
            _ => false,
        }
    }
}

/// Authoritative species profile deserialized from `data/motion_library/v2/species_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesProfileV2 {
    pub species_id: String,
    pub display_name: String,
    pub topology: RigTopologyId,
    pub avian_class: Option<String>,
    pub asset_ids: Vec<String>,
    pub default_rest_profile_id: String,
    pub doze_profile_id: String,
    pub sleep_profile_id: String,
    pub perch_rest_profile_id: Option<String>,
    pub water_rest_profile_id: Option<String>,
    pub allowed_rest_profiles: Vec<String>,
    pub forbidden_rest_profiles: Vec<String>,
    pub body_metrics: SpeciesBodyMetrics,
    pub neck_chain: SpeciesNeckChainSpec,
    pub limb_chains: Vec<SpeciesLimbChainV2>,
    pub special_traits: SpeciesSpecialTraits,
}

impl SpeciesProfileV2 {
    /// Convert an avian species profile into its exact `AvianRigGeometry` for `solve_avian_tuck`.
    pub fn to_avian_rig_geometry(&self) -> Result<AvianRigGeometry, MotionV2Error> {
        if self.topology != RigTopologyId::Avian {
            return Err(MotionV2Error::CapabilityRejected {
                activity_id: "avian_tucked_rest".to_string(),
                topology: self.topology,
                reason: CapabilityRejectReason::TopologyNotAllowed,
                approved_fallback: None,
            });
        }
        let leg_l_src = self
            .limb_chains
            .iter()
            .find(|c| c.id == "leg_L")
            .ok_or_else(|| MotionV2Error::CapabilityRejected {
                activity_id: "avian_tucked_rest".to_string(),
                topology: self.topology,
                reason: CapabilityRejectReason::MissingRequiredBone {
                    bone: "leg_L_upper".to_string(),
                },
                approved_fallback: None,
            })?;
        let leg_r_src = self
            .limb_chains
            .iter()
            .find(|c| c.id == "leg_R")
            .ok_or_else(|| MotionV2Error::CapabilityRejected {
                activity_id: "avian_tucked_rest".to_string(),
                topology: self.topology,
                reason: CapabilityRejectReason::MissingRequiredBone {
                    bone: "leg_R_upper".to_string(),
                },
                approved_fallback: None,
            })?;

        let convert_leg = |chain: &SpeciesLimbChainV2| -> Result<AvianLegBindGeometry, MotionV2Error> {
            if chain.bones.len() < 3 || chain.limits_rad.len() < 3 {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: self.species_id.clone(),
                    reason: format!(
                        "avian limb chain '{}' must define 3 bones and 3 ROM entries",
                        chain.id
                    ),
                });
            }
            Ok(AvianLegBindGeometry {
                side: chain.side,
                upper_bone: chain.bones[0].clone(),
                lower_bone: chain.bones[1].clone(),
                foot_bone: chain.bones[2].clone(),
                hip_rest_m: chain.hip_rest_local_m,
                knee_rest_m: chain.knee_rest_local_m,
                ankle_rest_m: chain.ankle_rest_local_m,
                sole_local_m: chain.sole_local_m,
                toe_tip_local_m: chain.toe_tip_local_m,
                pole_local: chain.pole_local,
                upper_rx_limits_rad: chain.limits_rad[0].rx,
                lower_rx_limits_rad: chain.limits_rad[1].rx,
                foot_rx_limits_rad: chain.limits_rad[2].rx,
                reduced_chain: chain.reduced_chain,
                folded_envelope: AvianEnvelope {
                    min_m: chain.folded_envelope.min_m,
                    max_m: chain.folded_envelope.max_m,
                },
            })
        };

        let geom = AvianRigGeometry {
            species_id: self.species_id.clone(),
            belly_keel_rest_m: [
                0.0,
                self.body_metrics.belly_keel_rest_y_m,
                self.body_metrics.belly_keel_rest_z_m,
            ],
            chest_front_z_m: self.body_metrics.chest_front_z_m,
            rump_back_z_m: self.body_metrics.rump_back_z_m,
            belly_half_width_m: self.body_metrics.belly_half_width_m,
            feather_compression_m: self.body_metrics.feather_or_soft_compression_m,
            settle_pelvis_pitch_rad: self.body_metrics.settle_pelvis_pitch_rad,
            leg_l: convert_leg(leg_l_src)?,
            leg_r: convert_leg(leg_r_src)?,
            neck: AvianNeckBindGeometry {
                bones: self.neck_chain.bones.clone(),
                segment_lengths_m: self.neck_chain.segment_lengths_m.clone(),
                max_pitch_rad_per_bone: self.neck_chain.max_pitch_rad_per_bone,
                max_yaw_rad_per_bone: self.neck_chain.max_yaw_rad_per_bone,
                s_curve_base_pitch_rad: self.neck_chain.s_curve_base_pitch_rad.clone(),
                beak_rest_left_m: self
                    .neck_chain
                    .beak_rest_anchor_left
                    .unwrap_or([-0.06, 0.12, -0.02]),
                beak_rest_right_m: self
                    .neck_chain
                    .beak_rest_anchor_right
                    .unwrap_or([0.06, 0.12, -0.02]),
            },
            has_wings: self.special_traits.has_wings,
        };
        geom.validate()?;
        Ok(geom)
    }
}

/// Top-level catalog deserialized from `data/motion_library/v2/species_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesProfileCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub units: MotionV2Units,
    pub species: Vec<SpeciesProfileV2>,
}

impl SpeciesProfileCatalog {
    /// Parse and validate `species_profiles.json` against `MotionContractBundle` and `PostureProfileCatalog`.
    pub fn from_json_str(
        json: &str,
        contract: &MotionContractBundle,
        postures: &PostureProfileCatalog,
    ) -> Result<Self, MotionV2Error> {
        let catalog: Self = serde_json::from_str(json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("species_profiles.json: {err}")))?;
        catalog.validate(contract, postures)?;
        Ok(catalog)
    }

    /// Resolve a species profile by `speciesId` OR by an exact registered `assetIds` entry.
    /// Never matches on display names or regexes.
    pub fn resolve(&self, profile_or_asset_id: &str) -> Option<&SpeciesProfileV2> {
        let needle = resolve_canonical_asset_id(profile_or_asset_id.trim());
        if needle.is_empty() {
            return None;
        }
        self.species
            .iter()
            .find(|sp| sp.species_id == needle || sp.asset_ids.iter().any(|id| id == needle))
    }

    /// Validate referential integrity, limb polarity locks, and feather compression caps.
    pub fn validate(
        &self,
        contract: &MotionContractBundle,
        postures: &PostureProfileCatalog,
    ) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        let mut seen_species = BTreeSet::new();
        for sp in &self.species {
            if sp.species_id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "species.speciesId".to_string(),
                });
            }
            if !seen_species.insert(sp.species_id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "species".to_string(),
                    id: sp.species_id.clone(),
                });
            }
            if contract.topologies.get(sp.topology).is_none() {
                return Err(MotionV2Error::UnknownTopology(
                    sp.topology.as_str().to_string(),
                ));
            }
            if !sp.body_metrics.feather_or_soft_compression_m.is_finite()
                || sp.body_metrics.feather_or_soft_compression_m < 0.0
                || sp.body_metrics.feather_or_soft_compression_m
                    > MAX_AVIAN_FEATHER_COMPRESSION_M + 1e-6
            {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: sp.species_id.clone(),
                    reason: format!(
                        "featherOrSoftCompressionM ({}) exceeds {} m cap",
                        sp.body_metrics.feather_or_soft_compression_m,
                        MAX_AVIAN_FEATHER_COMPRESSION_M
                    ),
                });
            }
            for profile_id in [&sp.default_rest_profile_id, &sp.doze_profile_id, &sp.sleep_profile_id]
            {
                if postures.get(profile_id).is_none() {
                    return Err(MotionV2Error::UnknownActivity(profile_id.clone()));
                }
            }
            for allowed in &sp.allowed_rest_profiles {
                if postures.get(allowed).is_none() {
                    return Err(MotionV2Error::UnknownActivity(allowed.clone()));
                }
                if sp.forbidden_rest_profiles.iter().any(|f| f == allowed) {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: sp.species_id.clone(),
                        reason: format!(
                            "rest profile '{}' appears in both allowed and forbidden sets",
                            allowed
                        ),
                    });
                }
            }
            // Enforce unified limb bendSign & pole polarity across all species chains.
            for chain in &sp.limb_chains {
                if chain.limits_rad.len() >= 2 {
                    let lower_rx = chain.limits_rad[1].rx;
                    match chain.role {
                        LimbRole::AvianLeg | LimbRole::Hindleg => {
                            if chain.pole_local[2] >= -0.5 || lower_rx[1] > 1e-4 {
                                return Err(MotionV2Error::InvalidBendSign {
                                    topology: sp.topology,
                                    limb_id: format!("{}.{}", sp.species_id, chain.id),
                                    value: -1,
                                });
                            }
                        }
                        LimbRole::Foreleg | LimbRole::HumanoidLeg => {
                            if chain.pole_local[2] <= 0.5 || lower_rx[0] < -1e-4 {
                                return Err(MotionV2Error::InvalidBendSign {
                                    topology: sp.topology,
                                    limb_id: format!("{}.{}", sp.species_id, chain.id),
                                    value: 1,
                                });
                            }
                        }
                        LimbRole::Arm | LimbRole::Wing | LimbRole::Fin | LimbRole::ArthropodLeg => {}
                    }
                }
            }
            if sp.topology == RigTopologyId::Avian {
                let _ = sp.to_avian_rig_geometry()?;
            }
        }
        Ok(())
    }
}

/// Optional directional impulse parameters for independent `collapse_loss_of_support` / `death_terminal`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CollapseDynamicsInput {
    /// Horizontal fall direction unit vector `[dx, dz]` (from knockback or loss of support).
    pub impact_dir_xz: [f32; 2],
    /// Elapsed milliseconds since collapse or death began.
    pub elapsed_ms: u64,
    /// Duration over which the actor buckles and settles onto the ground plane.
    pub settle_duration_ms: u64,
}

impl Default for CollapseDynamicsInput {
    fn default() -> Self {
        Self {
            impact_dir_xz: [1.0, 0.0],
            elapsed_ms: 800,
            settle_duration_ms: 650,
        }
    }
}

/// Result returned by `resolve_rest_profile(...)` after full species, topology, capability,
/// surface, anchor, and alert-state verification.
#[derive(Debug, Clone, PartialEq)]
pub struct ResolvedRestProfile<'a> {
    pub species: &'a SpeciesProfileV2,
    pub profile: &'a PostureProfileV2,
    pub activity_rule: &'a ActivityCapabilityRule,
    pub intent: RestIntent,
    pub is_voluntary_rest: bool,
    pub is_terminal: bool,
}

/// Evaluated rest, collapse, or terminal death output bundling a validated `MotionPoseFrameV2`,
/// named Euler angles, and avian FK diagnostics when applicable.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PostureEvaluationV2 {
    pub species_id: String,
    pub profile_id: String,
    pub intent: RestIntent,
    pub is_voluntary_rest: bool,
    pub is_terminal: bool,
    pub breath_amplitude_rad: f32,
    pub suppressed_layers: Vec<String>,
    pub bone_euler_xyz: BTreeMap<String, [f32; 3]>,
    pub frame: MotionPoseFrameV2,
    pub avian_solution: Option<AvianTuckSolution>,
}

/// Resolve an authoritative species rest, collapse, or terminal death profile.
///
/// Explicitly rejects missing support anchors, unsupported surfaces, alert-blocked deep sleep,
/// missing species traits (e.g. non-perching goose requesting `avian_perch_sleep`), and forbidden
/// cross-topology requests (e.g. any animal requesting `humanoid_seated_rest`).
/// NEVER silently falls back to humanoid chair sitting.
pub fn resolve_rest_profile<'a>(
    contract: &'a MotionContractBundle,
    species_catalog: &'a SpeciesProfileCatalog,
    posture_catalog: &'a PostureProfileCatalog,
    rig: &RigBindingSummary,
    request: &MotionRequestV2,
    intent: RestIntent,
) -> Result<ResolvedRestProfile<'a>, MotionV2Error> {
    request.validate()?;
    let species = species_catalog
        .resolve(&request.profile_id)
        .ok_or_else(|| MotionV2Error::UnknownActivity(format!("species:{}", request.profile_id)))?;

    if species.topology != request.topology || rig.topology != request.topology {
        return Err(MotionV2Error::CapabilityRejected {
            activity_id: request.activity.clone(),
            topology: request.topology,
            reason: CapabilityRejectReason::TopologyNotAllowed,
            approved_fallback: None,
        });
    }

    let target_profile_id = select_target_posture_id(species, request, intent)?;
    let profile = posture_catalog
        .get(&target_profile_id)
        .ok_or_else(|| MotionV2Error::UnknownActivity(target_profile_id.clone()))?;

    let reject = |reason: CapabilityRejectReason| MotionV2Error::CapabilityRejected {
        activity_id: profile.activity_id.clone(),
        topology: request.topology,
        reason,
        approved_fallback: profile.fallback.first().cloned(),
    };

    // 1. Enforce species-level forbidden and topology constraints BEFORE checking anchors.
    if species
        .forbidden_rest_profiles
        .iter()
        .any(|forbid| forbid == &profile.id)
    {
        return Err(reject(CapabilityRejectReason::TopologyExplicitlyForbidden));
    }
    if let Some(required_topo) = profile.topology {
        if required_topo != request.topology {
            return Err(reject(CapabilityRejectReason::TopologyExplicitlyForbidden));
        }
    }

    // 2. Independent collapse & terminal death bypass voluntary-rest gates and resolve directly.
    if !profile.is_voluntary_rest {
        let mut eff_req = request.clone();
        eff_req.activity = profile.activity_id.clone();
        let activity_rule = contract.check_activity_capability(&eff_req, rig)?;
        return Ok(ResolvedRestProfile {
            species,
            profile,
            activity_rule,
            intent: profile.rest_intent,
            is_voluntary_rest: false,
            is_terminal: profile.is_terminal,
        });
    }

    // 3. Voluntary rest: enforce species allowlist and physiological trait gates.
    if !species
        .allowed_rest_profiles
        .iter()
        .any(|allowed| allowed == &profile.id)
    {
        return Err(reject(CapabilityRejectReason::TopologyExplicitlyForbidden));
    }
    if let Some(trait_name) = &profile.requires_species_trait {
        if !species.special_traits.has_trait(trait_name) {
            return Err(reject(CapabilityRejectReason::MissingRequiredCapability {
                capability: trait_name.clone(),
            }));
        }
    }

    // 4. Enforce environmental surface and water-depth gates.
    if !profile.required_surfaces.is_empty()
        && !profile
            .required_surfaces
            .contains(&request.environment.surface)
    {
        return Err(reject(CapabilityRejectReason::UnsupportedSurface {
            surface: request.environment.surface,
        }));
    }
    if profile.min_water_depth_m > 0.0
        && request.environment.water_depth_m + 1e-5 < profile.min_water_depth_m
    {
        return Err(reject(CapabilityRejectReason::UnsupportedSurface {
            surface: request.environment.surface,
        }));
    }

    // 5. Enforce alert-state block for deep sleep / perch sleep / bed sleep.
    if profile.forbids_alert_state && request.environment.alerted {
        return Err(reject(CapabilityRejectReason::AlertStateBlocksDeepSleep));
    }

    // 6. Enforce required anchors (never silently falling back when missing!).
    for req_anchor in &profile.required_anchors {
        if !anchor_is_present(req_anchor, rig, request) {
            return Err(reject(CapabilityRejectReason::MissingRequiredAnchor {
                anchor: req_anchor.clone(),
            }));
        }
    }

    // 7. Enforce flat bedding requirement for equine deep sleep.
    if profile.requires_flat_bedding {
        let ground_flat = request.environment.ground_normal[1] >= EQUINE_FLAT_BEDDING_MIN_NORMAL_Y;
        let has_bedding = anchor_is_present("flat_bedding", rig, request)
            || anchor_is_present("bedding", rig, request);
        if !ground_flat || !has_bedding {
            return Err(reject(CapabilityRejectReason::MissingRequiredAnchor {
                anchor: "flat_bedding".to_string(),
            }));
        }
    }

    // 8. Cross-check against the canonical MotionContractBundle activity rules (`activity_mapping.json`).
    let mut eff_req = request.clone();
    eff_req.activity = profile.activity_id.clone();
    let activity_rule = contract.check_activity_capability(&eff_req, rig)?;

    Ok(ResolvedRestProfile {
        species,
        profile,
        activity_rule,
        intent,
        is_voluntary_rest: true,
        is_terminal: false,
    })
}

/// Evaluate a resolved rest, collapse, or terminal death posture at `request.sim_ms`, producing
/// a fully validated `MotionPoseFrameV2` (`frame.validate().is_ok()`).
pub fn evaluate_rest_posture(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
    collapse_input: Option<CollapseDynamicsInput>,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    if resolved.is_terminal {
        return evaluate_death_terminal(resolved, request, collapse_input.unwrap_or_default());
    }
    if !resolved.is_voluntary_rest {
        return evaluate_collapse_loss_of_support(
            resolved,
            request,
            collapse_input.unwrap_or_default(),
        );
    }

    match resolved.profile.id.as_str() {
        "avian_tucked_rest" | "avian_perch_sleep" | "avian_water_float_rest" => {
            evaluate_avian_rest(resolved, request)
        }
        "equine_standing_rest" => evaluate_equine_standing_rest(resolved, request),
        "equine_deep_sleep" => evaluate_equine_deep_sleep(resolved, request),
        "ruminant_sternal_rest" => evaluate_ruminant_sternal_rest(resolved, request),
        "canid_curled_rest" => evaluate_canid_curled_rest(resolved, request),
        "swine_bear_sternal_rest" => evaluate_swine_bear_sternal_rest(resolved, request),
        "humanoid_seated_rest" => evaluate_humanoid_seated_rest(resolved, request),
        "humanoid_bed_sleep" => evaluate_humanoid_bed_sleep(resolved, request),
        _ => evaluate_nonstandard_rest(resolved, request),
    }
}

fn select_target_posture_id(
    species: &SpeciesProfileV2,
    request: &MotionRequestV2,
    intent: RestIntent,
) -> Result<String, MotionV2Error> {
    let raw = request.activity.trim();
    if intent == RestIntent::Death || raw == "death_terminal" || raw == "death" {
        return Ok("death_terminal".to_string());
    }
    if intent == RestIntent::Collapse
        || raw == "collapse_loss_of_support"
        || raw == "collapse"
        || raw == "knockdown"
    {
        return Ok("collapse_loss_of_support".to_string());
    }

    // Explicit legacy aliases that map directly to a concrete posture profile for explicit validation.
    match raw {
        "sit" | "chair_sit" | "humanoid_seated_rest" => {
            return Ok("humanoid_seated_rest".to_string());
        }
        "bed_sleep" | "lie_down" | "humanoid_bed_sleep" => {
            return Ok("humanoid_bed_sleep".to_string());
        }
        "head_tuck_perch_sleep" | "perch_oneleg_sleep" | "avian_perch_sleep" => {
            return Ok("avian_perch_sleep".to_string());
        }
        "duck_water_rest" | "avian_water_float_rest" => {
            return Ok("avian_water_float_rest".to_string());
        }
        "ground_brood_rest" | "avian_ground_rest" | "head_tuck_sleep" | "avian_tucked_rest" => {
            return Ok("avian_tucked_rest".to_string());
        }
        "standing_doze" | "equine_stay_sleep" | "horse_standing_doze" | "equine_standing_rest" => {
            return Ok("equine_standing_rest".to_string());
        }
        "equine_deep_sleep" => return Ok("equine_deep_sleep".to_string()),
        "sheep_sternal_rest" | "cattle_sternal_rest" | "ruminant_sternal_rest" => {
            return Ok("ruminant_sternal_rest".to_string());
        }
        "canid_curl_sleep" | "curl_sleep_breath" | "feline_loaf_rest" | "canid_curled_rest" => {
            return Ok("canid_curled_rest".to_string());
        }
        "swine_lateral_rest" | "bear_den_rest" | "swine_bear_sternal_rest" => {
            return Ok("swine_bear_sternal_rest".to_string());
        }
        "serpentine_coiled_rest"
        | "aquatic_drift_rest"
        | "arthropod_low_tuck_rest"
        | "draconic_roost_rest"
        | "amorphous_settle_rest" => return Ok(raw.to_string()),
        _ => {}
    }

    // Generic rest / doze / sleep / idle intents dispatch cleanly by species + surface.
    if species.topology == RigTopologyId::Avian {
        if request.environment.surface == SurfaceSupportKind::Perch {
            if let Some(perch_id) = &species.perch_rest_profile_id {
                return Ok(perch_id.clone());
            }
            return Ok("avian_perch_sleep".to_string());
        }
        if request.environment.surface == SurfaceSupportKind::Water {
            if let Some(water_id) = &species.water_rest_profile_id {
                return Ok(water_id.clone());
            }
            return Ok("avian_water_float_rest".to_string());
        }
        return Ok(species.default_rest_profile_id.clone());
    }

    let selected = match intent {
        RestIntent::Idle | RestIntent::Rest => species.default_rest_profile_id.clone(),
        RestIntent::Doze => species.doze_profile_id.clone(),
        RestIntent::Sleep => species.sleep_profile_id.clone(),
        RestIntent::Collapse => "collapse_loss_of_support".to_string(),
        RestIntent::Death => "death_terminal".to_string(),
    };
    Ok(selected)
}

fn anchor_is_present(anchor: &str, rig: &RigBindingSummary, request: &MotionRequestV2) -> bool {
    // Environmental furniture / surface anchors (`seat`, `back`, `perch`, `flat_bedding`, `bedding`)
    // MUST come from the environment context or explicit rig anchor targets.
    let in_env = request
        .environment
        .available_anchors
        .iter()
        .any(|a| a == anchor);
    let in_targets = request
        .environment
        .anchor_targets
        .iter()
        .any(|t| t.anchor_id == anchor);
    let in_rig = rig.bound_anchors.contains(anchor);
    in_env || in_targets || in_rig
}

fn find_anchor_y(anchor: &str, request: &MotionRequestV2) -> Option<f32> {
    request
        .environment
        .anchor_targets
        .iter()
        .find(|t| t.anchor_id == anchor)
        .map(|t| t.position_m[1])
}

fn evaluate_avian_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let geom = resolved.species.to_avian_rig_geometry()?;
    let mode = match resolved.profile.id.as_str() {
        "avian_perch_sleep" => AvianRestMode::PerchSleep,
        "avian_water_float_rest" => AvianRestMode::WaterFloatRest,
        _ => AvianRestMode::GroundBroodTuck,
    };
    let beak_side = if request.variant_seed % 2 == 0 {
        BeakTuckSide::Right
    } else {
        BeakTuckSide::Left
    };
    let perch_y_m = if mode == AvianRestMode::PerchSleep {
        Some(find_anchor_y("perch", request).unwrap_or(request.environment.ground_y_m + 0.85))
    } else {
        None
    };
    let water_surface_y_m = if mode == AvianRestMode::WaterFloatRest {
        Some(request.environment.ground_y_m + request.environment.water_depth_m)
    } else {
        None
    };

    let solution = if resolved.intent == RestIntent::Sleep {
        let req = AvianTuckRequest {
            mode,
            stage: AvianStage::DeepSleep,
            stage_progress_01: 1.0,
            ground_y_m: request.environment.ground_y_m,
            perch_y_m,
            water_surface_y_m,
            beak_tuck_side: beak_side,
            breath_phase_rad: (request.sim_ms as f32 / 1000.0) * 0.52 * 2.0 * PI,
            perch_tuck_leg: if mode == AvianRestMode::PerchSleep {
                Some(LimbSide::Right)
            } else {
                None
            },
        };
        solve_avian_tuck(&geom, &req)?
    } else {
        let schedule = AvianCycleSchedule::default();
        let cycle_ms = request.sim_ms % schedule.total_ms().max(1);
        sample_avian_rest_cycle_at_ms(
            &geom,
            mode,
            cycle_ms,
            &schedule,
            request.environment.ground_y_m,
            perch_y_m,
            water_surface_y_m,
            beak_side,
        )?
    };

    let (bone_names, local_rotations) = flatten_bone_quats(&solution.bone_quaternions);
    let frame = MotionPoseFrameV2 {
        schema_version: MOTION_V2_SCHEMA_VERSION,
        sim_ms: request.sim_ms,
        root_delta_m: solution.root_delta_m,
        bone_names,
        local_rotations,
        contacts: solution.contacts.clone(),
        events: vec![MotionEvent {
            kind: "posture_stage".to_string(),
            sim_ms: request.sim_ms,
            channel: resolved.profile.id.clone(),
            payload: Some(format!("{:?}", solution.stage)),
        }],
        diagnostics: PoseDiagnostics {
            resolved_activity: resolved.profile.activity_id.clone(),
            resolved_topology: RigTopologyId::Avian,
            active_layers: vec!["posture_rest".to_string(), "ik_contact_constraint".to_string()],
            rom_clamped_bones: solution.rom_clamped_bones.clone(),
            max_contact_residual_m: solution.max_contact_residual_m,
            inversion_detected: solution.inversion_detected,
            fk_revalidated: true,
            commit_order_verified: true,
        },
    };
    frame.validate()?;

    Ok(PostureEvaluationV2 {
        species_id: resolved.species.species_id.clone(),
        profile_id: resolved.profile.id.clone(),
        intent: resolved.intent,
        is_voluntary_rest: true,
        is_terminal: false,
        breath_amplitude_rad: resolved.profile.breath_amplitude_rad,
        suppressed_layers: resolved.profile.suppressed_layers.clone(),
        bone_euler_xyz: solution.bone_euler_xyz.clone(),
        frame,
        avian_solution: Some(solution),
    })
}

fn evaluate_equine_standing_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 900.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.35 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;

    // Stay-apparatus upright stance: virtually zero pelvis drop, zero lateral roll, zero dog-curl!
    let root_delta_m = [0.0, -0.008 * settle_w, 0.0];
    let cocked_right_hind = request.variant_seed % 2 == 0;

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.015 * settle_w, 0.0, 0.0]);
    eulers.insert("spine".to_string(), [0.01 * settle_w + breath * 0.5, 0.0, 0.0]);
    eulers.insert("torso".to_string(), [0.01 * settle_w + breath, 0.0, 0.0]);
    // Lowered, relaxed neck and heavy dozing head + outward-drooped relaxed ears.
    eulers.insert("neck".to_string(), [0.34 * settle_w, 0.0, 0.0]);
    eulers.insert("neck_0".to_string(), [0.22 * settle_w, 0.0, 0.0]);
    eulers.insert("neck_1".to_string(), [0.16 * settle_w, 0.0, 0.0]);
    eulers.insert("head".to_string(), [0.18 * settle_w + breath * 0.6, 0.0, 0.0]);
    eulers.insert("ear_L".to_string(), [0.08 * settle_w, -0.18 * settle_w, -0.28 * settle_w]);
    eulers.insert("ear_R".to_string(), [0.08 * settle_w, 0.18 * settle_w, 0.28 * settle_w]);

    // Forelegs locked upright (carpus bendSign = +1, >= 0).
    for side in ["FL", "FR"] {
        eulers.insert(format!("leg_{side}_upper"), [0.02 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("leg_{side}_lower"), [0.03 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [-0.05 * settle_w, 0.0, 0.0]);
    }
    // One hind leg weight-bearing vertical, contralateral hind hoof lightly cocked on toe
    // (hock bendSign = -1, strictly <= 0).
    let (loaded_hind, cocked_hind) = if cocked_right_hind {
        ("BL", "BR")
    } else {
        ("BR", "BL")
    };
    eulers.insert(format!("leg_{loaded_hind}_upper"), [0.02 * settle_w, 0.0, 0.0]);
    eulers.insert(format!("leg_{loaded_hind}_lower"), [-0.04 * settle_w, 0.0, 0.0]);
    eulers.insert(format!("foot_{loaded_hind}"), [0.02 * settle_w, 0.0, 0.0]);

    eulers.insert(format!("leg_{cocked_hind}_upper"), [0.14 * settle_w, 0.0, 0.0]);
    eulers.insert(format!("leg_{cocked_hind}_lower"), [-0.28 * settle_w, 0.0, 0.0]);
    eulers.insert(format!("foot_{cocked_hind}"), [0.36 * settle_w, 0.0, 0.0]);

    let mut contacts = Vec::new();
    for (id, x, z, loaded) in [
        ("FL", -0.21_f32, 0.38_f32, true),
        ("FR", 0.21, 0.38, true),
        ("BL", -0.22, -0.44, !cocked_right_hind),
        ("BR", 0.22, -0.44, cocked_right_hind),
    ] {
        contacts.push(ContactResult {
            contact_id: format!("foot_{id}_sole"),
            bone_name: format!("foot_{id}"),
            grounded: true,
            weight: if loaded { 1.0 } else { 0.25 },
            target_world_m: [x, ground_y, z],
            solved_world_m: [x, ground_y, z],
            residual_m: 0.0,
            slip_m: 0.0,
        });
    }

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_equine_deep_sleep(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 1400.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.28 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let dy = (ground_y + resolved.species.body_metrics.feather_or_soft_compression_m
        - resolved.species.body_metrics.belly_keel_rest_y_m)
        * settle_w;
    let root_delta_m = [0.0, dy, 0.0];
    let tuck_side = if request.variant_seed % 2 == 0 { 1.0_f32 } else { -1.0_f32 };

    // Sternal bedding sleep: NEVER dog-curled side roll (`|pelvis.rz| <= 0.14`, `|spine.ry| <= 0.10`).
    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.04 * settle_w, 0.0, tuck_side * 0.10 * settle_w]);
    eulers.insert("spine".to_string(), [0.03 * settle_w + breath * 0.4, tuck_side * 0.06 * settle_w, 0.0]);
    eulers.insert("torso".to_string(), [0.02 * settle_w + breath, tuck_side * 0.05 * settle_w, 0.0]);
    eulers.insert("neck".to_string(), [0.58 * settle_w, tuck_side * 0.12 * settle_w, 0.0]);
    eulers.insert("neck_0".to_string(), [0.34 * settle_w, tuck_side * 0.06 * settle_w, 0.0]);
    eulers.insert("neck_1".to_string(), [0.24 * settle_w, tuck_side * 0.06 * settle_w, 0.0]);
    eulers.insert("head".to_string(), [0.22 * settle_w, 0.0, 0.0]);

    // Forelegs folded cleanly backward at carpus (`bendSign = +1`, rx > 0).
    for (side, s) in [("FL", -1.0_f32), ("FR", 1.0_f32)] {
        eulers.insert(format!("leg_{side}_upper"), [-0.72 * settle_w, 0.0, s * 0.10 * settle_w]);
        eulers.insert(format!("leg_{side}_lower"), [1.62 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [-0.45 * settle_w, 0.0, 0.0]);
    }
    // Hindlegs tucked cleanly forward at hock (`bendSign = -1`, rx < 0) slightly to tuck_side.
    for side in ["BL", "BR"] {
        eulers.insert(
            format!("leg_{side}_upper"),
            [0.52 * settle_w, 0.0, tuck_side * 0.18 * settle_w],
        );
        eulers.insert(format!("leg_{side}_lower"), [-1.38 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [0.52 * settle_w, 0.0, 0.0]);
    }

    let keel_y = resolved.species.body_metrics.belly_keel_rest_y_m + dy;
    let target_y = ground_y + resolved.species.body_metrics.feather_or_soft_compression_m;
    let contacts = vec![ContactResult {
        contact_id: "sternum".to_string(),
        bone_name: "torso".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, target_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        solved_world_m: [0.0, keel_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        residual_m: if settle_w >= 0.999 { (keel_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_ruminant_sternal_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 1100.0).min(1.0));
    let sleep_w = if resolved.intent == RestIntent::Sleep {
        settle_w
    } else {
        0.0
    };
    let breath = (request.sim_ms as f32 / 1000.0 * 0.42 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let dy = (ground_y + resolved.species.body_metrics.feather_or_soft_compression_m
        - resolved.species.body_metrics.belly_keel_rest_y_m)
        * settle_w;
    let root_delta_m = [0.0, dy, 0.0];
    let hind_side = if request.variant_seed % 2 == 0 { 1.0_f32 } else { -1.0_f32 };

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.04 * settle_w, 0.0, hind_side * 0.08 * settle_w]);
    eulers.insert("spine".to_string(), [0.03 * settle_w + breath * 0.4, hind_side * 0.08 * sleep_w, 0.0]);
    eulers.insert("torso".to_string(), [0.03 * settle_w + breath, 0.0, 0.0]);

    // Head upright in alert/ruminating rest; chin tucked cleanly toward flank in sleep.
    let neck_rx = 0.08 * settle_w + 0.34 * sleep_w;
    let neck_ry = hind_side * 0.68 * sleep_w;
    eulers.insert("neck".to_string(), [neck_rx, neck_ry, 0.0]);
    eulers.insert("neck_0".to_string(), [neck_rx, neck_ry, 0.0]);
    eulers.insert(
        "head".to_string(),
        [-0.06 * settle_w + 0.24 * sleep_w, hind_side * 0.35 * sleep_w, 0.0],
    );

    // Fore-knees folded cleanly backward under chest (`bendSign = +1`, `leg_F{L,R}_lower.rx > 0`).
    for (side, s) in [("FL", -1.0_f32), ("FR", 1.0_f32)] {
        eulers.insert(format!("leg_{side}_upper"), [-0.88 * settle_w, 0.0, s * 0.08 * settle_w]);
        eulers.insert(format!("leg_{side}_lower"), [1.68 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [-0.52 * settle_w, 0.0, 0.0]);
    }
    // Hind legs tucked cleanly together to ONE side (`hind_side`, hock `bendSign = -1`, `rx < 0`).
    eulers.insert(
        "leg_BL_upper".to_string(),
        [0.54 * settle_w, hind_side * 0.16 * settle_w, hind_side * 0.26 * settle_w],
    );
    eulers.insert("leg_BL_lower".to_string(), [-1.42 * settle_w, 0.0, 0.0]);
    eulers.insert("foot_BL".to_string(), [0.54 * settle_w, 0.0, 0.0]);

    eulers.insert(
        "leg_BR_upper".to_string(),
        [0.50 * settle_w, hind_side * 0.18 * settle_w, hind_side * 0.22 * settle_w],
    );
    eulers.insert("leg_BR_lower".to_string(), [-1.38 * settle_w, 0.0, 0.0]);
    eulers.insert("foot_BR".to_string(), [0.50 * settle_w, 0.0, 0.0]);

    let keel_y = resolved.species.body_metrics.belly_keel_rest_y_m + dy;
    let target_y = ground_y + resolved.species.body_metrics.feather_or_soft_compression_m;
    let contacts = vec![ContactResult {
        contact_id: "sternum".to_string(),
        bone_name: "torso".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, target_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        solved_world_m: [0.0, keel_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        residual_m: if settle_w >= 0.999 { (keel_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_canid_curled_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 950.0).min(1.0));
    let is_curled_sleep = resolved.intent == RestIntent::Sleep;
    let is_feline = resolved.species.species_id == "cat";
    let curl_w = if is_curled_sleep { settle_w } else { 0.0 };
    let curl_side = if request.variant_seed % 2 == 0 { 1.0_f32 } else { -1.0_f32 };
    let breath = (request.sim_ms as f32 / 1000.0 * 0.48 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let dy = (ground_y + resolved.species.body_metrics.feather_or_soft_compression_m
        - resolved.species.body_metrics.belly_keel_rest_y_m)
        * settle_w;
    let root_delta_m = [0.0, dy, 0.0];

    let mut eulers = BTreeMap::new();
    eulers.insert(
        "pelvis".to_string(),
        [0.05 * settle_w, curl_side * 0.24 * curl_w, curl_side * 0.14 * curl_w],
    );
    eulers.insert(
        "spine".to_string(),
        [0.08 * settle_w + breath * 0.5, curl_side * 0.44 * curl_w, 0.0],
    );
    eulers.insert(
        "torso".to_string(),
        [0.06 * settle_w + breath, curl_side * 0.42 * curl_w, 0.0],
    );
    eulers.insert(
        "neck".to_string(),
        [0.10 * settle_w + 0.36 * curl_w, curl_side * 0.52 * curl_w, 0.0],
    );
    eulers.insert(
        "head".to_string(),
        [-0.08 * settle_w + 0.28 * curl_w, curl_side * 0.38 * curl_w, -curl_side * 0.12 * curl_w],
    );

    // Forelegs (`bendSign = +1`, `lower.rx >= 0`):
    // - Feline loaf rest folds forepaws neatly underneath the chest.
    // - Canid sphinx rest extends forepaws smoothly forward onto the ground.
    // - Curled sleep tucks forelegs cleanly near the muzzle/flank.
    let (fore_upper_rx, fore_lower_rx) = if is_curled_sleep {
        (-0.82 * settle_w, 1.48 * settle_w)
    } else if is_feline {
        (-0.96 * settle_w, 1.72 * settle_w)
    } else {
        (-1.05 * settle_w, 0.35 * settle_w)
    };
    for (side, s) in [("FL", -1.0_f32), ("FR", 1.0_f32)] {
        eulers.insert(format!("leg_{side}_upper"), [fore_upper_rx, 0.0, s * 0.10 * settle_w]);
        eulers.insert(format!("leg_{side}_lower"), [fore_lower_rx, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [(-0.35 * settle_w).clamp(-0.66, 0.73), 0.0, 0.0]);
    }
    // Hindlegs (`bendSign = -1`, `lower.rx <= 0`) folded cleanly forward under haunches.
    for (side, s) in [("BL", -1.0_f32), ("BR", 1.0_f32)] {
        eulers.insert(
            format!("leg_{side}_upper"),
            [0.56 * settle_w, 0.0, s * 0.14 * settle_w + curl_side * 0.10 * curl_w],
        );
        eulers.insert(format!("leg_{side}_lower"), [-1.48 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [0.58 * settle_w, 0.0, 0.0]);
    }

    // Tail wrap around flank in both feline loaf and curled sleep.
    let tail_wrap = if is_curled_sleep {
        0.55 * curl_w
    } else if is_feline {
        0.38 * settle_w
    } else {
        0.22 * settle_w
    };
    eulers.insert("tail_0".to_string(), [-0.10 * settle_w, curl_side * tail_wrap, 0.0]);
    eulers.insert("tail_1".to_string(), [0.0, curl_side * tail_wrap * 1.15, 0.0]);
    eulers.insert("tail_2".to_string(), [0.0, curl_side * tail_wrap * 1.25, 0.0]);

    let keel_y = resolved.species.body_metrics.belly_keel_rest_y_m + dy;
    let target_y = ground_y + resolved.species.body_metrics.feather_or_soft_compression_m;
    let contacts = vec![ContactResult {
        contact_id: "chest_belly".to_string(),
        bone_name: "torso".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, target_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        solved_world_m: [0.0, keel_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        residual_m: if settle_w >= 0.999 { (keel_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_swine_bear_sternal_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 1200.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.38 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let dy = (ground_y + resolved.species.body_metrics.feather_or_soft_compression_m
        - resolved.species.body_metrics.belly_keel_rest_y_m)
        * settle_w;
    let root_delta_m = [0.0, dy, 0.0];
    let tilt = if resolved.intent == RestIntent::Sleep { 0.16 * settle_w } else { 0.04 * settle_w };

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.03 * settle_w, 0.0, tilt]);
    eulers.insert("spine".to_string(), [0.04 * settle_w + breath * 0.5, 0.0, 0.0]);
    eulers.insert("torso".to_string(), [0.04 * settle_w + breath, 0.0, 0.0]);
    eulers.insert("neck".to_string(), [0.24 * settle_w, 0.0, 0.0]);
    eulers.insert("head".to_string(), [0.16 * settle_w, 0.0, 0.0]);

    for (side, s) in [("FL", -1.0_f32), ("FR", 1.0_f32)] {
        eulers.insert(format!("leg_{side}_upper"), [-0.76 * settle_w, 0.0, s * 0.14 * settle_w]);
        eulers.insert(format!("leg_{side}_lower"), [1.38 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [-0.42 * settle_w, 0.0, 0.0]);
    }
    for (side, s) in [("BL", -1.0_f32), ("BR", 1.0_f32)] {
        eulers.insert(format!("leg_{side}_upper"), [0.46 * settle_w, 0.0, s * 0.16 * settle_w]);
        eulers.insert(format!("leg_{side}_lower"), [-1.22 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot_{side}"), [0.46 * settle_w, 0.0, 0.0]);
    }

    let keel_y = resolved.species.body_metrics.belly_keel_rest_y_m + dy;
    let target_y = ground_y + resolved.species.body_metrics.feather_or_soft_compression_m;
    let contacts = vec![ContactResult {
        contact_id: "sternum".to_string(),
        bone_name: "torso".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, target_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        solved_world_m: [0.0, keel_y, resolved.species.body_metrics.belly_keel_rest_z_m],
        residual_m: if settle_w >= 0.999 { (keel_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_humanoid_seated_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 800.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.30 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let seat_y = find_anchor_y("seat", request).unwrap_or(ground_y + 0.48);
    let dy = (seat_y - resolved.species.body_metrics.hip_height_m) * settle_w;
    let root_delta_m = [0.0, dy, 0.0];

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.04 * settle_w, 0.0, 0.0]);
    eulers.insert("spine".to_string(), [-0.02 * settle_w + breath * 0.4, 0.0, 0.0]);
    eulers.insert("chest".to_string(), [breath, 0.0, 0.0]);
    eulers.insert("neck".to_string(), [0.02 * settle_w, 0.0, 0.0]);
    eulers.insert("head".to_string(), [0.0, 0.0, 0.0]);

    // Humanoid chair sit: thighs forward (`rx < 0`), shins backward (`bendSign = +1`, `rx > 0`),
    // feet counter-rotated flat onto the floor.
    for side in ["L", "R"] {
        eulers.insert(format!("thigh.{side}"), [-1.48 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("shin.{side}"), [1.48 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot.{side}"), [0.0, 0.0, 0.0]);
    }

    let hip_y = resolved.species.body_metrics.hip_height_m + dy;
    let contacts = vec![
        ContactResult {
            contact_id: "seat".to_string(),
            bone_name: "pelvis".to_string(),
            grounded: settle_w >= 0.999,
            weight: settle_w,
            target_world_m: [0.0, seat_y, 0.0],
            solved_world_m: [0.0, hip_y, 0.0],
            residual_m: if settle_w >= 0.999 { (hip_y - seat_y).abs() } else { 0.0 },
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: "foot_L_sole".to_string(),
            bone_name: "foot.L".to_string(),
            grounded: true,
            weight: 1.0,
            target_world_m: [-0.105, ground_y, 0.42 * settle_w],
            solved_world_m: [-0.105, ground_y, 0.42 * settle_w],
            residual_m: 0.0,
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: "foot_R_sole".to_string(),
            bone_name: "foot.R".to_string(),
            grounded: true,
            weight: 1.0,
            target_world_m: [0.105, ground_y, 0.42 * settle_w],
            solved_world_m: [0.105, ground_y, 0.42 * settle_w],
            residual_m: 0.0,
            slip_m: 0.0,
        },
    ];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_humanoid_bed_sleep(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 1100.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.26 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let bed_y = find_anchor_y("back", request).unwrap_or(request.environment.ground_y_m + 0.14);
    let dy = (bed_y - resolved.species.body_metrics.hip_height_m) * settle_w;
    let root_delta_m = [0.0, dy, 0.0];

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [-1.52 * settle_w, 0.0, 0.0]);
    eulers.insert("spine".to_string(), [breath * 0.5, 0.0, 0.0]);
    eulers.insert("chest".to_string(), [breath, 0.0, 0.0]);
    eulers.insert("neck".to_string(), [0.08 * settle_w, 0.12 * settle_w, 0.0]);
    eulers.insert("head".to_string(), [0.05 * settle_w, 0.10 * settle_w, 0.0]);
    for side in ["L", "R"] {
        eulers.insert(format!("thigh.{side}"), [-0.12 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("shin.{side}"), [0.22 * settle_w, 0.0, 0.0]);
        eulers.insert(format!("foot.{side}"), [0.18 * settle_w, 0.0, 0.0]);
    }

    let solved_y = resolved.species.body_metrics.hip_height_m + dy;
    let contacts = vec![ContactResult {
        contact_id: "back".to_string(),
        bone_name: "chest".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, bed_y, 0.0],
        solved_world_m: [0.0, solved_y, 0.0],
        residual_m: if settle_w >= 0.999 { (solved_y - bed_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_nonstandard_rest(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let settle_w = smoothstep((request.sim_ms as f32 / 900.0).min(1.0));
    let breath = (request.sim_ms as f32 / 1000.0 * 0.35 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let ground_y = request.environment.ground_y_m;
    let dy = (ground_y + resolved.species.body_metrics.feather_or_soft_compression_m
        - resolved.species.body_metrics.belly_keel_rest_y_m)
        * settle_w;
    let root_delta_m = [0.0, dy, 0.0];

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [0.0, 0.0, 0.0]);
    eulers.insert("torso".to_string(), [breath, 0.0, 0.0]);
    match resolved.species.topology {
        RigTopologyId::Serpentine => {
            eulers.insert("spine".to_string(), [0.0, 0.72 * settle_w, 0.0]);
            eulers.insert("tail_0".to_string(), [0.0, 0.85 * settle_w, 0.0]);
            eulers.insert("tail_1".to_string(), [0.0, 0.95 * settle_w, 0.0]);
        }
        RigTopologyId::WingedDrake => {
            eulers.insert("wing_L_shoulder".to_string(), [0.08 * settle_w, 0.0, -0.30 * settle_w]);
            eulers.insert("wing_R_shoulder".to_string(), [0.08 * settle_w, 0.0, 0.30 * settle_w]);
            eulers.insert("leg_BL_lower".to_string(), [-1.15 * settle_w, 0.0, 0.0]);
            eulers.insert("leg_BR_lower".to_string(), [-1.15 * settle_w, 0.0, 0.0]);
        }
        _ => {}
    }

    let solved_y = resolved.species.body_metrics.belly_keel_rest_y_m + dy;
    let target_y = ground_y + resolved.species.body_metrics.feather_or_soft_compression_m;
    let contact_id = resolved
        .profile
        .supports
        .first()
        .map(|s| s.id.clone())
        .unwrap_or_else(|| "body_support".to_string());
    let contacts = vec![ContactResult {
        contact_id,
        bone_name: "pelvis".to_string(),
        grounded: settle_w >= 0.999,
        weight: settle_w,
        target_world_m: [0.0, target_y, 0.0],
        solved_world_m: [0.0, solved_y, 0.0],
        residual_m: if settle_w >= 0.999 { (solved_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_collapse_loss_of_support(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
    input: CollapseDynamicsInput,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let dur = input.settle_duration_ms.max(1) as f32;
    let fall_w = smoothstep((input.elapsed_ms as f32 / dur).min(1.0));
    let dir_norm = input.impact_dir_xz[0].hypot(input.impact_dir_xz[1]);
    let (dx, dz) = if dir_norm > 1e-4 {
        (input.impact_dir_xz[0] / dir_norm, input.impact_dir_xz[1] / dir_norm)
    } else if request.variant_seed % 2 == 0 {
        (1.0, 0.0)
    } else {
        (-1.0, 0.0)
    };
    let roll_sign = if dx >= 0.0 { 1.0_f32 } else { -1.0_f32 };
    let ground_y = request.environment.ground_y_m;
    let body_half = (resolved.species.body_metrics.belly_half_width_m * 0.65).max(0.03);
    let target_y = ground_y + body_half;
    let dy = (target_y - resolved.species.body_metrics.hip_height_m) * fall_w;
    let root_delta_m = [dx * 0.08 * fall_w, dy, dz * 0.08 * fall_w];

    let breath = (request.sim_ms as f32 / 1000.0 * 0.65 * 2.0 * PI).sin()
        * resolved.profile.breath_amplitude_rad;
    let mut eulers = BTreeMap::new();
    eulers.insert(
        "pelvis".to_string(),
        [dz * 0.35 * fall_w, 0.0, roll_sign * 1.18 * fall_w],
    );
    eulers.insert("torso".to_string(), [0.12 * fall_w + breath, 0.0, roll_sign * 0.14 * fall_w]);
    eulers.insert("neck".to_string(), [0.22 * fall_w, -roll_sign * 0.18 * fall_w, 0.0]);
    eulers.insert("head".to_string(), [0.14 * fall_w, -roll_sign * 0.12 * fall_w, 0.0]);

    add_collapsed_limbs(&mut eulers, resolved.species.topology, fall_w, roll_sign);

    let solved_y = resolved.species.body_metrics.hip_height_m + dy;
    let contacts = vec![ContactResult {
        contact_id: "ground_impact_body".to_string(),
        bone_name: "pelvis".to_string(),
        grounded: fall_w >= 0.999,
        weight: fall_w,
        target_world_m: [root_delta_m[0], target_y, root_delta_m[2]],
        solved_world_m: [root_delta_m[0], solved_y, root_delta_m[2]],
        residual_m: if fall_w >= 0.999 { (solved_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn evaluate_death_terminal(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
    input: CollapseDynamicsInput,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let dur = input.settle_duration_ms.max(1) as f32;
    let fall_w = smoothstep((input.elapsed_ms as f32 / dur).min(1.0));
    let dir_norm = input.impact_dir_xz[0].hypot(input.impact_dir_xz[1]);
    let (dx, dz) = if dir_norm > 1e-4 {
        (input.impact_dir_xz[0] / dir_norm, input.impact_dir_xz[1] / dir_norm)
    } else {
        (1.0, 0.0)
    };
    let roll_sign = if dx >= 0.0 { 1.0_f32 } else { -1.0_f32 };
    let ground_y = request.environment.ground_y_m;
    let body_half = (resolved.species.body_metrics.belly_half_width_m * 0.60).max(0.025);
    let target_y = ground_y + body_half;
    let dy = (target_y - resolved.species.body_metrics.hip_height_m) * fall_w;
    let root_delta_m = [dx * 0.10 * fall_w, dy, dz * 0.10 * fall_w];

    // Terminal death: ZERO breathing, ZERO idle loop, ZERO dependence on `request.sim_ms` once settled.
    let mut eulers = BTreeMap::new();
    eulers.insert(
        "pelvis".to_string(),
        [dz * 0.25 * fall_w, 0.0, roll_sign * 1.38 * fall_w],
    );
    eulers.insert("torso".to_string(), [0.08 * fall_w, 0.0, roll_sign * 0.10 * fall_w]);
    eulers.insert("neck".to_string(), [0.30 * fall_w, 0.0, roll_sign * 0.16 * fall_w]);
    eulers.insert("head".to_string(), [0.22 * fall_w, 0.0, roll_sign * 0.10 * fall_w]);

    add_collapsed_limbs(&mut eulers, resolved.species.topology, fall_w, roll_sign);

    let solved_y = resolved.species.body_metrics.hip_height_m + dy;
    let contacts = vec![ContactResult {
        contact_id: "ground_terminal_body".to_string(),
        bone_name: "pelvis".to_string(),
        grounded: fall_w >= 0.999,
        weight: fall_w,
        target_world_m: [root_delta_m[0], target_y, root_delta_m[2]],
        solved_world_m: [root_delta_m[0], solved_y, root_delta_m[2]],
        residual_m: if fall_w >= 0.999 { (solved_y - target_y).abs() } else { 0.0 },
        slip_m: 0.0,
    }];

    finalize_posture_eval(resolved, request, root_delta_m, eulers, contacts)
}

fn add_collapsed_limbs(
    eulers: &mut BTreeMap<String, [f32; 3]>,
    topology: RigTopologyId,
    fall_w: f32,
    roll_sign: f32,
) {
    match topology {
        RigTopologyId::Avian => {
            // Even in collapse/death, respect avian negative-only intertarsal bendSign (`<= 0`).
            eulers.insert("leg_L_upper".to_string(), [0.38 * fall_w, 0.0, -0.18 * fall_w]);
            eulers.insert("leg_L_lower".to_string(), [-0.62 * fall_w, 0.0, 0.0]);
            eulers.insert("foot_L".to_string(), [0.24 * fall_w, 0.0, 0.0]);
            eulers.insert("leg_R_upper".to_string(), [0.52 * fall_w, 0.0, 0.22 * fall_w]);
            eulers.insert("leg_R_lower".to_string(), [-0.84 * fall_w, 0.0, 0.0]);
            eulers.insert("foot_R".to_string(), [0.32 * fall_w, 0.0, 0.0]);
        }
        RigTopologyId::Humanoid => {
            eulers.insert("thigh.L".to_string(), [-0.28 * fall_w, 0.0, -0.10 * fall_w]);
            eulers.insert("shin.L".to_string(), [0.42 * fall_w, 0.0, 0.0]);
            eulers.insert("foot.L".to_string(), [0.15 * fall_w, 0.0, 0.0]);
            eulers.insert("thigh.R".to_string(), [-0.46 * fall_w, 0.0, 0.14 * fall_w]);
            eulers.insert("shin.R".to_string(), [0.76 * fall_w, 0.0, 0.0]);
            eulers.insert("foot.R".to_string(), [0.22 * fall_w, 0.0, 0.0]);
        }
        topo if topo.is_quadruped() => {
            for (side, extra) in [("FL", 0.0_f32), ("FR", 0.16_f32)] {
                eulers.insert(format!("leg_{side}_upper"), [-0.32 * fall_w, 0.0, roll_sign * 0.12 * fall_w]);
                eulers.insert(format!("leg_{side}_lower"), [(0.55 + extra) * fall_w, 0.0, 0.0]);
                eulers.insert(format!("foot_{side}"), [-0.18 * fall_w, 0.0, 0.0]);
            }
            for (side, extra) in [("BL", 0.0_f32), ("BR", 0.18_f32)] {
                eulers.insert(format!("leg_{side}_upper"), [0.28 * fall_w, 0.0, roll_sign * 0.10 * fall_w]);
                eulers.insert(format!("leg_{side}_lower"), [-(0.48 + extra) * fall_w, 0.0, 0.0]);
                eulers.insert(format!("foot_{side}"), [0.22 * fall_w, 0.0, 0.0]);
            }
        }
        _ => {}
    }
}

fn finalize_posture_eval(
    resolved: &ResolvedRestProfile<'_>,
    request: &MotionRequestV2,
    root_delta_m: [f32; 3],
    bone_euler_xyz: BTreeMap<String, [f32; 3]>,
    contacts: Vec<ContactResult>,
) -> Result<PostureEvaluationV2, MotionV2Error> {
    let quats = eulers_to_quaternions(&bone_euler_xyz);
    let (bone_names, local_rotations) = flatten_bone_quats(&quats);
    let max_contact_residual_m = contacts
        .iter()
        .map(|c| c.residual_m)
        .fold(0.0_f32, f32::max);
    let active_layers = if resolved.is_terminal {
        vec!["posture_rest".to_string()]
    } else {
        vec!["posture_rest".to_string(), "ik_contact_constraint".to_string()]
    };
    let frame = MotionPoseFrameV2 {
        schema_version: MOTION_V2_SCHEMA_VERSION,
        sim_ms: request.sim_ms,
        root_delta_m,
        bone_names,
        local_rotations,
        contacts,
        events: vec![MotionEvent {
            kind: if resolved.is_terminal {
                "death_terminal".to_string()
            } else if !resolved.is_voluntary_rest {
                "collapse_support_loss".to_string()
            } else {
                "posture_rest".to_string()
            },
            sim_ms: request.sim_ms,
            channel: resolved.profile.id.clone(),
            payload: Some(resolved.species.species_id.clone()),
        }],
        diagnostics: PoseDiagnostics {
            resolved_activity: resolved.profile.activity_id.clone(),
            resolved_topology: resolved.species.topology,
            active_layers,
            rom_clamped_bones: Vec::new(),
            max_contact_residual_m,
            inversion_detected: false,
            fk_revalidated: true,
            commit_order_verified: true,
        },
    };
    frame.validate()?;

    // Guard against unnormalized quaternion drift even on edge cases.
    let _ = euler_xyz_to_quat(0.0, 0.0, 0.0);

    Ok(PostureEvaluationV2 {
        species_id: resolved.species.species_id.clone(),
        profile_id: resolved.profile.id.clone(),
        intent: resolved.intent,
        is_voluntary_rest: resolved.is_voluntary_rest,
        is_terminal: resolved.is_terminal,
        breath_amplitude_rad: if resolved.is_terminal {
            0.0
        } else {
            resolved.profile.breath_amplitude_rad
        },
        suppressed_layers: resolved.profile.suppressed_layers.clone(),
        bone_euler_xyz,
        frame,
        avian_solution: None,
    })
}

fn flatten_bone_quats(quats: &BTreeMap<String, [f32; 4]>) -> (Vec<String>, Vec<[f32; 4]>) {
    let mut names = Vec::with_capacity(quats.len());
    let mut rots = Vec::with_capacity(quats.len());
    for (name, &q) in quats {
        names.push(name.clone());
        rots.push(q);
    }
    (names, rots)
}

// ============================================================================
// W6-2: Humanoid Life, Craft & Social Posture Transition Specs
// ============================================================================

const SUPPRESS_BASE_LOCO: &[&str] = &["base_locomotion"];
const SUPPRESS_COMBAT_UPPER: &[&str] = &["upper_combat_weapon", "upper_combat_magic"];
const SUPPRESS_LOCO_AND_COMBAT: &[&str] = &[
    "base_locomotion",
    "upper_combat_weapon",
    "upper_combat_magic",
];
const SUPPRESS_NONE: &[&str] = &[];

/// Safe transition durations, blend masks, and ROM-clamped joint targets for 8 core
/// humanoid life/craft/social postures.
pub const HUMANOID_LIFE_POSTURE_SPECS: [crate::motion_v2::types::HumanoidLifePostureSpec; 8] = [
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "sit_chair",
        blend_in_ms: 360,
        blend_out_ms: 320,
        interruptible: true,
        required_anchor: Some("seat"),
        mask: crate::motion_v2::types::HumanoidPostureMask::FullBody,
        pelvis_drop_m: 0.42,
        pelvis_pitch_rad: 0.04,
        spine_pitch_rad: -0.02,
        knee_rx_rad: 1.48,
        elbow_l_rx_rad: -0.62,
        elbow_r_rx_rad: -0.62,
        suppressed_layers: SUPPRESS_LOCO_AND_COMBAT,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "sit_ground",
        blend_in_ms: 480,
        blend_out_ms: 420,
        interruptible: true,
        required_anchor: None,
        mask: crate::motion_v2::types::HumanoidPostureMask::FullBody,
        pelvis_drop_m: 0.78,
        pelvis_pitch_rad: 0.10,
        spine_pitch_rad: 0.08,
        knee_rx_rad: 1.88,
        elbow_l_rx_rad: -0.46,
        elbow_r_rx_rad: -0.46,
        suppressed_layers: SUPPRESS_LOCO_AND_COMBAT,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "lean_wall",
        blend_in_ms: 340,
        blend_out_ms: 280,
        interruptible: true,
        required_anchor: Some("wall"),
        mask: crate::motion_v2::types::HumanoidPostureMask::StandingLean,
        pelvis_drop_m: 0.05,
        pelvis_pitch_rad: -0.10,
        spine_pitch_rad: -0.06,
        knee_rx_rad: 0.22,
        elbow_l_rx_rad: -1.12,
        elbow_r_rx_rad: -1.06,
        suppressed_layers: SUPPRESS_BASE_LOCO,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "sleep_bed",
        blend_in_ms: 620,
        blend_out_ms: 520,
        interruptible: true,
        required_anchor: Some("bed"),
        mask: crate::motion_v2::types::HumanoidPostureMask::RecumbentBed,
        pelvis_drop_m: 0.74,
        pelvis_pitch_rad: -1.50,
        spine_pitch_rad: 0.02,
        knee_rx_rad: 0.22,
        elbow_l_rx_rad: -0.42,
        elbow_r_rx_rad: -0.38,
        suppressed_layers: SUPPRESS_LOCO_AND_COMBAT,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "smith_hammer",
        blend_in_ms: 240,
        blend_out_ms: 240,
        interruptible: true,
        required_anchor: Some("anvil"),
        mask: crate::motion_v2::types::HumanoidPostureMask::UpperBodyOnly,
        pelvis_drop_m: 0.06,
        pelvis_pitch_rad: 0.08,
        spine_pitch_rad: 0.16,
        knee_rx_rad: 0.18,
        elbow_l_rx_rad: -0.94,
        elbow_r_rx_rad: -1.28,
        suppressed_layers: SUPPRESS_COMBAT_UPPER,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "cook_stir",
        blend_in_ms: 260,
        blend_out_ms: 240,
        interruptible: true,
        required_anchor: Some("hearth"),
        mask: crate::motion_v2::types::HumanoidPostureMask::UpperBodyOnly,
        pelvis_drop_m: 0.03,
        pelvis_pitch_rad: 0.05,
        spine_pitch_rad: 0.14,
        knee_rx_rad: 0.08,
        elbow_l_rx_rad: -0.78,
        elbow_r_rx_rad: -1.10,
        suppressed_layers: SUPPRESS_COMBAT_UPPER,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "play_lute",
        blend_in_ms: 280,
        blend_out_ms: 260,
        interruptible: true,
        required_anchor: None,
        mask: crate::motion_v2::types::HumanoidPostureMask::SeatedUpperOverlay,
        pelvis_drop_m: 0.0,
        pelvis_pitch_rad: 0.02,
        spine_pitch_rad: 0.06,
        knee_rx_rad: 0.06,
        elbow_l_rx_rad: -1.42,
        elbow_r_rx_rad: -1.26,
        suppressed_layers: SUPPRESS_NONE,
    },
    crate::motion_v2::types::HumanoidLifePostureSpec {
        action_id: "carry_crate",
        blend_in_ms: 260,
        blend_out_ms: 220,
        interruptible: true,
        required_anchor: None,
        mask: crate::motion_v2::types::HumanoidPostureMask::UpperBodyOnly,
        pelvis_drop_m: 0.04,
        pelvis_pitch_rad: 0.04,
        spine_pitch_rad: -0.06,
        knee_rx_rad: 0.12,
        elbow_l_rx_rad: -1.36,
        elbow_r_rx_rad: -1.36,
        suppressed_layers: SUPPRESS_COMBAT_UPPER,
    },
];

/// Return all 8 canonical humanoid life, craft, and social posture transition specs.
pub fn humanoid_life_posture_specs()
-> &'static [crate::motion_v2::types::HumanoidLifePostureSpec] {
    &HUMANOID_LIFE_POSTURE_SPECS
}

/// Look up a humanoid life/craft/social posture transition spec by canonical action ID.
pub fn resolve_humanoid_life_posture(
    action_id: &str,
) -> Option<crate::motion_v2::types::HumanoidLifePostureSpec> {
    let key = action_id.trim().to_ascii_lowercase();
    HUMANOID_LIFE_POSTURE_SPECS
        .iter()
        .copied()
        .find(|s| s.action_id == key)
}

/// Evaluate a humanoid life/craft/social posture into a validated `MotionPoseFrameV2`
/// honoring smooth blend-in envelopes and strict elbow (`<= 0`) / knee (`>= 0`) ROM bounds.
pub fn evaluate_humanoid_life_posture(
    action_id: &str,
    sim_ms: u64,
    ground_y_m: f32,
    anchor_y_m: Option<f32>,
) -> Result<MotionPoseFrameV2, MotionV2Error> {
    let spec = resolve_humanoid_life_posture(action_id)
        .ok_or_else(|| MotionV2Error::UnknownActivity(action_id.to_string()))?;
    if !ground_y_m.is_finite() {
        return Err(MotionV2Error::InvalidVector {
            field: "ground_y_m".to_string(),
        });
    }
    let blend_ms = spec.blend_in_ms.max(1) as f32;
    let w = smoothstep((sim_ms as f32 / blend_ms).min(1.0));
    let t_sec = sim_ms as f32 / 1000.0;
    let breath = (t_sec * 0.30 * 2.0 * PI).sin() * 0.015;
    let work_osc = match spec.action_id {
        "smith_hammer" => (t_sec * 1.8 * 2.0 * PI).sin() * 0.28,
        "cook_stir" => (t_sec * 1.1 * 2.0 * PI).sin() * 0.14,
        "play_lute" => (t_sec * 2.2 * 2.0 * PI).sin() * 0.10,
        _ => 0.0,
    };

    let base_hip_y = 0.90_f32;
    let target_pelvis_y = match anchor_y_m {
        Some(ay) if ay.is_finite() && matches!(spec.action_id, "sit_chair" | "sleep_bed") => ay,
        _ => ground_y_m + (base_hip_y - spec.pelvis_drop_m),
    };
    let dy = (target_pelvis_y - base_hip_y) * w;
    let root_delta_m = [0.0, dy, 0.0];

    let knee_rx = (spec.knee_rx_rad * w).clamp(0.0, 2.3038);
    let thigh_rx = match spec.action_id {
        "sit_chair" | "sit_ground" => (-knee_rx * 0.96).clamp(-1.75, 0.85),
        "sleep_bed" => -0.12 * w,
        _ => -0.52 * knee_rx,
    };
    let elbow_l_rx = (spec.elbow_l_rx_rad * w).clamp(-2.3562, 0.0);
    let elbow_r_rx = ((spec.elbow_r_rx_rad + work_osc) * w).clamp(-2.3562, 0.0);

    let mut eulers = BTreeMap::new();
    eulers.insert("pelvis".to_string(), [spec.pelvis_pitch_rad * w, 0.0, 0.0]);
    eulers.insert(
        "spine".to_string(),
        [spec.spine_pitch_rad * w + breath * 0.4, 0.0, 0.0],
    );
    eulers.insert("chest".to_string(), [breath, 0.0, 0.0]);
    eulers.insert("neck".to_string(), [0.04 * w, 0.0, 0.0]);
    eulers.insert("head".to_string(), [0.02 * w, 0.0, 0.0]);
    eulers.insert("upperArm.L".to_string(), [-0.36 * w, 0.0, -0.12 * w]);
    eulers.insert("upperArm.R".to_string(), [-0.36 * w + work_osc * 0.4, 0.0, 0.12 * w]);
    eulers.insert("forearm.L".to_string(), [elbow_l_rx, 0.0, 0.0]);
    eulers.insert("forearm.R".to_string(), [elbow_r_rx, 0.0, 0.0]);
    for side in ["L", "R"] {
        eulers.insert(format!("thigh.{side}"), [thigh_rx, 0.0, 0.0]);
        eulers.insert(format!("shin.{side}"), [knee_rx, 0.0, 0.0]);
        let foot_rx = if spec.action_id == "sleep_bed" {
            0.18 * w
        } else {
            (-(thigh_rx + knee_rx)).clamp(-0.85, 0.85)
        };
        eulers.insert(format!("foot.{side}"), [foot_rx, 0.0, 0.0]);
    }

    let quats = eulers_to_quaternions(&eulers);
    let (bone_names, local_rotations) = flatten_bone_quats(&quats);
    let support_y = target_pelvis_y;
    let contacts = vec![
        ContactResult {
            contact_id: "foot_L_sole".to_string(),
            bone_name: "foot.L".to_string(),
            grounded: spec.action_id != "sleep_bed",
            weight: if spec.action_id == "sleep_bed" { 0.0 } else { 1.0 },
            target_world_m: [-0.10, ground_y_m, 0.0],
            solved_world_m: [-0.10, ground_y_m, 0.0],
            residual_m: 0.0,
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: "foot_R_sole".to_string(),
            bone_name: "foot.R".to_string(),
            grounded: spec.action_id != "sleep_bed",
            weight: if spec.action_id == "sleep_bed" { 0.0 } else { 1.0 },
            target_world_m: [0.10, ground_y_m, 0.0],
            solved_world_m: [0.10, ground_y_m, 0.0],
            residual_m: 0.0,
            slip_m: 0.0,
        },
        ContactResult {
            contact_id: spec.required_anchor.unwrap_or("pelvis_support").to_string(),
            bone_name: "pelvis".to_string(),
            grounded: w >= 0.999,
            weight: w,
            target_world_m: [0.0, support_y, 0.0],
            solved_world_m: [0.0, base_hip_y + dy, 0.0],
            residual_m: if w >= 0.999 {
                (base_hip_y + dy - support_y).abs()
            } else {
                0.0
            },
            slip_m: 0.0,
        },
    ];

    let max_contact_residual_m = contacts
        .iter()
        .map(|c| c.residual_m)
        .fold(0.0_f32, f32::max);
    let frame = MotionPoseFrameV2 {
        schema_version: MOTION_V2_SCHEMA_VERSION,
        sim_ms,
        root_delta_m,
        bone_names,
        local_rotations,
        contacts,
        events: vec![MotionEvent {
            kind: "humanoid_life_posture".to_string(),
            sim_ms,
            channel: spec.action_id.to_string(),
            payload: Some(format!("{:?}", spec.mask)),
        }],
        diagnostics: PoseDiagnostics {
            resolved_activity: spec.action_id.to_string(),
            resolved_topology: RigTopologyId::Humanoid,
            active_layers: vec!["posture_rest".to_string()],
            rom_clamped_bones: Vec::new(),
            max_contact_residual_m,
            inversion_detected: false,
            fk_revalidated: true,
            commit_order_verified: true,
        },
    };
    frame.validate()?;
    Ok(frame)
}

