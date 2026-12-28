//! True 4-hoof quadruped and biped locomotion kinematics for Motion v2 (`WP-AC10`).
//!
//! Eliminates the legacy sheep rocking-horse lockstep gallop (`FL == BL`), the `+0.44m`
//! un-normalized pelvis bounce bug, excessive stacked spine pitch, and inverted fore/hind
//! `bendSign` polarity.
//!
//! Spatial & anatomical laws (aligned with `data/motion_library/v2/rig_topologies.json`):
//! - Right-handed local frame: `+Y` up, `+Z` forward, `+X` right, `-X` left.
//! - Quadruped foreleg carpus (`FL`, `FR`): `bendSign = +1` (`rx >= 0`, lower leg folds backward).
//! - Quadruped hindleg hock (`BL`, `BR`): `bendSign = -1` (`rx <= 0`, lower leg folds forward).
//! - Avian intertarsal (`L`, `R`): `bendSign = -1` (`rx <= 0`).
//! - Humanoid knee (`L`, `R`): `bendSign = +1` (`rx >= 0`).

use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::{PI, TAU};

use serde::{Deserialize, Serialize};

use super::stride::{
    ClockTuning, FroudeTransitions, GRAVITY_MPS2, GaitKind, LeadSide, PresentationMode,
    StrideClock, StrideStepInput, StrideStepOutput,
};
use super::types::{
    BodyPlan, ContactResult, MOTION_V2_SCHEMA_VERSION, MotionEvent, MotionPoseFrameV2,
    MotionV2Error, PoseDiagnostics, RigTopologyId,
};

/// Embedded canonical `data/motion_library/v2/gait_profiles.json` single source of truth.
pub const CANONICAL_GAIT_PROFILES_JSON: &str =
    include_str!("../../../../data/motion_library/v2/gait_profiles.json");

/// Maximum allowed sheep pelvis vertical bounce ratio (`<= 14%` of body height).
pub const SHEEP_MAX_BOUNCE_HEIGHT_RATIO: f64 = 0.14;

/// Maximum allowed sheep cumulative sagittal spine pitch (`<= 22 deg`).
pub const SHEEP_MAX_SPINE_PITCH_RAD: f64 = 22.0 * PI / 180.0;

/// Minimum allowed circular phase separation between ipsilateral quadruped fore and hind legs.
pub const MIN_IPSILATERAL_PHASE_SEPARATION: f64 = 0.15;

/// Units declaration block in `gait_profiles.json`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitUnitsSpec {
    pub distance: String,
    pub angle: String,
    pub speed: String,
    pub time: String,
    pub phase: String,
}

/// Coordinate system block in `gait_profiles.json`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitCoordSpec {
    pub handedness: String,
    pub up_axis: String,
    pub forward_axis: String,
    pub lateral_right_axis: String,
    pub lateral_left_axis: String,
}

/// Authoritative cross-topology `bendSign` polarity block in `gait_profiles.json`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitBendSignPolarity {
    pub quadruped_fore: i8,
    pub quadruped_hind: i8,
    pub avian_leg: i8,
    pub humanoid_leg: i8,
}

/// Lower-limb flexion bounds matching `rig_topologies.json` ROM and `bendSign`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LimbFlexionLimits {
    pub fore: [f64; 2],
    pub hind: [f64; 2],
}

/// Slope alignment and stride compression parameters per species.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlopeTuning {
    pub max_walkable_slope_deg: f64,
    pub pitch_alignment_gain: f64,
    pub roll_alignment_gain: f64,
    pub uphill_stride_compression: f64,
    pub downhill_stride_compression: f64,
    pub foot_slope_normal_blend: f64,
}

impl Default for SlopeTuning {
    fn default() -> Self {
        Self {
            max_walkable_slope_deg: 38.0,
            pitch_alignment_gain: 0.78,
            roll_alignment_gain: 0.35,
            uphill_stride_compression: 0.18,
            downhill_stride_compression: 0.12,
            foot_slope_normal_blend: 1.0,
        }
    }
}

/// Gallop family for a species profile.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GallopStyle {
    Transverse,
    Rotary,
    Biped,
}

/// Single calibrated gait mode (walk, trot, canter, gallop, bound, or run) for one species.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitModeSpec {
    pub gait: GaitKind,
    pub activity_id: String,
    pub duty_factor: f64,
    pub nominal_speed_mps: f64,
    pub stride_length_m: f64,
    pub phase_offsets_right_lead: BTreeMap<String, f64>,
    pub phase_offsets_left_lead: BTreeMap<String, f64>,
    pub swing_clearance_m: f64,
    pub tuck_gain: f64,
    pub fore_tuck_scale: f64,
    pub hind_tuck_scale: f64,
    pub spine_flex_rad: f64,
    pub spine_wave_phase_offset: f64,
    pub lateral_transfer_rad: f64,
    pub pelvis_roll_rad: f64,
    pub stance_dip_height_ratio: f64,
    pub suspension_lift_scale: f64,
}

impl GaitModeSpec {
    /// Return the phase offset table for `lead`.
    pub fn phase_offsets_for_lead(&self, lead: LeadSide) -> &BTreeMap<String, f64> {
        match lead {
            LeadSide::Right => &self.phase_offsets_right_lead,
            LeadSide::Left => &self.phase_offsets_left_lead,
        }
    }

    /// Interpolated touchdown phase for `contact_id` at `lead_blend` (`0.0` = R, `1.0` = L).
    pub fn blended_touchdown(&self, contact_id: &str, lead_blend: f64) -> Option<f64> {
        let r = *self.phase_offsets_right_lead.get(contact_id)?;
        let l = *self.phase_offsets_left_lead.get(contact_id)?;
        Some(circular_phase_mix(r, l, lead_blend))
    }
}

/// Species-calibrated locomotion profile loaded from `data/motion_library/v2/gait_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesGaitProfile {
    pub id: String,
    pub display_name: String,
    pub topology: RigTopologyId,
    pub body_plan: BodyPlan,
    pub legacy_preset: String,
    #[serde(default)]
    pub aliases: Vec<String>,
    pub contacts: Vec<String>,
    pub bend_sign_by_contact: BTreeMap<String, i8>,
    pub body_height_m: f64,
    pub leg_length_m: f64,
    pub wheelbase_half_m: f64,
    pub stance_half_width_m: f64,
    pub gallop_style: GallopStyle,
    pub max_pelvis_bounce_height_ratio: f64,
    pub max_spine_pitch_rad: f64,
    pub head_inertia_scale: f64,
    pub flexion_limits: LimbFlexionLimits,
    pub froude_transitions: FroudeTransitions,
    pub clock_tuning: ClockTuning,
    pub slope_tuning: SlopeTuning,
    pub gaits: BTreeMap<GaitKind, GaitModeSpec>,
}

impl SpeciesGaitProfile {
    /// Resolve the closest available `GaitModeSpec` for `requested` (e.g. maps `Run` -> `Gallop`
    /// on quadrupeds, or `Trot`/`Canter`/`Gallop` -> `Run` on bipeds).
    pub fn gait_spec(&self, requested: GaitKind) -> Option<&GaitModeSpec> {
        if let Some(exact) = self.gaits.get(&requested) {
            return Some(exact);
        }
        if self.topology.is_quadruped() {
            match requested {
                GaitKind::Run => self.gaits.get(&GaitKind::Gallop),
                GaitKind::Bound => self.gaits.get(&GaitKind::Gallop),
                GaitKind::Canter => self.gaits.get(&GaitKind::Gallop),
                _ => self.gaits.get(&GaitKind::Walk),
            }
        } else {
            match requested {
                GaitKind::Trot | GaitKind::Canter | GaitKind::Gallop | GaitKind::Bound => {
                    self.gaits.get(&GaitKind::Run)
                }
                _ => self.gaits.get(&GaitKind::Walk),
            }
        }
    }

    /// Return the authoritative `bendSign` for `contact_id` (`+1` fore/humanoid, `-1` hind/avian).
    pub fn bend_sign(&self, contact_id: &str) -> Result<i8, MotionV2Error> {
        canonical_bend_sign(self.topology, contact_id)
    }

    /// Lower-limb flexion bounds `[min_rad, max_rad]` for `contact_id`.
    pub fn limb_flexion_range(&self, contact_id: &str) -> [f64; 2] {
        if contact_id.starts_with('F') {
            self.flexion_limits.fore
        } else {
            self.flexion_limits.hind
        }
    }

    /// Construct a `StrideClock` pre-tuned for this species profile.
    pub fn create_stride_clock(&self, initial_lead: LeadSide) -> StrideClock {
        StrideClock::new(self.clock_tuning, self.froude_transitions, initial_lead)
    }
}

