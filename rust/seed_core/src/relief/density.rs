//! v0.5.0 True 3D Geological Density, Cliff Overhang, Natural Rock Arch, and Sea-Cave
//! Carving Field (`seed_core::relief::density`, WP-050-I).
//!
//! Implements Spec Section 3.2 positive-inside 3D density (`D > 0` solid, `D <= 0` air):
//! - Stratified 1.5–5.0 m rock-bed differential weathering ledges over the continuous
//!   macro + watershed + localized-parcel base heightfield `H'(x, z)`.
//! - Real 3D cliff overhangs (`1.5–6.0 m` horizontal undercut) along steep `NaturalCliff`
//!   faces (`slope >= 45°`, `cliff_mask >= 0.45`) with structurally sound caprock roofs
//!   (`>= 2.0 m` thickness).
//! - Real walkable natural rock arches and vaulted masonry passageways (explicit
//!   `arch_*` / `pass_*` cliff passageways such as `arch_south_bluff_sea_gate` AND
//!   deterministic procedural coastal headland arches) guaranteeing `>= 3.0 m` vertical
//!   clearance (`MIN_ARCH_CLEARANCE_Q`), `>= 4.0 m` horizontal width (`MIN_ARCH_WIDTH_Q`),
//!   and `>= 2.0 m` walkable solid roof (`MIN_ARCH_ROOF_THICKNESS_Q`).
//! - Shallow coastal sea-caves / vaulted grottoes with walkable `CAVE_FLOOR` spans and
//!   solid `OVERHANG_ROOF` spans overhead.
//! - Strict `ProtectedVolume` zero-intrusion lock: ZERO carving or overhang modification
//!   ever enters any `ProtectedVolume` (including `clearance_m`).

use serde::{Deserialize, Serialize};

use super::orography::rock_formation::{RockFormationField, RockFormationSample};
use super::types::{
    BoundaryMode, CliffEdgeSpec, ColumnSpans, METERS_PER_Q, MIN_ARCH_CLEARANCE_Q,
    MIN_ARCH_ROOF_THICKNESS_Q, MIN_ARCH_WIDTH_Q, MacroSample, PARCEL_QUANT_STEP_Q,
    ProtectedVolume, Q, ReliefMaterialId, ReliefSitePlan, SolidSpan, SpanFlags, StreetGraph,
    meters_to_q, point_to_segment_distance_2d, quantize_step,
};

// ---------------------------------------------------------------------------
// Engineering Constants & Deterministic Owner IDs
// ---------------------------------------------------------------------------

/// Deep continuous bedrock base floor in meters so standard terrain columns never expose
/// phantom floating undersides while keeping vertical coordinates compact.
pub const DEFAULT_BEDROCK_FLOOR_M: f64 = -32.0;

/// Minimum macro slope (`tan(45 deg) = 1.0`) for steep `NaturalCliff` overhang activation.
pub const OVERHANG_MIN_SLOPE: f64 = 1.0;

/// Minimum `cliff_mask` for steep `NaturalCliff` overhang activation.
pub const OVERHANG_MIN_CLIFF_MASK: f32 = 0.45;

/// Minimum target horizontal undercut depth for natural cliff overhangs (meters).
pub const OVERHANG_MIN_DEPTH_M: f64 = 1.5;

/// Maximum target horizontal undercut depth for natural cliff overhangs (meters).
pub const OVERHANG_MAX_DEPTH_M: f64 = 6.0;

/// Minimum structurally sound caprock / arch rock roof thickness (meters, `4000 Q`).
pub const MIN_CAPROCK_THICKNESS_M: f64 = (MIN_ARCH_ROOF_THICKNESS_Q.0 as f64) * METERS_PER_Q;

/// Minimum clear vertical height for walkable arches & sea-caves (meters, `6000 Q`).
pub const MIN_ARCH_CLEARANCE_M: f64 = (MIN_ARCH_CLEARANCE_Q.0 as f64) * METERS_PER_Q;

/// Minimum clear horizontal width for walkable natural rock arches (meters, `8000 Q`).
pub const MIN_ARCH_WIDTH_M: f64 = (MIN_ARCH_WIDTH_Q.0 as f64) * METERS_PER_Q;

/// Minimum vertical air pocket height (meters) kept during column extraction; tiny
/// sub-meter noise pinholes inside solid rock are closed to prevent unreachable slivers.
pub const MIN_AIR_POCKET_M: f64 = 1.0;

/// Prefix marking serialized `PassagewayRecord` payloads stored inside `CliffProfileSpec.preset`.
pub const PASSAGEWAY_PRESET_PREFIX: &str = "v05_passageways:";

/// Deterministic `SolidSpan.owner_id` assignments for WP-050-I geological & architectural strata.
pub const OWNER_NATURAL_TERRAIN: u32 = 10_000;
pub const OWNER_CLIFF_OVERHANG: u32 = 10_100;
pub const OWNER_NATURAL_ARCH: u32 = 10_200;
pub const OWNER_SEA_CAVE: u32 = 10_300;
pub const OWNER_VAULTED_PASSAGE: u32 = 10_400;
pub const OWNER_RETAINING_WALL: u32 = 10_500;
pub const OWNER_PROTECTED_HYDRO: u32 = 10_600;
pub const OWNER_ROCK_FORMATION: u32 = 10_700;
pub const OWNER_USER_EDIT_BASE: u32 = 90_000;

// Deterministic 3D noise salts.
const SALT_DENSITY_COARSE: u64 = 0x51d3_0001_a3c5_9e11;
const SALT_DENSITY_FINE: u64 = 0x51d3_0002_b4d6_8f22;
const SALT_STRATA_WARP: u64 = 0x51d3_0003_c5e7_7033;
const SALT_OVERHANG_DEPTH: u64 = 0x51d3_0004_d6f8_6144;
const SALT_PROCEDURAL_ARCH: u64 = 0x51d3_0005_e709_5255;
const SALT_SEA_CAVE: u64 = 0x51d3_0006_f81a_4366;
const SALT_ARCH_CRAG: u64 = 0x51d3_0007_092b_3477;

/// 16 canonical 3D gradient directions (12 cube edge midpoints + 4 balanced diagonals) for
/// zero-trig, bit-exact cross-platform 3D gradient noise.
const GRAD3_TABLE: [(f64, f64, f64); 16] = [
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
// Public Data Structures
// ---------------------------------------------------------------------------

/// Classification of an explicit or procedural arch / vaulted passageway.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ArchKind {
    NaturalRockArch,
    VaultedPassageway,
    UnderBridgeArch,
}

/// Lossless serialized passageway record matching `capital_relief_v05.json` `cliffEdges[].passageways`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PassagewayRecord {
    pub id: String,
    pub kind: String,
    #[serde(rename = "centerlineXYZ")]
    pub centerline_xyz: Vec<[f64; 3]>,
    pub clear_width_m: f64,
    pub clear_height_m: f64,
    pub min_roof_thickness_m: f64,
    #[serde(rename = "walkableFloorYM")]
    pub walkable_floor_y_m: f64,
    #[serde(rename = "upperDeckYM")]
    pub upper_deck_y_m: f64,
    #[serde(default)]
    pub material: Option<String>,
}

/// Authoritative 3D geometry specification for a walkable rock arch or vaulted passageway.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ArchFeatureSpec {
    pub id: String,
    pub kind: ArchKind,
    /// 3D tunnel centerline `[x, floor_y, z]` from entrance portal to exit portal.
    pub centerline_xyz: Vec<[f64; 3]>,
    /// Clear horizontal passage width in meters (`>= 4.0 m`).
    pub clear_width_m: f64,
    /// Clear vertical passage height in meters (`>= 3.0 m`).
    pub clear_height_m: f64,
    /// Minimum solid walkable roof thickness overhead (`>= 2.0 m`).
    pub min_roof_thickness_m: f64,
    /// Walkable floor elevation in meters.
    pub walkable_floor_y_m: f64,
    /// Walkable upper deck/roof elevation over the crown in meters.
    pub upper_deck_y_m: f64,
    /// Half-width of each solid flanking abutment pillar outside the bore (meters).
    pub pillar_width_m: f64,
    /// Fraction of centerline length around center spanned by the solid overhead crown (`0.45..=0.75`).
    pub crown_span_fraction: f64,
    /// Primary geological/masonry material for arch pillars and roof.
    pub material: ReliefMaterialId,
    /// Deterministic span `owner_id`.
    pub owner_id: u32,
    /// Precomputed world XZ AABB `[min_x, min_z, max_x, max_z]`.
    pub bounds_xz: [f64; 4],
    /// Precomputed horizontal length of `centerline_xyz` in meters.
    pub total_length_m: f64,
}

impl ArchFeatureSpec {
    /// Construct a validated `ArchFeatureSpec`, enforcing all minimum clearance and roof
    /// thickness invariants (`>= 4.0 m` W, `>= 3.0 m` H, `>= 2.0 m` roof).
    #[allow(clippy::too_many_arguments)]
    pub fn new(
        id: String,
        kind: ArchKind,
        centerline_xyz: Vec<[f64; 3]>,
        clear_width_m: f64,
        clear_height_m: f64,
        min_roof_thickness_m: f64,
        walkable_floor_y_m: f64,
        upper_deck_y_m: f64,
        material: ReliefMaterialId,
    ) -> Option<Self> {
        if centerline_xyz.len() < 2 {
            return None;
        }
        let total_length_m = polyline_3d_horiz_len(&centerline_xyz);
        if !total_length_m.is_finite() || total_length_m < 4.0 {
            return None;
        }
        let cw = clear_width_m.max(MIN_ARCH_WIDTH_M);
        let ch = clear_height_m.max(MIN_ARCH_CLEARANCE_M);
        let roof_t = min_roof_thickness_m.max(MIN_CAPROCK_THICKNESS_M);
        let floor_y = if walkable_floor_y_m.is_finite() {
            walkable_floor_y_m
        } else {
            centerline_xyz[0][1]
        };
        let deck_y = if upper_deck_y_m.is_finite() {
            upper_deck_y_m.max(floor_y + ch + roof_t)
        } else {
            floor_y + ch + roof_t
        };

        let (pillar_width_m, crown_span_fraction, owner_id) = match kind {
            ArchKind::NaturalRockArch => (4.0, 0.56, OWNER_NATURAL_ARCH),
            ArchKind::VaultedPassageway => (3.0, 0.62, OWNER_VAULTED_PASSAGE),
            ArchKind::UnderBridgeArch => (3.0, 0.60, OWNER_VAULTED_PASSAGE),
        };

        let pad = cw * 0.5 + pillar_width_m + 5.0;
        let mut min_x = f64::INFINITY;
        let mut min_z = f64::INFINITY;
        let mut max_x = f64::NEG_INFINITY;
        let mut max_z = f64::NEG_INFINITY;
        for p in &centerline_xyz {
            min_x = min_x.min(p[0]);
            min_z = min_z.min(p[2]);
            max_x = max_x.max(p[0]);
            max_z = max_z.max(p[2]);
        }

        Some(Self {
            id,
            kind,
            centerline_xyz,
            clear_width_m: cw,
            clear_height_m: ch,
            min_roof_thickness_m: roof_t,
            walkable_floor_y_m: floor_y,
            upper_deck_y_m: deck_y,
            pillar_width_m,
            crown_span_fraction,
            material,
            owner_id,
            bounds_xz: [min_x - pad, min_z - pad, max_x + pad, max_z + pad],
            total_length_m,
        })
    }

    #[inline]
    pub fn contains_bounds_xz(&self, x: f64, z: f64) -> bool {
        x >= self.bounds_xz[0]
            && x <= self.bounds_xz[2]
            && z >= self.bounds_xz[1]
            && z <= self.bounds_xz[3]
    }
}

/// Deterministic coastal sea-cave / vaulted grotto carved into a steep coastal bluff.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SeaCaveSpec {
    pub id: String,
    /// Cave mouth floor center `[x, floor_y, z]`.
    pub mouth_xyz: [f64; 3],
    /// Unit horizontal vector pointing inward into the cliff mass `[dx, dz]`.
    pub inward_dir_xz: [f64; 2],
    /// Clear chamber width in meters (`4.0..=7.5 m`).
    pub width_m: f64,
    /// Clear vault height at chamber crown (`3.2..=4.8 m`).
    pub height_m: f64,
    /// Horizontal depth into the cliff face (`5.0..=10.0 m`).
    pub depth_m: f64,
    /// Minimum solid rock roof thickness overhead (`>= 2.25 m`).
    pub min_roof_thickness_m: f64,
    /// Cliff rim top elevation above the cave.
    pub cliff_top_y_m: f64,
    pub material: ReliefMaterialId,
    pub bounds_xz: [f64; 4],
}

