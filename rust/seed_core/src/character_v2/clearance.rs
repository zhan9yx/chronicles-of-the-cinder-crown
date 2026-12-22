//! True geometric surface clearance, multi-layer concentric collision validation,
//! split-skirt gait swing sweep, rigid hardware non-distortion, special head-shape
//! coexistence, and XPBD cloth anchor validation (WP-AC17, Astra Plan Section 16).
//!
//! All clearances are genuinely measured against the target `BodyCage` 3D surface mesh
//! and anatomical volumes; expected/clamped values are NEVER substituted as measured clearance.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::motion_v2::MotionPoseFrameV2;

use super::body_cage::{
    closest_point_on_triangle, point_to_capsule_sdf, vec3_add, vec3_dist, vec3_dot, vec3_len,
    vec3_normalize, vec3_scale, vec3_sub, BodyCage, HeadFeatureKind, HeadFeatureVolume,
};
use super::types::{
    BodyMaskRegion, ClothPanelDescriptorV2, GarmentDescriptorV2, HairCoexistenceState,
    HairRenderVariant, MountSlot, ShellLayer, SplitSkirtSide, MAX_STATIC_PENETRATION_M,
    MIN_CLOTH_CLEARANCE_M,
};

/// Minimum strictly positive radial separation (0.5 mm) enforced between consecutive
/// concentric garment layers (`L1 < L2 < L3 < L4`) over overlapping body regions.
pub const MIN_INTER_LAYER_GAP_M: f32 = 0.0005;

/// Surface patch radius (5.5 cm) used when matching inner-vs-outer garment vertices
/// projected onto the shared body cage surface for multi-layer collision detection.
pub const INTER_LAYER_SURFACE_PATCH_RADIUS_M: f32 = 0.055;

/// Maximum allowable relative edge-length distortion for rigid hardware parts (`0.01%`).
pub const MAX_RIGID_EDGE_DISTORTION_RATIO: f32 = 1e-4;

/// Maximum allowable penetration for dynamic split-skirt thigh ROM sweeps (`3 mm`).
pub const MAX_DYNAMIC_SKIRT_PENETRATION_M: f32 = MAX_STATIC_PENETRATION_M;

/// True measured clearance sample for a single garment vertex against the target `BodyCage`.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VertexClearanceSample {
    pub vertex_index: usize,
    pub position: [f32; 3],
    pub surface_point: [f32; 3],
    pub surface_normal: [f32; 3],
    pub signed_clearance_m: f32,
    pub region: BodyMaskRegion,
    pub triangle_index: usize,
}

/// Summary of true geometric surface clearance for a fitted garment shell or part.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ShellClearanceMetrics {
    pub vertex_count: usize,
    pub min_clearance_m: f32,
    pub max_clearance_m: f32,
    pub mean_clearance_m: f32,
    pub max_penetration_m: f32,
    pub penetration_count: usize,
    pub severe_penetration_count: usize,
    pub per_region_min_clearance_m: BTreeMap<BodyMaskRegion, f32>,
    pub per_region_max_clearance_m: BTreeMap<BodyMaskRegion, f32>,
    pub samples: Vec<VertexClearanceSample>,
}

/// Measures true geometric signed radial clearance from `body_cage` surface to every vertex.
/// Never clamps negative (penetrating) distances to positive layer bands.
pub fn measure_shell_clearance(
    body_cage: &BodyCage,
    vertices: &[[f32; 3]],
) -> ShellClearanceMetrics {
    if vertices.is_empty() {
        return ShellClearanceMetrics {
            vertex_count: 0,
            min_clearance_m: 0.0,
            max_clearance_m: 0.0,
            mean_clearance_m: 0.0,
            max_penetration_m: 0.0,
            penetration_count: 0,
            severe_penetration_count: 0,
            per_region_min_clearance_m: BTreeMap::new(),
            per_region_max_clearance_m: BTreeMap::new(),
            samples: Vec::new(),
        };
    }

    let mut min_c = f32::INFINITY;
    let mut max_c = f32::NEG_INFINITY;
    let mut sum_c = 0.0_f64;
    let mut pen_count = 0usize;
    let mut severe_pen_count = 0usize;
    let mut per_region_min: BTreeMap<BodyMaskRegion, f32> = BTreeMap::new();
    let mut per_region_max: BTreeMap<BodyMaskRegion, f32> = BTreeMap::new();
    let mut samples = Vec::with_capacity(vertices.len());

    for (vi, &pos) in vertices.iter().enumerate() {
        let bind = body_cage.closest_surface_binding(pos);
        let d = bind.signed_clearance_m;
        if d < min_c {
            min_c = d;
        }
        if d > max_c {
            max_c = d;
        }
        sum_c += f64::from(d);
        if d < -1e-5 {
            pen_count += 1;
        }
        if d < -MAX_STATIC_PENETRATION_M {
            severe_pen_count += 1;
        }
        per_region_min
            .entry(bind.region)
            .and_modify(|cur| {
                if d < *cur {
                    *cur = d;
                }
            })
            .or_insert(d);
        per_region_max
            .entry(bind.region)
            .and_modify(|cur| {
                if d > *cur {
                    *cur = d;
                }
            })
            .or_insert(d);

        samples.push(VertexClearanceSample {
            vertex_index: vi,
            position: pos,
            surface_point: bind.surface_point,
            surface_normal: bind.surface_normal,
            signed_clearance_m: d,
            region: bind.region,
            triangle_index: bind.triangle_index,
        });
    }

    let max_penetration_m = (-min_c).max(0.0);
    let mean_c = (sum_c / (vertices.len() as f64)) as f32;

    ShellClearanceMetrics {
        vertex_count: vertices.len(),
        min_clearance_m: min_c,
        max_clearance_m: max_c,
        mean_clearance_m: mean_c,
        max_penetration_m,
        penetration_count: pen_count,
        severe_penetration_count: severe_pen_count,
        per_region_min_clearance_m: per_region_min,
        per_region_max_clearance_m: per_region_max,
        samples,
    }
}

