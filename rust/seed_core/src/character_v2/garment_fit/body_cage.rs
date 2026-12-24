//! Layer 1: Exact species/body anatomical landmarks, per-bone cages, and protected organ regions.
//!
//! Measures shoulder acromion width, chest/bust circumference, waist, hip/pelvis,
//! limb lengths and radii, ankle/foot dimensions, and explicit protected species
//! organ regions (horns, long ears, wings, tails, fungal caps, crests, snouts,
//! tusks, halos, braided beards) for deterministic bone-local garment fitting.

use std::collections::{BTreeMap, BTreeSet};
use std::f32::consts::PI;

use serde::{Deserialize, Serialize};

use super::super::body_cage::{BodyCage as V2BodyCage, HeadFeatureKind};
use super::super::types::BodyMaskRegion;

/// Canonical 1 cm voxel grid pitch in meters.
pub const VOXEL_SIZE_M: f32 = 0.01;

/// Canonical garment mount/wearable slot categories recognized by the 4-layer fitter.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GarmentSlot {
    Upper,
    ArmorChest,
    Shawl,
    Lower,
    Skirt,
    Greaves,
    Belt,
    Cape,
    Footwear,
    Hat,
    Helmet,
    Mask,
    EarAccessory,
    Gloves,
    Hair,
}

impl GarmentSlot {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Upper => "outer_top",
            Self::ArmorChest => "armor_chest",
            Self::Shawl => "shawl",
            Self::Lower => "outer_bottom",
            Self::Skirt => "skirt",
            Self::Greaves => "greaves",
            Self::Belt => "belt",
            Self::Cape => "cape",
            Self::Footwear => "footwear",
            Self::Hat => "hat",
            Self::Helmet => "helmet",
            Self::Mask => "mask",
            Self::EarAccessory => "ear_accessory",
            Self::Gloves => "gloves",
            Self::Hair => "hair",
        }
    }

    pub fn parse_slot(raw: &str) -> Option<Self> {
        match raw.trim().to_ascii_lowercase().as_str() {
            "upper" | "under_top" | "outer_top" | "upper_outfit" => Some(Self::Upper),
            "armor_chest" => Some(Self::ArmorChest),
            "shawl" => Some(Self::Shawl),
            "lower" | "under_bottom" | "outer_bottom" | "lower_outfit" => Some(Self::Lower),
            "skirt" => Some(Self::Skirt),
            "greaves" => Some(Self::Greaves),
            "belt" | "belt.l" | "belt.r" | "apron" | "waist_ornament" => Some(Self::Belt),
            "cape" | "cloak_backpiece" | "back_accessory" => Some(Self::Cape),
            "footwear" | "footwear_shoes" | "foot.l" | "foot.r" => Some(Self::Footwear),
            "hat" | "crown" | "headwear_hat" => Some(Self::Hat),
            "helmet" => Some(Self::Helmet),
            "mask" | "eyes" | "face_accessory" => Some(Self::Mask),
            "ear.l" | "ear.r" | "ear_accessory" | "horn.l" | "horn.r" => Some(Self::EarAccessory),
            "gloves" | "glove.l" | "glove.r" | "bracer.l" | "bracer.r" => Some(Self::Gloves),
            "hair" => Some(Self::Hair),
            _ => None,
        }
    }

    /// Canonical bones legally associated with this garment slot.
    pub fn allowed_bones(self) -> &'static [&'static str] {
        match self {
            Self::Upper | Self::ArmorChest | Self::Shawl => &[
                "pelvis",
                "spine",
                "chest",
                "neck",
                "shoulder.L",
                "shoulder.R",
                "upperArm.L",
                "upperArm.R",
                "forearm.L",
                "forearm.R",
                "hand.L",
                "hand.R",
            ],
            Self::Lower | Self::Skirt => &[
                "pelvis",
                "spine",
                "thigh.L",
                "thigh.R",
                "shin.L",
                "shin.R",
                "foot.L",
                "foot.R",
                "skirt_F",
                "skirt_B",
            ],
            Self::Greaves => &["thigh.L", "thigh.R", "shin.L", "shin.R", "foot.L", "foot.R"],
            Self::Belt => &["pelvis", "spine", "thigh.L", "thigh.R"],
            Self::Cape => &[
                "chest",
                "spine",
                "pelvis",
                "neck",
                "shoulder.L",
                "shoulder.R",
                "upperArm.L",
                "upperArm.R",
            ],
            Self::Footwear => &["shin.L", "shin.R", "foot.L", "foot.R"],
            Self::Hat | Self::Helmet | Self::Mask | Self::EarAccessory | Self::Hair => {
                &["head", "neck"]
            }
            Self::Gloves => &["forearm.L", "forearm.R", "hand.L", "hand.R"],
        }
    }
}

/// Exact anatomical landmarks and circumferential body measurements (meters).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnatomicalLandmarks {
    pub stature_m: f32,
    pub sole_y_m: f32,
    pub ankle_y_m: f32,
    pub knee_y_m: f32,
    pub crotch_y_m: f32,
    pub pelvis_y_m: f32,
    pub waist_y_m: f32,
    pub chest_y_m: f32,
    pub shoulder_y_m: f32,
    pub neck_base_y_m: f32,
    pub chin_y_m: f32,
    pub eye_line_y_m: f32,
    pub crown_y_m: f32,
    pub shoulder_acromion_width_m: f32,
    pub chest_bust_circumference_m: f32,
    pub chest_width_m: f32,
    pub chest_depth_m: f32,
    pub waist_circumference_m: f32,
    pub waist_width_m: f32,
    pub waist_depth_m: f32,
    pub hip_pelvis_circumference_m: f32,
    pub hip_width_m: f32,
    pub hip_depth_m: f32,
    pub upper_arm_length_m: f32,
    pub upper_arm_radius_m: f32,
    pub forearm_length_m: f32,
    pub forearm_radius_m: f32,
    pub thigh_length_m: f32,
    pub thigh_radius_m: f32,
    pub shin_length_m: f32,
    pub shin_radius_m: f32,
    pub ankle_circumference_m: f32,
    pub foot_length_m: f32,
    pub foot_width_m: f32,
    pub foot_height_m: f32,
    pub head_width_m: f32,
    pub head_depth_m: f32,
    pub head_height_m: f32,
}