impl SeaCaveSpec {
    #[inline]
    pub fn contains_bounds_xz(&self, x: f64, z: f64) -> bool {
        x >= self.bounds_xz[0]
            && x <= self.bounds_xz[2]
            && z >= self.bounds_xz[1]
            && z <= self.bounds_xz[3]
    }
}

/// Steep `NaturalCliff` overhang descriptor extracted from `ReliefSitePlan.cliff_edges`.
#[derive(Debug, Clone, PartialEq)]
pub struct OverhangCliffSpec {
    pub id: String,
    pub polyline_xz: Vec<[f64; 2]>,
    pub top_y_m: f64,
    pub toe_y_m: f64,
    pub face_width_m: f64,
    /// Target horizontal undercut depth (`1.5..=6.0 m`).
    pub undercut_depth_m: f64,
    /// Minimum caprock roof thickness at cliff rim (`>= 2.0 m`).
    pub caprock_thickness_m: f64,
    pub strata_thickness_m: f64,
    pub material: ReliefMaterialId,
    pub bounds_xz: [f64; 4],
}

impl OverhangCliffSpec {
    #[inline]
    pub fn contains_bounds_xz(&self, x: f64, z: f64) -> bool {
        x >= self.bounds_xz[0]
            && x <= self.bounds_xz[2]
            && z >= self.bounds_xz[1]
            && z <= self.bounds_xz[3]
    }
}

/// Feature tag reported by [`sample_density_3d`].
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DensityFeatureKind {
    BaseTerrain,
    CliffOverhang,
    ArchBore,
    ArchPillar,
    ArchRoof,
    SeaCave,
    RockFormation,
}

/// Hydraulic channel / waterway protection corridor extracted from `ReliefSitePlan.watershed_outlets`.
#[derive(Debug, Clone, PartialEq)]
pub struct WaterwayCorridor {
    pub id: String,
    pub from_xz: [f64; 2],
    pub to_xz: [f64; 2],
    pub half_width_m: f64,
    pub is_point_only: bool,
}

impl WaterwayCorridor {
    #[inline]
    pub fn distance_xz(&self, x: f64, z: f64) -> f64 {
        if self.is_point_only {
            ((x - self.to_xz[0]).powi(2) + (z - self.to_xz[1]).powi(2)).sqrt()
        } else {
            point_to_segment_distance_2d([x, z], self.from_xz, self.to_xz)
        }
    }
}

/// Point evaluation result of [`sample_density_3d`].
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct DensitySample {
    /// Positive-inside signed geological density (`> 0.0` solid, `<= 0.0` air).
    pub density: f64,
    pub material: ReliefMaterialId,
    pub owner_id: u32,
    pub flags: u32,
    pub feature_kind: DensityFeatureKind,
}

/// Precomputed spatial feature context shared across columns in one or more tiles.
#[derive(Debug, Clone)]
pub struct DensityContext {
    pub seed: u64,
    pub arches: Vec<ArchFeatureSpec>,
    pub sea_caves: Vec<SeaCaveSpec>,
    pub overhang_cliffs: Vec<OverhangCliffSpec>,
    pub protected_volumes: Vec<ProtectedVolume>,
    pub waterway_corridors: Vec<WaterwayCorridor>,
    pub rock_formations: Option<RockFormationField>,
}

impl DensityContext {
    /// Attach a v0.6 [`RockFormationField`] to this density context so 3D cliff density shares
    /// exact strike/dip strata, conjugate fracture joints, 3-tier erosion, and talus aprons.
    pub fn with_rock_formations(mut self, rock_formations: RockFormationField) -> Self {
        self.rock_formations = if rock_formations.is_empty() {
            None
        } else {
            Some(rock_formations)
        };
        self
    }

    /// Borrow the optional attached v0.6 [`RockFormationField`].
    #[inline]
    pub fn rock_formations(&self) -> Option<&RockFormationField> {
        self.rock_formations.as_ref()
    }

    /// Return `true` iff `(x, z)` lies within the spatial bounds of any 3D overhang cliff,
    /// explicit/procedural arch, sea-cave, active v0.6 [`RockFormation`] cliff face, or steep
    /// macro `NaturalCliff` face that requires full 3D density column sampling instead of the
    /// single-span fast path.
    pub fn needs_3d_column_sampling(&self, x: f64, z: f64, macro_sample: &MacroSample) -> bool {
        if self.arches.iter().any(|a| a.contains_bounds_xz(x, z)) {
            return true;
        }
        if self.sea_caves.iter().any(|c| c.contains_bounds_xz(x, z)) {
            return true;
        }
        if self.overhang_cliffs.iter().any(|o| o.contains_bounds_xz(x, z)) {
            return true;
        }
        if is_steep_overhang_candidate(macro_sample) {
            return true;
        }
        if let Some(ref rf) = self.rock_formations {
            if is_rock_formation_cliff_candidate(macro_sample)
                && rf.contains_bounds_xz(x, z)
                && rf.formation_at(x, z).is_some()
            {
                return true;
            }
        }
        false
    }

    /// Collect all vertical `[lo_q, hi_q)` intervals protected by `ProtectedVolume`s at `(x, z)`
    /// (expanded by `clearance_m + cell_half_m`).
    pub fn protected_y_intervals_q(&self, x: f64, z: f64, cell_half_m: f64) -> Vec<(Q, Q)> {
        let mut out = Vec::new();
        let extra = self
            .rock_formations
            .as_ref()
            .map(RockFormationField::protected_volumes)
            .unwrap_or(&[]);
        for vol in self.protected_volumes.iter().chain(extra.iter()) {
            let pad = vol.clearance_m.max(0.0);
            if vol.geometry.contains_xz(x, z, pad + cell_half_m) {
                let lo_m = vol.min_y - pad;
                let hi_m = vol.max_y + pad;
                if let (Ok(lo_q), Ok(hi_q)) = (meters_to_q(lo_m), meters_to_q(hi_m)) {
                    if lo_q < hi_q {
                        out.push((lo_q, hi_q));
                    }
                }
            }
        }
        out
    }

    /// Return `true` iff `(x, z)` is horizontally inside any `ProtectedVolume` (with clearance).
    pub fn is_xz_protected(&self, x: f64, z: f64, extra_pad_m: f64) -> bool {
        let extra = self
            .rock_formations
            .as_ref()
            .map(RockFormationField::protected_volumes)
            .unwrap_or(&[]);
        self.protected_volumes
            .iter()
            .chain(extra.iter())
            .any(|v| v.geometry.contains_xz(x, z, v.clearance_m.max(0.0) + extra_pad_m))
    }

    /// Return `true` iff `(x, y, z)` lies inside any protected volume (from plan or composition).
    pub fn is_point_protected(&self, x: f64, y: f64, z: f64) -> bool {
        let extra = self
            .rock_formations
            .as_ref()
            .map(RockFormationField::protected_volumes)
            .unwrap_or(&[]);
        self.protected_volumes.iter().chain(extra.iter()).any(|vol| {
            vol.contains_point(x, y, z) || vol.geometry.contains_xz(x, z, vol.clearance_m.max(0.0))
        })
    }

    /// Smooth protection mask in `[0.0, 1.0]` returning `1.0` inside any hydraulic channel /
    /// watershed waterway corridor so rock formations never mutate waterways.
    pub fn waterway_damp(&self, x: f64, z: f64) -> f64 {
        let mut damp = 0.0_f64;
        for corr in &self.waterway_corridors {
            let d = corr.distance_xz(x, z);
            if d <= corr.half_width_m {
                return 1.0;
            }
            if d < corr.half_width_m + 5.0 {
                let w = 1.0 - smootherstep_f64(corr.half_width_m, corr.half_width_m + 5.0, d);
                damp = damp.max(w);
            }
        }
        damp
    }

    /// Find the highest explicit arch/passageway roof top elevation covering `(x, z)` if any.
    pub fn arch_upper_bound_m(&self, x: f64, z: f64) -> Option<f64> {
        let mut hi: Option<f64> = None;
        for a in &self.arches {
            if a.contains_bounds_xz(x, z) {
                hi = Some(hi.map_or(a.upper_deck_y_m, |cur| cur.max(a.upper_deck_y_m)));
            }
        }
        hi
    }
}

// ---------------------------------------------------------------------------
// Passageway Preset Encoding / Decoding
// ---------------------------------------------------------------------------

/// Encode explicit [`PassagewayRecord`]s into a `CliffProfileSpec.preset` string so standard
/// [`ReliefSitePlan`] carries exact passageway metadata losslessly across modules.
pub fn encode_passageways_preset(records: &[PassagewayRecord]) -> Option<String> {
    if records.is_empty() {
        return None;
    }
    serde_json::to_string(records)
        .ok()
        .map(|s| format!("{PASSAGEWAY_PRESET_PREFIX}{s}"))
}

/// Decode [`PassagewayRecord`]s previously stored in `CliffProfileSpec.preset`.
pub fn decode_passageways_preset(preset: &str) -> Option<Vec<PassagewayRecord>> {
    let payload = preset.strip_prefix(PASSAGEWAY_PRESET_PREFIX)?;
    serde_json::from_str::<Vec<PassagewayRecord>>(payload).ok()
}

// ---------------------------------------------------------------------------
// Context Construction (Explicit + Deterministic Procedural 3D Landforms)
// ---------------------------------------------------------------------------