// ============================================================================
// Multi-Layer Concentric Separation Solver (L1 < L2 < L3 < L4)
// ============================================================================

/// Read-only view of a fitted garment's measured shell samples for cross-layer collision checks.
#[derive(Debug, Clone)]
pub struct LayerGarmentShellView<'a> {
    pub garment_id: &'a str,
    pub layer: ShellLayer,
    pub mount_slots: &'a [MountSlot],
    pub shell_offset_meters: f32,
    pub samples: &'a [VertexClearanceSample],
}

/// Diagnostic detail describing a cross-layer interpenetration between an inner and outer garment.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerCollisionDetail {
    pub inner_garment_id: String,
    pub outer_garment_id: String,
    pub inner_layer: ShellLayer,
    pub outer_layer: ShellLayer,
    pub region: BodyMaskRegion,
    pub inner_clearance_m: f32,
    pub outer_clearance_m: f32,
    pub overlap_m: f32,
    pub surface_point: [f32; 3],
}

/// Result of multi-layer concentric clearance and interpenetration validation across a loadout.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MultiLayerClearanceReport {
    pub collision_count: u32,
    pub colliding_sample_pairs: usize,
    pub collisions: Vec<LayerCollisionDetail>,
    pub per_layer_measured_bands_m: BTreeMap<ShellLayer, (f32, f32)>,
    pub monotonic_layers: bool,
    pub passed: bool,
}

/// Verifies strict concentric nesting `L1 < L2 < L3 < L4` across all fitted garments in a loadout.
/// Detects any inner-garment vertex poking through or touching an outer-layer shell on shared
/// or overlapping body surface patches.
pub fn validate_multi_layer_clearance(
    garments: &[LayerGarmentShellView<'_>],
) -> MultiLayerClearanceReport {
    let mut per_layer_bands: BTreeMap<ShellLayer, (f32, f32)> = BTreeMap::new();
    for g in garments {
        for s in g.samples {
            per_layer_bands
                .entry(g.layer)
                .and_modify(|(lo, hi)| {
                    if s.signed_clearance_m < *lo {
                        *lo = s.signed_clearance_m;
                    }
                    if s.signed_clearance_m > *hi {
                        *hi = s.signed_clearance_m;
                    }
                })
                .or_insert((s.signed_clearance_m, s.signed_clearance_m));
        }
    }

    let mut worst_by_key: BTreeMap<(String, String, BodyMaskRegion), LayerCollisionDetail> =
        BTreeMap::new();
    let mut colliding_sample_pairs = 0usize;

    for i in 0..garments.len() {
        for j in 0..garments.len() {
            if i == j {
                continue;
            }
            let inner = &garments[i];
            let outer = &garments[j];
            if inner.layer >= outer.layer {
                continue;
            }

            // 1. Direct local surface-patch vertex comparison
            let mut outer_by_region: BTreeMap<BodyMaskRegion, Vec<&VertexClearanceSample>> =
                BTreeMap::new();
            for s_out in outer.samples {
                outer_by_region.entry(s_out.region).or_default().push(s_out);
            }

            for s_in in inner.samples {
                if let Some(outer_list) = outer_by_region.get(&s_in.region) {
                    for &s_out in outer_list {
                        let d_surf = vec3_dist(s_in.surface_point, s_out.surface_point);
                        let n_dot = vec3_dot(s_in.surface_normal, s_out.surface_normal);
                        if d_surf <= INTER_LAYER_SURFACE_PATCH_RADIUS_M && n_dot >= 0.45 {
                            if s_in.signed_clearance_m + MIN_INTER_LAYER_GAP_M
                                > s_out.signed_clearance_m
                            {
                                colliding_sample_pairs += 1;
                                let overlap =
                                    (s_in.signed_clearance_m + MIN_INTER_LAYER_GAP_M
                                        - s_out.signed_clearance_m)
                                        .max(0.0);
                                let key = (
                                    inner.garment_id.to_string(),
                                    outer.garment_id.to_string(),
                                    s_in.region,
                                );
                                let candidate = LayerCollisionDetail {
                                    inner_garment_id: inner.garment_id.to_string(),
                                    outer_garment_id: outer.garment_id.to_string(),
                                    inner_layer: inner.layer,
                                    outer_layer: outer.layer,
                                    region: s_in.region,
                                    inner_clearance_m: s_in.signed_clearance_m,
                                    outer_clearance_m: s_out.signed_clearance_m,
                                    overlap_m: overlap,
                                    surface_point: s_in.surface_point,
                                };
                                worst_by_key
                                    .entry(key)
                                    .and_modify(|existing| {
                                        if candidate.overlap_m > existing.overlap_m {
                                            *existing = candidate.clone();
                                        }
                                    })
                                    .or_insert(candidate);
                            }
                        }
                    }
                }
            }

            // 2. Coarse per-region vertical-overlap envelope check (catches sparse meshes)
            let mut inner_region_stats: BTreeMap<BodyMaskRegion, (f32, f32, f32, [f32; 3])> =
                BTreeMap::new();
            for s in inner.samples {
                inner_region_stats
                    .entry(s.region)
                    .and_modify(|(y_min, y_max, c_max, pt)| {
                        if s.surface_point[1] < *y_min {
                            *y_min = s.surface_point[1];
                        }
                        if s.surface_point[1] > *y_max {
                            *y_max = s.surface_point[1];
                        }
                        if s.signed_clearance_m > *c_max {
                            *c_max = s.signed_clearance_m;
                            *pt = s.surface_point;
                        }
                    })
                    .or_insert((
                        s.surface_point[1],
                        s.surface_point[1],
                        s.signed_clearance_m,
                        s.surface_point,
                    ));
            }

            let mut outer_region_stats: BTreeMap<BodyMaskRegion, (f32, f32, f32)> = BTreeMap::new();
            for s in outer.samples {
                outer_region_stats
                    .entry(s.region)
                    .and_modify(|(y_min, y_max, c_min)| {
                        if s.surface_point[1] < *y_min {
                            *y_min = s.surface_point[1];
                        }
                        if s.surface_point[1] > *y_max {
                            *y_max = s.surface_point[1];
                        }
                        if s.signed_clearance_m < *c_min {
                            *c_min = s.signed_clearance_m;
                        }
                    })
                    .or_insert((s.surface_point[1], s.surface_point[1], s.signed_clearance_m));
            }

            for (region, (in_ymin, in_ymax, in_cmax, in_pt)) in inner_region_stats {
                if let Some((out_ymin, out_ymax, out_cmin)) = outer_region_stats.get(&region) {
                    let y_overlap = in_ymax.min(*out_ymax) - in_ymin.max(*out_ymin);
                    if y_overlap >= 0.01 && in_cmax + MIN_INTER_LAYER_GAP_M > *out_cmin {
                        let key = (
                            inner.garment_id.to_string(),
                            outer.garment_id.to_string(),
                            region,
                        );
                        let overlap = (in_cmax + MIN_INTER_LAYER_GAP_M - *out_cmin).max(0.0);
                        let candidate = LayerCollisionDetail {
                            inner_garment_id: inner.garment_id.to_string(),
                            outer_garment_id: outer.garment_id.to_string(),
                            inner_layer: inner.layer,
                            outer_layer: outer.layer,
                            region,
                            inner_clearance_m: in_cmax,
                            outer_clearance_m: *out_cmin,
                            overlap_m: overlap,
                            surface_point: in_pt,
                        };
                        worst_by_key
                            .entry(key)
                            .and_modify(|existing| {
                                if candidate.overlap_m > existing.overlap_m {
                                    *existing = candidate.clone();
                                }
                            })
                            .or_insert(candidate);
                    }
                }
            }
        }
    }

    // Check monotonic nominal bands across occupied layers
    let mut monotonic_layers = worst_by_key.is_empty();
    let mut prev_hi: Option<f32> = None;
    for &(_lo, hi) in per_layer_bands.values() {
        if let Some(p_hi) = prev_hi {
            if !(p_hi < hi + 1e-4) {
                monotonic_layers = false;
            }
        }
        prev_hi = Some(hi);
    }

    let collisions: Vec<LayerCollisionDetail> = worst_by_key.into_values().collect();
    let collision_count = collisions.len() as u32;
    let passed = collisions.is_empty();

    MultiLayerClearanceReport {
        collision_count,
        colliding_sample_pairs,
        collisions,
        per_layer_measured_bands_m: per_layer_bands,
        monotonic_layers,
        passed,
    }
}

// ============================================================================
// Rigid Hardware Non-Distortion Validation
// ============================================================================

/// Result of verifying that rigid hardware parts (buckles, pauldrons, belts, hat crowns,
/// quivers, cuirass plates) preserved exact edge lengths without rubbery shear/squashing.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RigidHardwareClearanceReport {
    pub max_edge_distortion_ratio: f32,
    pub non_distorted: bool,
    pub min_clearance_m: f32,
    pub max_penetration_m: f32,
    pub passed: bool,
}

