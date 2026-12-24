//! Core types, bitwise-deterministic FNV-1a + SplitMix64 seed derivation,
//! fixed-point `0.5 mm` (`Q = 2000`) & `0.01 deg` quantization, and canonical
//! SHA-256 layout digests for the procedural prop placement solver.

use crate::atomic::AtomicPortKind;
use crate::room_kit::BuildingStratum;
use crate::save_codec::sha256_hex;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

// ---------------------------------------------------------------------------
// Shared FNV-1a 64-bit & SplitMix64 Constants (Synchronized with GDScript)
// ---------------------------------------------------------------------------

pub const FNV_OFFSET_64: u64 = 0xcbf2_9ce4_8422_2325;
pub const FNV_PRIME_64: u64 = 0x0000_0100_0000_01b3;
pub const SM64_GAMMA: u64 = 0x9e37_79b9_7f4a_7c15;
pub const SM64_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
pub const SM64_MUL2: u64 = 0x94d0_49bb_1331_11eb;

/// Fixed-point position quantization factor (`Q = 2000`, `1 Q = 0.5 mm`).
pub const POS_Q_PER_METER: f64 = 2000.0;

/// Fixed-point yaw quantization factor (`100` centidegrees = `1.0 deg`, `0.01 deg` step).
pub const YAW_CENTIDEG_PER_DEG: f64 = 100.0;

/// Full circle in centidegrees (`360.00 deg = 36000`).
pub const YAW_FULL_CIRCLE_CENTIDEG: i32 = 36_000;

/// FNV-1a 64-bit hash over UTF-8 bytes (matches `SeedCatalogSpawnerRegistry.fnv1a_64`).
#[inline]
pub fn fnv1a_64_bytes(bytes: &[u8]) -> u64 {
    let mut h = FNV_OFFSET_64;
    for &b in bytes {
        h ^= u64::from(b);
        h = h.wrapping_mul(FNV_PRIME_64);
    }
    h
}

/// FNV-1a 64-bit hash over a string slice.
#[inline]
pub fn fnv1a_64(text: &str) -> u64 {
    fnv1a_64_bytes(text.as_bytes())
}

/// Pure SplitMix64 mixing step (matches `SeedCatalogSpawnerRegistry.splitmix64`).
#[inline]
pub fn splitmix64(state: u64) -> u64 {
    let mut z = state.wrapping_add(SM64_GAMMA);
    z = (z ^ (z >> 30)).wrapping_mul(SM64_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(SM64_MUL2);
    z ^ (z >> 31)
}

/// Pack a pair of signed 32-bit chunk coordinates into a single `u64`.
#[inline]
pub fn pack_i32_pair(x: i32, z: i32) -> u64 {
    ((x as u32 as u64) << 32) | (z as u32 as u64)
}

/// Order-independent domain-separated 64-bit hash combiner.
#[inline]
pub fn hash_combine_u64(domain: &str, a: u64, b: u64, c: u64, d: u64) -> u64 {
    let mut h = splitmix64(fnv1a_64(domain) ^ splitmix64(a));
    h = splitmix64(h ^ b.wrapping_mul(SM64_GAMMA));
    h = splitmix64(h ^ c.wrapping_mul(SM64_MUL1));
    splitmix64(h ^ d.wrapping_mul(SM64_MUL2))
}

/// Derive a deterministic per-room seed completely independent of sibling rooms or streaming order.
#[inline]
pub fn derive_room_seed(
    world_seed: u64,
    site_revision: u64,
    building_id: &str,
    room_id: &str,
) -> u64 {
    hash_combine_u64(
        "prop_room",
        world_seed,
        site_revision,
        fnv1a_64(building_id),
        fnv1a_64(room_id),
    )
}

/// Derive a deterministic per-exterior-chunk seed independent of traversal order.
#[inline]
pub fn derive_chunk_seed(
    world_seed: u64,
    site_revision: u64,
    district_id: &str,
    chunk_x: i32,
    chunk_z: i32,
) -> u64 {
    hash_combine_u64(
        "prop_chunk",
        world_seed,
        site_revision,
        fnv1a_64(district_id),
        pack_i32_pair(chunk_x, chunk_z),
    )
}

/// Derive an order-invariant child / tabletop / micro-clutter seed from a parent placement seed.
#[inline]
pub fn derive_child_seed(parent_seed: u64, template_or_port_key: &str, child_index: u32) -> u64 {
    splitmix64(
        parent_seed
            ^ fnv1a_64(template_or_port_key)
            ^ (u64::from(child_index) + 1).wrapping_mul(SM64_GAMMA),
    )
}

/// Deterministic SplitMix64 PRNG stream with domain-separated forking.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct DetRng {
    state: u64,
}

