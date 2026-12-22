//! Deterministic Procedural Furniture, Prop & World Dressing Placement Solver (`WP-PROP-01`).
//!
//! Provides:
//! - Bit-exact FNV-1a 64-bit + SplitMix64 seed derivation and `0.5 mm` (`Q = 2000`) / `0.01 deg`
//!   fixed-point quantization with SHA-256 layout digests (`types`).
//! - Exact 4-axis 2D SAT OBB + Y-interval collision engine and `4.0 m` spatial hash (`obb`).
//! - Data-driven JSON codec & validator for `prop_placement_rules.json` and
//!   `prop_surface_index.json` (`rules_codec`).
//! - `0.25 m` cell / `0.40 m` inflated A* reachability proofs (`reachability`).
//! - Layer 3 tabletop & shelf 2D circle/OBB packing (`surface_pack`).
//! - 4-Layer constraint-driven interior furnishing solver across 14 archetypes (`interior`).
//! - 5-Zone exterior urban, plaza, harbor & wilderness solver + 5-point `query_bearing_v7`
//!   ground snapping (`exterior`).

pub mod exterior;
pub mod interior;
pub mod obb;
pub mod reachability;
pub mod rules_codec;
pub mod surface_pack;
pub mod types;

pub use exterior::{
    BuildingFacadeInput, ExteriorBearingOracle, ExteriorDistrictRequest, ExteriorDoorInput,
    ExclusionVolume, FlatBearingOracle, HARBOR_HAUL_LANE_END_M, HARBOR_HAUL_LANE_START_M,
    HARBOR_WATER_SAFETY_MARGIN_M, HarborPierInput, MapBearingOracle, PlazaZoneInput,
    SlopedPlaneBearingOracle, StreetSegmentInput, TreeTrunkAnchor, WILDERNESS_CAPITAL_MARGIN_M,
    WILDERNESS_MIN_CAMP_SPACING_M, WildernessChunkRequest, apply_bearing_oracle,
    apply_bearing_sample_map, build_bearing_probe_batch, solve_exterior_district,
    solve_wilderness_chunk, verify_exterior_invariants,
};
pub use interior::{
    BuildingSolveRequest, RoomSolveRequest, solve_building_interiors, solve_interior_room,
    verify_interior_invariants,
};
pub use obb::{
    DEFAULT_SPATIAL_CELL_M, PlacedObb, SpatialHash2D, Y_OVERLAP_EPS_M, obb_2d_overlap,
    obbs_conflict, y_intervals_overlap,
};
pub use reachability::{
    NAV_AGENT_RADIUS_M, NAV_CELL_SIZE_M, NAV_WALL_CLEARANCE_M, NavGridConfig, NavTarget,
    ReachabilityReport, compute_escape_spine, distance_to_spine, verify_room_reachability,
};
pub use rules_codec::{
    CurbRhythmRules, ExteriorZonesRules, GlobalConstraints, Layer4DecorRule, PropPlacementRules,
    RoomArchetypeRule, RulesError, SurfaceClutterProfile, VignetteAssignmentRule,
    VignetteChildPattern, VignetteChildRule, VignetteTemplateRule, WallAnchorRule,
    WallPlacementMode, parse_rules_json, parse_surface_index_json, validate_rules,
};
pub use surface_pack::{
    ResolvedSurface, discover_surfaces, pack_surface_clutter, verify_surface_children,
};
pub use types::{
    ApproachSocketMeta, BearingProbeRequest, BearingSample, BuildingInteriorResult, DetRng,
    ExteriorLayoutResult, FNV_OFFSET_64, FNV_PRIME_64, LayoutDigest, LayoutInvariantReport,
    POS_Q_PER_METER, PlacedProp, PlacedPropSpec, PlacementLayer, PlacementRejectReason,
    PropSurfaceIndex, PropSurfaceMeta, RejectedPlacement, RoomLayoutResult, SM64_GAMMA, SM64_MUL1,
    SM64_MUL2, SurfacePolicy, SurfacePortMeta, YAW_CENTIDEG_PER_DEG, dequantize_pos_m,
    dequantize_yaw_rad, derive_child_seed, derive_chunk_seed, derive_room_seed, fnv1a_64,
    fnv1a_64_bytes, hash_combine_u64, pack_i32_pair, quantize_pos_m, quantize_pos_q,
    quantize_vec3, quantize_yaw_centideg, quantize_yaw_rad, splitmix64, transform_local_point,
};
