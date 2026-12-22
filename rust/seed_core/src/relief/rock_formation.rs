//! Unified v0.6.0 Geological `RockFormation` Field (`WP-060-J`).
//!
//! Co-generates coherent cliff geometry (`orography.rs`, `density.rs`) and surface strata /
//! fracture / material orientation (`surface.rs`) from a single authoritative geological
//! source of truth built from [`RockFormationSpec`]:
//! - Shared bedding-plane coordinate `b(p) = (n_b . p + W(p) - fault_offset * n_b.y) / t_b`
//!   anchored to each formation's strike/dip `bedding_normal` so physical rock ledges and
//!   surface strata orientation stay aligned well within `<= 10 deg`.
//! - Conjugate fracture joint sets (`joint_directions[0..2]`, `joint_spacing_m[0..2]`)
//!   breaking uniform horizontal cliff pancakes into angular, interlocked rock blocks.
//! - Three explicit geological erosion & massing scale tiers:
//!   1. Primary cliff massing (`3.0..=12.0 m`)
//!   2. Fractured rock blocks (`0.6..=3.0 m`)
//!   3. Fine ledge/edge notches (`0.125..=0.5 m`)
//! - Physically grounded talus / scree repose aprons (`talus_angle_deg` in `20.0..=50.0 deg`).
//! - Deterministic `0.5 mm` fixed-point (`Q`) helpers, Euclidean floor lattice indexing across
//!   negative coordinates and `x = 0` / `z = 0`, zero heap allocations per point query, and
//!   strict `ProtectedVolume` zero-intrusion locking.

use serde::{Deserialize, Serialize};

use crate::relief::composition_spec::{
    CompositionSpec, RockFormationSpec, V06_ROCK_BLOCK_SCALE_RANGE_M,
    V06_ROCK_CLIFF_SCALE_RANGE_M, V06_ROCK_NOTCH_SCALE_RANGE_M,
};
use crate::relief::types::{
    LithologyId, ProtectedVolume, Q, ReliefError, Sha256, digest_to_hex, meters_to_q,
    point_in_polygon_xz, point_to_segment_distance_2d, quantize_step,
};

// ---------------------------------------------------------------------------
// Deterministic Channel Salts & Zero-Trig Gradient Tables
// ---------------------------------------------------------------------------

const SALT_BEDDING_WARP: u64 = 0x6001_a4b2_c8d3_0001;
const SALT_BED_HARDNESS: u64 = 0x6001_a4b2_c8d3_0002;
const SALT_JOINT_WARP_0: u64 = 0x6001_a4b2_c8d3_0003;
const SALT_JOINT_WARP_1: u64 = 0x6001_a4b2_c8d3_0004;
const SALT_JOINT_STAGGER: u64 = 0x6001_a4b2_c8d3_0005;
const SALT_BLOCK_OFFSET: u64 = 0x6001_a4b2_c8d3_0006;
const SALT_TIER1_CLIFF_A: u64 = 0x6001_a4b2_c8d3_0010;
const SALT_TIER1_CLIFF_B: u64 = 0x6001_a4b2_c8d3_0011;
const SALT_TIER2_BLOCK_A: u64 = 0x6001_a4b2_c8d3_0020;
const SALT_TIER2_BLOCK_B: u64 = 0x6001_a4b2_c8d3_0021;
const SALT_TIER3_NOTCH_A: u64 = 0x6001_a4b2_c8d3_0030;
const SALT_TIER3_NOTCH_B: u64 = 0x6001_a4b2_c8d3_0031;
const SALT_TALUS_RUBBLE: u64 = 0x6001_a4b2_c8d3_0040;
const SALT_OUTCROP_SITE: u64 = 0x6001_a4b2_c8d3_0050;

/// Maximum allowable bedding orientation angle deviation between physical rock ledges
/// and surface strata/material orientation (Astra Section 10.2 gate: `<= 10.0 deg`).
pub const MAX_BEDDING_DEVIATION_DEG: f32 = 10.0;

/// Minimum allowed vertical component `n_b.y` when projecting steeply dipping bedding
/// planes onto a 2.5D heightfield terrace step (`cos(79.6 deg) ~= 0.18`).
const MIN_BEDDING_NY_PROJ: f64 = 0.18;

/// 16 canonical 2D unit gradients `(cos(2*pi*k/16), sin(2*pi*k/16))` for bit-exact zero-trig
/// cross-platform 2D noise and analytical derivatives.
const GRAD2_16: [(f64, f64); 16] = [
    (1.0000000000000000, 0.0000000000000000),
    (0.9238795325112867, 0.3826834323650898),
    (0.7071067811865476, 0.7071067811865475),
    (0.3826834323650898, 0.9238795325112867),
    (0.0000000000000000, 1.0000000000000000),
    (-0.3826834323650897, 0.9238795325112867),
    (-0.7071067811865475, 0.7071067811865476),
    (-0.9238795325112867, 0.3826834323650899),
    (-1.0000000000000000, 0.0000000000000000),
    (-0.9238795325112867, -0.3826834323650897),
    (-0.7071067811865476, -0.7071067811865475),
    (-0.3826834323650899, -0.9238795325112867),
    (0.0000000000000000, -1.0000000000000000),
    (0.3826834323650896, -0.9238795325112867),
    (0.7071067811865475, -0.7071067811865476),
    (0.9238795325112866, -0.3826834323650899),
];

/// 16 balanced 3D gradient directions for zero-trig, bit-exact 3D Perlin gradient noise.
const GRAD3_16: [(f64, f64, f64); 16] = [
    (1.0, 1.0, 0.0),
    (-1.0, 1.0, 0.0),
    (1.0, -1.0, 0.0),
    (-1.0, -1.0, 0.0),
    (1.0, 0.0, 1.0),
    (-1.0, 0.0, 1.0),
    (1.0, 0.0, -1.0),
    (-1.0, 0.0, -1.0),
    (0.0, 1.0, 1.0),
    (0.0, -1.0, 1.0),
    (0.0, 1.0, -1.0),
    (0.0, -1.0, -1.0),
    (1.0, 1.0, 0.0),
    (-1.0, 1.0, 0.0),
    (0.0, -1.0, 1.0),
    (0.0, -1.0, -1.0),
];

// ---------------------------------------------------------------------------
// Public Compiled Geological Formation & Sample Contracts
// ---------------------------------------------------------------------------