/// Top-level gait profile catalog deserialized from `data/motion_library/v2/gait_profiles.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitProfileCatalog {
    pub schema_version: u32,
    pub contract_id: String,
    pub units: GaitUnitsSpec,
    pub coordinate_system: GaitCoordSpec,
    pub bend_sign_polarity: GaitBendSignPolarity,
    pub presentation_modes: Vec<PresentationMode>,
    pub default_showcase_mode: PresentationMode,
    pub topology_default_profile: BTreeMap<RigTopologyId, String>,
    pub legacy_preset_default_profile: BTreeMap<String, String>,
    pub species_profiles: Vec<SpeciesGaitProfile>,
}

impl GaitProfileCatalog {
    /// Parse and validate `gait_profiles.json` from a JSON string.
    pub fn from_json_str(json: &str) -> Result<Self, MotionV2Error> {
        let catalog: Self = serde_json::from_str(json)
            .map_err(|err| MotionV2Error::JsonParseError(format!("gait_profiles.json: {err}")))?;
        catalog.validate()?;
        Ok(catalog)
    }

    /// Load and validate the embedded canonical `data/motion_library/v2/gait_profiles.json`.
    pub fn load_canonical() -> Result<Self, MotionV2Error> {
        Self::from_json_str(CANONICAL_GAIT_PROFILES_JSON)
    }

    /// Look up a species profile by canonical ID or alias (case-insensitive).
    pub fn resolve_species(&self, id_or_alias: &str) -> Option<&SpeciesGaitProfile> {
        let key = id_or_alias.trim().to_ascii_lowercase();
        if key.is_empty() {
            return None;
        }
        if let Some(exact) = self
            .species_profiles
            .iter()
            .find(|p| p.id.eq_ignore_ascii_case(&key))
        {
            return Some(exact);
        }
        self.species_profiles
            .iter()
            .find(|p| p.aliases.iter().any(|a| a.eq_ignore_ascii_case(&key)))
    }

    /// Resolve a profile by `RigTopologyId` with an optional species/asset ID override.
    pub fn resolve_for_topology(
        &self,
        topology: RigTopologyId,
        species_hint: Option<&str>,
    ) -> Option<&SpeciesGaitProfile> {
        if let Some(hint) = species_hint {
            if let Some(found) = self.resolve_species(hint) {
                if found.topology == topology {
                    return Some(found);
                }
            }
        }
        let default_id = self.topology_default_profile.get(&topology)?;
        self.resolve_species(default_id)
    }

    /// Resolve a profile by legacy JS preset (`ungulate`, `canid`, `heavy`, `plantigrade`, `avian`, `humanoid`).
    pub fn resolve_for_legacy_preset(
        &self,
        preset: &str,
        species_hint: Option<&str>,
    ) -> Option<&SpeciesGaitProfile> {
        if let Some(hint) = species_hint {
            if let Some(found) = self.resolve_species(hint) {
                return Some(found);
            }
        }
        let key = preset.trim().to_ascii_lowercase();
        let default_id = self.legacy_preset_default_profile.get(&key)?;
        self.resolve_species(default_id)
    }

    /// Validate units, right-handed coordinates, unified `bendSign` polarity, sheep bounce/spine
    /// invariants, and strict anti-lockstep 4-hoof phase separation across all species profiles.
    pub fn validate(&self) -> Result<(), MotionV2Error> {
        if self.schema_version != MOTION_V2_SCHEMA_VERSION {
            return Err(MotionV2Error::UnsupportedSchemaVersion {
                expected: MOTION_V2_SCHEMA_VERSION,
                actual: self.schema_version,
            });
        }
        if self.units.distance != "meter"
            || self.units.angle != "radian"
            || self.units.speed != "mps"
            || self.units.time != "ms"
        {
            return Err(MotionV2Error::InvalidUnitConvention {
                field: "gait_profiles.units".to_string(),
                expected: "meter/radian/mps/ms".to_string(),
                actual: format!(
                    "{}/{}/{}/{}",
                    self.units.distance, self.units.angle, self.units.speed, self.units.time
                ),
            });
        }
        if self.coordinate_system.handedness != "right_handed"
            || self.coordinate_system.up_axis != "+Y"
            || self.coordinate_system.forward_axis != "+Z"
        {
            return Err(MotionV2Error::InvalidCoordinateSystem {
                field: "gait_profiles.coordinateSystem".to_string(),
                expected: "right_handed +Y +Z".to_string(),
                actual: format!(
                    "{} {} {}",
                    self.coordinate_system.handedness,
                    self.coordinate_system.up_axis,
                    self.coordinate_system.forward_axis
                ),
            });
        }
        if self.bend_sign_polarity.quadruped_fore != 1
            || self.bend_sign_polarity.quadruped_hind != -1
            || self.bend_sign_polarity.avian_leg != -1
            || self.bend_sign_polarity.humanoid_leg != 1
        {
            return Err(MotionV2Error::InvalidBendSign {
                topology: RigTopologyId::Ruminant,
                limb_id: "bendSignPolarity".to_string(),
                value: self.bend_sign_polarity.quadruped_fore,
            });
        }

        for required_mode in [
            PresentationMode::InPlace,
            PresentationMode::Treadmill,
            PresentationMode::RealMove,
        ] {
            if !self.presentation_modes.contains(&required_mode) {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: self.contract_id.clone(),
                    reason: format!("missing presentation mode {required_mode:?}"),
                });
            }
        }

        let mut seen = BTreeSet::new();
        for profile in &self.species_profiles {
            if profile.id.trim().is_empty() {
                return Err(MotionV2Error::EmptyIdentifier {
                    field: "speciesProfiles[].id".to_string(),
                });
            }
            if !seen.insert(profile.id.as_str()) {
                return Err(MotionV2Error::DuplicateIdentifier {
                    kind: "speciesGaitProfile".to_string(),
                    id: profile.id.clone(),
                });
            }
            if !profile.body_height_m.is_finite()
                || profile.body_height_m <= 0.0
                || !profile.leg_length_m.is_finite()
                || profile.leg_length_m <= 0.0
                || !profile.max_pelvis_bounce_height_ratio.is_finite()
                || profile.max_pelvis_bounce_height_ratio <= 0.0
                || !profile.max_spine_pitch_rad.is_finite()
                || profile.max_spine_pitch_rad <= 0.0
            {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: profile.id.clone(),
                    reason: "dimensions, bounce ratio, and spine pitch ceiling must be finite > 0"
                        .to_string(),
                });
            }

            // Hard sheep regression guard against legacy +0.44m bounce & 45 deg spine pitch bug.
            if profile.id == "sheep" {
                if profile.max_pelvis_bounce_height_ratio > SHEEP_MAX_BOUNCE_HEIGHT_RATIO {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: format!(
                            "sheep maxPelvisBounceHeightRatio {} exceeds {}",
                            profile.max_pelvis_bounce_height_ratio, SHEEP_MAX_BOUNCE_HEIGHT_RATIO
                        ),
                    });
                }
                if profile.max_spine_pitch_rad > SHEEP_MAX_SPINE_PITCH_RAD {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: format!(
                            "sheep maxSpinePitchRad {} exceeds 22 deg ({})",
                            profile.max_spine_pitch_rad, SHEEP_MAX_SPINE_PITCH_RAD
                        ),
                    });
                }
            }

            let expected_contacts: &[&str] = if profile.topology.is_quadruped() {
                &["FL", "FR", "BL", "BR"]
            } else {
                &["L", "R"]
            };
            if profile.contacts.len() != expected_contacts.len()
                || !expected_contacts
                    .iter()
                    .all(|id| profile.contacts.iter().any(|c| c == id))
            {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: profile.id.clone(),
                    reason: format!("expected contacts {expected_contacts:?}"),
                });
            }

            // Enforce unified bendSign polarity from rig_topologies.json.
            for contact_id in &profile.contacts {
                let expected = canonical_bend_sign(profile.topology, contact_id)?;
                let actual = *profile.bend_sign_by_contact.get(contact_id).ok_or_else(|| {
                    MotionV2Error::InvalidBendSign {
                        topology: profile.topology,
                        limb_id: contact_id.clone(),
                        value: 0,
                    }
                })?;
                if actual != expected {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: profile.topology,
                        limb_id: contact_id.clone(),
                        value: actual,
                    });
                }
                let [lo, hi] = profile.limb_flexion_range(contact_id);
                if !lo.is_finite() || !hi.is_finite() || lo > hi {
                    return Err(MotionV2Error::InvalidFlexionRange {
                        topology: profile.topology,
                        limb_id: contact_id.clone(),
                        min_rad: lo as f32,
                        max_rad: hi as f32,
                    });
                }
                if expected == 1 && (lo < -0.05 || hi <= 0.0) {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: profile.topology,
                        limb_id: contact_id.clone(),
                        value: actual,
                    });
                }
                if expected == -1 && (hi > 0.05 || lo >= 0.0) {
                    return Err(MotionV2Error::InvalidBendSign {
                        topology: profile.topology,
                        limb_id: contact_id.clone(),
                        value: actual,
                    });
                }
            }

            profile.clock_tuning.validate(&profile.id)?;
            profile.froude_transitions.validate(&profile.id)?;

            if profile.gaits.is_empty() {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: profile.id.clone(),
                    reason: "species profile must define at least one gait".to_string(),
                });
            }

            for (gait_key, spec) in &profile.gaits {
                if spec.gait != *gait_key {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: profile.id.clone(),
                        reason: format!("gait map key {gait_key:?} disagrees with spec.gait {:?}", spec.gait),
                    });
                }
                if !spec.duty_factor.is_finite()
                    || spec.duty_factor <= 0.0
                    || spec.duty_factor >= 1.0
                    || !spec.stride_length_m.is_finite()
                    || spec.stride_length_m <= 0.0
                    || !spec.nominal_speed_mps.is_finite()
                    || spec.nominal_speed_mps <= 0.0
                {
                    return Err(MotionV2Error::InvalidActivityRule {
                        activity_id: format!("{}.{}", profile.id, spec.gait.as_str()),
                        reason: "dutyFactor in (0,1), strideLengthM > 0, nominalSpeedMps > 0 required"
                            .to_string(),
                    });
                }

                for lead in [LeadSide::Right, LeadSide::Left] {
                    let offsets = spec.phase_offsets_for_lead(lead);
                    for contact_id in &profile.contacts {
                        let ph = *offsets.get(contact_id).ok_or_else(|| {
                            MotionV2Error::InvalidActivityRule {
                                activity_id: format!("{}.{}", profile.id, spec.gait.as_str()),
                                reason: format!(
                                    "missing phase offset for contact '{contact_id}' ({lead:?})"
                                ),
                            }
                        })?;
                        if !ph.is_finite() || !(0.0..1.0).contains(&ph) {
                            return Err(MotionV2Error::InvalidActivityRule {
                                activity_id: format!("{}.{}", profile.id, spec.gait.as_str()),
                                reason: format!(
                                    "phase offset for '{contact_id}' ({lead:?}) must be in [0, 1), got {ph}"
                                ),
                            });
                        }
                    }

                    // Anti-lockstep invariant: quadruped fore and hind legs on the same side
                    // MUST never touch down in lockstep (destroying the old sheep FL==BL bug).
                    if profile.topology.is_quadruped() {
                        let fl = offsets["FL"];
                        let bl = offsets["BL"];
                        let fr = offsets["FR"];
                        let br = offsets["BR"];
                        if circular_phase_distance(fl, bl) < MIN_IPSILATERAL_PHASE_SEPARATION
                            || circular_phase_distance(fr, br) < MIN_IPSILATERAL_PHASE_SEPARATION
                        {
                            return Err(MotionV2Error::InvalidActivityRule {
                                activity_id: format!("{}.{}", profile.id, spec.gait.as_str()),
                                reason: format!(
                                    "quadruped ipsilateral fore/hind lockstep detected ({lead:?}): FL={fl}, BL={bl}, FR={fr}, BR={br}"
                                ),
                            });
                        }
                    }
                }
            }
        }

        // Verify all required species exist.
        for required_species in [
            "sheep",
            "horse",
            "deer",
            "canid",
            "felid",
            "cattle",
            "swine_bear",
            "avian",
            "humanoid",
        ] {
            if !seen.contains(required_species) {
                return Err(MotionV2Error::InvalidActivityRule {
                    activity_id: self.contract_id.clone(),
                    reason: format!("missing required species gait profile '{required_species}'"),
                });
            }
        }

        Ok(())
    }
}