/// Build the deterministic [`DensityContext`] for `seed`, `plan`, and optional `streets`.
///
/// Extracts:
/// 1. Explicit `passageways` embedded on `plan.cliff_edges` (including `arch_south_bluff_sea_gate`,
///    `pass_east_arcade_undercroft`, `pass_guild_bridge_vault`).
/// 2. Any Rust-authored `CliffEdgeSpec` whose `id` contains `"arch"` (synthesizing a guaranteed
///    walkable arch along its polyline if no explicit passageway payload was attached).
/// 3. Steep `NaturalCliff` overhang descriptors from `plan.cliff_edges`.
/// 4. Deterministic procedural coastal headland arches and shallow coastal sea-caves along
///    unprotected `NaturalCliff` faces.
pub fn build_density_context(
    seed: u64,
    plan: &ReliefSitePlan,
    streets: Option<&StreetGraph>,
) -> DensityContext {
    let mut arches = extract_plan_passageways(plan, streets);
    let mut overhang_cliffs = Vec::new();
    let mut sea_caves = Vec::new();

    for edge in &plan.cliff_edges {
        if edge.polyline_xz.len() < 2 {
            continue;
        }
        if edge.mode != BoundaryMode::NaturalCliff {
            continue;
        }

        let top_y = edge.top_profile.elevation_m.unwrap_or(32.0);
        let toe_y = edge.toe_profile.elevation_m.unwrap_or((top_y - 16.0).max(2.0));
        let drop_m = (top_y - toe_y).max(0.0);

        // Skip building cliff overhang directly on the explicit natural arch polyline itself
        // so the arch's own vaulted bore & pillars stay geometrically crisp.
        let is_arch_edge = edge.id.to_ascii_lowercase().contains("arch")
            || edge
                .top_profile
                .preset
                .as_deref()
                .and_then(decode_passageways_preset)
                .is_some();

        let mat = match edge.material_id() {
            ReliefMaterialId::UNKNOWN_SOLID => ReliefMaterialId::LIMESTONE,
            m => m,
        };

        if !is_arch_edge && drop_m >= 8.0 {
            let slope_deg = if edge.top_profile.slope_deg > 1.0 {
                edge.top_profile.slope_deg.clamp(55.0, 85.0)
            } else {
                74.0
            };
            let geom_w = (drop_m / slope_deg.to_radians().tan()).clamp(3.0, 12.0);
            let face_width_m = if edge.top_profile.influence_width_m > 0.0 {
                edge.top_profile.influence_width_m.max(geom_w).clamp(3.0, 12.0)
            } else {
                geom_w
            };
            let raw_undercut = if edge.top_profile.overhang_depth_m > 0.1 {
                edge.top_profile.overhang_depth_m
            } else {
                (2.2 + (drop_m - 8.0) * 0.12).clamp(2.2, 4.8)
            };
            let undercut_depth_m = raw_undercut.clamp(OVERHANG_MIN_DEPTH_M, OVERHANG_MAX_DEPTH_M);
            let caprock_thickness_m = (2.5 + drop_m * 0.04).clamp(2.5, 4.0);
            let strata_thickness_m = cliff_material_strata_thickness(mat);

            let pad = undercut_depth_m + face_width_m + 6.0;
            let (min_x, min_z, max_x, max_z) = polyline_2d_aabb(&edge.polyline_xz, pad);

            overhang_cliffs.push(OverhangCliffSpec {
                id: edge.id.clone(),
                polyline_xz: edge.polyline_xz.clone(),
                top_y_m: top_y,
                toe_y_m: toe_y,
                face_width_m,
                undercut_depth_m,
                caprock_thickness_m,
                strata_thickness_m,
                material: mat,
                bounds_xz: [min_x, min_z, max_x, max_z],
            });

            // Synthesize deterministic shallow coastal sea-caves along tall coastal bluffs
            // (toe <= 14 m, drop >= 12 m) strictly outside ProtectedVolumes and explicit arches.
            if toe_y <= 14.0 && drop_m >= 12.0 {
                if let Some(cave) = synthesize_sea_cave_for_cliff(
                    seed,
                    edge,
                    top_y,
                    toe_y,
                    face_width_m,
                    mat,
                    &plan.protected_volumes,
                    &arches,
                ) {
                    sea_caves.push(cave);
                }
            }
        }
    }

    // Deterministic procedural coastal headland arch on long unprotected coastal bluffs
    // (guarantees procedural coastal headland arches exist alongside explicit `arch_*` features).
    for cliff in &overhang_cliffs {
        if cliff.toe_y_m <= 12.0 && (cliff.top_y_m - cliff.toe_y_m) >= 12.0 {
            if let Some(proc_arch) = synthesize_procedural_headland_arch(
                seed,
                cliff,
                &plan.protected_volumes,
                &arches,
                &sea_caves,
            ) {
                arches.push(proc_arch);
            }
        }
    }

    // Canonical deterministic ordering.
    arches.sort_by(|a, b| a.id.cmp(&b.id));
    sea_caves.sort_by(|a, b| a.id.cmp(&b.id));
    overhang_cliffs.sort_by(|a, b| a.id.cmp(&b.id));

    let mut waterway_corridors: Vec<WaterwayCorridor> = plan
        .watershed_outlets
        .iter()
        .map(|outlet| {
            let to_xz = [outlet.position_xyz[0], outlet.position_xyz[2]];
            let (from_xz, is_point_only) = match outlet.headwater_xyz {
                Some(hw) => ([hw[0], hw[2]], false),
                None => (to_xz, true),
            };
            WaterwayCorridor {
                id: outlet.id.clone(),
                from_xz,
                to_xz,
                half_width_m: outlet.channel_width_m.max(4.0) * 0.5 + 2.0,
                is_point_only,
            }
        })
        .collect();
    waterway_corridors.sort_by(|a, b| a.id.cmp(&b.id));

    DensityContext {
        seed,
        arches,
        sea_caves,
        overhang_cliffs,
        protected_volumes: plan.protected_volumes.clone(),
        waterway_corridors,
        rock_formations: None,
    }
}

/// Build a v0.6 [`DensityContext`] coupled with a shared [`RockFormationField`].
///
/// Guarantees bit-exact identical output to [`build_density_context`] when `rock_formations` is
/// `None` or empty, and strictly preserves all v0.5 natural rock arches, sea caves, protected
/// volumes, and hydraulic channels/waterways.
pub fn build_density_context_with_rock_formations(
    seed: u64,
    plan: &ReliefSitePlan,
    streets: Option<&StreetGraph>,
    rock_formations: Option<RockFormationField>,
) -> DensityContext {
    let mut ctx = build_density_context(seed, plan, streets);
    if let Some(rf) = rock_formations {
        ctx = ctx.with_rock_formations(rf);
    }
    ctx
}

/// Extract explicit arches and vaulted passageways from `plan.cliff_edges` (and optional `streets`).
pub fn extract_plan_passageways(
    plan: &ReliefSitePlan,
    streets: Option<&StreetGraph>,
) -> Vec<ArchFeatureSpec> {
    let mut arches = Vec::new();
    let mut seen_ids = std::collections::BTreeSet::new();

    for edge in &plan.cliff_edges {
        let edge_mat = match edge.material_id() {
            ReliefMaterialId::UNKNOWN_SOLID => {
                if edge.mode == BoundaryMode::RetainingWall {
                    ReliefMaterialId::RETAINING_MASONRY
                } else {
                    ReliefMaterialId::LIMESTONE
                }
            }
            m => m,
        };

        // 1. Lossless encoded passageway records from `capital_relief_v05.json`.
        if let Some(preset) = edge.top_profile.preset.as_deref() {
            if let Some(records) = decode_passageways_preset(preset) {
                for rec in records {
                    let kind = parse_arch_kind(&rec.kind);
                    let mat = rec
                        .material
                        .as_deref()
                        .map(ReliefMaterialId::from_key)
                        .filter(|m| *m != ReliefMaterialId::UNKNOWN_SOLID)
                        .unwrap_or_else(|| match kind {
                            ArchKind::NaturalRockArch => edge_mat,
                            ArchKind::VaultedPassageway => ReliefMaterialId::RETAINING_MASONRY,
                            ArchKind::UnderBridgeArch => ReliefMaterialId::BRIDGE_MASONRY,
                        });
                    if let Some(spec) = ArchFeatureSpec::new(
                        rec.id.clone(),
                        kind,
                        rec.centerline_xyz,
                        rec.clear_width_m,
                        rec.clear_height_m,
                        rec.min_roof_thickness_m,
                        rec.walkable_floor_y_m,
                        rec.upper_deck_y_m,
                        mat,
                    ) {
                        if !arch_overlaps_protected(&spec, &plan.protected_volumes)
                            && seen_ids.insert(spec.id.clone())
                        {
                            arches.push(spec);
                        }
                    }
                }
                continue;
            }
        }

        // 2. Fallback for Rust-constructed `CliffEdgeSpec` whose `id` explicitly names an arch.
        let lower_id = edge.id.to_ascii_lowercase();
        if (lower_id.contains("arch") || lower_id.contains("sea_gate")) && edge.polyline_xz.len() >= 2
        {
            let top_y = edge.top_profile.elevation_m.unwrap_or(22.5);
            let toe_y = edge.toe_profile.elevation_m.unwrap_or(10.0);
            let floor_y = (toe_y + 4.0).min(top_y - 7.5).max(toe_y + 1.0);
            let clear_h = (top_y - floor_y - 3.0).clamp(MIN_ARCH_CLEARANCE_M, 5.5);
            let deck_y = top_y.max(floor_y + clear_h + 2.5);

            // Check if a layer-0 street edge follows this arch polyline to refine floor_y & width.
            let (refined_floor_y, refined_width) = streets
                .and_then(|g| find_matching_arch_street(g, &edge.polyline_xz))
                .unwrap_or((floor_y, 5.5));

            let centerline_xyz: Vec<[f64; 3]> = edge
                .polyline_xz
                .iter()
                .map(|p| [p[0], refined_floor_y, p[1]])
                .collect();

            if let Some(spec) = ArchFeatureSpec::new(
                edge.id.clone(),
                ArchKind::NaturalRockArch,
                centerline_xyz,
                refined_width,
                clear_h,
                2.5,
                refined_floor_y,
                deck_y,
                edge_mat,
            ) {
                if !arch_overlaps_protected(&spec, &plan.protected_volumes)
                    && seen_ids.insert(spec.id.clone())
                {
                    arches.push(spec);
                }
            }
        }
    }

    arches
}

fn find_matching_arch_street(graph: &StreetGraph, polyline_xz: &[[f64; 2]]) -> Option<(f64, f64)> {
    let mid = polyline_xz[polyline_xz.len() / 2];
    for edge in &graph.edges {
        if edge.layer != 0 || edge.waypoints_q.len() < 2 {
            continue;
        }
        let lower = edge.id.to_ascii_lowercase();
        if !lower.contains("arch") && !lower.contains("vault") {
            continue;
        }
        let mut near = false;
        for w in edge.waypoints_q.windows(2) {
            let d = point_to_segment_distance_2d(
                mid,
                [w[0][0].to_meters(), w[0][2].to_meters()],
                [w[1][0].to_meters(), w[1][2].to_meters()],
            );
            if d <= 6.0 {
                near = true;
                break;
            }
        }
        if near {
            let avg_y: f64 = edge
                .waypoints_q
                .iter()
                .map(|p| p[1].to_meters())
                .sum::<f64>()
                / (edge.waypoints_q.len() as f64);
            return Some((avg_y, edge.width_q.to_meters().max(MIN_ARCH_WIDTH_M)));
        }
    }
    None
}

fn synthesize_sea_cave_for_cliff(
    seed: u64,
    edge: &CliffEdgeSpec,
    top_y: f64,
    toe_y: f64,
    face_width_m: f64,
    material: ReliefMaterialId,
    protected: &[ProtectedVolume],
    existing_arches: &[ArchFeatureSpec],
) -> Option<SeaCaveSpec> {
    let len = polyline_2d_len(&edge.polyline_xz);
    if len < 22.0 {
        return None;
    }
    let edge_hash = fnv1a_64(edge.id.as_bytes());
    let u = hash_unit_01(seed, edge_hash ^ SALT_SEA_CAVE);
    // Place cave deterministically along the central 35%-65% of the bluff face.
    let s_target = len * (0.35 + 0.30 * u);
    let (pt, tangent) = sample_polyline_2d_at_s(&edge.polyline_xz, s_target);
    // Right-hand normal (-tz, tx) points seaward (+signed_d); inward into cliff is (tz, -tx).
    let sea_nx = -tangent[1];
    let sea_nz = tangent[0];
    let in_nx = -sea_nx;
    let in_nz = -sea_nz;

    let mouth_x = pt[0] + sea_nx * (face_width_m * 0.35);
    let mouth_z = pt[1] + sea_nz * (face_width_m * 0.35);
    let floor_y = (toe_y + 1.0).max(0.5);
    let height_m = (3.6 + 0.8 * hash_unit_01(seed, edge_hash ^ SALT_SEA_CAVE ^ 0x11))
        .min((top_y - floor_y - 3.0).max(0.0));
    if height_m < MIN_ARCH_CLEARANCE_M {
        return None;
    }
    let width_m = 4.6 + 1.4 * hash_unit_01(seed, edge_hash ^ SALT_SEA_CAVE ^ 0x22);
    let depth_m = 6.5 + 2.5 * hash_unit_01(seed, edge_hash ^ SALT_SEA_CAVE ^ 0x33);

    let back_x = mouth_x + in_nx * depth_m;
    let back_z = mouth_z + in_nz * depth_m;
    let pad = width_m * 0.5 + 3.0;
    let bounds_xz = [
        mouth_x.min(back_x) - pad,
        mouth_z.min(back_z) - pad,
        mouth_x.max(back_x) + pad,
        mouth_z.max(back_z) + pad,
    ];

    // Reject if overlapping any ProtectedVolume (zero intrusion!) or explicit arch.
    for vol in protected {
        let v_pad = vol.clearance_m.max(0.0) + width_m * 0.5 + 2.0;
        if vol.geometry.contains_xz(mouth_x, mouth_z, v_pad)
            || vol.geometry.contains_xz(back_x, back_z, v_pad)
            || vol
                .geometry
                .contains_xz(0.5 * (mouth_x + back_x), 0.5 * (mouth_z + back_z), v_pad)
        {
            return None;
        }
    }
    for arch in existing_arches {
        if aabb_overlaps_xz(bounds_xz, arch.bounds_xz) {
            return None;
        }
    }

    Some(SeaCaveSpec {
        id: format!("seacave_{}", edge.id),
        mouth_xyz: [mouth_x, floor_y, mouth_z],
        inward_dir_xz: [in_nx, in_nz],
        width_m,
        height_m,
        depth_m,
        min_roof_thickness_m: 2.5,
        cliff_top_y_m: top_y,
        material,
        bounds_xz,
    })
}