/// Compiled geological rock formation unit derived from [`RockFormationSpec`].
///
/// Precomputes exact strike/dip bedding normal, bed-orthogonal conjugate joint normals,
/// spatial AABB bounds, inward C2 edge feather width, and repose slope tangent so hot
/// per-voxel queries execute with zero heap allocations.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RockFormation {
    pub formation_id: u64,
    pub id: String,
    pub polygon_xz: Vec<[f64; 2]>,
    pub bounds_xz: [f64; 4],
    pub edge_feather_m: f64,
    pub lithology: LithologyId,
    pub strike_deg: f64,
    pub dip_deg: f64,
    /// Authoritative right-handed unit bedding-plane normal `n_b` in Godot world space.
    pub bedding_normal: [f64; 3],
    /// Single-precision mirror of `bedding_normal` for surface/shader consumers.
    pub bedding_normal_f32: [f32; 3],
    /// Horizontal unit strike direction `[sx, sz]` lying inside the bedding plane.
    pub strike_dir_xz: [f64; 2],
    /// Horizontal unit down-dip direction `[dx, dz]` orthogonal to strike.
    pub dip_dir_xz: [f64; 2],
    /// Two conjugate fracture joint plane unit normals orthogonal to `bedding_normal`.
    pub joint_directions: [[f64; 3]; 2],
    pub joint_directions_f32: [[f32; 3]; 2],
    /// Conjugate joint fracture spacings `[primary_m, secondary_m]`.
    pub joint_spacing_m: [f64; 2],
    /// Authored conjugate joint azimuths in degrees `[primary_deg, secondary_deg]`.
    pub joint_azimuths_deg: [f64; 2],
    /// Stratum thickness / bedding interval `t_b` in meters.
    pub bed_thickness_m: f64,
    /// Representative fracture spacing summary (`sqrt(s0 * s1)`).
    pub fracture_spacing_m: f64,
    /// Tier 1 primary cliff massing scale band `[min_m, max_m]` inside `3.0..=12.0 m`.
    pub cliff_massing_scale_m: [f64; 2],
    /// Tier 2 fractured rock block scale band `[min_m, max_m]` inside `0.6..=3.0 m`.
    pub block_scale_m: [f64; 2],
    /// Tier 3 fine ledge/edge notch scale band `[min_m, max_m]` inside `0.125..=0.5 m`.
    pub notch_scale_m: [f64; 2],
    /// Weathering/erosion intensity in `[0.0, 1.0]`.
    pub erosion_strength: f32,
    /// Scree/talus repose angle in degrees (`20.0..=50.0`).
    pub talus_angle_deg: f64,
    /// Precomputed `tan(talus_angle_deg)`.
    pub talus_slope_tan: f64,
    /// Large outcrop / bedrock catalog IDs bound strictly to this geological formation.
    pub outcrop_asset_ids: Vec<String>,
}

/// Unified 3D geological evaluation sample returned by [`RockFormationField::sample_3d`].
///
/// Consumed identically by `orography.rs` (macro strata & 3-tier cliff relief),
/// `density.rs` (3D cliff sculpting, joint cracks, talus scree), and `surface.rs`
/// (bedding orientation, strata phase, fracture crevice moss, and lithology).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct RockFormationSample {
    pub formation_id: u64,
    pub lithology: LithologyId,
    /// C2-smooth polygon interior membership weight in `[0.0, 1.0]`.
    pub formation_weight: f32,
    /// Continuous dimensionless bedding coordinate `b(p) = (n_b . p + W(p) - fault * ny) / t_b`.
    pub bedding_coord: f64,
    /// Integer stratum layer index `floor(b(p))`.
    pub bed_index: i64,
    /// Fractional position inside current rock stratum in `[0.0, 1.0)`.
    pub bedding_phase: f32,
    /// Local unit bedding-plane normal `normalize(n_b + grad W)` matching physical rock ledges.
    pub bedding_normal: [f32; 3],
    /// Conjugate joint plane unit normals in Godot world space.
    pub joint_directions: [[f32; 3]; 2],
    /// Stratum bed thickness `t_b` in meters.
    pub bed_thickness_m: f32,
    /// Resistant cap vs soft parting differential ledge bias in `[-1.0, +1.0]`.
    pub bedding_ledge_bias: f32,
    /// Soft bedding parting groove mask in `[0.0, 1.0]` (peaks at bed boundaries).
    pub bedding_seam_mask: f32,
    /// Conjugate fracture joint crack mask in `[0.0, 1.0]` (peaks along intersecting joints).
    pub joint_fracture_mask: f32,
    /// Coherent per-block protrusion/recession factor in `[-1.0, +1.0]` bounded by strata + joints.
    pub block_protrusion: f32,
    /// Tier 1 (`3.0..=12.0 m`) primary cliff massing displacement in meters.
    pub tier1_cliff_m: f64,
    /// Tier 2 (`0.6..=3.0 m`) fractured rock block displacement in meters.
    pub tier2_block_m: f64,
    /// Tier 3 (`0.125..=0.5 m`) fine ledge/edge notch displacement in meters.
    pub tier3_notch_m: f64,
    /// Sum of all three scale tiers (`tier1_cliff_m + tier2_block_m + tier3_notch_m`) in meters.
    pub total_relief_m: f64,
    /// Weathering/erosion intensity in `[0.0, 1.0]`.
    pub erosion_strength: f32,
    /// Talus/scree repose angle in degrees (`20.0..=50.0`).
    pub talus_angle_deg: f32,
    /// Talus/scree apron accumulation weight in `[0.0, 1.0]` (resolved from slope & cliff band).
    pub talus_mask: f32,
    /// Talus blocky rubble micro-undulation in meters (for cliff-toe scree aprons).
    pub talus_rubble_m: f64,
}

impl RockFormationSample {
    /// Convert Tier 1 primary cliff massing displacement into exact `0.5 mm` fixed-point `Q`.
    #[inline]
    pub fn tier1_cliff_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(self.tier1_cliff_m)
    }

    /// Convert Tier 2 fractured rock block displacement into exact `0.5 mm` fixed-point `Q`.
    #[inline]
    pub fn tier2_block_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(self.tier2_block_m)
    }

    /// Convert Tier 3 fine edge notch displacement into exact `0.5 mm` fixed-point `Q`.
    #[inline]
    pub fn tier3_notch_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(self.tier3_notch_m)
    }

    /// Convert combined 3-tier geological displacement into exact `0.5 mm` fixed-point `Q`.
    #[inline]
    pub fn total_relief_q(&self) -> Result<Q, ReliefError> {
        meters_to_q(self.total_relief_m)
    }

    /// Combined surface crevice mask (`[0.0, 1.0]`) unifying strata seams, conjugate joints,
    /// and fine Tier-3 edge notch recesses.
    #[inline]
    pub fn notch_crevice_mask(&self) -> f32 {
        let notch_recess = ((-self.tier3_notch_m) * 3.0).clamp(0.0, 1.0) as f32;
        self.bedding_seam_mask
            .max(self.joint_fracture_mask * 0.92)
            .max(notch_recess * 0.72)
            .clamp(0.0, 1.0)
    }
}

/// Deterministic geological outcrop binding site aligned to a [`RockFormation`]'s strike/dip.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct OutcropBindingSite {
    pub formation_id: u64,
    pub formation_name: String,
    pub asset_id: String,
    pub position_xz: [f64; 2],
    pub strike_yaw_deg: f32,
    pub bedding_normal: [f32; 3],
    pub scale: f32,
}

/// Shared immutable geological field spanning all authored [`RockFormation`] units (`Send + Sync`).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RockFormationField {
    seed: u64,
    formations: Vec<RockFormation>,
    protected_volumes: Vec<ProtectedVolume>,
    global_bounds_xz: Option<[f64; 4]>,
}

const _: fn() = || {
    fn assert_send_sync<T: Send + Sync>() {}
    assert_send_sync::<RockFormationField>();
};

// ---------------------------------------------------------------------------
// RockFormation Implementation
// ---------------------------------------------------------------------------