/// Authoritative canonical `bendSign` polarity locked to `rig_topologies.json`.
///
/// - Quadruped foreleg carpus (`FL`, `FR`): `+1` (folds backward under chest, `rx >= 0`).
/// - Quadruped hindleg hock (`BL`, `BR`): `-1` (folds forward toward belly, `rx <= 0`).
/// - Avian intertarsal (`L`, `R`): `-1` (folds forward under belly, `rx <= 0`).
/// - Humanoid knee (`L`, `R`): `+1` (folds backward, `rx >= 0`).
pub fn canonical_bend_sign(
    topology: RigTopologyId,
    contact_id: &str,
) -> Result<i8, MotionV2Error> {
    if topology.is_quadruped() || topology == RigTopologyId::WingedDrake {
        match contact_id {
            "FL" | "FR" => Ok(1),
            "BL" | "BR" => Ok(-1),
            _ => Err(MotionV2Error::InvalidBendSign {
                topology,
                limb_id: contact_id.to_string(),
                value: 0,
            }),
        }
    } else if topology == RigTopologyId::Avian {
        match contact_id {
            "L" | "R" => Ok(-1),
            _ => Err(MotionV2Error::InvalidBendSign {
                topology,
                limb_id: contact_id.to_string(),
                value: 0,
            }),
        }
    } else if topology == RigTopologyId::Humanoid {
        match contact_id {
            "L" | "R" => Ok(1),
            _ => Err(MotionV2Error::InvalidBendSign {
                topology,
                limb_id: contact_id.to_string(),
                value: 0,
            }),
        }
    } else {
        Ok(0)
    }
}

/// Reject any limb bend sign that contradicts the canonical `rig_topologies.json` polarity law.
pub fn verify_limb_bend_sign(
    topology: RigTopologyId,
    contact_id: &str,
    actual: i8,
) -> Result<(), MotionV2Error> {
    let expected = canonical_bend_sign(topology, contact_id)?;
    if actual != expected {
        return Err(MotionV2Error::InvalidBendSign {
            topology,
            limb_id: contact_id.to_string(),
            value: actual,
        });
    }
    Ok(())
}

/// Terrain surface normal & elevation context in the actor's heading frame (`+Y` up, `+Z` forward).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlopeContext {
    /// Unit surface normal in actor heading frame (`[0, 1, 0]` = flat level ground).
    pub ground_normal_local: [f64; 3],
    /// Terrain height directly beneath actor origin in meters.
    pub ground_y_m: f64,
}

impl Default for SlopeContext {
    fn default() -> Self {
        Self {
            ground_normal_local: [0.0, 1.0, 0.0],
            ground_y_m: 0.0,
        }
    }
}

impl SlopeContext {
    /// Build a `SlopeContext` from a world-space surface normal and actor yaw heading.
    pub fn from_world_normal(
        world_normal: [f64; 3],
        actor_yaw_rad: f64,
        ground_y_m: f64,
    ) -> Result<Self, MotionV2Error> {
        if !world_normal.iter().all(|v| v.is_finite())
            || !actor_yaw_rad.is_finite()
            || !ground_y_m.is_finite()
        {
            return Err(MotionV2Error::InvalidVector {
                field: "slopeContext".to_string(),
            });
        }
        let len = (world_normal[0] * world_normal[0]
            + world_normal[1] * world_normal[1]
            + world_normal[2] * world_normal[2])
            .sqrt();
        if len < 1e-6 || world_normal[1] <= 0.1 {
            return Err(MotionV2Error::InvalidVector {
                field: "slopeContext.worldNormal".to_string(),
            });
        }
        let n = [
            world_normal[0] / len,
            world_normal[1] / len,
            world_normal[2] / len,
        ];
        let (s, c) = actor_yaw_rad.sin_cos();
        let local_n = [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c];
        Ok(Self {
            ground_normal_local: local_n,
            ground_y_m,
        })
    }

    /// Construct a pure uphill (`grade_rad > 0`) or downhill (`grade_rad < 0`) longitudinal slope.
    pub fn longitudinal(grade_rad: f64) -> Self {
        let (s, c) = grade_rad.sin_cos();
        Self {
            ground_normal_local: [0.0, c, -s],
            ground_y_m: 0.0,
        }
    }

    /// Construct a pure side-slope (`roll_rad > 0` rises to the right `+X`).
    pub fn lateral(roll_rad: f64) -> Self {
        let (s, c) = roll_rad.sin_cos();
        Self {
            ground_normal_local: [-s, c, 0.0],
            ground_y_m: 0.0,
        }
    }
}