fn synthesize_procedural_headland_arch(
    seed: u64,
    cliff: &OverhangCliffSpec,
    protected: &[ProtectedVolume],
    existing_arches: &[ArchFeatureSpec],
    existing_caves: &[SeaCaveSpec],
) -> Option<ArchFeatureSpec> {
    let len = polyline_2d_len(&cliff.polyline_xz);
    if len < 48.0 {
        return None;
    }
    let h = fnv1a_64(cliff.id.as_bytes());
    // Place deterministically near the outer coastal tip (75%-85% along long headland bluffs)
    // away from central sea caves (35%-65%).
    let s_pos = len * (0.76 + 0.08 * hash_unit_01(seed, h ^ SALT_PROCEDURAL_ARCH));
    let (center, tangent) = sample_polyline_2d_at_s(&cliff.polyline_xz, s_pos);
    let sea_nx = -tangent[1];
    let sea_nz = tangent[0];

    let floor_y = (cliff.toe_y_m + 1.5).max(1.5);
    let clear_h = 3.8_f64;
    let roof_t = 2.6_f64;
    let deck_y = (floor_y + clear_h + roof_t).min(cliff.top_y_m);
    if deck_y - floor_y < MIN_ARCH_CLEARANCE_M + MIN_CAPROCK_THICKNESS_M {
        return None;
    }
    let effective_clear_h = (deck_y - floor_y - roof_t).max(MIN_ARCH_CLEARANCE_M);
    let half_span = 8.5;
    let cx = center[0] + sea_nx * (cliff.face_width_m * 0.45);
    let cz = center[1] + sea_nz * (cliff.face_width_m * 0.45);
    let p0 = [cx - tangent[0] * half_span, floor_y, cz - tangent[1] * half_span];
    let p1 = [cx, floor_y, cz];
    let p2 = [cx + tangent[0] * half_span, floor_y, cz + tangent[1] * half_span];

    let candidate = ArchFeatureSpec::new(
        format!("proc_headland_arch_{}", cliff.id),
        ArchKind::NaturalRockArch,
        vec![p0, p1, p2],
        4.6,
        effective_clear_h,
        roof_t,
        floor_y,
        deck_y,
        cliff.material,
    )?;

    if arch_overlaps_protected(&candidate, protected) {
        return None;
    }
    for other in existing_arches {
        if aabb_overlaps_xz(candidate.bounds_xz, other.bounds_xz) {
            return None;
        }
    }
    for cave in existing_caves {
        if aabb_overlaps_xz(candidate.bounds_xz, cave.bounds_xz) {
            return None;
        }
    }
    Some(candidate)
}

fn arch_overlaps_protected(arch: &ArchFeatureSpec, protected: &[ProtectedVolume]) -> bool {
    if protected.is_empty() {
        return false;
    }
    let check_pad = arch.clear_width_m * 0.5 + arch.pillar_width_m + 1.0;
    for vol in protected {
        let v_pad = vol.clearance_m.max(0.0);
        if arch.upper_deck_y_m < vol.min_y - v_pad || arch.walkable_floor_y_m - 2.0 > vol.max_y + v_pad
        {
            continue;
        }
        for p in &arch.centerline_xyz {
            if vol.geometry.contains_xz(p[0], p[2], v_pad + check_pad) {
                return true;
            }
        }
    }
    false
}

// ---------------------------------------------------------------------------
// Core 3D Geological Density Evaluation (`sample_density_3d`)
// ---------------------------------------------------------------------------

/// Evaluate the authoritative v0.5.0 3D geological density at world point `(x, y, z)`.
///
/// Positive density (`> 0.0`) denotes solid rock/soil/masonry; non-positive (`<= 0.0`)
/// denotes open air. Implements Spec Section 3.2:
/// - `D_0 = H'(x, z) - y`
/// - `D_1 = D_0 + M_cliff * (2.8 * N_3(p / 9) + 1.1 * N_3(p / 3.5))` with bedding-plane
///   strata ledges (`1.5–5.0 m`) and true horizontal overhang undercuts (`1.5–6.0 m`) along
///   steep `NaturalCliff` faces while preserving `>= 2.0 m` caprock roofs.
/// - Deterministic boolean carving (`D = min(D_1, D_arch)`) for explicit and procedural
///   natural rock arches, vaulted passageways, and shallow coastal sea-caves.
/// - Strict `ProtectedVolume` zero-intrusion guard: inside any `ProtectedVolume`, all
///   3D carving/overhangs are suppressed so `D = H'(x, z) - y` remains pristine.
pub fn sample_density_3d(
    x: f64,
    y: f64,
    z: f64,
    base_height_m: f64,
    macro_sample: &MacroSample,
    ctx: &DensityContext,
) -> DensitySample {
    let base_mat = classify_rock_material(macro_sample, y, base_height_m);
    let d0 = base_height_m - y;

    // 0. Strict ProtectedVolume lock: NEVER carve overhangs, arches, caves, or rock formations
    //    inside any ProtectedVolume (including its clearance shell).
    if ctx.is_point_protected(x, y, z) {
        return DensitySample {
            density: d0,
            material: base_mat,
            owner_id: OWNER_NATURAL_TERRAIN,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::PROTECTED,
            feature_kind: DensityFeatureKind::BaseTerrain,
        };
    }

    let mut density = d0;
    let mut material = base_mat;
    let mut owner_id = OWNER_NATURAL_TERRAIN;
    let mut flags = SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN;
    let mut feature_kind = DensityFeatureKind::BaseTerrain;

    // 1. Stratified 3D cliff relief & real 1.5-6.0 m overhangs on steep `NaturalCliff` faces.
    let mut applied_explicit_overhang = false;
    for cliff in &ctx.overhang_cliffs {
        if !cliff.contains_bounds_xz(x, z) {
            continue;
        }
        if let Some(ov) = eval_explicit_cliff_overhang(cliff, ctx.seed, x, y, z, base_height_m) {
            density = ov.density;
            material = ov.material;
            owner_id = ov.owner_id;
            flags = ov.flags;
            feature_kind = ov.feature_kind;
            applied_explicit_overhang = true;
            break;
        }
    }

    if !applied_explicit_overhang && is_steep_overhang_candidate(macro_sample) {
        if let Some(ov) = eval_macro_steep_overhang(ctx.seed, x, y, z, base_height_m, macro_sample) {
            density = ov.density;
            material = ov.material;
            owner_id = ov.owner_id;
            flags = ov.flags;
            feature_kind = ov.feature_kind;
        }
    }

    // 1.5. Optional v0.6 Unified RockFormation 3D strata ledges, conjugate fracture joints,
    //      3-tier erosion (cliff 3-12m, block 0.6-3m, notch 0.125-0.5m), and talus aprons.
    //      Strictly suppressed inside waterways, arch bounds, and sea caves so v0.5 arches
    //      and hydraulic channels experience zero degradation.
    if let Some(ref rf_field) = ctx.rock_formations {
        if rf_field.contains_bounds_xz(x, z)
            && macro_sample.boundary_mode != BoundaryMode::RetainingWall
            && macro_sample.boundary_mode != BoundaryMode::WalkableBank
        {
            let waterway_damp = ctx.waterway_damp(x, z);
            let arch_damp = arch_proximity_damp(x, z, &ctx.arches);
            let cave_damp = cave_proximity_damp(x, z, &ctx.sea_caves);
            let keep = ((1.0 - waterway_damp) * (1.0 - arch_damp) * (1.0 - cave_damp)).clamp(0.0, 1.0);
            if keep > 1e-4 {
                let slope = f64::from(macro_sample.slope_6m.max(macro_sample.slope_2m));
                if let Some(rf_s) = rf_field.sample_3d(
                    x,
                    y,
                    z,
                    f64::from(macro_sample.fault_offset),
                    slope,
                    f64::from(macro_sample.cliff_mask),
                ) {
                    if let Some(rf_out) = eval_rock_formation_3d_relief(
                        &rf_s,
                        keep,
                        y,
                        base_height_m,
                        macro_sample,
                        density,
                        material,
                        owner_id,
                        flags,
                        feature_kind,
                        applied_explicit_overhang,
                    ) {
                        density = rf_out.density;
                        material = rf_out.material;
                        owner_id = rf_out.owner_id;
                        flags = rf_out.flags;
                        feature_kind = rf_out.feature_kind;
                    }
                }
            }
        }
    }

    // 2. Shallow coastal sea-caves / vaulted grottoes.
    for cave in &ctx.sea_caves {
        if !cave.contains_bounds_xz(x, z) {
            continue;
        }
        if let Some(cv) = eval_sea_cave(cave, ctx.seed, x, y, z, density) {
            density = cv.density;
            material = cv.material;
            owner_id = cv.owner_id;
            flags = cv.flags;
            feature_kind = cv.feature_kind;
        }
    }

    // 3. Explicit & procedural walkable natural rock arches / vaulted passageways.
    //    Evaluated last so arch bores, pillars, and walkable roofs are guaranteed crisp.
    for arch in &ctx.arches {
        if !arch.contains_bounds_xz(x, z) {
            continue;
        }
        if let Some(ar) = eval_arch_feature(arch, ctx.seed, x, y, z, density) {
            density = ar.density;
            material = ar.material;
            owner_id = ar.owner_id;
            flags = ar.flags;
            feature_kind = ar.feature_kind;
        }
    }

    DensitySample {
        density,
        material,
        owner_id,
        flags,
        feature_kind,
    }
}