impl RockFormation {
    /// Compile a validated [`RockFormationSpec`] into a fast runtime [`RockFormation`].
    pub fn from_spec(spec: &RockFormationSpec) -> Self {
        let formation_id = fnv1a_64(spec.id.as_bytes());
        let bounds_xz = compute_polygon_aabb(&spec.polygon_xz);
        let span_x = (bounds_xz[2] - bounds_xz[0]).max(1.0);
        let span_z = (bounds_xz[3] - bounds_xz[1]).max(1.0);
        let edge_feather_m = (span_x.min(span_z) * 0.15).clamp(1.0, 6.0);

        let strike_deg = if spec.strike_deg.is_finite() {
            spec.strike_deg.rem_euclid(360.0)
        } else {
            0.0
        };
        let dip_deg = if spec.dip_deg.is_finite() {
            spec.dip_deg.clamp(0.0, 89.0)
        } else {
            0.0
        };
        let strike_rad = strike_deg.to_radians();
        let dip_dir_rad = strike_rad + std::f64::consts::FRAC_PI_2;
        let strike_dir_xz = [strike_rad.sin(), -strike_rad.cos()];
        let dip_dir_xz = [dip_dir_rad.sin(), -dip_dir_rad.cos()];

        let bedding_normal = spec.bedding_normal();
        let bedding_normal_f32 = [
            bedding_normal[0] as f32,
            bedding_normal[1] as f32,
            bedding_normal[2] as f32,
        ];

        let joint_azimuths_deg = [
            if spec.joint_azimuths_deg[0].is_finite() {
                spec.joint_azimuths_deg[0].rem_euclid(360.0)
            } else {
                0.0
            },
            if spec.joint_azimuths_deg[1].is_finite() {
                spec.joint_azimuths_deg[1].rem_euclid(360.0)
            } else {
                90.0
            },
        ];
        let j0 = compute_conjugate_joint_normal(joint_azimuths_deg[0], bedding_normal);
        let j1 = compute_conjugate_joint_normal(joint_azimuths_deg[1], bedding_normal);
        let joint_directions = [j0, j1];
        let joint_directions_f32 = [
            [j0[0] as f32, j0[1] as f32, j0[2] as f32],
            [j1[0] as f32, j1[1] as f32, j1[2] as f32],
        ];

        let js0 = if spec.joint_spacing_m[0].is_finite() {
            spec.joint_spacing_m[0].clamp(0.5, 40.0)
        } else {
            4.5
        };
        let js1 = if spec.joint_spacing_m[1].is_finite() {
            spec.joint_spacing_m[1].clamp(0.5, 40.0)
        } else {
            9.0
        };
        let joint_spacing_m = [js0, js1];
        let fracture_spacing_m = (js0 * js1).sqrt();

        let bed_thickness_m = if spec.bedding_interval_m.is_finite() {
            spec.bedding_interval_m.clamp(0.5, 12.0)
        } else {
            f64::from(spec.lithology.default_strata_thickness_m())
        };

        let cliff_massing_scale_m = clamp_scale_band(
            spec.cliff_massing_scale_m,
            V06_ROCK_CLIFF_SCALE_RANGE_M,
        );
        let block_scale_m = clamp_scale_band(spec.block_scale_m, V06_ROCK_BLOCK_SCALE_RANGE_M);
        let notch_scale_m = clamp_scale_band(spec.notch_scale_m, V06_ROCK_NOTCH_SCALE_RANGE_M);

        let erosion_strength = if spec.erosion_strength.is_finite() {
            spec.erosion_strength.clamp(0.0, 1.0)
        } else {
            0.5
        };
        let talus_angle_deg = if spec.talus_angle_deg.is_finite() {
            spec.talus_angle_deg.clamp(20.0, 50.0)
        } else {
            35.0
        };
        let talus_slope_tan = talus_angle_deg.to_radians().tan();

        Self {
            formation_id,
            id: spec.id.clone(),
            polygon_xz: spec.polygon_xz.clone(),
            bounds_xz,
            edge_feather_m,
            lithology: spec.lithology,
            strike_deg,
            dip_deg,
            bedding_normal,
            bedding_normal_f32,
            strike_dir_xz,
            dip_dir_xz,
            joint_directions,
            joint_directions_f32,
            joint_spacing_m,
            joint_azimuths_deg,
            bed_thickness_m,
            fracture_spacing_m,
            cliff_massing_scale_m,
            block_scale_m,
            notch_scale_m,
            erosion_strength,
            talus_angle_deg,
            talus_slope_tan,
            outcrop_asset_ids: spec.outcrop_asset_ids.clone(),
        }
    }

    /// Fast XZ AABB rejection test.
    #[inline]
    pub fn contains_bounds_xz(&self, x: f64, z: f64) -> bool {
        x >= self.bounds_xz[0]
            && x <= self.bounds_xz[2]
            && z >= self.bounds_xz[1]
            && z <= self.bounds_xz[3]
    }

    /// Evaluate C2-smooth polygon interior membership weight in `[0.0, 1.0]`.
    ///
    /// Strictly `0.0` outside `polygon_xz` and along the boundary, ramping smoothly over
    /// `edge_feather_m` to `1.0` in the interior so neighboring zones have zero seams and
    /// zero leakage outside authored formation boundaries.
    pub fn membership_weight_xz(&self, x: f64, z: f64) -> f64 {
        if !self.contains_bounds_xz(x, z) {
            return 0.0;
        }
        if !point_in_polygon_xz(x, z, &self.polygon_xz) {
            return 0.0;
        }
        let d_edge = distance_to_polygon_boundary_xz(x, z, &self.polygon_xz);
        smootherstep_f64(0.0, self.edge_feather_m, d_edge)
    }

    /// Evaluate smooth geological fold warp `W(x, z)` in meters together with its exact
    /// analytical horizontal gradient `(dW/dx, dW/dz)`.
    ///
    /// Bounded so `|grad W| <= 0.014` (`<= 0.8 deg` gentle bedding fold), keeping physical
    /// rock ledges and surface strata orientation aligned well inside `<= 10 deg`.
    #[inline]
    pub fn eval_bedding_warp_with_grad(&self, seed: u64, x: f64, z: f64) -> (f64, f64, f64) {
        let lambda = (self.bed_thickness_m * 42.0).clamp(96.0, 220.0);
        let amp = (self.bed_thickness_m * 0.26).clamp(0.42, 1.05);
        let salt = self.formation_id ^ SALT_BEDDING_WARP;
        let (n, dndx, dndz) = grad_noise_2d_with_deriv(seed, x, z, lambda, salt);
        (amp * n, amp * dndx, amp * dndz)
    }