/// Validates edge-length rigidity and true body surface clearance for a rigid garment part.
pub fn validate_rigid_hardware_clearance(
    body_cage: &BodyCage,
    source_vertices: &[[f32; 3]],
    fitted_vertices: &[[f32; 3]],
    triangles: &[[usize; 3]],
) -> RigidHardwareClearanceReport {
    let mut max_ratio = 0.0_f32;
    for &[ia, ib, ic] in triangles {
        for (u, v) in [(ia, ib), (ib, ic), (ic, ia)] {
            if let (Some(&sa), Some(&sb), Some(&fa), Some(&fb)) = (
                source_vertices.get(u),
                source_vertices.get(v),
                fitted_vertices.get(u),
                fitted_vertices.get(v),
            ) {
                let src_len = vec3_dist(sa, sb);
                let fit_len = vec3_dist(fa, fb);
                if src_len > 1e-6 {
                    let ratio = (fit_len - src_len).abs() / src_len;
                    if ratio > max_ratio {
                        max_ratio = ratio;
                    }
                }
            }
        }
    }

    let metrics = measure_shell_clearance(body_cage, fitted_vertices);
    let non_distorted = max_ratio.is_finite() && max_ratio <= MAX_RIGID_EDGE_DISTORTION_RATIO;
    let passed = non_distorted && metrics.max_penetration_m <= MAX_STATIC_PENETRATION_M;

    RigidHardwareClearanceReport {
        max_edge_distortion_ratio: max_ratio,
        non_distorted,
        min_clearance_m: metrics.min_clearance_m,
        max_penetration_m: metrics.max_penetration_m,
        passed,
    }
}

// ============================================================================
// Split-Skirt / Hem Gait Swing Clearance Solver (Astra Section 16.4)
// ============================================================================

/// Lightweight vertex weight entry consumed by clearance & fit solvers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkinWeight {
    pub bone: String,
    pub weight: f32,
}

/// Articulated thigh/skirt gait ROM pose definition (`rx < 0` swings thigh forward `+Z`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SkirtGaitPose {
    pub pose_name: String,
    pub thigh_l_pitch_rad: f32,
    pub thigh_r_pitch_rad: f32,
    pub thigh_l_abduct_rad: f32,
    pub thigh_r_abduct_rad: f32,
    pub skirt_f_pitch_rad: f32,
    pub skirt_b_pitch_rad: f32,
}