/// Carve 3D cliff overhangs, natural rock arches, vaulted passageways, and coastal sea-caves
/// for a single XZ column `(x, z)` and emit a structurally sound, normalized [`ColumnSpans`].
///
/// Guarantees:
/// - All spans are sorted, non-overlapping half-open `[lo_q, hi_q)` intervals anchored on solid
///   bedrock (`DEFAULT_BEDROCK_FLOOR_M`).
/// - Natural rock roofs over carved voids satisfy `thickness >= MIN_ARCH_ROOF_THICKNESS_Q`
///   (`2.0 m`); fragile thin wafers and detached noise specks are pruned cleanly.
/// - Walkable arch tunnels preserve `>= MIN_ARCH_CLEARANCE_Q` (`3.0 m`) vertical clearance.
/// - Any vertical interval listed in `protected_intervals_q` is NEVER carved or altered.
pub fn carve_cliff_overhangs_and_arches(
    x: f64,
    z: f64,
    base_height_m: f64,
    macro_sample: &MacroSample,
    ctx: &DensityContext,
    vertical_step_m: f64,
    protected_intervals_q: &[(Q, Q)],
) -> ColumnSpans {
    let bedrock_q = meters_to_q(DEFAULT_BEDROCK_FLOOR_M).unwrap_or(Q(-64_000));
    let base_top_q = quantize_vertical(base_height_m, vertical_step_m);

    // Fast single-span path when no 3D landform feature touches this cell OR cell is protected.
    if !protected_intervals_q.is_empty() || !ctx.needs_3d_column_sampling(x, z, macro_sample) {
        let hi_q = base_top_q.max(Q(bedrock_q.0 + 500));
        let mat = classify_surface_material(macro_sample, base_height_m);
        let mut flags = SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING;
        if !protected_intervals_q.is_empty() {
            flags |= SpanFlags::PROTECTED | SpanFlags::EDIT_LOCKED;
        }
        return SolidSpan::new(bedrock_q, hi_q, mat, OWNER_NATURAL_TERRAIN, flags)
            .and_then(ColumnSpans::single)
            .unwrap_or_default();
    }

    // Determine exact vertical sampling bounds covering base surface + any overhead arch/cliff rim.
    let step_m = vertical_step_m.clamp(0.125, 0.5);
    let step_q = meters_to_q(step_m).unwrap_or(Q(500)).max(PARCEL_QUANT_STEP_Q);

    let mut y_max_m = base_height_m + 3.0;
    if let Some(arch_top) = ctx.arch_upper_bound_m(x, z) {
        y_max_m = y_max_m.max(arch_top + 2.0);
    }
    for cliff in &ctx.overhang_cliffs {
        if cliff.contains_bounds_xz(x, z) {
            y_max_m = y_max_m.max(cliff.top_y_m + 2.5);
        }
    }

    // Lower sampling limit: below lowest possible cave/overhang/arch floor, above deep bedrock.
    let mut y_min_m = (base_height_m - 26.0).max(DEFAULT_BEDROCK_FLOOR_M + 2.0);
    for arch in &ctx.arches {
        if arch.contains_bounds_xz(x, z) {
            y_min_m = y_min_m.min(arch.walkable_floor_y_m - 2.0);
        }
    }
    for cave in &ctx.sea_caves {
        if cave.contains_bounds_xz(x, z) {
            y_min_m = y_min_m.min(cave.mouth_xyz[1] - 2.0);
        }
    }
    for cliff in &ctx.overhang_cliffs {
        if cliff.contains_bounds_xz(x, z) {
            y_min_m = y_min_m.min(cliff.toe_y_m - 2.0);
        }
    }
    y_min_m = y_min_m.max(DEFAULT_BEDROCK_FLOOR_M + 1.0);

    let y_min_q = quantize_step(meters_to_q(y_min_m).unwrap_or(Q(0)), step_q).unwrap_or(Q(0));
    let y_max_q = quantize_step(meters_to_q(y_max_m).unwrap_or(Q(40_000)), step_q)
        .unwrap_or(Q(40_000))
        .max(Q(y_min_q.0 + step_q.0 * 4));

    let num_steps = (((y_max_q.0 - y_min_q.0) / step_q.0).max(1) as usize).min(1024);

    // Sample vertical column slabs at midpoints `(lo + hi) * 0.5`.
    #[derive(Clone, Copy)]
    struct RawSpan {
        lo_q: Q,
        hi_q: Q,
        material: ReliefMaterialId,
        owner_id: u32,
        flags: u32,
        feature_kind: DensityFeatureKind,
    }

    let mut raw_spans: Vec<RawSpan> = Vec::with_capacity(4);
    // Anchor continuous solid bedrock below `y_min_q`.
    if bedrock_q < y_min_q {
        raw_spans.push(RawSpan {
            lo_q: bedrock_q,
            hi_q: y_min_q,
            material: macro_sample.lithology.default_material(),
            owner_id: OWNER_NATURAL_TERRAIN,
            flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            feature_kind: DensityFeatureKind::BaseTerrain,
        });
    }

    let mut cur: Option<RawSpan> = None;
    for i in 0..num_steps {
        let slab_lo_q = Q(y_min_q.0 + (i as i64) * step_q.0);
        let slab_hi_q = Q(slab_lo_q.0 + step_q.0);
        let y_mid_m = 0.5 * (slab_lo_q.to_meters() + slab_hi_q.to_meters());
        let sample = sample_density_3d(x, y_mid_m, z, base_height_m, macro_sample, ctx);

        if sample.density > 0.0 {
            if let Some(ref mut span) = cur {
                span.hi_q = slab_hi_q;
                // Topmost material/feature of a solid span represents its walkable cap.
                span.material = sample.material;
                span.owner_id = sample.owner_id;
                span.flags = sample.flags;
                span.feature_kind = sample.feature_kind;
            } else {
                cur = Some(RawSpan {
                    lo_q: slab_lo_q,
                    hi_q: slab_hi_q,
                    material: sample.material,
                    owner_id: sample.owner_id,
                    flags: sample.flags,
                    feature_kind: sample.feature_kind,
                });
            }
        } else if let Some(finished) = cur.take() {
            raw_spans.push(finished);
        }
    }
    if let Some(finished) = cur.take() {
        raw_spans.push(finished);
    }

    // Coalesce touching spans (e.g. bedrock base touching first sampled solid slab).
    let mut merged: Vec<RawSpan> = Vec::with_capacity(raw_spans.len());
    for s in raw_spans {
        if let Some(last) = merged.last_mut() {
            if s.lo_q <= last.hi_q {
                last.hi_q = last.hi_q.max(s.hi_q);
                last.material = s.material;
                last.owner_id = s.owner_id;
                last.flags = s.flags;
                last.feature_kind = s.feature_kind;
                continue;
            }
        }
        merged.push(s);
    }

    // Close tiny vertical air pinholes (`< MIN_AIR_POCKET_M`) inside solid rock.
    let min_air_q = meters_to_q(MIN_AIR_POCKET_M).unwrap_or(Q(2_000));
    let mut clean: Vec<RawSpan> = Vec::with_capacity(merged.len());
    for s in merged {
        if let Some(last) = clean.last_mut() {
            let air_gap = Q(s.lo_q.0.saturating_sub(last.hi_q.0));
            if air_gap < min_air_q {
                last.hi_q = s.hi_q;
                last.material = s.material;
                last.owner_id = s.owner_id;
                last.flags = s.flags;
                last.feature_kind = s.feature_kind;
                continue;
            }
        }
        clean.push(s);
    }

    // Structural integrity sanitizer:
    // Every upper rock overhang / arch roof span (`idx >= 1`) MUST have thickness
    // `>= MIN_ARCH_ROOF_THICKNESS_Q` (2.0 m); thin fragile wafers/detached specks are pruned.
    let mut final_spans: Vec<SolidSpan> = Vec::with_capacity(clean.len());
    let total_clean = clean.len();
    for (idx, s) in clean.into_iter().enumerate() {
        let thickness_q = Q(s.hi_q.0.saturating_sub(s.lo_q.0));
        if idx > 0 && thickness_q < MIN_ARCH_ROOF_THICKNESS_Q {
            continue;
        }
        let is_topmost = idx + 1 == total_clean;
        let has_overhead_next = idx + 1 < total_clean;

        let mut flags = s.flags | SpanFlags::WALKABLE | SpanFlags::LOAD_BEARING;
        if idx > 0 {
            // Upper rock slab over an open air cavity -> OVERHANG_ROOF.
            flags |= SpanFlags::OVERHANG_ROOF;
            flags &= !SpanFlags::CAVE_FLOOR;
        } else if has_overhead_next {
            // Lower solid ground beneath an arch/overhang/cave opening -> CAVE_FLOOR.
            flags |= SpanFlags::CAVE_FLOOR;
            flags &= !SpanFlags::OVERHANG_ROOF;
        }

        // Apply surface material on open-sky top caps when not an explicit masonry structure.
        let mat = if is_topmost
            && s.feature_kind == DensityFeatureKind::BaseTerrain
            && s.owner_id == OWNER_NATURAL_TERRAIN
        {
            classify_surface_material(macro_sample, s.hi_q.to_meters())
        } else {
            s.material
        };

        if let Ok(solid) = SolidSpan::new(s.lo_q, s.hi_q, mat, s.owner_id, flags) {
            final_spans.push(solid);
        }
    }

    // Ensure if a multi-span column had its upper wafer pruned, the remaining single top span
    // no longer carries stale `CAVE_FLOOR` flag.
    if final_spans.len() == 1 {
        final_spans[0].flags &= !SpanFlags::CAVE_FLOOR;
    }

    // Guarantee column is never empty (fallback to solid bedrock up to base height).
    if final_spans.is_empty() {
        let hi_q = base_top_q.max(Q(bedrock_q.0 + 500));
        let mat = classify_surface_material(macro_sample, base_height_m);
        if let Ok(fallback) = SolidSpan::new(
            bedrock_q,
            hi_q,
            mat,
            OWNER_NATURAL_TERRAIN,
            SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        ) {
            final_spans.push(fallback);
        }
    }

    ColumnSpans::from_sorted_normalized(final_spans).unwrap_or_default()
}

// ---------------------------------------------------------------------------
// Feature Evaluators (Overhangs, Arches, Sea-Caves)
// ---------------------------------------------------------------------------

#[inline]
fn is_steep_overhang_candidate(macro_sample: &MacroSample) -> bool {
    let slope = f64::from(macro_sample.slope_6m.max(macro_sample.slope_2m));
    macro_sample.boundary_mode == BoundaryMode::NaturalCliff
        && macro_sample.cliff_mask >= OVERHANG_MIN_CLIFF_MASK
        && slope >= OVERHANG_MIN_SLOPE
}

#[inline]
fn is_rock_formation_cliff_candidate(macro_sample: &MacroSample) -> bool {
    let slope = f64::from(macro_sample.slope_6m.max(macro_sample.slope_2m));
    macro_sample.boundary_mode == BoundaryMode::NaturalCliff
        && (macro_sample.cliff_mask >= 0.40 || slope >= 0.85)
}

#[inline]
fn aabb_distance_xz(x: f64, z: f64, b: [f64; 4]) -> f64 {
    let dx = if x < b[0] {
        b[0] - x
    } else if x > b[2] {
        x - b[2]
    } else {
        0.0
    };
    let dz = if z < b[1] {
        b[1] - z
    } else if z > b[3] {
        z - b[3]
    } else {
        0.0
    };
    (dx * dx + dz * dz).sqrt()
}

fn arch_proximity_damp(x: f64, z: f64, arches: &[ArchFeatureSpec]) -> f64 {
    let mut damp = 0.0_f64;
    for arch in arches {
        let d = aabb_distance_xz(x, z, arch.bounds_xz);
        if d <= 0.0 {
            return 1.0;
        }
        if d < 4.0 {
            damp = damp.max(1.0 - smootherstep_f64(0.0, 4.0, d));
        }
    }
    damp
}

fn cave_proximity_damp(x: f64, z: f64, caves: &[SeaCaveSpec]) -> f64 {
    let mut damp = 0.0_f64;
    for cave in caves {
        let d = aabb_distance_xz(x, z, cave.bounds_xz);
        if d <= 0.0 {
            return 1.0;
        }
        if d < 3.0 {
            damp = damp.max(1.0 - smootherstep_f64(0.0, 3.0, d));
        }
    }
    damp
}

/// Apply unified v0.6 [`RockFormationSample`] 3D bedding ledges, conjugate fracture joints,
/// 3-tier erosion (cliff/block/notch), and talus apron sculpting to a steep natural cliff face.
///
/// Preserves `>= 2.0 m` caprock roofs and existing explicit overhang cavities.
#[allow(clippy::too_many_arguments)]
fn eval_rock_formation_3d_relief(
    rf: &RockFormationSample,
    keep_mask: f64,
    y: f64,
    base_height_m: f64,
    macro_sample: &MacroSample,
    current_density: f64,
    current_material: ReliefMaterialId,
    current_owner_id: u32,
    current_flags: u32,
    current_feature_kind: DensityFeatureKind,
    applied_explicit_overhang: bool,
) -> Option<DensitySample> {
    let eff_w = (f64::from(rf.formation_weight) * keep_mask).clamp(0.0, 1.0);
    if eff_w <= 1e-4 {
        return None;
    }

    let slope = f64::from(macro_sample.slope_6m.max(macro_sample.slope_2m));
    let cliff_m = f64::from(macro_sample.cliff_mask);
    let cliff_gate = smootherstep_f64(0.28, 0.68, cliff_m)
        .max(smootherstep_f64(0.60, 1.05, slope))
        .max(if applied_explicit_overhang { 0.85 } else { 0.0 });
    let talus_w = f64::from(rf.talus_mask);

    if cliff_gate <= 1e-4 && talus_w <= 0.15 {
        return None;
    }

    let d0 = base_height_m - y;

    // 1. Cliff-toe talus / scree apron surface rubble (moderate slope near repose angle).
    if talus_w >= 0.55 && !applied_explicit_overhang && d0 >= -0.8 && d0 <= 1.8 {
        let d_talus = current_density + eff_w * rf.talus_rubble_m;
        return Some(DensitySample {
            density: d_talus,
            material: ReliefMaterialId::SCREE,
            owner_id: OWNER_ROCK_FORMATION,
            flags: current_flags | SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
            feature_kind: DensityFeatureKind::RockFormation,
        });
    }

    if cliff_gate <= 1e-4 {
        return None;
    }

    // 2. Inside an explicit overhang pocket (`eval_explicit_cliff_overhang`), preserve the
    //    open air recess and >= 2.0 m caprock roof while adding bounded strata/joint/notch detail
    //    along the solid rock walls and lower face.
    if applied_explicit_overhang {
        if current_feature_kind == DensityFeatureKind::CliffOverhang {
            if current_density <= 0.0 {
                // Keep carved overhang air cavity completely unobstructed.
                return None;
            }
            if SpanFlags::has(current_flags, SpanFlags::OVERHANG_ROOF) {
                // Keep caprock roof structurally solid >= 2.0 m; only align rock material.
                let mat = if y <= 4.5 && macro_sample.wetness >= 0.55 {
                    ReliefMaterialId::WET_ROCK
                } else {
                    rf.lithology.default_material()
                };
                return Some(DensitySample {
                    density: current_density,
                    material: mat,
                    owner_id: current_owner_id,
                    flags: current_flags,
                    feature_kind: current_feature_kind,
                });
            }
        }
    }

    // 3. Unified tilted bedding ledges (`b(p)`) + conjugate joint fractures + 3-tier erosion.
    let grad_scale = (1.0 + slope * slope).sqrt();
    let d_perp = current_density / grad_scale;

    // Protect top 2.25 m caprock from deep undercut carving so thin unsupported wafers never form.
    let cap_guard = smootherstep_f64(2.25, 3.75, d0.max(0.0));
    let toe_guard = 1.0 - smootherstep_f64(14.0, 22.0, d0.max(0.0));
    let undercut_band = cap_guard * toe_guard;

    // Tilted bedding ledge step aligned strictly to `rf.bedding_normal`.
    let strata_ledge_m = 0.85 * f64::from(rf.bedding_ledge_bias);
    let tier1_contrib = undercut_band * (0.55 * rf.tier1_cliff_m + 0.55 * strata_ledge_m);
    let tier2_contrib = (0.35 + 0.65 * undercut_band) * (0.65 * rf.tier2_block_m);
    let tier3_contrib = (0.50 + 0.50 * cap_guard) * rf.tier3_notch_m;
    let face_strata = (1.0 - undercut_band) * 0.35 * strata_ledge_m;

    let mut disp_perp = eff_w * cliff_gate * (tier1_contrib + tier2_contrib + tier3_contrib + face_strata);

    // Prevent carving an isolated void inside the shallow caprock band `0 < d0 < 2.25 m`.
    if d0 > 0.0 && d0 < 2.25 && d_perp + disp_perp <= 0.05 {
        disp_perp = (0.05 - d_perp).max(0.0);
    }

    let d_final = (d_perp + disp_perp) * grad_scale;
    let rock_mat = if talus_w >= 0.55 {
        ReliefMaterialId::SCREE
    } else if y <= 4.5 && macro_sample.wetness >= 0.55 {
        ReliefMaterialId::WET_ROCK
    } else {
        rf.lithology.default_material()
    };

    Some(DensitySample {
        density: d_final,
        material: if current_feature_kind == DensityFeatureKind::CliffOverhang {
            current_material
        } else {
            rock_mat
        },
        owner_id: if current_owner_id == OWNER_CLIFF_OVERHANG {
            OWNER_CLIFF_OVERHANG
        } else {
            OWNER_ROCK_FORMATION
        },
        flags: current_flags | SpanFlags::NATURAL_TERRAIN,
        feature_kind: if current_feature_kind == DensityFeatureKind::CliffOverhang {
            DensityFeatureKind::CliffOverhang
        } else {
            DensityFeatureKind::RockFormation
        },
    })
}