/// Local coordinate frame and cross-section cage measured for a single skeleton bone.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoneCageSegment {
    pub bone: String,
    pub parent: Option<String>,
    /// Proximal joint origin in bind space (meters).
    pub origin_m: [f32; 3],
    /// Distal joint or anatomical segment tip in bind space (meters).
    pub end_m: [f32; 3],
    /// Unit longitudinal axis from origin toward end.
    pub axis: [f32; 3],
    /// Longitudinal segment length in meters.
    pub length_m: f32,
    /// Cross-section centerline midpoint in bind space (meters).
    pub center_m: [f32; 3],
    /// Lateral half-width (X radius) around `center_m` in meters.
    pub radius_x_m: f32,
    /// Anterior (+Z) half-depth from `center_m` in meters.
    pub radius_z_front_m: f32,
    /// Posterior (-Z) half-depth from `center_m` in meters.
    pub radius_z_back_m: f32,
    /// Axis-aligned segment min bounds in bind space (meters).
    pub bounds_min_m: [f32; 3],
    /// Axis-aligned segment max bounds in bind space (meters).
    pub bounds_max_m: [f32; 3],
}

impl BoneCageSegment {
    /// Asymmetric elliptical circumference around this bone segment in meters.
    pub fn circumference_m(&self) -> f32 {
        ellipse_circumference_m(self.radius_x_m, self.radius_z_front_m, self.radius_z_back_m)
    }

    /// Evaluates normalized radial distance (<= 1.0 means inside the bone cage cross-section).
    pub fn radial_ratio(&self, pos_m: [f32; 3]) -> f32 {
        let dx = (pos_m[0] - self.center_m[0]).abs() / self.radius_x_m.max(1e-4);
        let dz_raw = pos_m[2] - self.center_m[2];
        let rz = if dz_raw >= 0.0 {
            self.radius_z_front_m.max(1e-4)
        } else {
            self.radius_z_back_m.max(1e-4)
        };
        let dz = dz_raw.abs() / rz;
        (dx * dx + dz * dz).sqrt()
    }

    /// Evaluates signed radial distance in meters from the bone cage shell (negative = inside body).
    pub fn signed_radial_clearance_m(&self, pos_m: [f32; 3]) -> f32 {
        let dx = pos_m[0] - self.center_m[0];
        let dz = pos_m[2] - self.center_m[2];
        let rz = if dz >= 0.0 {
            self.radius_z_front_m.max(1e-4)
        } else {
            self.radius_z_back_m.max(1e-4)
        };
        let rx = self.radius_x_m.max(1e-4);
        let r = (dx * dx + dz * dz).sqrt();
        if r < 1e-6 {
            return -rx.min(rz);
        }
        let ux = dx / r;
        let uz = dz / r;
        let boundary_r = 1.0 / ((ux / rx).powi(2) + (uz / rz).powi(2)).sqrt();
        r - boundary_r
    }

    /// Checks whether a point lies within the longitudinal span of this bone segment (with pad).
    pub fn contains_y(&self, y_m: f32, pad_m: f32) -> bool {
        y_m >= self.bounds_min_m[1] - pad_m && y_m <= self.bounds_max_m[1] + pad_m
    }
}

/// Protected species-specific organ categories that must NEVER be silently clipped or hidden.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ProtectedOrganKind {
    Horns,
    LongEars,
    Wings,
    Tail,
    FungalCap,
    Crest,
    Snout,
    Tusks,
    Halo,
    BraidedBeard,
}

/// Protected species organ capsule region in bind space.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProtectedOrganRegion {
    pub id: String,
    pub kind: ProtectedOrganKind,
    pub bone: String,
    pub trait_tag: String,
    pub required_accommodation: String,
    pub p0_m: [f32; 3],
    pub p1_m: [f32; 3],
    pub radius_m: f32,
    pub clearance_margin_m: f32,
    pub affected_slots: Vec<GarmentSlot>,
}

impl ProtectedOrganRegion {
    /// Positive penetration depth in meters into this protected organ's envelope (0.0 if clear).
    pub fn penetration_depth_m(&self, point_m: [f32; 3]) -> f32 {
        let dist = point_to_segment_distance_m(point_m, self.p0_m, self.p1_m);
        let limit = self.radius_m + self.clearance_margin_m;
        (limit - dist).max(0.0)
    }

    /// Returns `true` when this organ applies to the given garment slot.
    pub fn affects_slot(&self, slot: GarmentSlot) -> bool {
        self.affected_slots.is_empty() || self.affected_slots.contains(&slot)
    }
}

/// Named species/build cage presets for direct ergonomic testing and offline validation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SpeciesCagePreset {
    ReferenceHero8Head,
    StandardHuman,
    PetiteElf,
    StoutDwarf,
    SmallHalfling,
    GoliathGiant,
    CinderTiefling,
    AncientDragonborn,
    FelidCatfolk,
    SporelightMyconid,
    DawnAasimar,
    WingedSeraph,
}

/// Layer 1 authoritative body cage with anatomical landmarks, per-bone cages, and protected organs.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BodyCage {
    pub cage_id: String,
    pub race_id: String,
    pub rig_profile_id: String,
    pub landmarks: AnatomicalLandmarks,
    pub bones: BTreeMap<String, BoneCageSegment>,
    pub protected_organs: Vec<ProtectedOrganRegion>,
    pub anatomical_traits: BTreeSet<String>,
    pub required_accommodations: BTreeSet<String>,
}

/// Ramanujan perimeter approximation for an asymmetric front/back elliptical cross-section.
pub fn ellipse_circumference_m(rx: f32, rz_front: f32, rz_back: f32) -> f32 {
    let half_ellipse = |a: f32, b: f32| -> f32 {
        let a = a.max(1e-4);
        let b = b.max(1e-4);
        let h = ((a - b) / (a + b)).powi(2);
        0.5 * PI * (a + b) * (1.0 + (3.0 * h) / (10.0 + (4.0 - 3.0 * h).sqrt()))
    };
    half_ellipse(rx, rz_front) + half_ellipse(rx, rz_back)
}