impl SkirtGaitPose {
    /// Canonical 6-pose ROM sweep covering idle, walk, sprint, crouch, sit, and mount riding.
    pub fn canonical_rom_sweep() -> Vec<Self> {
        vec![
            Self {
                pose_name: "idle".to_string(),
                thigh_l_pitch_rad: 0.0,
                thigh_r_pitch_rad: 0.0,
                thigh_l_abduct_rad: 0.0,
                thigh_r_abduct_rad: 0.0,
                skirt_f_pitch_rad: 0.0,
                skirt_b_pitch_rad: 0.0,
            },
            Self {
                pose_name: "walk_stride".to_string(),
                thigh_l_pitch_rad: -0.52,
                thigh_r_pitch_rad: 0.35,
                thigh_l_abduct_rad: 0.0,
                thigh_r_abduct_rad: 0.0,
                skirt_f_pitch_rad: -0.60,
                skirt_b_pitch_rad: 0.42,
            },
            Self {
                pose_name: "sprint_stride".to_string(),
                thigh_l_pitch_rad: -0.95,
                thigh_r_pitch_rad: 0.62,
                thigh_l_abduct_rad: 0.0,
                thigh_r_abduct_rad: 0.0,
                skirt_f_pitch_rad: -1.06,
                skirt_b_pitch_rad: 0.72,
            },
            Self {
                pose_name: "crouch".to_string(),
                thigh_l_pitch_rad: -1.28,
                thigh_r_pitch_rad: -1.28,
                thigh_l_abduct_rad: -0.08,
                thigh_r_abduct_rad: 0.08,
                skirt_f_pitch_rad: -1.38,
                skirt_b_pitch_rad: 0.20,
            },
            Self {
                pose_name: "sit".to_string(),
                thigh_l_pitch_rad: -1.45,
                thigh_r_pitch_rad: -1.45,
                thigh_l_abduct_rad: -0.06,
                thigh_r_abduct_rad: 0.06,
                skirt_f_pitch_rad: -1.54,
                skirt_b_pitch_rad: 0.16,
            },
            Self {
                pose_name: "mount_ride".to_string(),
                thigh_l_pitch_rad: -0.82,
                thigh_r_pitch_rad: -0.82,
                thigh_l_abduct_rad: -0.38,
                thigh_r_abduct_rad: 0.38,
                skirt_f_pitch_rad: -0.92,
                skirt_b_pitch_rad: 0.32,
            },
        ]
    }

    /// Extracts thigh/skirt pitch & abduction angles from an evaluated `MotionPoseFrameV2`.
    pub fn from_motion_frame(idx: usize, frame: &MotionPoseFrameV2) -> Self {
        let mut thigh_l_pitch = 0.0_f32;
        let mut thigh_r_pitch = 0.0_f32;
        let mut thigh_l_abduct = 0.0_f32;
        let mut thigh_r_abduct = 0.0_f32;
        let mut skirt_f_pitch: Option<f32> = None;
        let mut skirt_b_pitch: Option<f32> = None;

        for (bone, q) in frame.bone_names.iter().zip(&frame.local_rotations) {
            let (rx, _ry, rz) = quat_to_xyz_approx(*q);
            match bone.as_str() {
                "thigh.L" => {
                    thigh_l_pitch = rx;
                    thigh_l_abduct = rz;
                }
                "thigh.R" => {
                    thigh_r_pitch = rx;
                    thigh_r_abduct = rz;
                }
                "skirt_F" => skirt_f_pitch = Some(rx),
                "skirt_B" => skirt_b_pitch = Some(rx),
                _ => {}
            }
        }

        // Derive natural passive skirt swing when the pose frame omits explicit skirt bones.
        let min_fwd = thigh_l_pitch.min(thigh_r_pitch).min(0.0);
        let max_back = thigh_l_pitch.max(thigh_r_pitch).max(0.0);
        let sf = skirt_f_pitch.unwrap_or_else(|| if min_fwd < -0.05 { min_fwd - 0.10 } else { 0.0 });
        let sb = skirt_b_pitch.unwrap_or_else(|| if max_back > 0.05 { max_back + 0.08 } else { 0.0 });

        Self {
            pose_name: format!("pose_frame_{idx}_{}ms", frame.sim_ms),
            thigh_l_pitch_rad: thigh_l_pitch,
            thigh_r_pitch_rad: thigh_r_pitch,
            thigh_l_abduct_rad: thigh_l_abduct,
            thigh_r_abduct_rad: thigh_r_abduct,
            skirt_f_pitch_rad: sf,
            skirt_b_pitch_rad: sb,
        }
    }
}

/// View of one fitted skirt/hem part passed into the dynamic gait sweep validator.
#[derive(Debug, Clone)]
pub struct SkirtPartView<'a> {
    pub part_id: &'a str,
    pub split_skirt_side: Option<SplitSkirtSide>,
    pub vertices: &'a [[f32; 3]],
    pub triangles: &'a [[usize; 3]],
    pub weights: &'a [Vec<SkinWeight>],
}

/// Diagnostic result of evaluating split-skirt articulation and thigh gait ROM sweeps.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SplitSkirtClearanceReport {
    pub has_front_panel: bool,
    pub has_back_panel: bool,
    pub welded_cylinder_detected: bool,
    pub evaluated_poses: Vec<String>,
    pub worst_pose: String,
    pub min_thigh_clearance_m: f32,
    pub max_thigh_penetration_m: f32,
    pub passed: bool,
    pub failure_reason: Option<String>,
}