/// Evaluate explicit `NaturalCliff` overhang carving (`1.5–6.0 m` undercut) along a
/// [`OverhangCliffSpec`] polyline, guaranteeing `>= 2.0 m` solid caprock roof above the
/// wave-cut / differential-erosion recess and solid walkable floor beneath.
fn eval_explicit_cliff_overhang(
    cliff: &OverhangCliffSpec,
    seed: u64,
    x: f64,
    y: f64,
    z: f64,
    base_height_m: f64,
) -> Option<DensitySample> {
    let proj = project_polyline_2d(x, z, &cliff.polyline_xz, 6.0);
    if proj.end_taper <= 1e-4 {
        return None;
    }

    // Modulate undercut depth organically along the bluff face in `[1.5, 6.0] m` so the
    // cliff displays rhythmic geological alcoves rather than a uniform trench.
    let cliff_salt = fnv1a_64(cliff.id.as_bytes()) ^ SALT_OVERHANG_DEPTH;
    let along_n = grad_noise_3d(seed, proj.arc_s, 0.0, 0.0, 26.0, cliff_salt);
    let local_undercut = (cliff.undercut_depth_m * (0.78 + 0.36 * along_n))
        .clamp(OVERHANG_MIN_DEPTH_M, OVERHANG_MAX_DEPTH_M)
        * proj.end_taper;

    // Overhang horizontal envelope relative to cliff rim (`signed_d = 0`):
    // - Back wall of undercut reaches `signed_d = -local_undercut` (1.5..6.0 m behind rim!)
    // - Caprock lip projects seaward out to `signed_d = lip_protrusion` (`~1.2..2.2 m`)
    let lip_protrusion = (cliff.face_width_m * 0.30).clamp(1.0, 2.5) * proj.end_taper;
    let back_d = -local_undercut;

    if proj.signed_d < back_d - 2.0 || proj.signed_d > cliff.face_width_m + 3.0 {
        return None;
    }

    // Rim caprock top and cliff toe elevations anchored smoothly to local terrain.
    let rim_y = base_height_m.max(cliff.top_y_m - 1.5).min(cliff.top_y_m + 3.0);
    let toe_y = cliff.toe_y_m.min(rim_y - 7.5);
    let caprock_thick = cliff.caprock_thickness_m.max(MIN_CAPROCK_THICKNESS_M + 0.5);

    // 3D stratified bedding ledges + Spec §3.2 3D cliff noise (`2.8 * N_3(p/9) + 1.1 * N_3(p/3.5)`).
    let n_coarse = grad_noise_3d(seed, x, y, z, 9.0, SALT_DENSITY_COARSE);
    let n_fine = grad_noise_3d(seed, x, y, z, 3.5, SALT_DENSITY_FINE);
    let strata_wave = strata_ledge_bias(seed, x, y, z, cliff.strata_thickness_m);
    let crag_3d = 2.8 * n_coarse + 1.1 * n_fine + strata_wave;

    // 1. Check whether `(x, z)` sits inside the horizontal overhang pocket `[back_d, lip_protrusion]`.
    if proj.signed_d >= back_d && proj.signed_d <= lip_protrusion {
        // Normalized depth into the pocket: `0` at seaward lip, `1` at solid rock back wall.
        let span = (lip_protrusion - back_d).max(1.0);
        let back_t = ((lip_protrusion - proj.signed_d) / span).clamp(0.0, 1.0);

        // Vaulted underside ceiling rises cleanly near the lip and arches into the back wall.
        let arch_drop = back_t * back_t * 1.4;
        let soffit_noise = (0.35 * n_fine).clamp(-0.35, 0.35);
        let ceiling_y = (rim_y - caprock_thick - arch_drop + soffit_noise)
            .min(rim_y - MIN_CAPROCK_THICKNESS_M - 0.25);

        // Talus floor underneath slopes gently upward toward the back wall.
        let floor_y = (toe_y + 1.2 + back_t * 2.4 + 0.25 * n_fine).min(ceiling_y - 2.6);

        if ceiling_y - floor_y >= 2.2 {
            if y > rim_y {
                return Some(DensitySample {
                    density: rim_y - y,
                    material: cliff.material,
                    owner_id: OWNER_CLIFF_OVERHANG,
                    flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN,
                    feature_kind: DensityFeatureKind::CliffOverhang,
                });
            }
            if y >= ceiling_y {
                // Solid structurally sound caprock roof (`>= 2.0 m` thick!).
                return Some(DensitySample {
                    density: (rim_y - y).min(y - ceiling_y) + 0.5,
                    material: cliff.material,
                    owner_id: OWNER_CLIFF_OVERHANG,
                    flags: SpanFlags::WALKABLE
                        | SpanFlags::OVERHANG_ROOF
                        | SpanFlags::NATURAL_TERRAIN
                        | SpanFlags::LOAD_BEARING,
                    feature_kind: DensityFeatureKind::CliffOverhang,
                });
            }
            if y > floor_y {
                // True 3D carved overhang recess (`D < 0` -> open air under the caprock lip!).
                // Smoothly closes into solid rock right at the back wall (`back_t -> 1`).
                if back_t < 0.92 {
                    let cave_dist = -((y - floor_y).min(ceiling_y - y)).max(0.25);
                    return Some(DensitySample {
                        density: cave_dist,
                        material: cliff.material,
                        owner_id: OWNER_CLIFF_OVERHANG,
                        flags: SpanFlags::NATURAL_TERRAIN,
                        feature_kind: DensityFeatureKind::CliffOverhang,
                    });
                }
            }
            // Solid talus / cliff-foot floor beneath the overhang.
            return Some(DensitySample {
                density: (floor_y - y).max(0.25),
                material: if floor_y <= 6.0 {
                    ReliefMaterialId::WET_ROCK
                } else {
                    cliff.material
                },
                owner_id: OWNER_CLIFF_OVERHANG,
                flags: SpanFlags::WALKABLE
                    | SpanFlags::CAVE_FLOOR
                    | SpanFlags::NATURAL_TERRAIN
                    | SpanFlags::LOAD_BEARING,
                feature_kind: DensityFeatureKind::CliffOverhang,
            });
        }
    }

    // 2. Outside the undercut pocket on the lower cliff face: apply stratified 3D ledges.
    let slope_est = ((rim_y - toe_y) / cliff.face_width_m.max(3.0)).max(1.0);
    let inv_norm = (1.0 + slope_est * slope_est).sqrt().recip();
    let cap_guard = smootherstep_f64(0.0, 2.5, (base_height_m - y).max(0.0));
    let d_strat = (base_height_m - y) + cap_guard * crag_3d * 0.45 * inv_norm * slope_est;

    Some(DensitySample {
        density: d_strat,
        material: cliff.material,
        owner_id: OWNER_NATURAL_TERRAIN,
        flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        feature_kind: DensityFeatureKind::BaseTerrain,
    })
}

/// Evaluate general steep macro `NaturalCliff` 3D density + local overhangs using Spec §3.2
/// `D_1 = D_0 + M_cliff * (2.8 * N_3(p/9) + 1.1 * N_3(p/3.5))` normalized by cliff slope so
/// steep natural cliffs anywhere in the world carve authentic 1.5–4.5 m rock overhangs while
/// protecting a `>= 2.25 m` solid caprock top.
fn eval_macro_steep_overhang(
    seed: u64,
    x: f64,
    y: f64,
    z: f64,
    base_height_m: f64,
    macro_sample: &MacroSample,
) -> Option<DensitySample> {
    let slope = f64::from(macro_sample.slope_6m.max(macro_sample.slope_2m));
    let cliff_m = f64::from(macro_sample.cliff_mask);
    let d0 = base_height_m - y;

    // Guard caprock roof (>= 2.25 m) and deep toe floor.
    if d0 < 0.0 {
        return None;
    }

    let n_coarse = grad_noise_3d(seed, x, y, z, 9.0, SALT_DENSITY_COARSE);
    let n_fine = grad_noise_3d(seed, x, y, z, 3.5, SALT_DENSITY_FINE);
    let bed_t = f64::from(macro_sample.lithology.default_strata_thickness_m());
    let strata_bias = strata_ledge_bias(seed, x, y, z, bed_t);

    // Spec Section 3.2 exact 3D noise blend + strata ledge differential weathering.
    let noise_3d = 2.8 * n_coarse + 1.1 * n_fine + strata_bias;

    // Perpendicular distance into cliff face scales vertical distance `d0` down by `1/sqrt(1+slope^2)`.
    let grad_scale = (1.0 + slope * slope).sqrt();
    let d_perp = d0 / grad_scale;

    // Smoothly enable undercut carving ONLY in the mid-cliff band (`d0 in [2.5, 16.0] m`)
    // so top caprock (`>= 2.5 m`) stays rock-solid and lower cliff base stays grounded.
    let cap_guard = smootherstep_f64(2.25, 3.75, d0);
    let toe_guard = 1.0 - smootherstep_f64(11.0, 17.0, d0);
    let band = cap_guard * toe_guard;

    // Combine perpendicular cliff distance with 3D overhang carving (`1.5..4.5 m` reach).
    let d_final = (d_perp + cliff_m * band * (noise_3d - 0.65)) * grad_scale;
    let is_carved = d_final <= 0.0 && d0 > 2.25;

    Some(DensitySample {
        density: d_final,
        material: macro_sample.lithology.default_material(),
        owner_id: if is_carved {
            OWNER_CLIFF_OVERHANG
        } else {
            OWNER_NATURAL_TERRAIN
        },
        flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
        feature_kind: if is_carved {
            DensityFeatureKind::CliffOverhang
        } else {
            DensityFeatureKind::BaseTerrain
        },
    })
}