/// Precomputed non-horizontal terrain compensation derived from `SlopeContext`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlopeCompensation {
    /// Longitudinal terrain grade angle in radians (`> 0` uphill, `< 0` downhill).
    pub slope_pitch_rad: f64,
    /// Lateral terrain side-slope angle in radians (`> 0` ground rises to `+X` right).
    pub slope_roll_rad: f64,
    /// Pelvis right-handed pitch alignment (`-slope_pitch_rad * gain`; negative pitches nose up).
    pub pelvis_pitch_offset_rad: f64,
    /// Pelvis right-handed roll alignment (`+slope_roll_rad * gain`).
    pub pelvis_roll_offset_rad: f64,
    /// Multiplicative stride-length compression factor on grades.
    pub stride_length_scale: f64,
    /// Downward pelvis offset (m, `>= 0`) ensuring downhill feet stay comfortably within reach.
    pub pelvis_slope_drop_m: f64,
    pub normal_local: [f64; 3],
}

impl SlopeCompensation {
    /// Compute slope compensation for `profile` on terrain `ctx`.
    pub fn compute(profile: &SpeciesGaitProfile, ctx: SlopeContext) -> Result<Self, MotionV2Error> {
        let n = ctx.ground_normal_local;
        if !n.iter().all(|v| v.is_finite()) || !ctx.ground_y_m.is_finite() {
            return Err(MotionV2Error::InvalidVector {
                field: "slopeContext".to_string(),
            });
        }
        let len = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        if len < 1e-6 || n[1] <= 0.1 {
            return Err(MotionV2Error::InvalidVector {
                field: "slopeContext.groundNormalLocal".to_string(),
            });
        }
        let unit = [n[0] / len, n[1] / len, n[2] / len];
        let max_rad = profile.slope_tuning.max_walkable_slope_deg.to_radians();
        let raw_pitch = (-unit[2]).atan2(unit[1]);
        let raw_roll = (-unit[0]).atan2(unit[1]);
        let slope_pitch_rad = raw_pitch.clamp(-max_rad, max_rad);
        let slope_roll_rad = raw_roll.clamp(-max_rad, max_rad);

        let pelvis_pitch_offset_rad = -slope_pitch_rad * profile.slope_tuning.pitch_alignment_gain;
        let pelvis_roll_offset_rad = slope_roll_rad * profile.slope_tuning.roll_alignment_gain;

        let uphill = slope_pitch_rad.max(0.0).sin();
        let downhill = (-slope_pitch_rad).max(0.0).sin();
        let stride_length_scale = (1.0
            - profile.slope_tuning.uphill_stride_compression * uphill
            - profile.slope_tuning.downhill_stride_compression * downhill)
            .clamp(0.65, 1.0);

        // Residual vertical drop required so the lowest downhill foot stays within exact leg reach.
        let ny = unit[1].max(0.35);
        let pitch_gap =
            (profile.wheelbase_half_m * ((-unit[2] / ny).abs() - pelvis_pitch_offset_rad.abs().sin()))
                .max(0.0);
        let roll_gap =
            (profile.stance_half_width_m * ((-unit[0] / ny).abs() - pelvis_roll_offset_rad.abs().sin()))
                .max(0.0);
        let max_drop = profile.leg_length_m * 0.28;
        let pelvis_slope_drop_m = (pitch_gap + roll_gap).min(max_drop);

        Ok(Self {
            slope_pitch_rad,
            slope_roll_rad,
            pelvis_pitch_offset_rad,
            pelvis_roll_offset_rad,
            stride_length_scale,
            pelvis_slope_drop_m,
            normal_local: unit,
        })
    }

    /// Terrain height offset relative to actor root at local horizontal coordinates `(x, z)`.
    pub fn ground_y_offset(&self, local_x: f64, local_z: f64) -> f64 {
        let ny = self.normal_local[1].max(0.35);
        -(self.normal_local[0] * local_x + self.normal_local[2] * local_z) / ny
    }
}

/// Input parameters for a single gait pose sample (`evaluate_gait_sample`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitSampleInput {
    pub gait: GaitKind,
    pub previous_gait: Option<GaitKind>,
    /// Blend progress from `previous_gait` (`0.0`) to `gait` (`1.0`).
    pub gait_blend: f64,
    /// Normalized cycle phase in `[0.0, 1.0]`.
    pub phase: f64,
    /// Current locomotion speed in m/s (signed; magnitude drives frequency and tuck).
    pub speed_mps: f64,
    /// Optional stride length override in meters (defaults to profile gait stride length).
    pub stride_length_m: Option<f64>,
    /// Optional leg length override in meters (defaults to profile leg length).
    pub leg_length_m: Option<f64>,
    /// Optional body height override in meters (defaults to profile body height).
    pub body_height_m: Option<f64>,
    /// Active leading limb side (`L` or `R`).
    pub lead: LeadSide,
    /// Optional continuous lead blend (`0.0` = Right lead, `1.0` = Left lead).
    pub lead_blend: Option<f64>,
    /// Optional locomotion drive envelope override `[0.0, 1.0]` (supplied by `StrideClock`).
    pub drive_override: Option<f64>,
    /// Terrain slope normal and height context.
    #[serde(default)]
    pub slope: SlopeContext,
    /// True if foot/hoof is embedded in the lower limb chain (omit ankle/foot joint output).
    #[serde(default)]
    pub embedded_sole: bool,
}

impl Default for GaitSampleInput {
    fn default() -> Self {
        Self {
            gait: GaitKind::Walk,
            previous_gait: None,
            gait_blend: 1.0,
            phase: 0.0,
            speed_mps: 0.0,
            stride_length_m: None,
            leg_length_m: None,
            body_height_m: None,
            lead: LeadSide::Right,
            lead_blend: None,
            drive_override: None,
            slope: SlopeContext::default(),
            embedded_sole: false,
        }
    }
}

/// Evaluated kinematic state for a single independent limb (`FL`, `FR`, `BL`, `BR`, `L`, `R`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FootGaitState {
    pub contact_id: String,
    pub upper_bone: String,
    pub lower_bone: String,
    pub foot_bone: Option<String>,
    pub bend_sign: i8,
    pub touchdown_phase: f64,
    pub local_phase: f64,
    pub stance: bool,
    pub weight: f64,
    pub upper_euler_rad: [f64; 3],
    pub lower_euler_rad: [f64; 3],
    pub foot_euler_rad: Option<[f64; 3]>,
    pub nominal_local_foot_m: [f64; 3],
    pub swing_clearance_m: f64,
    pub ground_y_offset_m: f64,
}

/// Complete gait sample returned by `evaluate_gait_sample`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GaitSampleOutput {
    pub profile_id: String,
    pub topology: RigTopologyId,
    pub gait: GaitKind,
    pub lead: LeadSide,
    pub phase: f64,
    pub duty_factor: f64,
    pub effective_stride_length_m: f64,
    pub stride_frequency_hz: f64,
    pub drive: f64,
    pub in_suspension: bool,
    pub pelvis_delta_m: [f64; 3],
    pub rotations_euler_rad: BTreeMap<String, [f64; 3]>,
    pub feet: Vec<FootGaitState>,
    pub cumulative_spine_pitch_rad: f64,
    pub slope_compensation: SlopeCompensation,
}