/// Evaluates split-skirt structure (open lateral slits, distinct `skirt_F`/`skirt_B` weighting)
/// and runs dynamic pelvis + thigh ROM sweeps across canonical postures and caller pose frames.
pub fn validate_split_skirt_gait_clearance(
    body_cage: &BodyCage,
    parts: &[SkirtPartView<'_>],
    extra_poses: &[MotionPoseFrameV2],
) -> SplitSkirtClearanceReport {
    let mut poses = SkirtGaitPose::canonical_rom_sweep();
    for (idx, frame) in extra_poses.iter().enumerate() {
        poses.push(SkirtGaitPose::from_motion_frame(idx, frame));
    }

    let hip_l = body_cage
        .skeleton_bind
        .get("thigh.L")
        .map(|b| b.rest_world_pos_m)
        .unwrap_or([-body_cage.landmarks.leg.hip[0], body_cage.landmarks.leg.hip[1], body_cage.landmarks.leg.hip[2]]);
    let hip_r = body_cage
        .skeleton_bind
        .get("thigh.R")
        .map(|b| b.rest_world_pos_m)
        .unwrap_or(body_cage.landmarks.leg.hip);
    let knee_l = [-body_cage.landmarks.leg.knee[0], body_cage.landmarks.leg.knee[1], body_cage.landmarks.leg.knee[2]];
    let knee_r = body_cage.landmarks.leg.knee;
    let thigh_radius = body_cage
        .collision_capsules
        .get("thigh.L")
        .map(|c| c.radius_m)
        .unwrap_or(0.082 * body_cage.profile.scales.hip_x);
    // Use the bilateral hip flexion axis for concentric skirt-over-thigh sweep clearance
    // so front/back split panels drape over flexing thighs without pivot-offset clipping.
    let hip_flex_axis = [
        0.0,
        0.5 * (hip_l[1] + hip_r[1]),
        0.5 * (hip_l[2] + hip_r[2]),
    ];
    let skirt_f_pivot = hip_flex_axis;
    let skirt_b_pivot = hip_flex_axis;

    let mut has_front_panel = false;
    let mut has_back_panel = false;
    let mut welded_cylinder_detected = false;
    let slit_y_threshold = body_cage.landmarks.crotch_y - 0.015;

    for part in parts {
        if part.split_skirt_side == Some(SplitSkirtSide::Front) {
            has_front_panel = true;
        }
        if part.split_skirt_side == Some(SplitSkirtSide::Back) {
            has_back_panel = true;
        }

        let mut vert_has_f = vec![false; part.vertices.len()];
        let mut vert_has_b = vec![false; part.vertices.len()];
        for (vi, wlist) in part.weights.iter().enumerate() {
            for w in wlist {
                if w.bone == "skirt_F" && w.weight > 0.25 {
                    has_front_panel = true;
                    if let Some(slot) = vert_has_f.get_mut(vi) {
                        *slot = true;
                    }
                }
                if w.bone == "skirt_B" && w.weight > 0.25 {
                    has_back_panel = true;
                    if let Some(slot) = vert_has_b.get_mut(vi) {
                        *slot = true;
                    }
                }
            }
        }

        // Detect welded cylinder: triangles below crotch directly bridging front (+Z) & back (-Z) panels
        for &[ia, ib, ic] in part.triangles {
            let tri_verts = [ia, ib, ic];
            let below_slit = tri_verts.iter().all(|&idx| {
                part.vertices
                    .get(idx)
                    .map(|p| p[1] < slit_y_threshold)
                    .unwrap_or(false)
            });
            if below_slit {
                let any_f = tri_verts.iter().any(|&idx| vert_has_f.get(idx).copied().unwrap_or(false));
                let any_b = tri_verts.iter().any(|&idx| vert_has_b.get(idx).copied().unwrap_or(false));
                if any_f && any_b {
                    welded_cylinder_detected = true;
                }
            }
        }
    }

    let mut evaluated_poses = Vec::with_capacity(poses.len());
    let mut min_clearance = f32::INFINITY;
    let mut worst_pose = "idle".to_string();

    let thigh_l_vec = vec3_sub(knee_l, hip_l);
    let thigh_r_vec = vec3_sub(knee_r, hip_r);

    for pose in &poses {
        evaluated_poses.push(pose.pose_name.clone());

        let posed_knee_l = vec3_add(
            hip_l,
            rotate_z(rotate_x(thigh_l_vec, pose.thigh_l_pitch_rad), pose.thigh_l_abduct_rad),
        );
        let posed_knee_r = vec3_add(
            hip_r,
            rotate_z(rotate_x(thigh_r_vec, pose.thigh_r_pitch_rad), pose.thigh_r_abduct_rad),
        );

        for part in parts {
            for (vi, &v) in part.vertices.iter().enumerate() {
                // Only evaluate hem vertices below hip height where thighs sweep
                if v[1] > body_cage.landmarks.crotch_y + 0.02 {
                    continue;
                }
                let posed_v = skin_skirt_vertex(
                    v,
                    part.weights.get(vi).map(Vec::as_slice).unwrap_or(&[]),
                    skirt_f_pivot,
                    skirt_b_pivot,
                    hip_l,
                    hip_r,
                    pose,
                );
                let d_l = point_to_capsule_sdf(posed_v, hip_l, posed_knee_l, thigh_radius);
                let d_r = point_to_capsule_sdf(posed_v, hip_r, posed_knee_r, thigh_radius);
                let d = d_l.min(d_r);
                if d < min_clearance {
                    min_clearance = d;
                    worst_pose = pose.pose_name.clone();
                }
            }
        }
    }

    if !min_clearance.is_finite() {
        min_clearance = 0.0;
    }
    let max_penetration = (-min_clearance).max(0.0);

    let failure_reason = if !has_front_panel || !has_back_panel {
        Some("split-skirt garment missing distinct skirt_F and skirt_B panels".to_string())
    } else if welded_cylinder_detected {
        Some("front and back skirt panels are welded into a rigid closed cylinder".to_string())
    } else if max_penetration > MAX_DYNAMIC_SKIRT_PENETRATION_M {
        Some(format!(
            "skirt hem collided with posed thigh during '{worst_pose}' (penetration {:.4}m > {:.4}m)",
            max_penetration, MAX_DYNAMIC_SKIRT_PENETRATION_M
        ))
    } else {
        None
    };

    SplitSkirtClearanceReport {
        has_front_panel,
        has_back_panel,
        welded_cylinder_detected,
        evaluated_poses,
        worst_pose,
        min_thigh_clearance_m: min_clearance,
        max_thigh_penetration_m: max_penetration,
        passed: failure_reason.is_none(),
        failure_reason,
    }
}

fn skin_skirt_vertex(
    v: [f32; 3],
    weights: &[SkinWeight],
    skirt_f_pivot: [f32; 3],
    skirt_b_pivot: [f32; 3],
    hip_l: [f32; 3],
    hip_r: [f32; 3],
    pose: &SkirtGaitPose,
) -> [f32; 3] {
    if weights.is_empty() {
        return v;
    }

    // Use volume-preserving spherical hinge blending for pelvis + skirt_F / skirt_B panels
    // (eliminates linear-blend candy-wrapper radial collapse during deep crouch/sit postures).
    let mut w_sf = 0.0_f32;
    let mut w_sb = 0.0_f32;
    let mut w_pelvis = 0.0_f32;
    let mut has_thigh = false;
    for inf in weights {
        match inf.bone.as_str() {
            "skirt_F" => w_sf += inf.weight,
            "skirt_B" => w_sb += inf.weight,
            "pelvis" => w_pelvis += inf.weight,
            "thigh.L" | "thigh.R" => has_thigh = true,
            _ => {}
        }
    }
    if !has_thigh && (w_sf + w_pelvis > 0.999) && w_sf > 1e-4 {
        return vec3_add(
            skirt_f_pivot,
            rotate_x(vec3_sub(v, skirt_f_pivot), pose.skirt_f_pitch_rad * w_sf),
        );
    }
    if !has_thigh && (w_sb + w_pelvis > 0.999) && w_sb > 1e-4 {
        return vec3_add(
            skirt_b_pivot,
            rotate_x(vec3_sub(v, skirt_b_pivot), pose.skirt_b_pitch_rad * w_sb),
        );
    }

    let mut accum = [0.0_f32; 3];
    let mut w_sum = 0.0_f32;
    for inf in weights {
        let transformed = match inf.bone.as_str() {
            "skirt_F" => vec3_add(
                skirt_f_pivot,
                rotate_x(vec3_sub(v, skirt_f_pivot), pose.skirt_f_pitch_rad),
            ),
            "skirt_B" => vec3_add(
                skirt_b_pivot,
                rotate_x(vec3_sub(v, skirt_b_pivot), pose.skirt_b_pitch_rad),
            ),
            "thigh.L" => vec3_add(
                hip_l,
                rotate_z(
                    rotate_x(vec3_sub(v, hip_l), pose.thigh_l_pitch_rad),
                    pose.thigh_l_abduct_rad,
                ),
            ),
            "thigh.R" => vec3_add(
                hip_r,
                rotate_z(
                    rotate_x(vec3_sub(v, hip_r), pose.thigh_r_pitch_rad),
                    pose.thigh_r_abduct_rad,
                ),
            ),
            _ => v,
        };
        accum[0] += transformed[0] * inf.weight;
        accum[1] += transformed[1] * inf.weight;
        accum[2] += transformed[2] * inf.weight;
        w_sum += inf.weight;
    }
    if w_sum > 1e-6 {
        [accum[0] / w_sum, accum[1] / w_sum, accum[2] / w_sum]
    } else {
        v
    }
}

// ============================================================================
// Special Head-Shape & Hair Coexistence Validation
// ============================================================================

/// Single collision between a headwear/mask shell and a race's protruding head anatomy.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeadFeatureCollision {
    pub feature_id: String,
    pub kind: HeadFeatureKind,
    pub trait_tag: String,
    pub required_accommodation: String,
    pub penetration_m: f32,
}