impl DetRng {
    #[inline]
    pub fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(SM64_GAMMA);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(SM64_MUL1);
        z = (z ^ (z >> 27)).wrapping_mul(SM64_MUL2);
        z ^ (z >> 31)
    }

    /// Uniform `f64` in `[0.0, 1.0)`.
    #[inline]
    pub fn next_f64(&mut self) -> f64 {
        let bits = self.next_u64() >> 11;
        (bits as f64) * (1.0_f64 / ((1_u64 << 53) as f64))
    }

    /// Uniform `f64` in `[lo, hi]`.
    #[inline]
    pub fn range_f64(&mut self, lo: f64, hi: f64) -> f64 {
        if !lo.is_finite() || !hi.is_finite() || hi <= lo {
            return lo;
        }
        lo + self.next_f64() * (hi - lo)
    }

    /// Uniform inclusive `usize` in `[lo, hi]`.
    #[inline]
    pub fn range_usize(&mut self, lo: usize, hi: usize) -> usize {
        if hi <= lo {
            return lo;
        }
        let span = (hi - lo) as u64 + 1;
        lo + (self.next_u64() % span) as usize
    }

    /// Deterministic element choice from a slice.
    #[inline]
    pub fn choose<'a, T>(&mut self, items: &'a [T]) -> Option<&'a T> {
        if items.is_empty() {
            return None;
        }
        let idx = (self.next_u64() % (items.len() as u64)) as usize;
        items.get(idx)
    }

    /// Fork an isolated sub-stream without mutating `self`.
    #[inline]
    pub fn fork(&self, key: &str, index: u32) -> Self {
        Self::new(derive_child_seed(self.state, key, index))
    }
}

// ---------------------------------------------------------------------------
// Fixed-Point Quantization Helpers (0.5 mm & 0.01 deg)
// ---------------------------------------------------------------------------

#[inline]
pub fn quantize_pos_q(meters: f64) -> i64 {
    if !meters.is_finite() {
        return 0;
    }
    (meters * POS_Q_PER_METER).round() as i64
}

#[inline]
pub fn dequantize_pos_m(q: i64) -> f64 {
    (q as f64) / POS_Q_PER_METER
}

#[inline]
pub fn quantize_pos_m(meters: f64) -> f64 {
    dequantize_pos_m(quantize_pos_q(meters))
}

#[inline]
pub fn quantize_vec3(pos: [f64; 3]) -> ([i64; 3], [f64; 3]) {
    let q = [
        quantize_pos_q(pos[0]),
        quantize_pos_q(pos[1]),
        quantize_pos_q(pos[2]),
    ];
    let m = [
        dequantize_pos_m(q[0]),
        dequantize_pos_m(q[1]),
        dequantize_pos_m(q[2]),
    ];
    (q, m)
}

/// Quantize a yaw angle (radians) to canonical `[0, 36000)` centidegrees (`0.01 deg`).
#[inline]
pub fn quantize_yaw_centideg(yaw_rad: f64) -> i32 {
    if !yaw_rad.is_finite() {
        return 0;
    }
    let deg = yaw_rad.to_degrees().rem_euclid(360.0);
    let raw = (deg * YAW_CENTIDEG_PER_DEG).round() as i32;
    raw.rem_euclid(YAW_FULL_CIRCLE_CENTIDEG)
}

/// Convert canonical centidegrees back to radians.
#[inline]
pub fn dequantize_yaw_rad(centideg: i32) -> f64 {
    let norm = centideg.rem_euclid(YAW_FULL_CIRCLE_CENTIDEG);
    (f64::from(norm) / YAW_CENTIDEG_PER_DEG).to_radians()
}

/// Snap a yaw angle (radians) to the nearest `0.01 deg` quantum.
#[inline]
pub fn quantize_yaw_rad(yaw_rad: f64) -> f64 {
    dequantize_yaw_rad(quantize_yaw_centideg(yaw_rad))
}