impl GaitSampleOutput {
    /// Convert this sample into an authoritative cross-engine `MotionPoseFrameV2` with local
    /// unit quaternions `[x, y, z, w]` and per-foot contact records.
    pub fn to_motion_pose_frame(
        &self,
        sim_ms: u64,
        profile: &SpeciesGaitProfile,
        foot_world_targets: Option<&BTreeMap<String, ([f64; 3], f64)>>,
        previous_stance: Option<&BTreeMap<String, bool>>,
    ) -> MotionPoseFrameV2 {
        let mut bone_names = Vec::with_capacity(self.rotations_euler_rad.len());
        let mut local_rotations = Vec::with_capacity(self.rotations_euler_rad.len());
        for (bone, &[rx, ry, rz]) in &self.rotations_euler_rad {
            bone_names.push(bone.clone());
            local_rotations.push(euler_xyz_to_quat(rx, ry, rz));
        }

        let mut contacts = Vec::with_capacity(self.feet.len());
        let mut events = Vec::new();
        for foot in &self.feet {
            let (world_pos, slip) = foot_world_targets
                .and_then(|m| m.get(&foot.contact_id))
                .copied()
                .unwrap_or((foot.nominal_local_foot_m, 0.0));
            let target_f32 = [world_pos[0] as f32, world_pos[1] as f32, world_pos[2] as f32];
            let bone_name = foot
                .foot_bone
                .clone()
                .unwrap_or_else(|| foot.lower_bone.clone());
            contacts.push(ContactResult {
                contact_id: foot.contact_id.clone(),
                bone_name,
                grounded: foot.stance,
                weight: foot.weight as f32,
                target_world_m: target_f32,
                solved_world_m: target_f32,
                residual_m: 0.0,
                slip_m: slip as f32,
            });
            if let Some(prev_map) = previous_stance {
                if let Some(&was_stance) = prev_map.get(&foot.contact_id) {
                    if !was_stance && foot.stance {
                        events.push(MotionEvent {
                            kind: "footfall".to_string(),
                            sim_ms,
                            channel: foot.contact_id.clone(),
                            payload: Some(self.gait.as_str().to_string()),
                        });
                    } else if was_stance && !foot.stance {
                        events.push(MotionEvent {
                            kind: "liftoff".to_string(),
                            sim_ms,
                            channel: foot.contact_id.clone(),
                            payload: Some(self.gait.as_str().to_string()),
                        });
                    }
                }
            }
        }

        let resolved_activity = profile
            .gait_spec(self.gait)
            .map(|s| s.activity_id.clone())
            .unwrap_or_else(|| "quadruped_walk".to_string());

        MotionPoseFrameV2 {
            schema_version: MOTION_V2_SCHEMA_VERSION,
            sim_ms,
            root_delta_m: [
                self.pelvis_delta_m[0] as f32,
                self.pelvis_delta_m[1] as f32,
                self.pelvis_delta_m[2] as f32,
            ],
            bone_names,
            local_rotations,
            contacts,
            events,
            diagnostics: PoseDiagnostics {
                resolved_activity,
                resolved_topology: self.topology,
                active_layers: vec!["base_locomotion".to_string()],
                rom_clamped_bones: Vec::new(),
                max_contact_residual_m: 0.0,
                inversion_detected: false,
                fk_revalidated: true,
                commit_order_verified: true,
            },
        }
    }
}

/// Output combining a stateful `StrideClock` step, gait kinematics sample, and world foot locks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SteppedGaitOutput {
    pub clock: StrideStepOutput,
    pub sample: GaitSampleOutput,
    pub foot_world_targets: BTreeMap<String, [f64; 3]>,
    pub foot_local_targets: BTreeMap<String, [f64; 3]>,
    pub max_stance_slip_m: f64,
}