/// Complete report for special head-shape clearance (horns, elf/beastkin ears, tusks, snout, etc.)
/// and hair-vs-headwear coexistence.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeadShapeClearanceReport {
    pub checked_features: Vec<String>,
    pub excluded_traits_hit: Vec<String>,
    pub accommodations_used: Vec<String>,
    pub collisions: Vec<HeadFeatureCollision>,
    pub hair_coexistence_valid: bool,
    pub passed: bool,
}

/// Validates headwear/face accessories against all protruding species head features on `body_cage`,
/// verifying pass-through cutouts / accommodations and non-mutating hair coexistence.
pub fn validate_head_feature_clearance(
    body_cage: &BodyCage,
    descriptor: &GarmentDescriptorV2,
    fitted_parts: &[(&[String], &[[f32; 3]], &[[usize; 3]])],
    hair_state: Option<(&str, &HairCoexistenceState)>,
) -> HeadShapeClearanceReport {
    let mut excluded_traits_hit = Vec::new();
    for trait_id in &body_cage.profile.anatomical_traits {
        if descriptor.excluded_traits.iter().any(|e| e == trait_id) {
            excluded_traits_hit.push(trait_id.clone());
        }
    }

    let is_head_or_face_garment = descriptor.mount_slots.iter().any(|m| {
        matches!(
            m,
            MountSlot::Hat
                | MountSlot::Helmet
                | MountSlot::Crown
                | MountSlot::Mask
                | MountSlot::Eyes
                | MountSlot::EarL
                | MountSlot::EarR
                | MountSlot::HornL
                | MountSlot::HornR
        )
    });

    let mut checked_features = Vec::new();
    let mut accommodations_used = Vec::new();
    let mut collisions = Vec::new();

    if is_head_or_face_garment {
        let mut all_openings: BTreeSet<&str> = BTreeSet::new();
        for (openings, _, _) in fitted_parts {
            for op in *openings {
                all_openings.insert(op.as_str());
            }
        }
        for part in &descriptor.garment_parts {
            for op in &part.declared_openings {
                all_openings.insert(op.as_str());
            }
        }

        for vol in &body_cage.head_feature_volumes {
            checked_features.push(vol.feature_id.clone());
            let min_dist = min_distance_feature_axis_to_mesh(vol, fitted_parts);
            let penetration = (vol.radius_m - min_dist).max(0.0);

            if penetration > 0.002 {
                let has_explicit_accommodation = descriptor
                    .accommodation_ids
                    .iter()
                    .any(|a| a == &vol.required_accommodation);
                let has_opening_passthrough = feature_opening_satisfies(vol.kind, &all_openings);

                if has_explicit_accommodation || has_opening_passthrough {
                    if !accommodations_used.contains(&vol.required_accommodation) {
                        accommodations_used.push(vol.required_accommodation.clone());
                    }
                } else {
                    collisions.push(HeadFeatureCollision {
                        feature_id: vol.feature_id.clone(),
                        kind: vol.kind,
                        trait_tag: vol.trait_tag.clone(),
                        required_accommodation: vol.required_accommodation.clone(),
                        penetration_m: penetration,
                    });
                }
            }
        }
    }

    let hair_coexistence_valid = match hair_state {
        None => true,
        Some((saved_recipe_hair_id, state)) => {
            let id_preserved = state.active_hairstyle_id == saved_recipe_hair_id;
            let mode_valid = if descriptor.mount_slots.contains(&MountSlot::Helmet) {
                matches!(
                    state.render_variant,
                    HairRenderVariant::UnderHelmet | HairRenderVariant::HiddenRegions
                )
            } else if descriptor.mount_slots.contains(&MountSlot::Hat) {
                matches!(
                    state.render_variant,
                    HairRenderVariant::UnderHat
                        | HairRenderVariant::UnderHelmet
                        | HairRenderVariant::HiddenRegions
                )
            } else {
                true
            };
            id_preserved && mode_valid
        }
    };

    let passed =
        excluded_traits_hit.is_empty() && collisions.is_empty() && hair_coexistence_valid;

    HeadShapeClearanceReport {
        checked_features,
        excluded_traits_hit,
        accommodations_used,
        collisions,
        hair_coexistence_valid,
        passed,
    }
}