/// Evaluate a walkable natural rock arch or vaulted masonry passageway [`ArchFeatureSpec`].
///
/// Constructs both the solid arch mass (walkable crown bridge + grounded flanking abutment
/// pillars + walkable floor bench) AND the carved vaulted tunnel bore (`D_arch`), guaranteeing:
/// - Clear height `>= 3.0 m` (`MIN_ARCH_CLEARANCE_Q`),
/// - Clear width `>= 4.0 m` (`MIN_ARCH_WIDTH_Q`),
/// - Walkable rock/masonry roof thickness `>= 2.0 m` (`MIN_ARCH_ROOF_THICKNESS_Q`),
/// - Open portals at both ends of `centerline_xyz` so avatars walk cleanly underneath.
fn eval_arch_feature(
    arch: &ArchFeatureSpec,
    seed: u64,
    x: f64,
    y: f64,
    z: f64,
    current_density: f64,
) -> Option<DensitySample> {
    let proj = project_polyline_3d_xz(x, z, &arch.centerline_xyz);
    let hw = 0.5 * arch.clear_width_m;
    let pillar_outer = hw + arch.pillar_width_m;
    let blend_outer = pillar_outer + 3.5;

    if proj.dist > blend_outer || proj.ext_end > 4.0 {
        return None;
    }

    let half_len = 0.5 * arch.total_length_m;
    let s_from_center = (proj.arc_s - half_len).abs();
    let crown_half_len = half_len * arch.crown_span_fraction;
    let floor_y = arch.walkable_floor_y_m;
    let deck_y = arch.upper_deck_y_m;
    let is_natural = arch.kind == ArchKind::NaturalRockArch;

    // Subtle organic rock surface relief on natural arches (never violating clearances!).
    let rock_bump = if is_natural {
        0.18 * grad_noise_3d(seed, x, y, z, 4.5, SALT_ARCH_CRAG)
    } else {
        0.0
    };

    // 1. Inside the overhead arch crown span (`s_from_center <= crown_half_len` and `ext_end == 0`).
    if proj.ext_end <= 1e-6 && s_from_center <= crown_half_len {
        // A. Open vaulted bore (`proj.dist < hw`).
        if proj.dist < hw {
            let u = (proj.dist / hw).clamp(0.0, 1.0);
            // Basket-handle / segmental vault curve keeps full >= 4.0 m width well above 3.0 m H!
            let vault_factor = 1.0 - 0.22 * u * u * u * u;
            let raw_clear_h = arch.clear_height_m * vault_factor + rock_bump.max(0.0) * 0.4;
            let max_clear_h = (deck_y - floor_y - arch.min_roof_thickness_m).max(MIN_ARCH_CLEARANCE_M);
            let clear_h = raw_clear_h.clamp(MIN_ARCH_CLEARANCE_M, max_clear_h);
            let ceiling_y = floor_y + clear_h;

            if y > deck_y {
                return Some(DensitySample {
                    density: deck_y - y,
                    material: arch.material,
                    owner_id: arch.owner_id,
                    flags: SpanFlags::WALKABLE | SpanFlags::OVERHANG_ROOF,
                    feature_kind: DensityFeatureKind::ArchRoof,
                });
            }
            if y >= ceiling_y {
                // Walkable solid rock / masonry arch roof (`thickness >= min_roof_thickness_m >= 2.0 m`).
                let mut flags = SpanFlags::WALKABLE
                    | SpanFlags::OVERHANG_ROOF
                    | SpanFlags::LOAD_BEARING;
                if is_natural {
                    flags |= SpanFlags::NATURAL_TERRAIN;
                } else {
                    flags |= SpanFlags::BRIDGE_DECK;
                }
                return Some(DensitySample {
                    density: (deck_y - y).min(y - ceiling_y) + 0.5,
                    material: arch.material,
                    owner_id: arch.owner_id,
                    flags,
                    feature_kind: DensityFeatureKind::ArchRoof,
                });
            }
            if y > floor_y {
                // Carved open-air tunnel bore (`D_arch < 0`).
                let d_bore = -((hw - proj.dist).min(y - floor_y).min(ceiling_y - y)).max(0.25);
                return Some(DensitySample {
                    density: d_bore,
                    material: arch.material,
                    owner_id: arch.owner_id,
                    flags: SpanFlags::NONE,
                    feature_kind: DensityFeatureKind::ArchBore,
                });
            }
            // Solid walkable lower arch floor (`y <= floor_y`).
            let mut flags = SpanFlags::WALKABLE | SpanFlags::CAVE_FLOOR | SpanFlags::LOAD_BEARING;
            if is_natural {
                flags |= SpanFlags::NATURAL_TERRAIN;
            }
            return Some(DensitySample {
                density: (floor_y - y).max(0.25),
                material: if is_natural {
                    arch.material
                } else {
                    ReliefMaterialId::COBBLE
                },
                owner_id: arch.owner_id,
                flags,
                feature_kind: DensityFeatureKind::ArchBore,
            });
        }

        // B. Flanking grounded abutment pillars (`hw <= proj.dist <= pillar_outer`).
        if proj.dist <= pillar_outer {
            let pillar_top_y = deck_y + rock_bump * 0.5;
            let mut flags = SpanFlags::WALKABLE | SpanFlags::ARCH_PILLAR | SpanFlags::LOAD_BEARING;
            if is_natural {
                flags |= SpanFlags::NATURAL_TERRAIN;
            } else {
                flags |= SpanFlags::MASONRY_PLINTH;
            }
            return Some(DensitySample {
                density: pillar_top_y - y,
                material: arch.material,
                owner_id: arch.owner_id,
                flags,
                feature_kind: DensityFeatureKind::ArchPillar,
            });
        }

        // C. Smooth buttress taper into surrounding hillside (`pillar_outer < proj.dist <= blend_outer`).
        let taper = 1.0 - smootherstep_f64(pillar_outer, blend_outer, proj.dist);
        let buttress_top = floor_y + (deck_y - floor_y) * taper;
        let d_buttress = buttress_top - y;
        if d_buttress > current_density {
            return Some(DensitySample {
                density: d_buttress,
                material: arch.material,
                owner_id: arch.owner_id,
                flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
                feature_kind: DensityFeatureKind::ArchPillar,
            });
        }
        return None;
    }

    // 2. Entrance and exit portal approaches (`s_from_center > crown_half_len`, `proj.dist < hw + 0.5`):
    //    Keep the portal opening completely unobstructed above `floor_y` with a solid walkable approach!
    if proj.dist < hw + 0.5 && proj.ext_end <= 2.5 {
        let portal_t = 1.0 - smootherstep_f64(0.0, 2.5, proj.ext_end);
        if portal_t > 0.25 {
            if y > floor_y {
                // Carve away any hill overhang blocking the portal doorway.
                let clear_cap = floor_y + arch.clear_height_m + 3.0;
                if y < clear_cap {
                    return Some(DensitySample {
                        density: -((y - floor_y).min(clear_cap - y)).max(0.25),
                        material: arch.material,
                        owner_id: arch.owner_id,
                        flags: SpanFlags::NONE,
                        feature_kind: DensityFeatureKind::ArchBore,
                    });
                }
            } else {
                // Solid walkable portal threshold at `floor_y`.
                return Some(DensitySample {
                    density: (floor_y - y).max(current_density).max(0.25),
                    material: if is_natural {
                        arch.material
                    } else {
                        ReliefMaterialId::COBBLE
                    },
                    owner_id: arch.owner_id,
                    flags: SpanFlags::WALKABLE | SpanFlags::NATURAL_TERRAIN | SpanFlags::LOAD_BEARING,
                    feature_kind: DensityFeatureKind::ArchBore,
                });
            }
        }
    }

    None
}

/// Evaluate a shallow coastal sea-cave / vaulted grotto carved horizontally into a cliff face.
fn eval_sea_cave(
    cave: &SeaCaveSpec,
    seed: u64,
    x: f64,
    y: f64,
    z: f64,
    current_density: f64,
) -> Option<DensitySample> {
    let dx = x - cave.mouth_xyz[0];
    let dz = z - cave.mouth_xyz[2];
    let in_x = cave.inward_dir_xz[0];
    let in_z = cave.inward_dir_xz[1];
    let along = dx * in_x + dz * in_z; // 0 at mouth, +depth into cliff
    let perp = (dx * (-in_z) + dz * in_x).abs();

    if along < -1.5 || along > cave.depth_m + 1.0 {
        return None;
    }

    // Chamber tapers smoothly into a rounded dome at the back (`along -> depth_m`).
    let depth_t = (along / cave.depth_m).clamp(0.0, 1.0);
    let back_taper = (1.0 - depth_t * depth_t).max(0.0).sqrt();
    let local_hw = 0.5 * cave.width_m * (0.35 + 0.65 * back_taper);
    if perp > local_hw + 0.75 {
        return None;
    }

    let floor_y = cave.mouth_xyz[1];
    let roof_top_y = cave.cliff_top_y_m;
    let max_ceiling_y = roof_top_y - cave.min_roof_thickness_m.max(MIN_CAPROCK_THICKNESS_M);
    let u = (perp / local_hw.max(0.5)).clamp(0.0, 1.0);
    let dome_h = cave.height_m * (1.0 - 0.30 * u * u) * (0.55 + 0.45 * back_taper);
    let n_wall = 0.22 * grad_noise_3d(seed, x, y, z, 3.2, SALT_SEA_CAVE);
    let ceiling_y = (floor_y + dome_h + n_wall).min(max_ceiling_y);

    if ceiling_y - floor_y < 2.2 || perp > local_hw || along > cave.depth_m {
        return None;
    }

    // Inside grotto chamber footprint `[0, depth_m] x [-local_hw, +local_hw]`:
    if y > floor_y && y < ceiling_y {
        let d_air = -((y - floor_y).min(ceiling_y - y).min(local_hw - perp)).max(0.25);
        return Some(DensitySample {
            density: d_air,
            material: ReliefMaterialId::WET_ROCK,
            owner_id: OWNER_SEA_CAVE,
            flags: SpanFlags::NONE,
            feature_kind: DensityFeatureKind::SeaCave,
        });
    }

    if y <= floor_y {
        // Walkable damp grotto floor (`CAVE_FLOOR`).
        return Some(DensitySample {
            density: (floor_y - y).max(current_density).max(0.25),
            material: if floor_y <= 4.0 {
                ReliefMaterialId::WET_ROCK
            } else {
                cave.material
            },
            owner_id: OWNER_SEA_CAVE,
            flags: SpanFlags::WALKABLE
                | SpanFlags::CAVE_FLOOR
                | SpanFlags::NATURAL_TERRAIN
                | SpanFlags::LOAD_BEARING,
            feature_kind: DensityFeatureKind::SeaCave,
        });
    }

    // Overhead solid rock roof above sea-cave (`>= 2.5 m` thick).
    if current_density > 0.0 || y <= roof_top_y {
        return Some(DensitySample {
            density: current_density.max(roof_top_y - y),
            material: cave.material,
            owner_id: OWNER_SEA_CAVE,
            flags: SpanFlags::WALKABLE
                | SpanFlags::OVERHANG_ROOF
                | SpanFlags::NATURAL_TERRAIN
                | SpanFlags::LOAD_BEARING,
            feature_kind: DensityFeatureKind::SeaCave,
        });
    }

    None
}

// ---------------------------------------------------------------------------
// Material & Strata Classification Helpers
// ---------------------------------------------------------------------------

/// Stratified differential-erosion ledge bias in `[-0.85, +0.85]` with bed thickness `1.5–5.0 m`.
#[inline]
fn strata_ledge_bias(seed: u64, x: f64, y: f64, z: f64, bed_thickness_m: f64) -> f64 {
    let t = bed_thickness_m.clamp(1.5, 5.0);
    let dip = 0.025 * x + 0.016 * z + 1.8 * grad_noise_3d(seed, x, 0.0, z, 96.0, SALT_STRATA_WARP);
    let q = (y - dip) / t;
    let frac = q - q.floor();
    // Hard resistant cap layer in top 32% of each rock bed (`+0.85`), softer recessed shale seam
    // in lower-mid bed (`-0.85`).
    if frac >= 0.68 {
        0.85 * smootherstep_f64(0.68, 0.84, frac)
    } else if frac <= 0.38 {
        -0.85 * (1.0 - smootherstep_f64(0.14, 0.38, frac))
    } else {
        0.0
    }
}