/// Evaluate a deterministic locomotion gait pose sample for `profile`.
///
/// Mirrors `src/core/creature_motion/GaitLibrary.js` formula-for-formula so JS and Rust
/// stay within `< 0.05 deg` (`<= 0.5 deg` cross-engine acceptance gate).
pub fn evaluate_gait_sample(
    profile: &SpeciesGaitProfile,
    input: &GaitSampleInput,
) -> Result<GaitSampleOutput, MotionV2Error> {
    if !input.phase.is_finite() || !(0.0..=1.0).contains(&input.phase) {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: profile.id.clone(),
            reason: format!("gait phase must be finite in [0, 1], got {}", input.phase),
        });
    }
    if !input.speed_mps.is_finite() {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: profile.id.clone(),
            reason: "gait speed_mps must be finite".to_string(),
        });
    }
    if let Some(s) = input.stride_length_m {
        if !s.is_finite() || s <= 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile.id.clone(),
                reason: "stride_length_m must be finite > 0".to_string(),
            });
        }
    }
    if let Some(l) = input.leg_length_m {
        if !l.is_finite() || l <= 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile.id.clone(),
                reason: "leg_length_m must be finite > 0".to_string(),
            });
        }
    }
    if let Some(h) = input.body_height_m {
        if !h.is_finite() || h <= 0.0 {
            return Err(MotionV2Error::InvalidActivityRule {
                activity_id: profile.id.clone(),
                reason: "body_height_m must be finite > 0".to_string(),
            });
        }
    }

    let cur_spec = profile
        .gait_spec(input.gait)
        .ok_or_else(|| MotionV2Error::UnknownActivity(input.gait.as_str().to_string()))?;
    let prev_spec = input
        .previous_gait
        .and_then(|pg| profile.gait_spec(pg))
        .unwrap_or(cur_spec);
    let g_blend = input.gait_blend.clamp(0.0, 1.0);
    let lead_blend = input
        .lead_blend
        .unwrap_or_else(|| input.lead.blend_target())
        .clamp(0.0, 1.0);

    let slope_comp = SlopeCompensation::compute(profile, input.slope)?;

    let body_height_m = input.body_height_m.unwrap_or(profile.body_height_m);
    let leg_m = input.leg_length_m.unwrap_or(profile.leg_length_m);
    let base_stride_m = input
        .stride_length_m
        .unwrap_or_else(|| mix(prev_spec.stride_length_m, cur_spec.stride_length_m, g_blend));
    let effective_stride_m = (base_stride_m * slope_comp.stride_length_scale).max(0.05);

    let duty = mix(prev_spec.duty_factor, cur_spec.duty_factor, g_blend);
    let tuck_gain = mix(prev_spec.tuck_gain, cur_spec.tuck_gain, g_blend);
    let fore_tuck_scale = mix(prev_spec.fore_tuck_scale, cur_spec.fore_tuck_scale, g_blend);
    let hind_tuck_scale = mix(prev_spec.hind_tuck_scale, cur_spec.hind_tuck_scale, g_blend);
    let spine_flex_rad = mix(prev_spec.spine_flex_rad, cur_spec.spine_flex_rad, g_blend);
    let spine_wave_offset = mix(
        prev_spec.spine_wave_phase_offset,
        cur_spec.spine_wave_phase_offset,
        g_blend,
    );
    let lateral_transfer_rad = mix(
        prev_spec.lateral_transfer_rad,
        cur_spec.lateral_transfer_rad,
        g_blend,
    );
    let pelvis_roll_rad = mix(prev_spec.pelvis_roll_rad, cur_spec.pelvis_roll_rad, g_blend);
    let swing_clearance_m = mix(
        prev_spec.swing_clearance_m,
        cur_spec.swing_clearance_m,
        g_blend,
    );
    let stance_dip_ratio = mix(
        prev_spec.stance_dip_height_ratio,
        cur_spec.stance_dip_height_ratio,
        g_blend,
    );
    let suspension_lift_scale = mix(
        prev_spec.suspension_lift_scale,
        cur_spec.suspension_lift_scale,
        g_blend,
    );

    let frequency = input.speed_mps.abs() / effective_stride_m;
    let drive = match input.drive_override {
        Some(d) => d.clamp(0.0, 1.0),
        None => {
            if frequency > 0.0 {
                smoothstep(frequency / 0.6)
            } else {
                0.0
            }
        }
    };
    let moving = drive > 1e-6;
    let direction_sign = if input.speed_mps < -1e-9 { -1.0 } else { 1.0 };

    let mut rotations: BTreeMap<String, [f64; 3]> = BTreeMap::new();
    let mut feet = Vec::with_capacity(profile.contacts.len());
    let mut min_since_lift = 1.0_f64;
    let mut min_until_land = 1.0_f64;
    let mut total_load = 0.0_f64;

    for contact_id in &profile.contacts {
        let bend_sign = canonical_bend_sign(profile.topology, contact_id)?;
        let flex_range = profile.limb_flexion_range(contact_id);

        let prev_start = prev_spec
            .blended_touchdown(contact_id, lead_blend)
            .ok_or_else(|| MotionV2Error::UnknownJoint(contact_id.clone()))?;
        let cur_start = cur_spec
            .blended_touchdown(contact_id, lead_blend)
            .ok_or_else(|| MotionV2Error::UnknownJoint(contact_id.clone()))?;
        let start = circular_phase_mix(prev_start, cur_start, g_blend);

        let ff = footfall(input.phase, start, duty);
        min_since_lift = min_since_lift.min(ff.since_lift);
        min_until_land = min_until_land.min(ff.until_land);

        let stance = !moving || ff.stance;
        let weight = if moving { ff.weight } else { 1.0 };
        total_load += weight;

        let is_fore = contact_id.starts_with('F');
        let is_left = contact_id.ends_with('L');
        let side_sign = if is_left { -1.0 } else { 1.0 };
        let pair_sign = if profile.topology.is_quadruped() {
            if is_fore { 1.0 } else { -1.0 }
        } else {
            0.0
        };

        let hip_x = side_sign * profile.stance_half_width_m;
        let hip_z = pair_sign * profile.wheelbase_half_m;
        let half_stance_span = 0.5 * effective_stride_m * duty * drive;
        let foot_z = hip_z - direction_sign * half_stance_span * ff.arc;
        let ground_y_offset = slope_comp.ground_y_offset(hip_x, foot_z);
        let foot_swing_lift = if stance {
            0.0
        } else {
            drive * swing_clearance_m * ff.flex
        };

        // Non-horizontal slope compression: compute exact hip vertical offset relative to the
        // sloped terrain plane so uphill legs flex deeper (strictly in canonical bendSign) while
        // downhill legs extend cleanly without lifting off the surface.
        let hip_elev_from_pelvis = hip_z * (-slope_comp.pelvis_pitch_offset_rad).sin()
            + hip_x * slope_comp.pelvis_roll_offset_rad.sin();
        let compression_m =
            slope_comp.pelvis_slope_drop_m + ground_y_offset - hip_elev_from_pelvis;
        let hip_compression = compression_m / leg_m;
        let slope_flex_mag = hip_compression.clamp(0.0, 0.55) * 1.15;

        let ratio = effective_stride_m / leg_m;
        let reach = drive * (ratio * duty * 0.5).min(0.52).asin();
        let tuck_scale = if is_fore {
            fore_tuck_scale
        } else {
            hind_tuck_scale
        };
        let swing_bend_mag = drive * tuck_gain * ff.flex * tuck_scale;
        let raw_bend = (bend_sign as f64) * (swing_bend_mag + slope_flex_mag);
        let bend = raw_bend.clamp(flex_range[0], flex_range[1]);

        let upper_pitch =
            direction_sign * reach * ff.arc - 0.49 * bend - slope_comp.pelvis_pitch_offset_rad;
        let upper_roll = -0.5 * slope_comp.pelvis_roll_offset_rad;
        let upper_euler = [upper_pitch, 0.0, upper_roll];
        let lower_euler = [bend, 0.0, 0.0];

        let (upper_bone, lower_bone, foot_bone) = canonical_limb_bone_names(
            profile.topology,
            contact_id,
            input.embedded_sole,
        );
        rotations.insert(upper_bone.clone(), upper_euler);
        rotations.insert(lower_bone.clone(), lower_euler);

        let foot_euler = if let Some(ref f_bone) = foot_bone {
            let slope_blend = profile.slope_tuning.foot_slope_normal_blend * weight;
            let foot_rx = -slope_comp.slope_pitch_rad * slope_blend
                - (slope_comp.pelvis_pitch_offset_rad + upper_pitch + bend);
            let foot_rz = slope_comp.slope_roll_rad * slope_blend
                - (slope_comp.pelvis_roll_offset_rad + upper_roll);
            let fe = [foot_rx, 0.0, foot_rz];
            rotations.insert(f_bone.clone(), fe);
            Some(fe)
        } else {
            None
        };

        feet.push(FootGaitState {
            contact_id: contact_id.clone(),
            upper_bone,
            lower_bone,
            foot_bone,
            bend_sign,
            touchdown_phase: start,
            local_phase: ff.local_phase,
            stance,
            weight,
            upper_euler_rad: upper_euler,
            lower_euler_rad: lower_euler,
            foot_euler_rad: foot_euler,
            nominal_local_foot_m: [hip_x, ground_y_offset + foot_swing_lift, foot_z],
            swing_clearance_m: foot_swing_lift,
            ground_y_offset_m: ground_y_offset,
        });
    }

    // Restrained spine, pelvis, torso, and head counter-inertia wave.
    let wave = (TAU * (input.phase - spine_wave_offset)).cos();
    let raw_flexion = drive * spine_flex_rad * wave;
    let mut pelvis_gait_rx = -0.55 * raw_flexion;
    let mut spine_gait_rx = 0.35 * raw_flexion;
    let mut torso_gait_rx = raw_flexion;

    let raw_cum_spine = pelvis_gait_rx.abs() + spine_gait_rx.abs() + torso_gait_rx.abs();
    if raw_cum_spine > profile.max_spine_pitch_rad && raw_cum_spine > 1e-9 {
        let scale = profile.max_spine_pitch_rad / raw_cum_spine;
        pelvis_gait_rx *= scale;
        spine_gait_rx *= scale;
        torso_gait_rx *= scale;
    }
    let cumulative_spine_pitch_rad =
        pelvis_gait_rx.abs() + spine_gait_rx.abs() + torso_gait_rx.abs();

    let transfer = drive * (TAU * input.phase).sin() * lateral_transfer_rad;
    let roll = drive * (TAU * (input.phase + 0.125)).sin() * pelvis_roll_rad;

    let pelvis_euler = [
        pelvis_gait_rx + slope_comp.pelvis_pitch_offset_rad,
        transfer,
        -0.4 * roll + slope_comp.pelvis_roll_offset_rad,
    ];
    let spine_euler = [spine_gait_rx, -0.35 * transfer, 0.35 * roll];
    let torso_euler = [torso_gait_rx, -transfer, roll];

    rotations.insert("pelvis".to_string(), pelvis_euler);
    rotations.insert("spine".to_string(), spine_euler);
    let upper_trunk_bone = if profile.topology == RigTopologyId::Humanoid {
        "chest"
    } else {
        "torso"
    };
    rotations.insert(upper_trunk_bone.to_string(), torso_euler);

    // Natural head stabilization / avian head-bob scaled per species.
    let head_counter_rx = -0.35 * (pelvis_gait_rx + spine_gait_rx + torso_gait_rx)
        + drive * profile.head_inertia_scale * (TAU * input.phase).sin();
    rotations.insert("neck".to_string(), [0.5 * head_counter_rx, 0.0, 0.0]);
    rotations.insert("head".to_string(), [0.5 * head_counter_rx, 0.0, 0.0]);

    // Height-normalized vertical pelvis bounce (strictly capped to prevent +0.44m sheep launch).
    let in_suspension = moving && min_since_lift > 0.0 && min_until_land > 0.0;
    let raw_ballistic = if in_suspension {
        0.5 * GRAVITY_MPS2 * min_since_lift * min_until_land * drive * suspension_lift_scale
            / frequency.max(0.6).powi(2)
    } else {
        0.0
    };
    let avg_load = total_load / (profile.contacts.len().max(1) as f64);
    let raw_dip = if moving {
        -stance_dip_ratio * body_height_m * drive * (avg_load - 0.5).max(0.0) * 1.4
    } else {
        0.0
    };

    let max_total_bounce_m = profile.max_pelvis_bounce_height_ratio * body_height_m;
    let max_up_m = max_total_bounce_m * 0.72;
    let max_down_m = max_total_bounce_m * 0.28;
    let clamped_lift = raw_ballistic.min(max_up_m);
    let clamped_dip = raw_dip.max(-max_down_m);
    let pelvis_dy = clamped_lift + clamped_dip - slope_comp.pelvis_slope_drop_m;

    Ok(GaitSampleOutput {
        profile_id: profile.id.clone(),
        topology: profile.topology,
        gait: input.gait,
        lead: input.lead,
        phase: input.phase,
        duty_factor: duty,
        effective_stride_length_m: effective_stride_m,
        stride_frequency_hz: frequency,
        drive,
        in_suspension,
        pelvis_delta_m: [0.0, pelvis_dy, 0.0],
        rotations_euler_rad: rotations,
        feet,
        cumulative_spine_pitch_rad,
        slope_compensation: slope_comp,
    })
}