    /// Evaluate unified Astra Section 4.3 bedding coordinate:
    /// `b(p) = (n_b . p + W(x, z) - fault_offset_m * n_b.y) / t_b`
    /// returning `(b_coord, bed_index, bedding_phase, local_bedding_normal)`.
    #[inline]
    pub fn eval_bedding_3d(
        &self,
        seed: u64,
        x: f64,
        y: f64,
        z: f64,
        fault_offset_m: f64,
    ) -> (f64, i64, f32, [f32; 3]) {
        let ny = self.bedding_normal[1].max(MIN_BEDDING_NY_PROJ);
        let fault = if fault_offset_m.is_finite() {
            fault_offset_m
        } else {
            0.0
        };
        let (warp_m, dw_dx, dw_dz) = self.eval_bedding_warp_with_grad(seed, x, z);
        let plane_dist_m = self.bedding_normal[0] * x
            + ny * y
            + self.bedding_normal[2] * z
            + warp_m
            - fault * ny;
        let b_coord = plane_dist_m / self.bed_thickness_m;
        let b_floor = b_coord.floor();
        let bed_index = b_floor as i64;
        let frac = (b_coord - b_floor).clamp(0.0, 1.0 - f64::EPSILON);
        let phase = (frac as f32).clamp(0.0, f32::from_bits(1.0_f32.to_bits() - 1));

        let rnx = self.bedding_normal[0] + dw_dx;
        let rny = ny;
        let rnz = self.bedding_normal[2] + dw_dz;
        let inv_len = (rnx * rnx + rny * rny + rnz * rnz).sqrt().max(1e-12).recip();
        let local_n = [
            (rnx * inv_len) as f32,
            (rny * inv_len) as f32,
            (rnz * inv_len) as f32,
        ];
        (b_coord, bed_index, phase, local_n)
    }

    /// Project this formation's tilted bedding planes cleanly onto a 2.5D heightfield terrace step.
    ///
    /// Every terraced rock ledge sits on the exact plane `b(x, y, z) = const` whose upward normal
    /// equals `local_bedding_normal`, guaranteeing zero angular mismatch between physical
    /// `orography.rs` benches, `density.rs` 3D strata ledges, and `surface.rs` material orientation.
    #[inline]
    pub fn strata_terrace_elevation(
        &self,
        seed: u64,
        x: f64,
        height_m: f64,
        z: f64,
        fault_offset_m: f64,
        cliff_alpha: f64,
    ) -> (f64, f32) {
        let ny = self.bedding_normal[1].max(MIN_BEDDING_NY_PROJ);
        let fault = if fault_offset_m.is_finite() {
            fault_offset_m
        } else {
            0.0
        };
        let (warp_m, _, _) = self.eval_bedding_warp_with_grad(seed, x, z);
        let base_tilt_m =
            -(self.bedding_normal[0] * x + self.bedding_normal[2] * z + warp_m) / ny + fault;
        let t_vert = self.bed_thickness_m / ny;

        let q = (height_m - base_tilt_m) / t_vert;
        let q_floor = q.floor();
        let frac = (q - q_floor).clamp(0.0, 1.0 - f64::EPSILON);
        let bench_h = base_tilt_m + t_vert * (q_floor + smoothstep_f64(0.68, 0.94, frac));
        let alpha = cliff_alpha.clamp(0.0, 0.92);
        let h_prime = height_m + alpha * (bench_h - height_m);
        let phase = (frac as f32).clamp(0.0, f32::from_bits(1.0_f32.to_bits() - 1));
        (h_prime, phase)
    }

    /// Compute the talus/scree repose mask in `[0.0, 1.0]` for a slope gradient `tan(theta)`,
    /// local `cliff_mask`, and world elevation `y_m`.
    ///
    /// Talus accumulates along cliff-toe aprons near `talus_angle_deg` (`+/- 11 deg`) where
    /// blocks shed from steeper faces come to rest, and drops cleanly to `0.0` on sheer rock
    /// cliffs (`slope > tan(talus_angle_deg + 10 deg)`) and flat plains.
    #[inline]
    pub fn eval_talus_mask(&self, slope_grad: f64, cliff_mask: f64, y_m: f64) -> f32 {
        if !slope_grad.is_finite() || !cliff_mask.is_finite() || !y_m.is_finite() {
            return 0.0;
        }
        let slope_deg = slope_grad.max(0.0).atan().to_degrees();
        let lo_rise = smootherstep_f64(
            (self.talus_angle_deg - 13.0).max(12.0),
            self.talus_angle_deg - 3.5,
            slope_deg,
        );
        let hi_shed = 1.0
            - smootherstep_f64(
                self.talus_angle_deg + 3.5,
                (self.talus_angle_deg + 12.0).min(58.0),
                slope_deg,
            );
        // Cliff-toe band: must sit near a rocky slope/cliff apron, not in open gentle valleys
        // nor on sheer upper cliff faces.
        let cliff_band = smootherstep_f64(0.14, 0.34, cliff_mask)
            * (1.0 - smootherstep_f64(0.68, 0.88, cliff_mask));
        let sea_guard = smootherstep_f64(1.0, 4.0, y_m);
        let erosion_boost = 0.65 + 0.35 * f64::from(self.erosion_strength);
        (lo_rise * hi_shed * cliff_band * sea_guard * erosion_boost).clamp(0.0, 1.0) as f32
    }