/// Shortest Euclidean distance from `point` to line segment `p0..p1`.
pub fn point_to_segment_distance_m(point: [f32; 3], p0: [f32; 3], p1: [f32; 3]) -> f32 {
    let ab = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    let ap = [point[0] - p0[0], point[1] - p0[1], point[2] - p0[2]];
    let ab_len_sq = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
    let t = if ab_len_sq <= 1e-12 {
        0.0
    } else {
        ((ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / ab_len_sq).clamp(0.0, 1.0)
    };
    let closest = [p0[0] + ab[0] * t, p0[1] + ab[1] * t, p0[2] + ab[2] * t];
    let dx = point[0] - closest[0];
    let dy = point[1] - closest[1];
    let dz = point[2] - closest[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn vec3_dist(a: [f32; 3], b: [f32; 3]) -> f32 {
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    let dz = b[2] - a[2];
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn make_segment(
    bone: &str,
    parent: Option<&str>,
    origin_m: [f32; 3],
    end_m: [f32; 3],
    center_m: [f32; 3],
    radius_x_m: f32,
    radius_z_front_m: f32,
    radius_z_back_m: f32,
    y_min_m: f32,
    y_max_m: f32,
) -> BoneCageSegment {
    let d = [
        end_m[0] - origin_m[0],
        end_m[1] - origin_m[1],
        end_m[2] - origin_m[2],
    ];
    let len = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt().max(0.02);
    let axis = [d[0] / len, d[1] / len, d[2] / len];
    let bounds_min_m = [
        center_m[0] - radius_x_m,
        y_min_m.min(y_max_m),
        center_m[2] - radius_z_back_m,
    ];
    let bounds_max_m = [
        center_m[0] + radius_x_m,
        y_min_m.max(y_max_m),
        center_m[2] + radius_z_front_m,
    ];
    BoneCageSegment {
        bone: bone.to_string(),
        parent: parent.map(str::to_string),
        origin_m,
        end_m,
        axis,
        length_m: len,
        center_m,
        radius_x_m,
        radius_z_front_m,
        radius_z_back_m,
        bounds_min_m,
        bounds_max_m,
    }
}

fn build_landmarks_from_bones(
    stature_m: f32,
    bones: &BTreeMap<String, BoneCageSegment>,
) -> AnatomicalLandmarks {
    let get = |name: &str| bones.get(name);
    let pelvis = get("pelvis");
    let spine = get("spine");
    let chest = get("chest");
    let neck = get("neck");
    let head = get("head");
    let sh_l = get("shoulder.L");
    let sh_r = get("shoulder.R");
    let ua_l = get("upperArm.L");
    let fa_l = get("forearm.L");
    let th_l = get("thigh.L");
    let shn_l = get("shin.L");
    let ft_l = get("foot.L");

    let shoulder_acromion_width_m = match (sh_l, sh_r) {
        (Some(l), Some(r)) => {
            (r.center_m[0] + r.radius_x_m) - (l.center_m[0] - l.radius_x_m)
        }
        _ => chest.map(|c| c.radius_x_m * 2.2).unwrap_or(0.42),
    };
    let chest_rx = chest.map(|c| c.radius_x_m).unwrap_or(0.19);
    let chest_rz_f = chest.map(|c| c.radius_z_front_m).unwrap_or(0.12);
    let chest_rz_b = chest.map(|c| c.radius_z_back_m).unwrap_or(0.10);
    let waist_rx = spine.map(|c| c.radius_x_m).unwrap_or(0.15);
    let waist_rz_f = spine.map(|c| c.radius_z_front_m).unwrap_or(0.095);
    let waist_rz_b = spine.map(|c| c.radius_z_back_m).unwrap_or(0.085);
    let hip_rx = pelvis.map(|c| c.radius_x_m).unwrap_or(0.17);
    let hip_rz_f = pelvis.map(|c| c.radius_z_front_m).unwrap_or(0.10);
    let hip_rz_b = pelvis.map(|c| c.radius_z_back_m).unwrap_or(0.10);
    let shin_r = shn_l.map(|c| c.radius_x_m).unwrap_or(0.048);
    let ankle_r = shin_r * 0.78;
    let ankle_circumference_m = 2.0 * PI * ankle_r;

    AnatomicalLandmarks {
        stature_m,
        sole_y_m: 0.0,
        ankle_y_m: ft_l.map(|f| f.origin_m[1]).unwrap_or(0.09),
        knee_y_m: shn_l.map(|s| s.origin_m[1]).unwrap_or(0.47),
        crotch_y_m: pelvis.map(|p| p.bounds_min_m[1]).unwrap_or(0.84),
        pelvis_y_m: pelvis.map(|p| p.origin_m[1]).unwrap_or(0.90),
        waist_y_m: spine.map(|s| s.origin_m[1]).unwrap_or(1.03),
        chest_y_m: chest.map(|c| c.origin_m[1]).unwrap_or(1.27),
        shoulder_y_m: sh_l.map(|s| s.origin_m[1]).unwrap_or(1.36),
        neck_base_y_m: neck.map(|n| n.origin_m[1]).unwrap_or(1.44),
        chin_y_m: head.map(|h| h.bounds_min_m[1]).unwrap_or(1.52),
        eye_line_y_m: head
            .map(|h| h.bounds_min_m[1] + (h.bounds_max_m[1] - h.bounds_min_m[1]) * 0.54)
            .unwrap_or(1.64),
        crown_y_m: head.map(|h| h.bounds_max_m[1]).unwrap_or(stature_m),
        shoulder_acromion_width_m,
        chest_bust_circumference_m: ellipse_circumference_m(chest_rx, chest_rz_f, chest_rz_b),
        chest_width_m: chest_rx * 2.0,
        chest_depth_m: chest_rz_f + chest_rz_b,
        waist_circumference_m: ellipse_circumference_m(waist_rx, waist_rz_f, waist_rz_b),
        waist_width_m: waist_rx * 2.0,
        waist_depth_m: waist_rz_f + waist_rz_b,
        hip_pelvis_circumference_m: ellipse_circumference_m(hip_rx, hip_rz_f, hip_rz_b),
        hip_width_m: hip_rx * 2.0,
        hip_depth_m: hip_rz_f + hip_rz_b,
        upper_arm_length_m: ua_l.map(|u| u.length_m).unwrap_or(0.27),
        upper_arm_radius_m: ua_l.map(|u| u.radius_x_m).unwrap_or(0.055),
        forearm_length_m: fa_l.map(|f| f.length_m).unwrap_or(0.23),
        forearm_radius_m: fa_l.map(|f| f.radius_x_m).unwrap_or(0.042),
        thigh_length_m: th_l.map(|t| t.length_m).unwrap_or(0.42),
        thigh_radius_m: th_l.map(|t| t.radius_x_m).unwrap_or(0.082),
        shin_length_m: shn_l.map(|s| s.length_m).unwrap_or(0.38),
        shin_radius_m: shin_r,
        ankle_circumference_m,
        foot_length_m: ft_l
            .map(|f| f.radius_z_front_m + f.radius_z_back_m)
            .unwrap_or(0.25),
        foot_width_m: ft_l.map(|f| f.radius_x_m * 2.0).unwrap_or(0.11),
        foot_height_m: ft_l
            .map(|f| f.bounds_max_m[1] - f.bounds_min_m[1])
            .unwrap_or(0.12),
        head_width_m: head.map(|h| h.radius_x_m * 2.0).unwrap_or(0.20),
        head_depth_m: head
            .map(|h| h.radius_z_front_m + h.radius_z_back_m)
            .unwrap_or(0.22),
        head_height_m: head
            .map(|h| h.bounds_max_m[1] - h.bounds_min_m[1])
            .unwrap_or(0.24),
    }
}

impl BodyCage {
    /// Canonical `body_cage_8head_v1` reference cage matching `data/characters/body_cage_8head_v1.json`.
    /// All 287 live Wave-8B / C11 wearables are authored in this coordinate frame.
    pub fn reference_hero_8head() -> Self {
        let mut bones = BTreeMap::new();
        let insert = |map: &mut BTreeMap<String, BoneCageSegment>, seg: BoneCageSegment| {
            map.insert(seg.bone.clone(), seg);
        };

        insert(
            &mut bones,
            make_segment(
                "root",
                None,
                [0.0, 0.0, 0.0],
                [0.0, 0.931, 0.003],
                [0.0, 0.465, 0.0],
                0.18,
                0.12,
                0.12,
                0.0,
                0.931,
            ),
        );
        insert(
            &mut bones,
            make_segment(
                "pelvis",
                Some("root"),
                [0.0, 0.931, 0.003],
                [0.0, 1.045, -0.009],
                [0.0, 0.94, -0.001],
                0.171,
                0.090,
                0.100,
                0.86,
                0.99,
            ),
        );
        insert(
            &mut bones,
            make_segment(
                "spine",
                Some("pelvis"),
                [0.0, 1.045, -0.009],
                [0.0, 1.278, -0.015],
                [0.0, 1.08, -0.009],
                0.155,
                0.095,
                0.083,
                0.99,
                1.16,
            ),
        );
        insert(
            &mut bones,
            make_segment(
                "chest",
                Some("spine"),
                [0.0, 1.278, -0.015],
                [0.0, 1.466, -0.013],
                [0.0, 1.31, -0.014],
                0.192,
                0.121,
                0.100,
                1.16,
                1.46,
            ),
        );
        insert(
            &mut bones,
            make_segment(
                "neck",
                Some("chest"),
                [0.0, 1.466, -0.013],
                [0.0, 1.582, -0.008],
                [0.0, 1.52, -0.015],
                0.056,
                0.049,
                0.049,
                1.45,
                1.58,
            ),
        );
        insert(
            &mut bones,
            make_segment(
                "head",
                Some("neck"),
                [0.0, 1.582, -0.008],
                [0.0, 1.790, -0.008],
                [0.0, 1.680, -0.008],
                0.095,
                0.115,
                0.115,
                1.565,
                1.790,
            ),
        );

        for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
            insert(
                &mut bones,
                make_segment(
                    &format!("shoulder.{side}"),
                    Some("chest"),
                    [sign * 0.191, 1.399, -0.012],
                    [sign * 0.213, 1.397, -0.012],
                    [sign * 0.195, 1.40, -0.012],
                    0.059,
                    0.065,
                    0.063,
                    1.36,
                    1.45,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("upperArm.{side}"),
                    Some(&format!("shoulder.{side}")),
                    [sign * 0.213, 1.397, -0.012],
                    [sign * 0.266, 1.126, -0.013],
                    [sign * 0.240, 1.260, -0.018],
                    0.052,
                    0.062,
                    0.056,
                    1.12,
                    1.40,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("forearm.{side}"),
                    Some(&format!("upperArm.{side}")),
                    [sign * 0.266, 1.126, -0.013],
                    [sign * 0.306, 0.924, 0.036],
                    [sign * 0.289, 1.025, 0.014],
                    0.038,
                    0.044,
                    0.041,
                    0.91,
                    1.13,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("hand.{side}"),
                    Some(&format!("forearm.{side}")),
                    [sign * 0.306, 0.924, 0.036],
                    [sign * 0.315, 0.760, 0.055],
                    [sign * 0.312, 0.855, 0.043],
                    0.026,
                    0.042,
                    0.038,
                    0.75,
                    0.93,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("thigh.{side}"),
                    Some("pelvis"),
                    [sign * 0.085, 0.914, 0.004],
                    [sign * 0.108, 0.451, 0.016],
                    [sign * 0.097, 0.690, -0.002],
                    0.080,
                    0.086,
                    0.088,
                    0.45,
                    0.92,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("shin.{side}"),
                    Some(&format!("thigh.{side}")),
                    [sign * 0.108, 0.451, 0.016],
                    [sign * 0.117, 0.087, -0.018],
                    [sign * 0.115, 0.280, -0.024],
                    0.054,
                    0.055,
                    0.058,
                    0.087,
                    0.46,
                ),
            );
            insert(
                &mut bones,
                make_segment(
                    &format!("foot.{side}"),
                    Some(&format!("shin.{side}")),
                    [sign * 0.117, 0.087, -0.018],
                    [sign * 0.121, 0.020, 0.150],
                    [sign * 0.120, 0.045, 0.026],
                    0.058,
                    0.151,
                    0.104,
                    0.0,
                    0.12,
                ),
            );
        }

        let landmarks = build_landmarks_from_bones(1.79, &bones);
        Self {
            cage_id: "body_cage_8head_v1".to_string(),
            race_id: "reference_hero_8head".to_string(),
            rig_profile_id: "hero_8head_v1".to_string(),
            landmarks,
            bones,
            protected_organs: Vec::new(),
            anatomical_traits: BTreeSet::new(),
            required_accommodations: BTreeSet::new(),
        }
    }

    /// Builds a Layer 1 `BodyCage` directly from an authoritative `character_v2::body_cage::BodyCage`
    /// covering all 17 live races and all 4 build presets.
    pub fn from_v2_body_cage(v2: &V2BodyCage) -> Self {
        let mut bones = BTreeMap::new();
        let joint = |name: &str| -> [f32; 3] {
            v2.skeleton_bind
                .get(name)
                .map(|b| b.rest_world_pos_m)
                .unwrap_or([0.0, 0.0, 0.0])
        };
        let parent_of = |name: &str| -> Option<String> {
            v2.skeleton_bind.get(name).and_then(|b| b.parent.clone())
        };
        let mask_bounds = |regions: &[BodyMaskRegion]| -> ([f32; 3], [f32; 3]) {
            let mut bmin = [f32::INFINITY; 3];
            let mut bmax = [f32::NEG_INFINITY; 3];
            for region in regions {
                if let Some(zone) = v2.body_mask.get(region) {
                    for i in 0..3 {
                        bmin[i] = bmin[i].min(zone.min_m[i]);
                        bmax[i] = bmax[i].max(zone.max_m[i]);
                    }
                }
            }
            if !bmin[0].is_finite() {
                ([0.0; 3], [0.1; 3])
            } else {
                (bmin, bmax)
            }
        };

        let make_from_regions = |bone: &str,
                                 end_m: [f32; 3],
                                 regions: &[BodyMaskRegion]|
         -> BoneCageSegment {
            let origin_m = joint(bone);
            let (bmin, bmax) = mask_bounds(regions);
            let cx = 0.5 * (bmin[0] + bmax[0]);
            let cy = 0.5 * (bmin[1] + bmax[1]);
            let cz = 0.5 * (bmin[2] + bmax[2]);
            let rx = (0.5 * (bmax[0] - bmin[0])).max(0.025);
            let rz_f = (bmax[2] - cz).max(0.025);
            let rz_b = (cz - bmin[2]).max(0.025);
            make_segment(
                bone,
                parent_of(bone).as_deref(),
                origin_m,
                end_m,
                [cx, cy, cz],
                rx,
                rz_f,
                rz_b,
                bmin[1],
                bmax[1],
            )
        };

        let lm = &v2.landmarks;
        bones.insert(
            "root".to_string(),
            make_segment(
                "root",
                None,
                [0.0, 0.0, 0.0],
                joint("pelvis"),
                [0.0, lm.pelvis_y * 0.5, 0.0],
                0.18 * v2.profile.scales.hip_x,
                0.12 * v2.profile.scales.depth_z,
                0.12 * v2.profile.scales.depth_z,
                0.0,
                lm.pelvis_y,
            ),
        );
        bones.insert(
            "pelvis".to_string(),
            make_from_regions("pelvis", joint("spine"), &[BodyMaskRegion::Pelvis]),
        );
        bones.insert(
            "spine".to_string(),
            make_from_regions("spine", joint("chest"), &[BodyMaskRegion::Abdomen]),
        );
        bones.insert(
            "chest".to_string(),
            make_from_regions(
                "chest",
                joint("neck"),
                &[BodyMaskRegion::Chest, BodyMaskRegion::Back],
            ),
        );
        bones.insert(
            "neck".to_string(),
            make_from_regions("neck", joint("head"), &[BodyMaskRegion::Neck]),
        );
        bones.insert(
            "head".to_string(),
            make_from_regions(
                "head",
                [0.0, lm.head_crown_y, 0.0],
                &[BodyMaskRegion::Head],
            ),
        );

        for (side, ua_reg, fa_reg, ha_reg, th_reg, sh_reg, ft_reg) in [
            (
                "L",
                BodyMaskRegion::UpperArmL,
                BodyMaskRegion::ForearmL,
                BodyMaskRegion::HandL,
                BodyMaskRegion::ThighL,
                BodyMaskRegion::ShinL,
                BodyMaskRegion::FootL,
            ),
            (
                "R",
                BodyMaskRegion::UpperArmR,
                BodyMaskRegion::ForearmR,
                BodyMaskRegion::HandR,
                BodyMaskRegion::ThighR,
                BodyMaskRegion::ShinR,
                BodyMaskRegion::FootR,
            ),
        ] {
            let sh_bone = format!("shoulder.{side}");
            let ua_bone = format!("upperArm.{side}");
            let fa_bone = format!("forearm.{side}");
            let ha_bone = format!("hand.{side}");
            let th_bone = format!("thigh.{side}");
            let shn_bone = format!("shin.{side}");
            let ft_bone = format!("foot.{side}");

            let sh_origin = joint(&sh_bone);
            let ua_origin = joint(&ua_bone);
            let ua_seg = make_from_regions(&ua_bone, joint(&fa_bone), &[ua_reg]);
            let sh_rx = (ua_seg.radius_x_m * 1.05).max(0.045);
            let sh_rz = (ua_seg.radius_z_front_m * 1.05).max(0.045);
            bones.insert(
                sh_bone.clone(),
                make_segment(
                    &sh_bone,
                    parent_of(&sh_bone).as_deref(),
                    sh_origin,
                    ua_origin,
                    [
                        0.5 * (sh_origin[0] + ua_origin[0]),
                        sh_origin[1],
                        sh_origin[2],
                    ],
                    sh_rx,
                    sh_rz,
                    sh_rz,
                    sh_origin[1] - 0.045,
                    sh_origin[1] + 0.055,
                ),
            );
            bones.insert(ua_bone, ua_seg);
            bones.insert(
                fa_bone.clone(),
                make_from_regions(&fa_bone, joint(&ha_bone), &[fa_reg]),
            );
            let ha_origin = joint(&ha_bone);
            let (_, ha_max) = mask_bounds(&[ha_reg]);
            bones.insert(
                ha_bone.clone(),
                make_from_regions(
                    &ha_bone,
                    [ha_origin[0], ha_origin[1] - 0.14 * v2.profile.scales.arm_length, ha_max[2]],
                    &[ha_reg],
                ),
            );
            bones.insert(
                th_bone.clone(),
                make_from_regions(&th_bone, joint(&shn_bone), &[th_reg]),
            );
            bones.insert(
                shn_bone.clone(),
                make_from_regions(&shn_bone, joint(&ft_bone), &[sh_reg]),
            );
            let ft_origin = joint(&ft_bone);
            let (_, ft_max) = mask_bounds(&[ft_reg]);
            bones.insert(
                ft_bone.clone(),
                make_from_regions(&ft_bone, [ft_origin[0], 0.02, ft_max[2]], &[ft_reg]),
            );
        }

        let mut protected_organs = Vec::new();
        for feat in &v2.head_feature_volumes {
            let (kind, affected_slots) = match feat.kind {
                HeadFeatureKind::PointedEar | HeadFeatureKind::BeastkinEar => (
                    ProtectedOrganKind::LongEars,
                    vec![GarmentSlot::Helmet, GarmentSlot::Hat],
                ),
                HeadFeatureKind::Horn => (
                    ProtectedOrganKind::Horns,
                    vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                ),
                HeadFeatureKind::Tusk => (
                    ProtectedOrganKind::Tusks,
                    vec![GarmentSlot::Mask],
                ),
                HeadFeatureKind::Snout => (
                    ProtectedOrganKind::Snout,
                    vec![GarmentSlot::Mask, GarmentSlot::Helmet],
                ),
                HeadFeatureKind::BraidedBeard => (
                    ProtectedOrganKind::BraidedBeard,
                    vec![GarmentSlot::Mask, GarmentSlot::Shawl],
                ),
                HeadFeatureKind::Halo => (
                    ProtectedOrganKind::Halo,
                    vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                ),
                HeadFeatureKind::FungalCap => (
                    ProtectedOrganKind::FungalCap,
                    vec![GarmentSlot::Hat, GarmentSlot::Helmet, GarmentSlot::Hair],
                ),
            };
            protected_organs.push(ProtectedOrganRegion {
                id: feat.feature_id.clone(),
                kind,
                bone: "head".to_string(),
                trait_tag: feat.trait_tag.clone(),
                required_accommodation: feat.required_accommodation.clone(),
                p0_m: feat.p0,
                p1_m: feat.p1,
                radius_m: feat.radius_m,
                clearance_margin_m: 0.010,
                affected_slots,
            });
        }

        // Synthesize tail / crest / wing organs from anatomical traits if not already in head_feature_volumes.
        let traits: BTreeSet<String> = v2.profile.anatomical_traits.iter().cloned().collect();
        let req_acc: BTreeSet<String> = v2.profile.required_accommodations.iter().cloned().collect();
        let pelvis_origin = joint("pelvis");
        if traits.contains("tiefling_tail")
            || traits.contains("draconic_tail")
            || traits.contains("feline_tail")
            || traits.contains("scaled_hide") && v2.profile.race_id.contains("dragonborn")
        {
            let tail_len = if v2.profile.race_id.contains("dragonborn") {
                0.50
            } else {
                0.42
            };
            protected_organs.push(ProtectedOrganRegion {
                id: format!("{}_tail", v2.profile.race_id),
                kind: ProtectedOrganKind::Tail,
                bone: "pelvis".to_string(),
                trait_tag: if traits.contains("tiefling_tail") {
                    "tiefling_tail".to_string()
                } else if traits.contains("feline_tail") {
                    "feline_tail".to_string()
                } else {
                    "draconic_tail".to_string()
                },
                required_accommodation: "tail_hem_vent".to_string(),
                p0_m: [0.0, pelvis_origin[1] - 0.02, pelvis_origin[2] - 0.11],
                p1_m: [0.0, pelvis_origin[1] - 0.24, pelvis_origin[2] - 0.11 - tail_len],
                radius_m: 0.045,
                clearance_margin_m: 0.012,
                affected_slots: vec![GarmentSlot::Cape, GarmentSlot::Skirt],
            });
        }
        if traits.contains("astral_psionic_brow") {
            let head_origin = joint("head");
            protected_organs.push(ProtectedOrganRegion {
                id: format!("{}_psionic_crest", v2.profile.race_id),
                kind: ProtectedOrganKind::Crest,
                bone: "head".to_string(),
                trait_tag: "astral_psionic_brow".to_string(),
                required_accommodation: "brow_crest_open_helm".to_string(),
                p0_m: [0.0, head_origin[1] + 0.16, 0.09],
                p1_m: [0.0, head_origin[1] + 0.22, 0.12],
                radius_m: 0.032,
                clearance_margin_m: 0.010,
                affected_slots: vec![GarmentSlot::Helmet, GarmentSlot::Mask],
            });
        }

        let landmarks = build_landmarks_from_bones(v2.landmarks.head_crown_y, &bones);
        Self {
            cage_id: format!("cage_{}", v2.profile.rig_profile_id),
            race_id: v2.profile.race_id.clone(),
            rig_profile_id: v2.profile.rig_profile_id.clone(),
            landmarks,
            bones,
            protected_organs,
            anatomical_traits: traits,
            required_accommodations: req_acc,
        }
    }

    /// Constructs a deterministic anatomical preset cage for unit/integration testing and offline benchmarks.
    pub fn preset(preset: SpeciesCagePreset) -> Self {
        if preset == SpeciesCagePreset::ReferenceHero8Head {
            return Self::reference_hero_8head();
        }
        let (race_id, rig_profile_id, leg_y, torso_y, head_y, rx_torso, rz_torso, head_xz, limb_r) =
            match preset {
                SpeciesCagePreset::ReferenceHero8Head => unreachable!(),
                SpeciesCagePreset::StandardHuman => (
                    "c2_rc_race_steppe_nomad_human",
                    "steppe_standard",
                    0.97_f32,
                    0.97_f32,
                    0.97_f32,
                    1.02_f32,
                    1.08_f32,
                    1.00_f32,
                    1.00_f32,
                ),
                SpeciesCagePreset::PetiteElf => (
                    "c2_rc_race_wood_elf",
                    "elf_wood",
                    1.00,
                    0.96,
                    0.95,
                    0.86,
                    0.92,
                    0.95,
                    0.85,
                ),
                SpeciesCagePreset::StoutDwarf => (
                    "c2_rc_race_copperanvil_shield_dwarf",
                    "dwarf_shield",
                    0.69,
                    0.82,
                    0.96,
                    1.34,
                    1.32,
                    1.04,
                    1.24,
                ),
                SpeciesCagePreset::SmallHalfling => (
                    "c2_rc_race_rivervale_lightfoot_halfling",
                    "halfling_lightfoot",
                    0.56,
                    0.59,
                    0.84,
                    0.66,
                    0.72,
                    0.90,
                    0.68,
                ),
                SpeciesCagePreset::GoliathGiant => (
                    "c2_rc_race_frostspine_goliath",
                    "goliath_frostspine",
                    1.20,
                    1.23,
                    1.14,
                    1.46,
                    1.44,
                    1.12,
                    1.38,
                ),
                SpeciesCagePreset::CinderTiefling => (
                    "c2_rc_race_cinder_tiefling",
                    "tiefling_cinder",
                    1.00,
                    0.99,
                    0.98,
                    0.98,
                    1.02,
                    1.00,
                    0.96,
                ),
                SpeciesCagePreset::AncientDragonborn => (
                    "c2_rc_race_ancient_dragonborn",
                    "dragonborn_ancient",
                    1.06,
                    1.12,
                    1.08,
                    1.32,
                    1.30,
                    1.12,
                    1.26,
                ),
                SpeciesCagePreset::FelidCatfolk => (
                    "c2_rc_race_felid_catfolk",
                    "beastkin_catfolk",
                    0.98,
                    0.95,
                    0.96,
                    0.90,
                    0.94,
                    0.96,
                    0.90,
                ),
                SpeciesCagePreset::SporelightMyconid => (
                    "c2_rc_race_sporelight_myconid_kin",
                    "myconid_sporelight",
                    0.94,
                    0.96,
                    1.02,
                    1.04,
                    1.08,
                    1.08,
                    1.02,
                ),
                SpeciesCagePreset::DawnAasimar => (
                    "c2_rc_race_dawn_aasimar",
                    "aasimar_dawn",
                    1.03,
                    1.02,
                    1.00,
                    1.02,
                    1.04,
                    1.00,
                    1.00,
                ),
                SpeciesCagePreset::WingedSeraph => (
                    "c2_rc_race_winged_seraph",
                    "seraph_winged",
                    1.02,
                    1.02,
                    1.00,
                    1.00,
                    1.04,
                    1.00,
                    0.98,
                ),
            };

        let base = Self::reference_hero_8head();
        let pelvis_y = 0.914 * leg_y;
        let map_y = |y: f32| -> f32 {
            if y <= 0.914 {
                y * leg_y
            } else if y <= 1.565 {
                pelvis_y + (y - 0.914) * torso_y
            } else {
                pelvis_y + (1.565 - 0.914) * torso_y + (y - 1.565) * head_y
            }
        };

        let mut bones = BTreeMap::new();
        for (name, seg) in &base.bones {
            let (sx, sz) = if name == "head" || name == "neck" {
                (head_xz, head_xz)
            } else if name.contains("Arm") || name.contains("hand") || name.contains("thigh")
                || name.contains("shin") || name.contains("foot")
            {
                (limb_r, limb_r)
            } else {
                (rx_torso, rz_torso)
            };
            let cx_scale = if name.contains("shoulder") || name.contains("Arm") || name.contains("hand") {
                rx_torso
            } else if name.contains("thigh") || name.contains("shin") || name.contains("foot") {
                rx_torso.min(1.30)
            } else {
                1.0
            };
            let origin_m = [seg.origin_m[0] * cx_scale, map_y(seg.origin_m[1]), seg.origin_m[2] * sz];
            let end_m = [seg.end_m[0] * cx_scale, map_y(seg.end_m[1]), seg.end_m[2] * sz];
            let center_m = [seg.center_m[0] * cx_scale, map_y(seg.center_m[1]), seg.center_m[2] * sz];
            let y_min = map_y(seg.bounds_min_m[1]);
            let y_max = map_y(seg.bounds_max_m[1]);
            bones.insert(
                name.clone(),
                make_segment(
                    name,
                    seg.parent.as_deref(),
                    origin_m,
                    end_m,
                    center_m,
                    seg.radius_x_m * sx,
                    seg.radius_z_front_m * sz,
                    seg.radius_z_back_m * sz,
                    y_min,
                    y_max,
                ),
            );
        }

        let head = bones.get("head").expect("head bone exists").clone();
        let pelvis = bones.get("pelvis").expect("pelvis bone exists").clone();
        let chest = bones.get("chest").expect("chest bone exists").clone();

        let mut protected_organs = Vec::new();
        let mut anatomical_traits = BTreeSet::new();
        let mut required_accommodations = BTreeSet::new();

        match preset {
            SpeciesCagePreset::PetiteElf => {
                anatomical_traits.insert("elf_long_ears".to_string());
                required_accommodations.insert("ear_slit_hood_or_helm".to_string());
                for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                    protected_organs.push(ProtectedOrganRegion {
                        id: format!("elf_long_ear_{side}"),
                        kind: ProtectedOrganKind::LongEars,
                        bone: "head".to_string(),
                        trait_tag: "elf_long_ears".to_string(),
                        required_accommodation: "ear_slit_hood_or_helm".to_string(),
                        p0_m: [sign * head.radius_x_m, head.center_m[1] - 0.01, -0.01],
                        p1_m: [sign * (head.radius_x_m + 0.085), head.center_m[1] + 0.03, -0.04],
                        radius_m: 0.018,
                        clearance_margin_m: 0.010,
                        affected_slots: vec![GarmentSlot::Helmet, GarmentSlot::Hat],
                    });
                }
            }
            SpeciesCagePreset::StoutDwarf => {
                anatomical_traits.insert("dwarf_stout_proportions".to_string());
                anatomical_traits.insert("braided_beard_clearance".to_string());
                required_accommodations.insert("beard_collar_clearance".to_string());
                protected_organs.push(ProtectedOrganRegion {
                    id: "dwarf_braided_beard".to_string(),
                    kind: ProtectedOrganKind::BraidedBeard,
                    bone: "head".to_string(),
                    trait_tag: "braided_beard_clearance".to_string(),
                    required_accommodation: "beard_collar_clearance".to_string(),
                    p0_m: [0.0, head.bounds_min_m[1] + 0.01, head.radius_z_front_m],
                    p1_m: [0.0, chest.center_m[1] - 0.05, head.radius_z_front_m + 0.04],
                    radius_m: 0.055,
                    clearance_margin_m: 0.010,
                    affected_slots: vec![GarmentSlot::Mask, GarmentSlot::Shawl],
                });
            }
            SpeciesCagePreset::CinderTiefling => {
                anatomical_traits.insert("tiefling_swept_horns".to_string());
                anatomical_traits.insert("elf_long_ears".to_string());
                anatomical_traits.insert("tiefling_tail".to_string());
                required_accommodations.insert("horn_cutout_helm".to_string());
                required_accommodations.insert("tail_hem_vent".to_string());
                for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                    protected_organs.push(ProtectedOrganRegion {
                        id: format!("tiefling_swept_horn_{side}"),
                        kind: ProtectedOrganKind::Horns,
                        bone: "head".to_string(),
                        trait_tag: "tiefling_swept_horns".to_string(),
                        required_accommodation: "horn_cutout_helm".to_string(),
                        p0_m: [sign * 0.055, head.bounds_max_m[1] - 0.03, 0.03],
                        p1_m: [sign * 0.145, head.bounds_max_m[1] + 0.11, -0.11],
                        radius_m: 0.026,
                        clearance_margin_m: 0.012,
                        affected_slots: vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                    });
                }
                protected_organs.push(ProtectedOrganRegion {
                    id: "tiefling_tail".to_string(),
                    kind: ProtectedOrganKind::Tail,
                    bone: "pelvis".to_string(),
                    trait_tag: "tiefling_tail".to_string(),
                    required_accommodation: "tail_hem_vent".to_string(),
                    p0_m: [0.0, pelvis.origin_m[1] - 0.02, -pelvis.radius_z_back_m - 0.01],
                    p1_m: [0.0, pelvis.origin_m[1] - 0.28, -pelvis.radius_z_back_m - 0.42],
                    radius_m: 0.035,
                    clearance_margin_m: 0.012,
                    affected_slots: vec![GarmentSlot::Cape, GarmentSlot::Skirt],
                });
            }
            SpeciesCagePreset::AncientDragonborn => {
                anatomical_traits.insert("draconic_snout".to_string());
                anatomical_traits.insert("dragon_crest_horns".to_string());
                anatomical_traits.insert("draconic_tail".to_string());
                required_accommodations.insert("snout_open_visor".to_string());
                required_accommodations.insert("horn_cutout_helm".to_string());
                required_accommodations.insert("tail_hem_vent".to_string());
                protected_organs.push(ProtectedOrganRegion {
                    id: "dragonborn_snout".to_string(),
                    kind: ProtectedOrganKind::Snout,
                    bone: "head".to_string(),
                    trait_tag: "draconic_snout".to_string(),
                    required_accommodation: "snout_open_visor".to_string(),
                    p0_m: [0.0, head.center_m[1] - 0.03, head.radius_z_front_m * 0.6],
                    p1_m: [0.0, head.center_m[1] - 0.04, head.radius_z_front_m + 0.09],
                    radius_m: 0.048,
                    clearance_margin_m: 0.012,
                    affected_slots: vec![GarmentSlot::Mask, GarmentSlot::Helmet],
                });
                for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                    protected_organs.push(ProtectedOrganRegion {
                        id: format!("dragonborn_crest_horn_{side}"),
                        kind: ProtectedOrganKind::Horns,
                        bone: "head".to_string(),
                        trait_tag: "dragon_crest_horns".to_string(),
                        required_accommodation: "horn_cutout_helm".to_string(),
                        p0_m: [sign * 0.06, head.bounds_max_m[1] - 0.02, -0.01],
                        p1_m: [sign * 0.13, head.bounds_max_m[1] + 0.12, -0.14],
                        radius_m: 0.030,
                        clearance_margin_m: 0.012,
                        affected_slots: vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                    });
                }
                protected_organs.push(ProtectedOrganRegion {
                    id: "dragonborn_tail".to_string(),
                    kind: ProtectedOrganKind::Tail,
                    bone: "pelvis".to_string(),
                    trait_tag: "draconic_tail".to_string(),
                    required_accommodation: "tail_hem_vent".to_string(),
                    p0_m: [0.0, pelvis.origin_m[1] - 0.02, -pelvis.radius_z_back_m - 0.01],
                    p1_m: [0.0, pelvis.origin_m[1] - 0.30, -pelvis.radius_z_back_m - 0.52],
                    radius_m: 0.052,
                    clearance_margin_m: 0.014,
                    affected_slots: vec![GarmentSlot::Cape, GarmentSlot::Skirt],
                });
            }
            SpeciesCagePreset::FelidCatfolk => {
                anatomical_traits.insert("feline_ears".to_string());
                anatomical_traits.insert("feline_tail".to_string());
                required_accommodations.insert("ear_slit_hood_or_helm".to_string());
                required_accommodations.insert("tail_hem_vent".to_string());
                for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                    protected_organs.push(ProtectedOrganRegion {
                        id: format!("catfolk_ear_{side}"),
                        kind: ProtectedOrganKind::LongEars,
                        bone: "head".to_string(),
                        trait_tag: "feline_ears".to_string(),
                        required_accommodation: "ear_slit_hood_or_helm".to_string(),
                        p0_m: [sign * 0.06, head.bounds_max_m[1] - 0.02, 0.0],
                        p1_m: [sign * 0.09, head.bounds_max_m[1] + 0.07, -0.02],
                        radius_m: 0.022,
                        clearance_margin_m: 0.010,
                        affected_slots: vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                    });
                }
                protected_organs.push(ProtectedOrganRegion {
                    id: "catfolk_tail".to_string(),
                    kind: ProtectedOrganKind::Tail,
                    bone: "pelvis".to_string(),
                    trait_tag: "feline_tail".to_string(),
                    required_accommodation: "tail_hem_vent".to_string(),
                    p0_m: [0.0, pelvis.origin_m[1] - 0.02, -pelvis.radius_z_back_m - 0.01],
                    p1_m: [0.0, pelvis.origin_m[1] - 0.16, -pelvis.radius_z_back_m - 0.38],
                    radius_m: 0.028,
                    clearance_margin_m: 0.012,
                    affected_slots: vec![GarmentSlot::Cape, GarmentSlot::Skirt],
                });
            }
            SpeciesCagePreset::SporelightMyconid => {
                anatomical_traits.insert("fungal_cap_crown".to_string());
                anatomical_traits.insert("bioluminescent_spores".to_string());
                required_accommodations.insert("fungal_cap_crown_adapter".to_string());
                protected_organs.push(ProtectedOrganRegion {
                    id: "myconid_fungal_cap".to_string(),
                    kind: ProtectedOrganKind::FungalCap,
                    bone: "head".to_string(),
                    trait_tag: "fungal_cap_crown".to_string(),
                    required_accommodation: "fungal_cap_crown_adapter".to_string(),
                    p0_m: [0.0, head.bounds_max_m[1] - 0.08, 0.0],
                    p1_m: [0.0, head.bounds_max_m[1] + 0.06, 0.0],
                    radius_m: 0.22,
                    clearance_margin_m: 0.015,
                    affected_slots: vec![GarmentSlot::Hat, GarmentSlot::Helmet, GarmentSlot::Hair],
                });
            }
            SpeciesCagePreset::DawnAasimar => {
                anatomical_traits.insert("aasimar_halo".to_string());
                required_accommodations.insert("halo_crown_offset".to_string());
                protected_organs.push(ProtectedOrganRegion {
                    id: "aasimar_celestial_halo".to_string(),
                    kind: ProtectedOrganKind::Halo,
                    bone: "head".to_string(),
                    trait_tag: "aasimar_halo".to_string(),
                    required_accommodation: "halo_crown_offset".to_string(),
                    p0_m: [-0.09, head.bounds_max_m[1] + 0.07, -0.05],
                    p1_m: [0.09, head.bounds_max_m[1] + 0.07, -0.05],
                    radius_m: 0.04,
                    clearance_margin_m: 0.010,
                    affected_slots: vec![GarmentSlot::Hat, GarmentSlot::Helmet],
                });
            }
            SpeciesCagePreset::WingedSeraph => {
                anatomical_traits.insert("celestial_wings".to_string());
                required_accommodations.insert("wing_back_slits".to_string());
                for (side, sign) in [("L", -1.0_f32), ("R", 1.0_f32)] {
                    protected_organs.push(ProtectedOrganRegion {
                        id: format!("seraph_wing_{side}"),
                        kind: ProtectedOrganKind::Wings,
                        bone: "chest".to_string(),
                        trait_tag: "celestial_wings".to_string(),
                        required_accommodation: "wing_back_slits".to_string(),
                        p0_m: [sign * 0.08, chest.origin_m[1] + 0.04, -chest.radius_z_back_m - 0.02],
                        p1_m: [sign * 0.42, chest.origin_m[1] + 0.22, -chest.radius_z_back_m - 0.28],
                        radius_m: 0.055,
                        clearance_margin_m: 0.015,
                        affected_slots: vec![
                            GarmentSlot::Cape,
                            GarmentSlot::ArmorChest,
                            GarmentSlot::Upper,
                        ],
                    });
                }
            }
            SpeciesCagePreset::ReferenceHero8Head
            | SpeciesCagePreset::StandardHuman
            | SpeciesCagePreset::SmallHalfling
            | SpeciesCagePreset::GoliathGiant => {}
        }

        let crown = head.bounds_max_m[1];
        let landmarks = build_landmarks_from_bones(crown, &bones);
        let _ = vec3_dist;
        Self {
            cage_id: format!("cage_{rig_profile_id}"),
            race_id: race_id.to_string(),
            rig_profile_id: rig_profile_id.to_string(),
            landmarks,
            bones,
            protected_organs,
            anatomical_traits,
            required_accommodations,
        }
    }

    /// Returns the bone cage segment for `bone`, if present.
    pub fn bone(&self, bone: &str) -> Option<&BoneCageSegment> {
        self.bones.get(bone)
    }

    /// Evaluates whether a world-space point penetrates this body cage on the given bone.
    /// Returns positive penetration depth in meters (`0.0` if clear).
    pub fn bone_penetration_m(&self, bone: &str, point_m: [f32; 3]) -> f32 {
        let Some(seg) = self.bones.get(bone) else {
            return 0.0;
        };
        if !seg.contains_y(point_m[1], 0.005) {
            return 0.0;
        }
        (-seg.signed_radial_clearance_m(point_m)).max(0.0)
    }
}