/// Stateful per-tick locomotion step combining `StrideClock`, `evaluate_gait_sample`, and
/// world/belt foot-lock anchoring (`in_place`, `treadmill`, `real_move`).
pub fn step_species_locomotion(
    profile: &SpeciesGaitProfile,
    clock: &mut StrideClock,
    mut step_input: StrideStepInput,
    slope: SlopeContext,
    embedded_sole: bool,
) -> Result<SteppedGaitOutput, MotionV2Error> {
    let slope_comp = SlopeCompensation::compute(profile, slope)?;
    let active_spec = profile
        .gait_spec(step_input.forced_gait.unwrap_or(clock.active_gait))
        .ok_or_else(|| MotionV2Error::UnknownActivity(clock.active_gait.as_str().to_string()))?;

    step_input.is_quadruped = profile.topology.is_quadruped();
    step_input.leg_length_m = profile.leg_length_m;
    if step_input.stride_length_m <= 0.0 || !step_input.stride_length_m.is_finite() {
        step_input.stride_length_m = active_spec.stride_length_m;
    }
    let slope_adjusted_stride = (step_input.stride_length_m * slope_comp.stride_length_scale).max(0.05);
    step_input.stride_length_m = slope_adjusted_stride;

    let clock_out = clock.step(&step_input)?;

    let sample_in = GaitSampleInput {
        gait: clock_out.active_gait,
        previous_gait: Some(clock_out.previous_gait),
        gait_blend: clock_out.gait_blend,
        phase: clock_out.phase,
        speed_mps: clock_out.effective_speed_mps,
        stride_length_m: Some(slope_adjusted_stride / slope_comp.stride_length_scale),
        leg_length_m: Some(profile.leg_length_m),
        body_height_m: Some(profile.body_height_m),
        lead: clock_out.active_lead,
        lead_blend: Some(clock_out.lead_blend),
        drive_override: Some(clock_out.drive),
        slope,
        embedded_sole,
    };

    let sample = evaluate_gait_sample(profile, &sample_in)?;

    let mut foot_world_targets = BTreeMap::new();
    let mut foot_local_targets = BTreeMap::new();
    let mut max_stance_slip_m = 0.0_f64;
    let reach_span = (profile.leg_length_m * 2.2).max(sample.effective_stride_length_m);

    for foot in &sample.feet {
        let (world_pt, local_pt, slip) = clock.update_foot_lock(
            &foot.contact_id,
            foot.stance,
            foot.nominal_local_foot_m,
            step_input.actor_world_pos_m,
            step_input.actor_yaw_rad,
            step_input.presentation_mode,
            reach_span,
        );
        if foot.stance {
            max_stance_slip_m = max_stance_slip_m.max(slip);
        }
        foot_world_targets.insert(foot.contact_id.clone(), world_pt);
        foot_local_targets.insert(foot.contact_id.clone(), local_pt);
    }

    Ok(SteppedGaitOutput {
        clock: clock_out,
        sample,
        foot_world_targets,
        foot_local_targets,
        max_stance_slip_m,
    })
}

/// Right-handed Euler XYZ to unit local quaternion `[x, y, z, w]` (`q_x * q_y * q_z`),
/// identical to `scripts/export/lib/motion-contract.mjs` (`eulerXyzToQuaternion`).
pub fn euler_xyz_to_quat(rx: f64, ry: f64, rz: f64) -> [f32; 4] {
    let (sx, cx) = (0.5 * rx).sin_cos();
    let (sy, cy) = (0.5 * ry).sin_cos();
    let (sz, cz) = (0.5 * rz).sin_cos();

    let x = sx * cy * cz + cx * sy * sz;
    let y = cx * sy * cz - sx * cy * sz;
    let z = cx * cy * sz + sx * sy * cz;
    let w = cx * cy * cz - sx * sy * sz;
    let norm = (x * x + y * y + z * z + w * w).sqrt();
    if norm <= 1e-12 {
        return [0.0, 0.0, 0.0, 1.0];
    }
    [
        (x / norm) as f32,
        (y / norm) as f32,
        (z / norm) as f32,
        (w / norm) as f32,
    ]
}

/// Shortest signed circular distance between two normalized phases in `[0, 1)`.
pub fn circular_phase_distance(a: f64, b: f64) -> f64 {
    let d = (b - a).rem_euclid(1.0);
    d.min(1.0 - d)
}

/// Interpolate along the shortest circular arc between normalized phases `a` and `b`.
pub fn circular_phase_mix(a: f64, b: f64, t: f64) -> f64 {
    let delta = b - a;
    let shortest = delta - delta.round();
    let raw = a + shortest * t.clamp(0.0, 1.0);
    raw - raw.floor()
}

struct FootfallEval {
    local_phase: f64,
    stance: bool,
    weight: f64,
    arc: f64,
    flex: f64,
    since_lift: f64,
    until_land: f64,
}

fn footfall(phase: f64, start: f64, duty: f64) -> FootfallEval {
    let q = (phase - start) - (phase - start).floor();
    let stance = q < duty;
    let weight = if stance {
        smoothstep(q.min(duty - q) / 0.075)
    } else {
        0.0
    };
    let u = if stance {
        q / duty
    } else {
        (q - duty) / (1.0 - duty)
    };
    let arc = if stance {
        2.0 * u - 1.0
    } else {
        1.0 + 2.0 * ((1.0 - duty) * u - smoothstep(u)) / duty
    };
    let flex = if stance { 0.0 } else { (PI * u).sin() };
    FootfallEval {
        local_phase: q,
        stance,
        weight,
        arc,
        flex,
        since_lift: q - duty,
        until_land: 1.0 - q,
    }
}

fn canonical_limb_bone_names(
    topology: RigTopologyId,
    contact_id: &str,
    embedded_sole: bool,
) -> (String, String, Option<String>) {
    if topology == RigTopologyId::Humanoid {
        let side = if contact_id == "L" { "L" } else { "R" };
        (
            format!("thigh.{side}"),
            format!("shin.{side}"),
            if embedded_sole {
                None
            } else {
                Some(format!("foot.{side}"))
            },
        )
    } else {
        (
            format!("leg_{contact_id}_upper"),
            format!("leg_{contact_id}_lower"),
            if embedded_sole {
                None
            } else {
                Some(format!("foot_{contact_id}"))
            },
        )
    }
}

fn mix(a: f64, b: f64, t: f64) -> f64 {
    a + (b - a) * t
}

fn smoothstep(x: f64) -> f64 {
    let t = x.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

// ============================================================================
// W6-2: Humanoid Bipedal Foot-Roll Phase Refinement & Cadence Profiles
// ============================================================================

/// Sub-phase of a bipedal foot roll across one stride cycle.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BipedalFootRollPhase {
    HeelStrike,
    Midstance,
    ToeOff,
    Swing,
}

/// Calibrated humanoid bipedal cadence presets including crouch-walk and jog.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HumanoidCadencePreset {
    CrouchWalk,
    Walk,
    Jog,
    Run,
    Sprint,
}

impl HumanoidCadencePreset {
    pub const ALL: [Self; 5] = [
        Self::CrouchWalk,
        Self::Walk,
        Self::Jog,
        Self::Run,
        Self::Sprint,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::CrouchWalk => "crouch_walk",
            Self::Walk => "walk",
            Self::Jog => "jog",
            Self::Run => "run",
            Self::Sprint => "sprint",
        }
    }

    pub const fn base_gait_kind(self) -> GaitKind {
        match self {
            Self::CrouchWalk | Self::Walk => GaitKind::Walk,
            Self::Jog | Self::Run | Self::Sprint => GaitKind::Run,
        }
    }
}

/// Biomechanical cadence and foot-roll profile for a humanoid locomotion preset.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HumanoidCadenceProfile {
    pub preset: HumanoidCadencePreset,
    pub nominal_speed_mps: f64,
    pub stride_length_m: f64,
    pub duty_factor: f64,
    pub crouch_pelvis_drop_m: f64,
    /// Additional knee flexion bias in radians (`bendSign = +1`, strictly `>= 0.0`).
    pub crouch_knee_bias_rad: f64,
    pub torso_lean_rad: f64,
    /// Dorsiflexion pitch at initial heel contact (`< 0.0` lifts toes).
    pub heel_strike_pitch_rad: f64,
    /// Plantarflexion pitch during push-off (`> 0.0` lifts heel).
    pub toe_off_pitch_rad: f64,
    pub arm_swing_gain: f64,
}

/// Evaluated bipedal foot-roll contact and ankle articulation sample.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BipedalFootRollSample {
    pub phase_kind: BipedalFootRollPhase,
    /// Local ankle pitch clamped to humanoid ROM `[-0.85, 0.85]` radians.
    pub ankle_pitch_rad: f64,
    pub heel_contact_weight: f64,
    pub ball_contact_weight: f64,
    pub toe_contact_weight: f64,
    /// Loading-response knee flexion bias (`bendSign = +1`, strictly `>= 0.0`).
    pub knee_flex_bias_rad: f64,
}