/// Transform a local 3D point `(lx, ly, lz)` around `+Y` by `yaw_rad` and add `origin`.
/// Matches Godot right-handed Y-up rotation where local `+Z` maps to `(sin(yaw), 0, cos(yaw))`.
#[inline]
pub fn transform_local_point(origin: [f64; 3], yaw_rad: f64, local: [f64; 3]) -> [f64; 3] {
    let c = yaw_rad.cos();
    let s = yaw_rad.sin();
    [
        origin[0] + local[0] * c + local[2] * s,
        origin[1] + local[1],
        origin[2] - local[0] * s + local[2] * c,
    ]
}

// ---------------------------------------------------------------------------
// Placement Layers, Sidecar Metadata & Output Types
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PlacementLayer {
    Layer1WallAnchor,
    Layer2VignetteRoot,
    Layer2VignetteChild,
    Layer3SurfaceClutter,
    Layer4FloorRug,
    Layer4WallDecor,
    Layer4CornerClutter,
    ExteriorCurb,
    ExteriorFacade,
    ExteriorPlaza,
    ExteriorHarbor,
    ExteriorWilderness,
}

impl PlacementLayer {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Layer1WallAnchor => "layer1_wall_anchor",
            Self::Layer2VignetteRoot => "layer2_vignette_root",
            Self::Layer2VignetteChild => "layer2_vignette_child",
            Self::Layer3SurfaceClutter => "layer3_surface_clutter",
            Self::Layer4FloorRug => "layer4_floor_rug",
            Self::Layer4WallDecor => "layer4_wall_decor",
            Self::Layer4CornerClutter => "layer4_corner_clutter",
            Self::ExteriorCurb => "exterior_curb",
            Self::ExteriorFacade => "exterior_facade",
            Self::ExteriorPlaza => "exterior_plaza",
            Self::ExteriorHarbor => "exterior_harbor",
            Self::ExteriorWilderness => "exterior_wilderness",
        }
    }

    pub fn layer_index(self) -> u8 {
        match self {
            Self::Layer1WallAnchor => 1,
            Self::Layer2VignetteRoot | Self::Layer2VignetteChild => 2,
            Self::Layer3SurfaceClutter => 3,
            Self::Layer4FloorRug | Self::Layer4WallDecor | Self::Layer4CornerClutter => 4,
            Self::ExteriorCurb
            | Self::ExteriorFacade
            | Self::ExteriorPlaza
            | Self::ExteriorHarbor
            | Self::ExteriorWilderness => 5,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum SurfacePolicy {
    AtomicPorts,
    FlatTopFallback,
    #[default]
    None,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ApproachSocketMeta {
    pub id: String,
    pub pos: [f64; 3],
    #[serde(default)]
    pub yaw: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SurfacePortMeta {
    pub port_id: String,
    #[serde(default = "default_surface_kind")]
    pub kind: String,
    pub at: [f64; 3],
    pub clearance_m: [f64; 3],
    #[serde(default)]
    pub accepts: Vec<String>,
}

fn default_surface_kind() -> String {
    "surface".to_string()
}

impl SurfacePortMeta {
    pub fn atomic_kind(&self) -> AtomicPortKind {
        AtomicPortKind::from_kind_str(&self.kind)
    }

    pub fn is_mountable_surface(&self) -> bool {
        matches!(
            self.atomic_kind(),
            AtomicPortKind::Surface | AtomicPortKind::Display
        )
    }
}

/// Pre-compiled per-asset geometry, surface ports, approach sockets, and flags
/// loaded from `godot/data/prop_surface_index.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PropSurfaceMeta {
    #[serde(default)]
    pub entry_id: String,
    pub bounds_min: [f64; 3],
    pub bounds_max: [f64; 3],
    #[serde(default)]
    pub integrated_seating: bool,
    #[serde(default)]
    pub surface_policy: SurfacePolicy,
    #[serde(default)]
    pub has_fluid_containers: bool,
    #[serde(default)]
    pub dry_fluid_only: bool,
    #[serde(default)]
    pub stripped_static_water_voxels: u64,
    #[serde(default)]
    pub world_bake_route: String,
    #[serde(default)]
    pub is_baked: bool,
    #[serde(default)]
    pub is_interactive: bool,
    #[serde(default)]
    pub tags: Vec<String>,
    #[serde(default)]
    pub approach_sockets: Vec<ApproachSocketMeta>,
    #[serde(default)]
    pub surfaces: Vec<SurfacePortMeta>,
}

impl PropSurfaceMeta {
    /// Logical placement depends on the authored resource route and physics metadata.
    /// Local mesh availability is a rendering concern and must not reseed a layout.
    pub fn supports_placement(&self) -> bool {
        self.world_bake_route == "world_glb"
            && (!self.has_fluid_containers || self.dry_fluid_only)
            && self.stripped_static_water_voxels == 0
            && self
                .bounds_min
                .iter()
                .zip(self.bounds_max)
                .all(|(&lo, hi)| {
                    lo.is_finite() && hi.is_finite() && hi > lo && (hi - lo).is_finite()
                })
    }

    pub fn size_m(&self) -> [f64; 3] {
        [
            (self.bounds_max[0] - self.bounds_min[0]).max(0.02),
            (self.bounds_max[1] - self.bounds_min[1]).max(0.01),
            (self.bounds_max[2] - self.bounds_min[2]).max(0.02),
        ]
    }

    pub fn half_extents_xz(&self) -> (f64, f64) {
        let sz = self.size_m();
        (sz[0] * 0.5, sz[2] * 0.5)
    }

    pub fn local_center_xz(&self) -> (f64, f64) {
        (
            0.5 * (self.bounds_min[0] + self.bounds_max[0]),
            0.5 * (self.bounds_min[2] + self.bounds_max[2]),
        )
    }

    pub fn height_m(&self) -> f64 {
        self.size_m()[1]
    }

    pub fn max_extent_m(&self) -> f64 {
        let sz = self.size_m();
        sz[0].max(sz[1]).max(sz[2])
    }

    /// Lift needed so local `bounds_min.y` sits flush on a support plane at `y = 0`.
    pub fn floor_lift_y(&self) -> f64 {
        -self.bounds_min[1]
    }

    /// Distance from local origin to the back (`-Z`) face for wall-hugging snap.
    pub fn back_depth_z(&self) -> f64 {
        (-self.bounds_min[2]).max(self.size_m()[2] * 0.5)
    }

    /// Distance from local origin to the front (`+Z`) face.
    pub fn front_depth_z(&self) -> f64 {
        self.bounds_max[2].max(self.size_m()[2] * 0.5)
    }

    pub fn is_small_prop(&self, max_extent_cutoff_m: f64) -> bool {
        self.max_extent_m() < max_extent_cutoff_m
    }
}

/// Lookup table compiled from `.meta.json` sidecars + `full_catalog_registry.json`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PropSurfaceIndex {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default)]
    pub entries: BTreeMap<String, PropSurfaceMeta>,
}

fn default_schema_version() -> u32 {
    1
}

impl PropSurfaceIndex {
    pub fn get(&self, entry_id: &str) -> Option<&PropSurfaceMeta> {
        self.entries.get(entry_id)
    }

    /// Returns metadata for `entry_id`, or a conservative deterministic fallback if absent.
    pub fn get_or_fallback(&self, entry_id: &str) -> PropSurfaceMeta {
        if let Some(meta) = self.entries.get(entry_id) {
            let mut cloned = meta.clone();
            if cloned.entry_id.is_empty() {
                cloned.entry_id = entry_id.to_string();
            }
            return cloned;
        }
        Self::default_fallback_meta(entry_id)
    }

    pub fn default_fallback_meta(entry_id: &str) -> PropSurfaceMeta {
        let is_small = entry_id.starts_with("pi_item_")
            || entry_id.contains("_snk_")
            || entry_id.contains("_feast_")
            || entry_id.contains("_col_");
        let (hx, h, hz) = if is_small {
            (0.14, 0.20, 0.14)
        } else {
            (0.45, 0.90, 0.35)
        };
        PropSurfaceMeta {
            entry_id: entry_id.to_string(),
            bounds_min: [-hx, 0.0, -hz],
            bounds_max: [hx, h, hz],
            integrated_seating: false,
            surface_policy: SurfacePolicy::None,
            has_fluid_containers: entry_id.contains("basin")
                || entry_id.contains("trough")
                || entry_id.contains("fountain")
                || entry_id.contains("well")
                || entry_id.contains("vat")
                || entry_id.contains("bucket"),
            dry_fluid_only: false,
            stripped_static_water_voxels: 0,
            world_bake_route: String::new(),
            is_baked: false,
            is_interactive: false,
            tags: vec!["small_item".to_string()],
            approach_sockets: Vec::new(),
            surfaces: Vec::new(),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PlacementRejectReason {
    NonEnterableBuilding,
    UnknownArchetype,
    NoCandidateAsset,
    OutOfRoomBounds,
    DoorwayClearanceConflict,
    WindowLightConeBlocked,
    StairLandingConflict,
    HearthApronConflict,
    ObbCollision,
    BlocksNavReachability,
    SurfaceOverhang,
    SurfaceOverlap,
    SurfaceHeightExceeded,
    SurfaceTagRejected,
    NoSurfaceAvailable,
    RoadCarriagewayViolation,
    ExteriorDoorKeepout,
    ProtectedVolumeExcluded,
    UnderpassExcluded,
    WaterSafetyLevelViolation,
    HaulLaneBlocked,
    SlopeExceeded,
    UnverifiedBearing,
    FlammableRugNearHearth,
}

impl PlacementRejectReason {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::NonEnterableBuilding => "non_enterable_building",
            Self::UnknownArchetype => "unknown_archetype",
            Self::NoCandidateAsset => "no_candidate_asset",
            Self::OutOfRoomBounds => "out_of_room_bounds",
            Self::DoorwayClearanceConflict => "doorway_clearance_conflict",
            Self::WindowLightConeBlocked => "window_light_cone_blocked",
            Self::StairLandingConflict => "stair_landing_conflict",
            Self::HearthApronConflict => "hearth_apron_conflict",
            Self::ObbCollision => "obb_collision",
            Self::BlocksNavReachability => "blocks_nav_reachability",
            Self::SurfaceOverhang => "surface_overhang",
            Self::SurfaceOverlap => "surface_overlap",
            Self::SurfaceHeightExceeded => "surface_height_exceeded",
            Self::SurfaceTagRejected => "surface_tag_rejected",
            Self::NoSurfaceAvailable => "no_surface_available",
            Self::RoadCarriagewayViolation => "road_carriageway_violation",
            Self::ExteriorDoorKeepout => "exterior_door_keepout",
            Self::ProtectedVolumeExcluded => "protected_volume_excluded",
            Self::UnderpassExcluded => "underpass_excluded",
            Self::WaterSafetyLevelViolation => "water_safety_level_violation",
            Self::HaulLaneBlocked => "haul_lane_blocked",
            Self::SlopeExceeded => "slope_exceeded",
            Self::UnverifiedBearing => "unverified_bearing",
            Self::FlammableRugNearHearth => "flammable_rug_near_hearth",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RejectedPlacement {
    pub candidate_id: String,
    pub entry_id: String,
    pub role: String,
    pub layer: PlacementLayer,
    pub reason: PlacementRejectReason,
    pub detail: String,
}

/// Deterministic, fixed-point quantized prop placement emitted by both interior and exterior solvers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlacedProp {
    pub placement_id: String,
    pub entry_id: String,
    pub role: String,
    pub layer: PlacementLayer,
    pub pos_q: [i64; 3],
    pub pos_m: [f64; 3],
    pub yaw_centideg: i32,
    pub yaw_rad: f64,
    pub scale: f64,
    pub bounds_min_local: [f64; 3],
    pub bounds_max_local: [f64; 3],
    pub parent_placement_id: Option<String>,
    pub atomic_port_id: Option<String>,
    pub vignette_id: Option<String>,
    pub room_id: Option<String>,
    pub floor_id: Option<i32>,
    pub district_id: Option<String>,
    pub is_flat_rug: bool,
    pub is_wall_decor: bool,
    pub is_small_prop: bool,
    pub cast_shadow_default: bool,
    pub collision_enabled: bool,
    pub dry_fluid_container: bool,
    pub initial_volume_liters: f64,
    pub closed_shell: bool,
    pub priority_rank: u32,
    pub is_interactive: bool,
    pub approach_world_positions: Vec<[f64; 3]>,
}

/// Parameters for constructing a quantized `PlacedProp` with automatic invariant compliance.
pub struct PlacedPropSpec<'a> {
    pub placement_id: String,
    pub role: String,
    pub layer: PlacementLayer,
    pub world_pos: [f64; 3],
    pub yaw_rad: f64,
    pub meta: &'a PropSurfaceMeta,
    pub parent_placement_id: Option<String>,
    pub atomic_port_id: Option<String>,
    pub vignette_id: Option<String>,
    pub room_id: Option<String>,
    pub floor_id: Option<i32>,
    pub district_id: Option<String>,
    pub is_flat_rug: bool,
    pub is_wall_decor: bool,
    pub small_prop_cutoff_m: f64,
    pub priority_rank: u32,
}

impl PlacedProp {
    pub fn from_spec(spec: PlacedPropSpec<'_>) -> Self {
        let (pos_q, pos_m) = quantize_vec3(spec.world_pos);
        let yaw_centideg = quantize_yaw_centideg(spec.yaw_rad);
        let yaw_rad = dequantize_yaw_rad(yaw_centideg);
        let is_small_prop = spec.meta.is_small_prop(spec.small_prop_cutoff_m);
        let dry_fluid = spec.meta.has_fluid_containers;
        let collision_enabled = !spec.is_flat_rug && !spec.is_wall_decor;
        let cast_shadow_default = !spec.is_flat_rug;

        let approach_world_positions = spec
            .meta
            .approach_sockets
            .iter()
            .map(|sock| {
                let (_, qm) = quantize_vec3(transform_local_point(pos_m, yaw_rad, sock.pos));
                qm
            })
            .collect();

        Self {
            placement_id: spec.placement_id,
            entry_id: spec.meta.entry_id.clone(),
            role: spec.role,
            layer: spec.layer,
            pos_q,
            pos_m,
            yaw_centideg,
            yaw_rad,
            scale: 1.0,
            bounds_min_local: spec.meta.bounds_min,
            bounds_max_local: spec.meta.bounds_max,
            parent_placement_id: spec.parent_placement_id,
            atomic_port_id: spec.atomic_port_id,
            vignette_id: spec.vignette_id,
            room_id: spec.room_id,
            floor_id: spec.floor_id,
            district_id: spec.district_id,
            is_flat_rug: spec.is_flat_rug,
            is_wall_decor: spec.is_wall_decor,
            is_small_prop,
            cast_shadow_default,
            collision_enabled,
            dry_fluid_container: dry_fluid,
            // Hard dry-fluid-container invariant: every placed vessel/basin/well starts empty.
            initial_volume_liters: 0.0,
            closed_shell: dry_fluid,
            priority_rank: spec.priority_rank,
            is_interactive: spec.meta.is_interactive || !spec.meta.approach_sockets.is_empty(),
            approach_world_positions,
        }
    }

    /// Re-quantize `pos_m` and `yaw_rad` after vertical bearing snapping.
    pub fn set_world_y_quantized(&mut self, new_y_m: f64) {
        let delta_y = quantize_pos_m(new_y_m) - self.pos_m[1];
        let qy = quantize_pos_q(new_y_m);
        self.pos_q[1] = qy;
        self.pos_m[1] = dequantize_pos_m(qy);
        for ap in &mut self.approach_world_positions {
            ap[1] = quantize_pos_m(ap[1] + delta_y);
        }
    }
}

/// Canonical SHA-256 layout digest calculator (order-invariant across placements).
pub struct LayoutDigest;

impl LayoutDigest {
    /// Computes bit-exact lowercase hex SHA-256 over quantized placement geometry & bindings.
    pub fn compute_sha256(placements: &[PlacedProp]) -> String {
        let mut sorted: Vec<&PlacedProp> = placements.iter().collect();
        sorted.sort_by(|a, b| {
            a.placement_id
                .cmp(&b.placement_id)
                .then_with(|| a.entry_id.cmp(&b.entry_id))
                .then_with(|| a.pos_q.cmp(&b.pos_q))
                .then_with(|| a.yaw_centideg.cmp(&b.yaw_centideg))
        });

        let mut buf = String::with_capacity(sorted.len() * 96 + 32);
        buf.push_str("prop_layout_v1|");
        for p in sorted {
            buf.push_str(&p.placement_id);
            buf.push('|');
            buf.push_str(&p.entry_id);
            buf.push('|');
            buf.push_str(p.layer.as_str());
            buf.push('|');
            buf.push_str(&p.pos_q[0].to_string());
            buf.push(',');
            buf.push_str(&p.pos_q[1].to_string());
            buf.push(',');
            buf.push_str(&p.pos_q[2].to_string());
            buf.push('|');
            buf.push_str(&p.yaw_centideg.to_string());
            buf.push('|');
            if let Some(ref parent) = p.parent_placement_id {
                buf.push_str(parent);
            }
            buf.push('|');
            if let Some(ref port) = p.atomic_port_id {
                buf.push_str(port);
            }
            buf.push('|');
            buf.push(if p.dry_fluid_container { 'D' } else { 'N' });
            buf.push('\n');
        }
        sha256_hex(buf.as_bytes())
    }

    /// Combines multiple room/zone digests into one deterministic parent digest.
    pub fn combine_digests(digests: &[(&str, &str)]) -> String {
        let mut pairs: Vec<(&str, &str)> = digests.to_vec();
        pairs.sort_by(|a, b| a.0.cmp(b.0).then_with(|| a.1.cmp(b.1)));
        let mut buf = String::from("prop_building_v1|");
        for (id, d) in pairs {
            buf.push_str(id);
            buf.push('=');
            buf.push_str(d);
            buf.push('\n');
        }
        sha256_hex(buf.as_bytes())
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct LayoutInvariantReport {
    pub passed: bool,
    pub obb_overlap_count: usize,
    pub doorway_violations: usize,
    pub window_cone_violations: usize,
    pub nav_reachable: bool,
    pub unreachable_targets: Vec<String>,
    pub surface_overhang_count: usize,
    pub surface_overlap_count: usize,
    pub dry_fluid_violations: usize,
    pub carriageway_violations: usize,
    pub slope_or_bearing_violations: usize,
    pub violations: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RoomLayoutResult {
    pub building_id: String,
    pub room_id: String,
    pub floor_id: i32,
    pub archetype_id: String,
    pub seed_room: u64,
    pub floor_area_m2: f64,
    pub covered_area_m2: f64,
    pub coverage_ratio: f64,
    pub placements: Vec<PlacedProp>,
    pub rejected: Vec<RejectedPlacement>,
    pub layout_digest_sha256: String,
    pub invariants: LayoutInvariantReport,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingInteriorResult {
    pub building_id: String,
    pub stratum: BuildingStratum,
    pub rooms: Vec<RoomLayoutResult>,
    pub rejected_building_reason: Option<PlacementRejectReason>,
    pub layout_digest_sha256: String,
}

/// 5-point probe request (`center` + 4 OBB corners at `0.85 * half_extents`) for batched
/// `SeedWorldGenNode.query_bearing_v7(probes)` grounding.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BearingProbeRequest {
    pub probe_id: String,
    pub placement_id: String,
    pub point_index: u8,
    pub x: f64,
    pub z: f64,
    pub hint_y: f64,
}

/// Truthful bearing response aligned with `SeedWorldGenNode.query_bearing_v7`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BearingSample {
    pub y_m: f64,
    pub authoritative_verified: bool,
    #[serde(default)]
    pub is_macro_fallback: bool,
    #[serde(default)]
    pub bearing_source: String,
}

impl BearingSample {
    pub fn verified(y_m: f64, source: impl Into<String>) -> Self {
        Self {
            y_m,
            authoritative_verified: true,
            is_macro_fallback: false,
            bearing_source: source.into(),
        }
    }

    pub fn unverified(y_m: f64, source: impl Into<String>, is_macro_fallback: bool) -> Self {
        Self {
            y_m,
            authoritative_verified: false,
            is_macro_fallback,
            bearing_source: source.into(),
        }
    }

    pub fn is_valid_authoritative(&self) -> bool {
        self.authoritative_verified
            && !self.is_macro_fallback
            && self.y_m.is_finite()
            && !self.bearing_source.eq_ignore_ascii_case("visual")
            && !self.bearing_source.eq_ignore_ascii_case("macro_fallback")
            && !self.bearing_source.eq_ignore_ascii_case("none")
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExteriorLayoutResult {
    pub district_id: String,
    pub chunk_x: i32,
    pub chunk_z: i32,
    pub seed_chunk: u64,
    pub placements: Vec<PlacedProp>,
    pub rejected: Vec<RejectedPlacement>,
    pub bearing_probe_points: Vec<BearingProbeRequest>,
    pub layout_digest_sha256: String,
    pub invariants: LayoutInvariantReport,
}