    /// Evaluate full 3D geological sample (bedding strata, conjugate joints, 3-tier erosion
    /// scales, and talus/scree mask) at world point `(x, y, z)`.
    #[allow(clippy::too_many_arguments)]
    pub fn eval_sample_3d(
        &self,
        seed: u64,
        x: f64,
        y: f64,
        z: f64,
        fault_offset_m: f64,
        formation_weight: f64,
        slope_grad: f64,
        cliff_mask: f64,
    ) -> RockFormationSample {
        let sx = if x.is_finite() { x } else { 0.0 };
        let sy = if y.is_finite() { y } else { 0.0 };
        let sz = if z.is_finite() { z } else { 0.0 };
        let w = formation_weight.clamp(0.0, 1.0);
        let ero = f64::from(self.erosion_strength);

        // 1. Unified tilted bedding plane coordinate b(p) & differential layer hardness.
        let (bedding_coord, bed_index, bedding_phase, bedding_normal) =
            self.eval_bedding_3d(seed, sx, sy, sz, fault_offset_m);
        let frac = f64::from(bedding_phase);
        let bed_hardness = 0.58 + 0.42 * hash_i64_01(seed, self.formation_id ^ SALT_BED_HARDNESS, bed_index);

        let seam_dist = frac.min(1.0 - frac);
        let bedding_seam_mask = (1.0 - smootherstep_f64(0.015, 0.14, seam_dist)) as f32;
        let bedding_ledge_bias = if frac >= 0.62 {
            (bed_hardness * smootherstep_f64(0.62, 0.84, frac)) as f32
        } else if frac <= 0.34 {
            (-((0.55 + 0.45 * ero) * (1.0 - smootherstep_f64(0.10, 0.34, frac)))) as f32
        } else {
            0.0
        };

        // 2. Conjugate fracture joint planes orthogonal to bedding_normal.
        let stagger_scale = if self.lithology == LithologyId::Basalt {
            // Columnar basalt fractures stay vertically continuous across horizontal cooling beds.
            0.08
        } else {
            0.36
        };
        let j_warp_0 = 0.12
            * self.joint_spacing_m[0]
            * grad_noise_3d(
                seed,
                sx,
                sy,
                sz,
                (self.joint_spacing_m[0] * 3.5).max(8.0),
                self.formation_id ^ SALT_JOINT_WARP_0,
            );
        let j_warp_1 = 0.12
            * self.joint_spacing_m[1]
            * grad_noise_3d(
                seed,
                sx,
                sy,
                sz,
                (self.joint_spacing_m[1] * 3.5).max(10.0),
                self.formation_id ^ SALT_JOINT_WARP_1,
            );
        let stagger_0 = hash_i64_signed(seed, self.formation_id ^ SALT_JOINT_STAGGER, bed_index)
            * stagger_scale;
        let stagger_1 = hash_i64_signed(
            seed,
            self.formation_id ^ SALT_JOINT_STAGGER ^ 0x55aa_99cc,
            bed_index,
        ) * stagger_scale;

        let u0 = (dot3(self.joint_directions[0], [sx, sy, sz]) + j_warp_0) / self.joint_spacing_m[0]
            + stagger_0;
        let u1 = (dot3(self.joint_directions[1], [sx, sy, sz]) + j_warp_1) / self.joint_spacing_m[1]
            + stagger_1;
        let i0 = u0.floor() as i64;
        let i1 = u1.floor() as i64;
        let f0 = (u0 - (i0 as f64)).clamp(0.0, 1.0 - f64::EPSILON);
        let f1 = (u1 - (i1 as f64)).clamp(0.0, 1.0 - f64::EPSILON);

        let d0_m = f0.min(1.0 - f0) * self.joint_spacing_m[0];
        let d1_m = f1.min(1.0 - f1) * self.joint_spacing_m[1];
        let groove_w0 = (0.095 * self.joint_spacing_m[0]).clamp(0.18, 0.65);
        let groove_w1 = (0.095 * self.joint_spacing_m[1]).clamp(0.18, 0.65);
        let jg0 = 1.0 - smootherstep_f64(0.0, groove_w0, d0_m);
        let jg1 = 1.0 - smootherstep_f64(0.0, groove_w1, d1_m);
        let joint_fracture_mask = jg0.max(jg1).clamp(0.0, 1.0) as f32;

        // Deterministic per-block protrusion/recession bounded by (bed_index, i0, i1).
        let block_protrusion = hash_3i64_signed(
            seed,
            self.formation_id ^ SALT_BLOCK_OFFSET,
            bed_index,
            i0,
            i1,
        ) as f32;

        // 3. Three-tier multi-scale erosion & massing relief:
        //    Tier 1: Primary cliff massing (3.0..=12.0 m)
        let cliff_mid = 0.5 * (self.cliff_massing_scale_m[0] + self.cliff_massing_scale_m[1]);
        let cliff_hi = self.cliff_massing_scale_m[1];
        // Anisotropic stretch along strike preserves long bedding ledges while breaking vertical ribs.
        let strike_u = sx * self.strike_dir_xz[0] + sz * self.strike_dir_xz[1];
        let dip_v = sx * self.dip_dir_xz[0] + sz * self.dip_dir_xz[1];
        let n_cliff_a = grad_noise_3d(
            seed,
            strike_u * 0.78,
            sy,
            dip_v * 1.12,
            cliff_hi,
            self.formation_id ^ SALT_TIER1_CLIFF_A,
        );
        let n_cliff_b = grad_noise_3d(
            seed,
            sx,
            sy,
            sz,
            cliff_mid,
            self.formation_id ^ SALT_TIER1_CLIFF_B,
        );
        let tier1_amp = (0.14 * cliff_mid * (0.55 + 0.65 * ero)).clamp(0.45, 2.20);
        let tier1_cliff_m =
            tier1_amp * (0.58 * n_cliff_a + 0.27 * n_cliff_b + 0.40 * f64::from(bedding_ledge_bias));

        //    Tier 2: Fractured rock blocks (0.6..=3.0 m)
        let block_lo = self.block_scale_m[0];
        let block_mid = 0.5 * (self.block_scale_m[0] + self.block_scale_m[1]);
        let n_block_a = grad_noise_3d(
            seed,
            sx,
            sy,
            sz,
            block_mid,
            self.formation_id ^ SALT_TIER2_BLOCK_A,
        );
        let n_block_b = grad_noise_3d(
            seed,
            sx,
            sy,
            sz,
            block_lo.max(0.6),
            self.formation_id ^ SALT_TIER2_BLOCK_B,
        );
        let block_intact = 1.0 - f64::from(joint_fracture_mask) * 0.85;
        let tier2_amp = (0.28 * block_mid * (0.50 + 0.70 * ero)).clamp(0.18, 0.92);
        let joint_cut = f64::from(joint_fracture_mask) * (0.34 + 0.36 * ero);
        let tier2_block_m = tier2_amp
            * (0.48 * f64::from(block_protrusion) * block_intact
                + 0.34 * n_block_a
                + 0.18 * n_block_b)
            - joint_cut * (0.45 * block_mid).clamp(0.25, 0.90);

        //    Tier 3: Fine ledge/edge notches (0.125..=0.5 m)
        let notch_lo = self.notch_scale_m[0].max(0.125);
        let notch_mid = 0.5 * (self.notch_scale_m[0] + self.notch_scale_m[1]);
        let n_notch_a = grad_noise_3d(
            seed,
            sx,
            sy,
            sz,
            notch_mid,
            self.formation_id ^ SALT_TIER3_NOTCH_A,
        );
        let n_notch_b = grad_noise_3d(
            seed,
            sx,
            sy,
            sz,
            notch_lo,
            self.formation_id ^ SALT_TIER3_NOTCH_B,
        );
        let notch_amp = (0.42 * notch_mid * (0.45 + 0.75 * ero)).clamp(0.05, 0.28);
        let seam_notch = f64::from(bedding_seam_mask) * (0.32 * notch_mid) * (0.50 + 0.50 * ero);
        let edge_spall =
            f64::from(joint_fracture_mask) * (0.26 * notch_mid) * (0.50 + 0.50 * ero);
        let tier3_notch_m = notch_amp * (0.62 * n_notch_a + 0.38 * n_notch_b)
            - seam_notch
            - edge_spall;

        let total_relief_m = tier1_cliff_m + tier2_block_m + tier3_notch_m;

        // 4. Talus/scree apron accumulation & blocky rubble texture.
        let talus_mask = self.eval_talus_mask(slope_grad, cliff_mask, sy);
        let talus_rubble_m = if talus_mask > 1e-4 {
            let rub = grad_noise_3d(
                seed,
                sx,
                0.0,
                sz,
                block_mid,
                self.formation_id ^ SALT_TALUS_RUBBLE,
            );
            f64::from(talus_mask) * rub * (0.22 * block_mid).clamp(0.12, 0.45)
        } else {
            0.0
        };

        RockFormationSample {
            formation_id: self.formation_id,
            lithology: self.lithology,
            formation_weight: w as f32,
            bedding_coord,
            bed_index,
            bedding_phase,
            bedding_normal,
            joint_directions: self.joint_directions_f32,
            bed_thickness_m: self.bed_thickness_m as f32,
            bedding_ledge_bias,
            bedding_seam_mask,
            joint_fracture_mask,
            block_protrusion,
            tier1_cliff_m,
            tier2_block_m,
            tier3_notch_m,
            total_relief_m,
            erosion_strength: self.erosion_strength,
            talus_angle_deg: self.talus_angle_deg as f32,
            talus_mask,
            talus_rubble_m,
        }
    }
}

// ---------------------------------------------------------------------------
// RockFormationField Implementation
// ---------------------------------------------------------------------------