/// Classify exposed surface material on top of a terrain column from `MacroSample` & altitude.
pub fn classify_surface_material(macro_sample: &MacroSample, elevation_m: f64) -> ReliefMaterialId {
    if elevation_m >= 260.0 {
        return ReliefMaterialId::SNOW;
    }
    if macro_sample.boundary_mode == BoundaryMode::RetainingWall {
        return ReliefMaterialId::RETAINING_MASONRY;
    }
    let slope = macro_sample.slope_6m.max(macro_sample.slope_2m);
    if macro_sample.boundary_mode == BoundaryMode::NaturalCliff
        || macro_sample.cliff_mask >= 0.45
        || slope >= 0.85
    {
        if elevation_m <= 5.5 && macro_sample.wetness >= 0.60 {
            return ReliefMaterialId::WET_ROCK;
        }
        return macro_sample.lithology.default_material();
    }
    if elevation_m <= 2.5 {
        return if macro_sample.wetness >= 0.65 {
            ReliefMaterialId::ALLUVIAL_SILT
        } else {
            ReliefMaterialId::SAND
        };
    }
    if slope >= 0.76 {
        return if macro_sample.wetness >= 0.48 {
            ReliefMaterialId::MOSSY_ROCK
        } else {
            ReliefMaterialId::SCREE
        };
    }
    if macro_sample.wetness >= 0.74 {
        ReliefMaterialId::ALLUVIAL_SILT
    } else if elevation_m >= 52.0 && elevation_m < 145.0 && macro_sample.wetness >= 0.66 {
        ReliefMaterialId::FOREST_DUFF
    } else {
        ReliefMaterialId::GRASS_MEADOW
    }
}

/// Classify interior / cliff-face bedrock material at `(y, base_height_m)`.
fn classify_rock_material(
    macro_sample: &MacroSample,
    y: f64,
    base_height_m: f64,
) -> ReliefMaterialId {
    if base_height_m - y <= 0.6 && macro_sample.cliff_mask < 0.45 {
        return classify_surface_material(macro_sample, base_height_m);
    }
    if y <= 4.5 && macro_sample.wetness >= 0.55 {
        return ReliefMaterialId::WET_ROCK;
    }
    macro_sample.lithology.default_material()
}

#[inline]
fn cliff_material_strata_thickness(mat: ReliefMaterialId) -> f64 {
    match mat {
        ReliefMaterialId::GRANITE => 4.5,
        ReliefMaterialId::BASALT => 3.5,
        ReliefMaterialId::LIMESTONE => 2.5,
        ReliefMaterialId::SANDSTONE => 2.0,
        ReliefMaterialId::SHALE => 1.5,
        _ => 2.5,
    }
}

#[inline]
fn parse_arch_kind(raw: &str) -> ArchKind {
    match raw.trim().to_ascii_lowercase().as_str() {
        "vaulted_passageway" | "vaulted_passage" | "undercroft" => ArchKind::VaultedPassageway,
        "under_bridge_arch" | "bridge_vault" | "bridge_arch" => ArchKind::UnderBridgeArch,
        _ => ArchKind::NaturalRockArch,
    }
}

#[inline]
fn quantize_vertical(y_m: f64, step_m: f64) -> Q {
    let raw_q = meters_to_q(y_m).unwrap_or(Q::ZERO);
    let step_q = meters_to_q(step_m.clamp(0.125, 0.5))
        .unwrap_or(PARCEL_QUANT_STEP_Q)
        .max(PARCEL_QUANT_STEP_Q);
    quantize_step(raw_q, step_q).unwrap_or(raw_q)
}

// ---------------------------------------------------------------------------
// Deterministic Zero-Trig 3D Gradient Noise & Polyline Geometry Helpers
// ---------------------------------------------------------------------------

/// Deterministic C2-continuous 3D gradient noise strictly in `[-1.0, 1.0]`.
///
/// Uses Euclidean floor (`floor() as i64`) so negative coordinates cross `0` with zero seam.
#[inline]
pub fn grad_noise_3d(
    seed: u64,
    x: f64,
    y: f64,
    z: f64,
    wavelength_m: f64,
    salt: u64,
) -> f64 {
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
        let g = GRAD3_TABLE[(lattice_hash_3d(seed, gx, gy, gz, salt) & 15) as usize];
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

    // 3D Perlin amplitude scaling (~1.15) keeps values tightly in `[-1.0, 1.0]`.
    ((y0 + (y1 - y0) * uz) * 1.15).clamp(-1.0, 1.0)
}

#[inline]
fn splitmix64(mut x: u64) -> u64 {
    x = x.wrapping_add(0x9e37_79b9_7f4a_7c15);
    x = (x ^ (x >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    x = (x ^ (x >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    x ^ (x >> 31)
}

#[inline]
fn lattice_hash_3d(seed: u64, gx: i64, gy: i64, gz: i64, salt: u64) -> u64 {
    let hx = splitmix64((gx as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ seed ^ salt);
    let hy = splitmix64(hx ^ (gy as u64).wrapping_mul(0xbf58_476d_1ce4_e5b9));
    splitmix64(hy ^ (gz as u64).wrapping_mul(0xd6e8_feb8_6659_fd93))
}

#[inline]
fn hash_unit_01(seed: u64, salt: u64) -> f64 {
    let h = splitmix64(seed ^ salt);
    ((h >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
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
fn quintic(t: f64) -> f64 {
    t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
}

#[inline]
fn smootherstep_f64(edge0: f64, edge1: f64, x: f64) -> f64 {
    if (edge1 - edge0).abs() <= 1e-12 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = ((x - edge0) / (edge1 - edge0)).clamp(0.0, 1.0);
    quintic(t)
}

#[inline]
fn aabb_overlaps_xz(a: [f64; 4], b: [f64; 4]) -> bool {
    a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]
}

fn polyline_2d_aabb(pts: &[[f64; 2]], pad: f64) -> (f64, f64, f64, f64) {
    let mut min_x = f64::INFINITY;
    let mut min_z = f64::INFINITY;
    let mut max_x = f64::NEG_INFINITY;
    let mut max_z = f64::NEG_INFINITY;
    for p in pts {
        min_x = min_x.min(p[0]);
        min_z = min_z.min(p[1]);
        max_x = max_x.max(p[0]);
        max_z = max_z.max(p[1]);
    }
    (min_x - pad, min_z - pad, max_x + pad, max_z + pad)
}

fn polyline_2d_len(pts: &[[f64; 2]]) -> f64 {
    pts.windows(2)
        .map(|w| ((w[1][0] - w[0][0]).powi(2) + (w[1][1] - w[0][1]).powi(2)).sqrt())
        .sum()
}

fn polyline_3d_horiz_len(pts: &[[f64; 3]]) -> f64 {
    pts.windows(2)
        .map(|w| ((w[1][0] - w[0][0]).powi(2) + (w[1][2] - w[0][2]).powi(2)).sqrt())
        .sum()
}

fn sample_polyline_2d_at_s(pts: &[[f64; 2]], target_s: f64) -> ([f64; 2], [f64; 2]) {
    let mut acc = 0.0_f64;
    for w in pts.windows(2) {
        let dx = w[1][0] - w[0][0];
        let dz = w[1][1] - w[0][1];
        let seg = (dx * dx + dz * dz).sqrt();
        if seg <= 1e-9 {
            continue;
        }
        if acc + seg >= target_s {
            let t = ((target_s - acc) / seg).clamp(0.0, 1.0);
            return ([w[0][0] + dx * t, w[0][1] + dz * t], [dx / seg, dz / seg]);
        }
        acc += seg;
    }
    let last = pts[pts.len() - 1];
    let prev = pts[pts.len() - 2];
    let dx = last[0] - prev[0];
    let dz = last[1] - prev[1];
    let seg = (dx * dx + dz * dz).sqrt().max(1e-9);
    (last, [dx / seg, dz / seg])
}

#[derive(Debug, Clone, Copy)]
struct PolylineProj2D {
    signed_d: f64,
    arc_s: f64,
    end_taper: f64,
}

fn project_polyline_2d(x: f64, z: f64, pts: &[[f64; 2]], end_taper_m: f64) -> PolylineProj2D {
    let n = pts.len();
    let mut best_d2 = f64::INFINITY;
    let mut best_sd = 0.0_f64;
    let mut best_arc = 0.0_f64;
    let mut cum = 0.0_f64;

    for i in 0..(n - 1) {
        let a = pts[i];
        let b = pts[i + 1];
        let vx = b[0] - a[0];
        let vz = b[1] - a[1];
        let len_sq = vx * vx + vz * vz;
        let seg_len = len_sq.sqrt();
        if seg_len <= 1e-12 {
            continue;
        }
        let t = (((x - a[0]) * vx + (z - a[1]) * vz) / len_sq).clamp(0.0, 1.0);
        let cx = a[0] + t * vx;
        let cz = a[1] + t * vz;
        let dx = x - cx;
        let dz = z - cz;
        let d2 = dx * dx + dz * dz;
        if d2 < best_d2 {
            best_d2 = d2;
            let dist = d2.sqrt();
            // Right-hand (seaward / South for West->East polyline) normal: (-vz, vx) / seg_len.
            let nx = -vz / seg_len;
            let nz = vx / seg_len;
            best_sd = if dx * nx + dz * nz >= 0.0 { dist } else { -dist };
            best_arc = cum + t * seg_len;
        }
        cum += seg_len;
    }

    let end_taper = if end_taper_m > 1e-6 {
        let (t0x, t0z) = unit_dir_2d(pts[0], pts[1]);
        let (tnx, tnz) = unit_dir_2d(pts[n - 2], pts[n - 1]);
        let ext_start = (-((x - pts[0][0]) * t0x + (z - pts[0][1]) * t0z)).max(0.0);
        let ext_end = ((x - pts[n - 1][0]) * tnx + (z - pts[n - 1][1]) * tnz).max(0.0);
        (1.0 - smootherstep_f64(0.0, end_taper_m, ext_start))
            * (1.0 - smootherstep_f64(0.0, end_taper_m, ext_end))
    } else {
        1.0
    };

    PolylineProj2D {
        signed_d: best_sd,
        arc_s: best_arc,
        end_taper,
    }
}

#[derive(Debug, Clone, Copy)]
struct PolylineProj3DXZ {
    dist: f64,
    arc_s: f64,
    ext_end: f64,
}

fn project_polyline_3d_xz(x: f64, z: f64, pts: &[[f64; 3]]) -> PolylineProj3DXZ {
    let n = pts.len();
    let mut best_d2 = f64::INFINITY;
    let mut best_arc = 0.0_f64;
    let mut cum = 0.0_f64;

    for i in 0..(n - 1) {
        let a = pts[i];
        let b = pts[i + 1];
        let vx = b[0] - a[0];
        let vz = b[2] - a[2];
        let len_sq = vx * vx + vz * vz;
        let seg_len = len_sq.sqrt();
        if seg_len <= 1e-12 {
            continue;
        }
        let t = (((x - a[0]) * vx + (z - a[2]) * vz) / len_sq).clamp(0.0, 1.0);
        let cx = a[0] + t * vx;
        let cz = a[2] + t * vz;
        let dx = x - cx;
        let dz = z - cz;
        let d2 = dx * dx + dz * dz;
        if d2 < best_d2 {
            best_d2 = d2;
            best_arc = cum + t * seg_len;
        }
        cum += seg_len;
    }

    let (t0x, t0z) = unit_dir_2d([pts[0][0], pts[0][2]], [pts[1][0], pts[1][2]]);
    let (tnx, tnz) = unit_dir_2d([pts[n - 2][0], pts[n - 2][2]], [pts[n - 1][0], pts[n - 1][2]]);
    let ext_start = (-((x - pts[0][0]) * t0x + (z - pts[0][2]) * t0z)).max(0.0);
    let ext_end_hi = ((x - pts[n - 1][0]) * tnx + (z - pts[n - 1][2]) * tnz).max(0.0);

    PolylineProj3DXZ {
        dist: best_d2.sqrt(),
        arc_s: best_arc,
        ext_end: ext_start.max(ext_end_hi),
    }
}

#[inline]
fn unit_dir_2d(a: [f64; 2], b: [f64; 2]) -> (f64, f64) {
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    let len = (dx * dx + dz * dz).sqrt();
    if len > 1e-12 {
        (dx / len, dz / len)
    } else {
        (1.0, 0.0)
    }
}