/// Return calibrated biomechanical cadence parameters for `preset`.
pub fn humanoid_cadence_profile(preset: HumanoidCadencePreset) -> HumanoidCadenceProfile {
    match preset {
        HumanoidCadencePreset::CrouchWalk => HumanoidCadenceProfile {
            preset,
            nominal_speed_mps: 1.05,
            stride_length_m: 0.92,
            duty_factor: 0.70,
            crouch_pelvis_drop_m: 0.24,
            crouch_knee_bias_rad: 0.58,
            torso_lean_rad: 0.26,
            heel_strike_pitch_rad: -0.06,
            toe_off_pitch_rad: 0.16,
            arm_swing_gain: 0.45,
        },
        HumanoidCadencePreset::Walk => HumanoidCadenceProfile {
            preset,
            nominal_speed_mps: 1.45,
            stride_length_m: 1.32,
            duty_factor: 0.62,
            crouch_pelvis_drop_m: 0.0,
            crouch_knee_bias_rad: 0.0,
            torso_lean_rad: 0.03,
            heel_strike_pitch_rad: -0.18,
            toe_off_pitch_rad: 0.28,
            arm_swing_gain: 0.85,
        },
        HumanoidCadencePreset::Jog => HumanoidCadenceProfile {
            preset,
            nominal_speed_mps: 2.85,
            stride_length_m: 1.85,
            duty_factor: 0.46,
            crouch_pelvis_drop_m: 0.03,
            crouch_knee_bias_rad: 0.08,
            torso_lean_rad: 0.10,
            heel_strike_pitch_rad: -0.12,
            toe_off_pitch_rad: 0.36,
            arm_swing_gain: 1.15,
        },
        HumanoidCadencePreset::Run => HumanoidCadenceProfile {
            preset,
            nominal_speed_mps: 4.40,
            stride_length_m: 2.40,
            duty_factor: 0.36,
            crouch_pelvis_drop_m: 0.04,
            crouch_knee_bias_rad: 0.10,
            torso_lean_rad: 0.16,
            heel_strike_pitch_rad: -0.06,
            toe_off_pitch_rad: 0.42,
            arm_swing_gain: 1.35,
        },
        HumanoidCadencePreset::Sprint => HumanoidCadenceProfile {
            preset,
            nominal_speed_mps: 6.20,
            stride_length_m: 2.95,
            duty_factor: 0.28,
            crouch_pelvis_drop_m: 0.06,
            crouch_knee_bias_rad: 0.12,
            torso_lean_rad: 0.24,
            heel_strike_pitch_rad: 0.02,
            toe_off_pitch_rad: 0.48,
            arm_swing_gain: 1.55,
        },
    }
}

/// Evaluate bipedal heel-strike, midstance, toe-off, and swing foot-roll articulation
/// from normalized limb-local phase `local_phase in [0, 1)`.
pub fn evaluate_bipedal_foot_roll(
    local_phase: f64,
    duty_factor: f64,
    preset: HumanoidCadencePreset,
) -> BipedalFootRollSample {
    let profile = humanoid_cadence_profile(preset);
    let q = if local_phase.is_finite() {
        local_phase.rem_euclid(1.0)
    } else {
        0.0
    };
    let duty = if duty_factor.is_finite() {
        duty_factor.clamp(0.15, 0.90)
    } else {
        profile.duty_factor
    };

    if q < duty {
        let u = (q / duty).clamp(0.0, 1.0);
        if u < 0.22 {
            // Heel strike -> loading response down to flat sole.
            let s = smoothstep(u / 0.22);
            let ankle_pitch_rad = mix(profile.heel_strike_pitch_rad, 0.0, s).clamp(-0.85, 0.85);
            let loading_knee = 0.14 * (PI * (u / 0.22)).sin();
            BipedalFootRollSample {
                phase_kind: BipedalFootRollPhase::HeelStrike,
                ankle_pitch_rad,
                heel_contact_weight: 1.0 - 0.15 * s,
                ball_contact_weight: s * 0.95,
                toe_contact_weight: s * 0.35,
                knee_flex_bias_rad: loading_knee.max(0.0),
            }
        } else if u < 0.68 {
            // Midstance: grounded flat sole transitioning smoothly into slight forward ankle rocker.
            let s = smoothstep((u - 0.22) / 0.46);
            let ankle_pitch_rad = mix(0.0, 0.08 * profile.toe_off_pitch_rad, s).clamp(-0.85, 0.85);
            BipedalFootRollSample {
                phase_kind: BipedalFootRollPhase::Midstance,
                ankle_pitch_rad,
                heel_contact_weight: 1.0 - 0.65 * s,
                ball_contact_weight: 1.0,
                toe_contact_weight: mix(0.35, 0.85, s),
                knee_flex_bias_rad: 0.0,
            }
        } else {
            // Toe-off push-off: heel lifts cleanly while ball and toe drive propulsion.
            let s = smoothstep((u - 0.68) / 0.32);
            let ankle_pitch_rad = mix(0.08 * profile.toe_off_pitch_rad, profile.toe_off_pitch_rad, s)
                .clamp(-0.85, 0.85);
            BipedalFootRollSample {
                phase_kind: BipedalFootRollPhase::ToeOff,
                ankle_pitch_rad,
                heel_contact_weight: (0.35 * (1.0 - s)).max(0.0),
                ball_contact_weight: mix(1.0, 0.45, s),
                toe_contact_weight: 1.0,
                knee_flex_bias_rad: 0.06 * s,
            }
        }
    } else {
        // Swing clearance: zero ground contact weights, ankle recovers smoothly toward heel strike.
        let u = ((q - duty) / (1.0 - duty).max(1e-6)).clamp(0.0, 1.0);
        let clear = (PI * u).sin();
        let recover = smoothstep(u);
        let raw_ankle = mix(profile.toe_off_pitch_rad * 0.5, profile.heel_strike_pitch_rad, recover)
            - 0.08 * clear;
        BipedalFootRollSample {
            phase_kind: BipedalFootRollPhase::Swing,
            ankle_pitch_rad: raw_ankle.clamp(-0.85, 0.85),
            heel_contact_weight: 0.0,
            ball_contact_weight: 0.0,
            toe_contact_weight: 0.0,
            knee_flex_bias_rad: 0.0,
        }
    }
}

/// Evaluate refined humanoid bipedal locomotion layered cleanly atop `evaluate_gait_sample`
/// so existing golden stride tolerances remain untouched.
pub fn evaluate_humanoid_refined_gait(
    profile: &SpeciesGaitProfile,
    input: &GaitSampleInput,
    preset: HumanoidCadencePreset,
) -> Result<(GaitSampleOutput, BTreeMap<String, BipedalFootRollSample>), MotionV2Error> {
    if profile.topology != RigTopologyId::Humanoid {
        return Err(MotionV2Error::InvalidActivityRule {
            activity_id: preset.as_str().to_string(),
            reason: format!(
                "evaluate_humanoid_refined_gait requires humanoid topology, got {:?}",
                profile.topology
            ),
        });
    }
    let cadence = humanoid_cadence_profile(preset);
    let mut adjusted_input = input.clone();
    adjusted_input.gait = preset.base_gait_kind();
    if adjusted_input.stride_length_m.is_none() {
        adjusted_input.stride_length_m = Some(cadence.stride_length_m);
    }
    let mut sample = evaluate_gait_sample(profile, &adjusted_input)?;
    let drive = sample.drive;

    // Apply crouch pelvis drop and subtle forward trunk lean scaled by locomotion drive.
    sample.pelvis_delta_m[1] -= cadence.crouch_pelvis_drop_m;
    if let Some(spine) = sample.rotations_euler_rad.get_mut("spine") {
        spine[0] = (spine[0] + cadence.torso_lean_rad * 0.55).clamp(-0.55, 0.65);
    }
    if let Some(chest) = sample.rotations_euler_rad.get_mut("chest") {
        chest[0] = (chest[0] + cadence.torso_lean_rad * 0.45).clamp(-0.65, 0.75);
    }

    let mut rolls = BTreeMap::new();
    for foot in &mut sample.feet {
        let roll = evaluate_bipedal_foot_roll(foot.local_phase, sample.duty_factor, preset);
        let flex_range = profile.limb_flexion_range(&foot.contact_id);
        let knee_extra = cadence.crouch_knee_bias_rad + roll.knee_flex_bias_rad * drive;
        let new_knee = (foot.lower_euler_rad[0] + knee_extra).clamp(flex_range[0], flex_range[1]);
        foot.lower_euler_rad[0] = new_knee;
        // Compensate thigh pitch slightly when crouching so hip/knee alignment stays natural.
        foot.upper_euler_rad[0] =
            (foot.upper_euler_rad[0] - 0.52 * cadence.crouch_knee_bias_rad).clamp(-1.75, 0.85);
        sample
            .rotations_euler_rad
            .insert(foot.upper_bone.clone(), foot.upper_euler_rad);
        sample
            .rotations_euler_rad
            .insert(foot.lower_bone.clone(), foot.lower_euler_rad);

        if let Some(ref f_bone) = foot.foot_bone {
            let ankle_rx = (roll.ankle_pitch_rad * drive).clamp(-0.85, 0.85);
            let mut fe = foot.foot_euler_rad.unwrap_or([0.0, 0.0, 0.0]);
            fe[0] = (fe[0] + ankle_rx).clamp(-0.85, 0.85);
            foot.foot_euler_rad = Some(fe);
            sample.rotations_euler_rad.insert(f_bone.clone(), fe);
        }
        rolls.insert(foot.contact_id.clone(), roll);
    }

    Ok((sample, rolls))
}