impl RockFormationField {
    /// Construct an empty geological formation field (zero formations; 100% v0.5 passthrough).
    pub fn empty(seed: u64) -> Self {
        Self {
            seed,
            formations: Vec::new(),
            protected_volumes: Vec::new(),
            global_bounds_xz: None,
        }
    }

    /// Compile a deterministic [`RockFormationField`] from authored [`RockFormationSpec`] slices.
    ///
    /// Formations are canonically sorted by `id` so sampling and digests are 100% invariant
    /// to input slice ordering.
    pub fn from_specs(seed: u64, specs: &[RockFormationSpec]) -> Self {
        let mut formations: Vec<RockFormation> =
            specs.iter().map(RockFormation::from_spec).collect();
        formations.sort_by(|a, b| a.id.cmp(&b.id));
        let global_bounds_xz = compute_global_bounds(&formations);
        Self {
            seed,
            formations,
            protected_volumes: Vec::new(),
            global_bounds_xz,
        }
    }

    /// Compile a deterministic [`RockFormationField`] directly from a v0.6 [`CompositionSpec`],
    /// automatically carrying `spec.protected_volumes` as an extra zero-intrusion lock.
    pub fn from_composition(seed: u64, spec: &CompositionSpec) -> Self {
        let mut field = Self::from_specs(seed, &spec.rock_formations);
        field.protected_volumes = spec.protected_volumes.clone();
        field.protected_volumes.sort_by(|a, b| a.id.cmp(&b.id));
        field
    }

    /// Attach additional [`ProtectedVolume`] locks to this geological field.
    pub fn with_protected_volumes(mut self, mut volumes: Vec<ProtectedVolume>) -> Self {
        volumes.sort_by(|a, b| a.id.cmp(&b.id));
        self.protected_volumes = volumes;
        self
    }

    #[inline]
    pub const fn seed(&self) -> u64 {
        self.seed
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.formations.is_empty()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.formations.len()
    }

    #[inline]
    pub fn formations(&self) -> &[RockFormation] {
        &self.formations
    }

    #[inline]
    pub fn protected_volumes(&self) -> &[ProtectedVolume] {
        &self.protected_volumes
    }

    /// Fast O(1) global AABB test across all compiled formations.
    #[inline]
    pub fn contains_bounds_xz(&self, x: f64, z: f64) -> bool {
        match self.global_bounds_xz {
            Some(b) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3],
            None => false,
        }
    }

    /// Return the dominant [`RockFormation`] covering `(x, z)` together with its C2 interior
    /// blend weight `w in (0.0, 1.0]`, or `None` if `(x, z)` lies outside all formations.
    pub fn formation_at(&self, x: f64, z: f64) -> Option<(&RockFormation, f64)> {
        if !self.contains_bounds_xz(x, z) {
            return None;
        }
        let mut best: Option<(&RockFormation, f64)> = None;
        for rf in &self.formations {
            let w = rf.membership_weight_xz(x, z);
            if w > 1e-6 {
                match best {
                    None => best = Some((rf, w)),
                    Some((_, bw)) if w > bw + 1e-9 => best = Some((rf, w)),
                    _ => {}
                }
            }
        }
        best
    }

    /// Sample the unified 3D geological formation field at `(x, y, z)`.
    ///
    /// Returns `None` outside all authored formation polygons (zero overhead and zero
    /// perturbation to v0.5 terrain outside v0.6 formations).
    #[allow(clippy::too_many_arguments)]
    pub fn sample_3d(
        &self,
        x: f64,
        y: f64,
        z: f64,
        fault_offset_m: f64,
        slope_grad: f64,
        cliff_mask: f64,
    ) -> Option<RockFormationSample> {
        let (rf, w) = self.formation_at(x, z)?;
        Some(rf.eval_sample_3d(self.seed, x, y, z, fault_offset_m, w, slope_grad, cliff_mask))
    }

    /// Deterministically synthesize large bedrock outcrop candidate sites bound strictly to
    /// formations with non-empty `outcrop_asset_ids` inside `tile_bounds_xz`, keeping `> 3 m`
    /// geological outcrops tied to their parent formation instead of street-edge scatter.
    pub fn sample_outcrop_bindings(
        &self,
        tile_bounds_xz: [f64; 4],
        spacing_m: f64,
    ) -> Vec<OutcropBindingSite> {
        let step = spacing_m.clamp(8.0, 64.0);
        let mut sites = Vec::new();
        for rf in &self.formations {
            if rf.outcrop_asset_ids.is_empty() {
                continue;
            }
            if rf.bounds_xz[2] < tile_bounds_xz[0]
                || rf.bounds_xz[0] > tile_bounds_xz[2]
                || rf.bounds_xz[3] < tile_bounds_xz[1]
                || rf.bounds_xz[1] > tile_bounds_xz[3]
            {
                continue;
            }
            let min_gx = (tile_bounds_xz[0].max(rf.bounds_xz[0]) / step).floor() as i64;
            let max_gx = (tile_bounds_xz[2].min(rf.bounds_xz[2]) / step).floor() as i64;
            let min_gz = (tile_bounds_xz[1].max(rf.bounds_xz[1]) / step).floor() as i64;
            let max_gz = (tile_bounds_xz[3].min(rf.bounds_xz[3]) / step).floor() as i64;

            for gz in min_gz..=max_gz {
                for gx in min_gx..=max_gx {
                    let jx = hash_3i64_01(self.seed, rf.formation_id ^ SALT_OUTCROP_SITE, gx, gz, 1);
                    let jz = hash_3i64_01(self.seed, rf.formation_id ^ SALT_OUTCROP_SITE, gx, gz, 2);
                    let px = (gx as f64 + 0.15 + 0.70 * jx) * step;
                    let pz = (gz as f64 + 0.15 + 0.70 * jz) * step;
                    if px < tile_bounds_xz[0]
                        || px >= tile_bounds_xz[2]
                        || pz < tile_bounds_xz[1]
                        || pz >= tile_bounds_xz[3]
                    {
                        continue;
                    }
                    if rf.membership_weight_xz(px, pz) < 0.75 {
                        continue;
                    }
                    if self.protected_volumes.iter().any(|v| {
                        v.geometry
                            .contains_xz(px, pz, v.clearance_m.max(0.0) + 4.0)
                    }) {
                        continue;
                    }
                    let pick = (lattice_hash_3d(
                        self.seed,
                        gx,
                        0,
                        gz,
                        rf.formation_id ^ SALT_OUTCROP_SITE ^ 0x77,
                    ) as usize)
                        % rf.outcrop_asset_ids.len();
                    let scale_u = hash_3i64_01(
                        self.seed,
                        rf.formation_id ^ SALT_OUTCROP_SITE,
                        gx,
                        gz,
                        3,
                    );
                    let yaw_jitter = (hash_3i64_01(
                        self.seed,
                        rf.formation_id ^ SALT_OUTCROP_SITE,
                        gx,
                        gz,
                        4,
                    ) - 0.5)
                        * 16.0;
                    sites.push(OutcropBindingSite {
                        formation_id: rf.formation_id,
                        formation_name: rf.id.clone(),
                        asset_id: rf.outcrop_asset_ids[pick].clone(),
                        position_xz: [px, pz],
                        strike_yaw_deg: (rf.strike_deg + yaw_jitter).rem_euclid(360.0) as f32,
                        bedding_normal: rf.bedding_normal_f32,
                        scale: (0.85 + 0.35 * scale_u) as f32,
                    });
                }
            }
        }
        sites
    }

    /// Compute canonical deterministic SHA-256 digest of this geological field.
    pub fn canonical_digest(&self) -> [u8; 32] {
        let mut h = Sha256::new();
        h.update(b"seed_core::relief::rock_formation::v1");
        h.update(&self.seed.to_le_bytes());
        h.update(&(self.formations.len() as u64).to_le_bytes());
        for rf in &self.formations {
            h.update(&rf.formation_id.to_le_bytes());
            h.update(&(rf.id.len() as u64).to_le_bytes());
            h.update(rf.id.as_bytes());
            h.update(&[rf.lithology.as_u8()]);
            h.update(&canonical_f64_bits(rf.strike_deg).to_le_bytes());
            h.update(&canonical_f64_bits(rf.dip_deg).to_le_bytes());
            h.update(&canonical_f64_bits(rf.bed_thickness_m).to_le_bytes());
            for v in rf.joint_spacing_m {
                h.update(&canonical_f64_bits(v).to_le_bytes());
            }
            for v in rf.joint_azimuths_deg {
                h.update(&canonical_f64_bits(v).to_le_bytes());
            }
            for v in rf.cliff_massing_scale_m {
                h.update(&canonical_f64_bits(v).to_le_bytes());
            }
            for v in rf.block_scale_m {
                h.update(&canonical_f64_bits(v).to_le_bytes());
            }
            for v in rf.notch_scale_m {
                h.update(&canonical_f64_bits(v).to_le_bytes());
            }
            h.update(&canonical_f32_bits(rf.erosion_strength).to_le_bytes());
            h.update(&canonical_f64_bits(rf.talus_angle_deg).to_le_bytes());
            h.update(&(rf.polygon_xz.len() as u64).to_le_bytes());
            for p in &rf.polygon_xz {
                h.update(&canonical_f64_bits(p[0]).to_le_bytes());
                h.update(&canonical_f64_bits(p[1]).to_le_bytes());
            }
        }
        h.finalize()
    }

    /// Lowercase hexadecimal SHA-256 digest of this geological field.
    pub fn canonical_digest_hex(&self) -> String {
        digest_to_hex(&self.canonical_digest())
    }
}