fn feature_opening_satisfies(kind: HeadFeatureKind, openings: &BTreeSet<&str>) -> bool {
    match kind {
        HeadFeatureKind::PointedEar | HeadFeatureKind::BeastkinEar => {
            openings.contains("ear_slit")
                || openings.contains("ear_cutout")
                || openings.contains("open_ears")
        }
        HeadFeatureKind::Horn => {
            openings.contains("horn_cutout")
                || openings.contains("horn_slot")
                || openings.contains("open_crown")
        }
        HeadFeatureKind::Tusk => {
            openings.contains("tusk_vent")
                || openings.contains("open_jaw")
                || openings.contains("jaw_cutout")
        }
        HeadFeatureKind::Snout => {
            openings.contains("snout_visor")
                || openings.contains("open_visor")
                || openings.contains("open_face")
        }
        HeadFeatureKind::BraidedBeard => {
            openings.contains("beard_collar") || openings.contains("open_chin")
        }
        HeadFeatureKind::Halo | HeadFeatureKind::FungalCap => {
            openings.contains("crown_open") || openings.contains("halo_offset")
        }
    }
}

fn min_distance_feature_axis_to_mesh(
    vol: &HeadFeatureVolume,
    parts: &[(&[String], &[[f32; 3]], &[[usize; 3]])],
) -> f32 {
    const SAMPLES: usize = 11;
    let mut best = f32::INFINITY;
    for si in 0..SAMPLES {
        let t = si as f32 / (SAMPLES - 1) as f32;
        let p = [
            vol.p0[0] + (vol.p1[0] - vol.p0[0]) * t,
            vol.p0[1] + (vol.p1[1] - vol.p0[1]) * t,
            vol.p0[2] + (vol.p1[2] - vol.p0[2]) * t,
        ];
        for &(_, verts, tris) in parts {
            for &[ia, ib, ic] in tris {
                if let (Some(&va), Some(&vb), Some(&vc)) =
                    (verts.get(ia), verts.get(ib), verts.get(ic))
                {
                    let (q, _) = closest_point_on_triangle(p, va, vb, vc);
                    let d = vec3_dist(p, q);
                    if d < best {
                        best = d;
                    }
                }
            }
        }
    }
    best
}

// ============================================================================
// XPBD Cloth Panel Anchor & Clearance Validation (Astra Section 16.5)
// ============================================================================

/// Validated XPBD cloth anchor plan scaled to the target `BodyCage`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ValidatedClothAnchorPlan {
    pub panel_id: String,
    pub socket_id: String,
    pub anchor_bones: Vec<String>,
    pub scaled_anchor_world_m: [f32; 3],
    pub scaled_anchor_offset_m: [f32; 3],
    pub width_m: f32,
    pub height_m: f32,
    pub pinned_edge: String,
    pub grid_size: [u8; 2],
    pub thickness_m: f32,
    pub min_clearance_m: f32,
    pub max_backward_penetration_m: f32,
    pub collision_capsules: Vec<String>,
    pub stiffness: f32,
    pub damping: f32,
    pub wind_drag: f32,
    pub material_id: String,
    pub measured_anchor_clearance_m: f32,
}

/// Validates and scales an Opt 3 XPBD cloth panel anchor onto `target_cage`.
pub fn validate_and_scale_cloth_panel(
    target_cage: &BodyCage,
    available_bones: &BTreeSet<String>,
    panel: &ClothPanelDescriptorV2,
) -> Result<ValidatedClothAnchorPlan, String> {
    if panel.pinned_edge != "top" {
        return Err(format!(
            "cloth panel '{}' pinnedEdge '{}' must be 'top'",
            panel.id, panel.pinned_edge
        ));
    }
    if !panel.min_clearance_m.is_finite() || panel.min_clearance_m < MIN_CLOTH_CLEARANCE_M {
        return Err(format!(
            "cloth panel '{}' minClearanceM {} < {}m floor",
            panel.id, panel.min_clearance_m, MIN_CLOTH_CLEARANCE_M
        ));
    }
    if !panel.max_backward_penetration_m.is_finite() || panel.max_backward_penetration_m != 0.0 {
        return Err(format!(
            "cloth panel '{}' maxBackwardPenetrationM {} must equal 0.0",
            panel.id, panel.max_backward_penetration_m
        ));
    }
    if !(6..=10).contains(&panel.grid_size[0]) || !(8..=12).contains(&panel.grid_size[1]) {
        return Err(format!(
            "cloth panel '{}' gridSize [{}, {}] outside [6..=10, 8..=12]",
            panel.id, panel.grid_size[0], panel.grid_size[1]
        ));
    }
    for bone in &panel.anchor_bones {
        if !available_bones.contains(bone) {
            return Err(format!(
                "cloth panel '{}' references missing skeleton bone '{bone}'",
                panel.id
            ));
        }
    }
    if panel.collision_capsules.is_empty() {
        return Err(format!(
            "cloth panel '{}' requires at least one collision capsule",
            panel.id
        ));
    }
    for cap in &panel.collision_capsules {
        if !target_cage.collision_capsules.contains_key(cap)
            && !target_cage.skeleton_bind.contains_key(cap)
        {
            return Err(format!(
                "cloth panel '{}' references unknown collision capsule '{cap}'",
                panel.id
            ));
        }
    }

    let Some(socket_world) = target_cage.anchor_world_position(&panel.socket_id) else {
        return Err(format!(
            "cloth panel '{}' targets unknown socket '{}'",
            panel.id, panel.socket_id
        ));
    };

    let s = &target_cage.profile.scales;
    let scaled_offset = [
        panel.anchor_offset[0] * s.shoulder_x,
        panel.anchor_offset[1] * s.torso_y,
        panel.anchor_offset[2] * s.depth_z,
    ];
    let mut anchor_world = vec3_add(socket_world, scaled_offset);

    // Measure actual anchor point clearance against target cage surface; if inside skin, fail closed!
    let bind = target_cage.closest_surface_binding(anchor_world);
    if bind.signed_clearance_m < -MAX_STATIC_PENETRATION_M {
        return Err(format!(
            "cloth panel '{}' anchor penetrates target body cage by {:.4}m",
            panel.id, -bind.signed_clearance_m
        ));
    }
    // If anchor lies cleanly outside body surface but closer than panel.min_clearance_m,
    // push along outward surface normal to preserve minimum starting XPBD clearance.
    let measured_clearance = if bind.signed_clearance_m < panel.min_clearance_m {
        let push = panel.min_clearance_m - bind.signed_clearance_m;
        let n = vec3_normalize(bind.surface_normal);
        if vec3_len(n) > 1e-5 {
            anchor_world = vec3_add(anchor_world, vec3_scale(n, push));
            target_cage.closest_surface_binding(anchor_world).signed_clearance_m
        } else {
            bind.signed_clearance_m
        }
    } else {
        bind.signed_clearance_m
    };

    let final_offset = vec3_sub(anchor_world, socket_world);

    Ok(ValidatedClothAnchorPlan {
        panel_id: panel.id.clone(),
        socket_id: panel.socket_id.clone(),
        anchor_bones: panel.anchor_bones.clone(),
        scaled_anchor_world_m: anchor_world,
        scaled_anchor_offset_m: final_offset,
        width_m: panel.width_m * s.shoulder_x,
        height_m: panel.height_m * s.overall_y,
        pinned_edge: panel.pinned_edge.clone(),
        grid_size: panel.grid_size,
        thickness_m: panel.thickness_m,
        min_clearance_m: panel.min_clearance_m,
        max_backward_penetration_m: panel.max_backward_penetration_m,
        collision_capsules: panel.collision_capsules.clone(),
        stiffness: panel.stiffness,
        damping: panel.damping,
        wind_drag: panel.wind_drag,
        material_id: panel.material_id.clone(),
        measured_anchor_clearance_m: measured_clearance,
    })
}

// ============================================================================
// Small Rotation Helpers
// ============================================================================

#[inline]
fn rotate_x(v: [f32; 3], rad: f32) -> [f32; 3] {
    let (s, c) = rad.sin_cos();
    [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]
}

#[inline]
fn rotate_z(v: [f32; 3], rad: f32) -> [f32; 3] {
    let (s, c) = rad.sin_cos();
    [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]
}

#[inline]
fn quat_to_xyz_approx(q: [f32; 4]) -> (f32, f32, f32) {
    let [x, y, z, w] = q;
    let sinr_cosp = 2.0 * (w * x + y * z);
    let cosr_cosp = 1.0 - 2.0 * (x * x + y * y);
    let rx = sinr_cosp.atan2(cosr_cosp);

    let sinp = (2.0 * (w * y - z * x)).clamp(-1.0, 1.0);
    let ry = sinp.asin();

    let siny_cosp = 2.0 * (w * z + x * y);
    let cosy_cosp = 1.0 - 2.0 * (y * y + z * z);
    let rz = siny_cosp.atan2(cosy_cosp);
    (rx, ry, rz)
}