// ---------------------------------------------------------------------------
// Shared Geometric & Fixed-Point Verification Utilities
// ---------------------------------------------------------------------------

/// Compute the undirected angle in degrees (`0.0..=90.0`) between two bedding-plane normals.
///
/// Used across `surface.rs` and tests to enforce the Astra Section 10.2 gate (`<= 10.0 deg`)
/// between physical cliff rock ledges and surface shader/material orientation.
#[inline]
pub fn bedding_normal_deviation_deg(normal_a: [f32; 3], normal_b: [f32; 3]) -> f32 {
    let a = normalize_f32_3(normal_a);
    let b = normalize_f32_3(normal_b);
    let cos_theta = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]).abs().clamp(0.0, 1.0);
    cos_theta.acos().to_degrees()
}

/// Shift-invariant fixed-point quantization of a geological elevation or relief offset in
/// meters onto `step_q` (`0.5 mm` `Q` units, e.g. `250 Q = 0.125 m`).
#[inline]
pub fn quantize_geological_q(meters: f64, step_q: Q) -> Result<Q, ReliefError> {
    let raw = meters_to_q(meters)?;
    quantize_step(raw, step_q)
}

// ---------------------------------------------------------------------------
// Internal Math & Deterministic Zero-Trig Noise Helpers
// ---------------------------------------------------------------------------

fn compute_conjugate_joint_normal(azimuth_deg: f64, bedding_normal: [f64; 3]) -> [f64; 3] {
    let az = azimuth_deg.to_radians();
    // Horizontal trace along azimuth `az` is `(sin(az), 0, -cos(az))`; right-hand plane normal:
    let h = [az.cos(), 0.0, az.sin()];
    // Project orthogonal to `bedding_normal` so fracture joints cut cleanly across tilted beds.
    let proj = dot3(h, bedding_normal);
    let ortho = [
        h[0] - proj * bedding_normal[0],
        h[1] - proj * bedding_normal[1],
        h[2] - proj * bedding_normal[2],
    ];
    let len = (ortho[0] * ortho[0] + ortho[1] * ortho[1] + ortho[2] * ortho[2]).sqrt();
    if len > 1e-6 {
        [ortho[0] / len, ortho[1] / len, ortho[2] / len]
    } else {
        let h_len = (h[0] * h[0] + h[2] * h[2]).sqrt().max(1e-12);
        [h[0] / h_len, 0.0, h[2] / h_len]
    }
}

fn clamp_scale_band(band: [f64; 2], allowed: [f64; 2]) -> [f64; 2] {
    let a = if band[0].is_finite() {
        band[0].clamp(allowed[0], allowed[1])
    } else {
        allowed[0]
    };
    let b = if band[1].is_finite() {
        band[1].clamp(allowed[0], allowed[1])
    } else {
        allowed[1]
    };
    if a <= b { [a, b] } else { [b, a] }
}

fn compute_polygon_aabb(poly: &[[f64; 2]]) -> [f64; 4] {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in poly {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    if !min_x.is_finite() {
        [0.0, 0.0, 0.0, 0.0]
    } else {
        [min_x, min_z, max_x, max_z]
    }
}

fn compute_global_bounds(formations: &[RockFormation]) -> Option<[f64; 4]> {
    if formations.is_empty() {
        return None;
    }
    let mut b = formations[0].bounds_xz;
    for rf in &formations[1..] {
        b[0] = b[0].min(rf.bounds_xz[0]);
        b[1] = b[1].min(rf.bounds_xz[1]);
        b[2] = b[2].max(rf.bounds_xz[2]);
        b[3] = b[3].max(rf.bounds_xz[3]);
    }
    Some(b)
}

fn distance_to_polygon_boundary_xz(x: f64, z: f64, poly: &[[f64; 2]]) -> f64 {
    let n = poly.len();
    if n < 3 {
        return 0.0;
    }
    let mut min_d = f64::INFINITY;
    for i in 0..n {
        let d = point_to_segment_distance_2d([x, z], poly[i], poly[(i + 1) % n]);
        if d < min_d {
            min_d = d;
        }
    }
    min_d
}

#[inline]
fn dot3(a: [f64; 3], b: [f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

#[inline]
fn normalize_f32_3(v: [f32; 3]) -> [f32; 3] {
    if !v[0].is_finite() || !v[1].is_finite() || !v[2].is_finite() {
        return [0.0, 1.0, 0.0];
    }
    let len_sq = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
    if !len_sq.is_finite() || len_sq <= 1e-12 {
        return [0.0, 1.0, 0.0];
    }
    let inv = len_sq.sqrt().recip();
    [v[0] * inv, v[1] * inv, v[2] * inv]
}

#[inline]
fn canonical_f64_bits(v: f64) -> u64 {
    if v == 0.0 { 0.0_f64.to_bits() } else { v.to_bits() }
}

#[inline]
fn canonical_f32_bits(v: f32) -> u32 {
    if v == 0.0 { 0.0_f32.to_bits() } else { v.to_bits() }
}

#[inline]
fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &b in bytes {
        h ^= u64::from(b);
        h = h.wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}

#[inline]
fn splitmix64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9e37_79b9_7f4a_7c15);
    x = (x ^ (x >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    x ^ (x >> 31)
}

#[inline]
fn lattice_hash_2d(seed: u64, gx: i64, gz: i64, salt: u64) -> u64 {
    let hx = splitmix64((gx as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ seed ^ salt);
    splitmix64(hx ^ (gz as u64).wrapping_mul(0xd6e8_feb8_6659_fd93))
}

#[inline]
fn lattice_hash_3d(seed: u64, gx: i64, gy: i64, gz: i64, salt: u64) -> u64 {
    let hx = splitmix64((gx as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ seed ^ salt);
    let hy = splitmix64(hx ^ (gy as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9));
    splitmix64(hy ^ (gz as u64).wrapping_mul(0xd6e8_feb8_6659_fd93))
}

#[inline]
fn hash_i64_01(seed: u64, salt: u64, idx: i64) -> f64 {
    let h = splitmix64((idx as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ seed ^ salt);
    ((h >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
}

#[inline]
fn hash_i64_signed(seed: u64, salt: u64, idx: i64) -> f64 {
    hash_i64_01(seed, salt, idx) * 2.0 - 1.0
}

#[inline]
fn hash_3i64_01(seed: u64, salt: u64, a: i64, b: i64, c: i64) -> f64 {
    let h = lattice_hash_3d(seed, a, b, c, salt);
    ((h >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
}

#[inline]
fn hash_3i64_signed(seed: u64, salt: u64, a: i64, b: i64, c: i64) -> f64 {
    hash_3i64_01(seed, salt, a, b, c) * 2.0 - 1.0
}

#[inline]
fn quintic(t: f64) -> f64 {
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn quintic_deriv(t: f64) -> f64 {
    30.0 * t * t * (t - 1.0) * (t - 1.0)
}

#[inline]
fn smoothstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}

#[inline]
fn smootherstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    quintic(t)
}

/// Deterministic C2-continuous 2D gradient noise in `[-1.0, 1.0]` returning `(val, dval/dx, dval/dz)`.
#[inline]
fn grad_noise_2d_with_deriv(
    seed: u64,
    x: f64,
    z: f64,
    wavelength_m: f64,
    salt: u64,
) -> (f64, f64, f64) {
    let inv = 1.0 / wavelength_m.max(1e-6);
    let sx = x * inv;
    let sz = z * inv;
    let fx = sx.floor();
    let fz = sz.floor();
    let gx0 = fx as i64;
    let gz0 = fz as i64;
    let gx1 = gx0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let tz = sz - fz;
    let ux = quintic(tx);
    let uz = quintic(tz);
    let dux = quintic_deriv(tx);
    let duz = quintic_deriv(tz);

    let g00 = GRAD2_16[(lattice_hash_2d(seed, gx0, gz0, salt) & 15) as usize];
    let g10 = GRAD2_16[(lattice_hash_2d(seed, gx1, gz0, salt) & 15) as usize];
    let g01 = GRAD2_16[(lattice_hash_2d(seed, gx0, gz1, salt) & 15) as usize];
    let g11 = GRAD2_16[(lattice_hash_2d(seed, gx1, gz1, salt) & 15) as usize];

    let d00 = g00.0 * tx + g00.1 * tz;
    let d10 = g10.0 * (tx - 1.0) + g10.1 * tz;
    let d01 = g01.0 * tx + g01.1 * (tz - 1.0);
    let d11 = g11.0 * (tx - 1.0) + g11.1 * (tz - 1.0);

    let nx0 = d00 + (d10 - d00) * ux;
    let nx1 = d01 + (d11 - d01) * ux;
    let raw = nx0 + (nx1 - nx0) * uz;

    let dnx0_dx = g00.0 + (g10.0 - g00.0) * ux + (d10 - d00) * dux;
    let dnx1_dx = g01.0 + (g11.0 - g01.0) * ux + (d11 - d01) * dux;
    let draw_dx = dnx0_dx + (dnx1_dx - dnx0_dx) * uz;

    let dnx0_dz = g00.1 + (g10.1 - g00.1) * ux;
    let dnx1_dz = g01.1 + (g11.1 - g01.1) * ux;
    let draw_dz = dnx0_dz + (dnx1_dz - dnx0_dz) * uz + (nx1 - nx0) * duz;

    let scale = std::f64::consts::SQRT_2;
    let val = (raw * scale).clamp(-1.0, 1.0);
    (val, draw_dx * scale * inv, draw_dz * scale * inv)
}

/// Deterministic C2-continuous 3D gradient noise in `[-1.0, 1.0]` with Euclidean floor indexing.
#[inline]
fn grad_noise_3d(seed: u64, x: f64, y: f64, z: f64, wavelength_m: f64, salt: u64) -> f64 {
    let inv = 1.0 / wavelength_m.max(1e-6);
    let sx = x * inv;
    let sy = y * inv;
    let sz = z * inv;

    let fx = sx.floor();
    let fy = sy.floor();
    let fz = sz.floor();
    let gx0 = fx as i64;
    let gy0 = fy as i64;
    let gz0 = fz as i64;
    let gx1 = gx0.wrapping_add(1);
    let gy1 = gy0.wrapping_add(1);
    let gz1 = gz0.wrapping_add(1);

    let tx = sx - fx;
    let ty = sy - fy;
    let tz = sz - fz;
    let ux = quintic(tx);
    let uy = quintic(ty);
    let uz = quintic(tz);

    let dot_corner = |gx: i64, gy: i64, gz: i64, dx: f64, dy: f64, dz: f64| -> f64 {
        let g = GRAD3_16[(lattice_hash_3d(seed, gx, gy, gz, salt) & 15) as usize];
        g.0 * dx + g.1 * dy + g.2 * dz
    };

    let c000 = dot_corner(gx0, gy0, gz0, tx, ty, tz);
    let c100 = dot_corner(gx1, gy0, gz0, tx - 1.0, ty, tz);
    let c010 = dot_corner(gx0, gy1, gz0, tx, ty - 1.0, tz);
    let c110 = dot_corner(gx1, gy1, gz0, tx - 1.0, ty - 1.0, tz);
    let c001 = dot_corner(gx0, gy0, gz1, tx, ty, tz - 1.0);
    let c101 = dot_corner(gx1, gy0, gz1, tx - 1.0, ty, tz - 1.0);
    let c011 = dot_corner(gx0, gy1, gz1, tx, ty - 1.0, tz - 1.0);
    let c111 = dot_corner(gx1, gy1, gz1, tx - 1.0, ty - 1.0, tz - 1.0);

    let x00 = c000 + (c100 - c000) * ux;
    let x10 = c010 + (c110 - c010) * ux;
    let x01 = c001 + (c101 - c001) * ux;
    let x11 = c011 + (c111 - c011) * ux;

    let y0 = x00 + (x10 - x00) * uy;
    let y1 = x01 + (x11 - x01) * uy;
    ((y0 + (y1 - y0) * uz) * 1.15).clamp(-1.0, 1.0)
}
