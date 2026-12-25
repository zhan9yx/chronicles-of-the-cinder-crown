//! 5-Zone Exterior Urban, Plaza, Harbor & Wilderness Placement Solver +
//! 5-Point `query_bearing_v7` Authoritative Grounding & Slope Verifier:
//! 1. Curb Rhythm (`12-16 m` tangent cadence, `>= 0.80 m` carriageway clearance)
//! 2. Building Facade Alcoves (`>= 1.50 m` exterior door keep-out)
//! 3. Concentric Plaza & Market Zoning (dry centerpiece -> promenade -> radial stalls + Layer 3)
//! 4. Harbor, Quay & Industrial Zones (`>= water_level_y + 0.35 m`, `3.0 m` haul lane)
//! 5. Wilderness Camps, Trail Forks & Woodland Micro-Vignettes (`>= 14 m` outside Capital masks)

use crate::prop_placement::obb::{PlacedObb, SpatialHash2D, obbs_conflict};
use crate::prop_placement::rules_codec::PropPlacementRules;
use crate::prop_placement::surface_pack::pack_surface_clutter;
use crate::prop_placement::types::{
    BearingProbeRequest, BearingSample, DetRng, ExteriorLayoutResult, LayoutDigest,
    LayoutInvariantReport, PlacedProp, PlacedPropSpec, PlacementLayer, PlacementRejectReason,
    PropSurfaceIndex, PropSurfaceMeta, RejectedPlacement, derive_child_seed, derive_chunk_seed,
    quantize_pos_q,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

pub const HARBOR_WATER_SAFETY_MARGIN_M: f64 = 0.35;
pub const HARBOR_HAUL_LANE_START_M: f64 = 1.80;
pub const HARBOR_HAUL_LANE_END_M: f64 = 4.80;
pub const WILDERNESS_CAPITAL_MARGIN_M: f64 = 14.0;
pub const WILDERNESS_MIN_CAMP_SPACING_M: f64 = 120.0;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct StreetSegmentInput {
    pub id: String,
    pub pts: Vec<[f64; 3]>,
    pub width_m: f64,
    #[serde(default)]
    pub kind: String,
    #[serde(default)]
    pub grade: f64,
    #[serde(default)]
    pub layer: i32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExteriorDoorInput {
    pub pos_xz: [f64; 2],
    #[serde(default = "default_ext_door_width")]
    pub width_m: f64,
    pub outward_normal_xz: [f64; 2],
}

fn default_ext_door_width() -> f64 {
    1.2
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BuildingFacadeInput {
    pub building_id: String,
    pub center_xz: [f64; 2],
    pub half_extents_xz: [f64; 2],
    #[serde(default)]
    pub yaw_rad: f64,
    #[serde(default)]
    pub floor_y_m: f64,
    #[serde(default)]
    pub role: String,
    #[serde(default)]
    pub exterior_doors: Vec<ExteriorDoorInput>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlazaZoneInput {
    pub plaza_id: String,
    pub center_xz: [f64; 2],
    pub radius_m: f64,
    #[serde(default)]
    pub elevation_y_m: f64,
    #[serde(default)]
    pub incoming_street_angles_rad: Vec<f64>,
    #[serde(default)]
    pub tavern_bakery_angles_rad: Vec<f64>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct HarborPierInput {
    pub pier_id: String,
    pub edge_start_xz: [f64; 2],
    pub edge_end_xz: [f64; 2],
    pub inland_normal_xz: [f64; 2],
    pub deck_depth_m: f64,
    pub deck_y_m: f64,
    pub water_level_y_m: f64,
    #[serde(default)]
    pub is_industrial: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExclusionVolume {
    pub id: String,
    #[serde(default)]
    pub kind: String,
    pub min_x: f64,
    pub max_x: f64,
    pub min_z: f64,
    pub max_z: f64,
    #[serde(default = "default_neg_inf_y")]
    pub min_y: f64,
    #[serde(default = "default_pos_inf_y")]
    pub max_y: f64,
}

fn default_neg_inf_y() -> f64 {
    -1000.0
}

fn default_pos_inf_y() -> f64 {
    1000.0
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExteriorDistrictRequest {
    pub world_seed: u64,
    pub site_revision: u64,
    pub district_id: String,
    #[serde(default)]
    pub chunk_x: i32,
    #[serde(default)]
    pub chunk_z: i32,
    #[serde(default)]
    pub streets: Vec<StreetSegmentInput>,
    #[serde(default)]
    pub buildings: Vec<BuildingFacadeInput>,
    #[serde(default)]
    pub plazas: Vec<PlazaZoneInput>,
    #[serde(default)]
    pub harbor_piers: Vec<HarborPierInput>,
    #[serde(default)]
    pub exclusions: Vec<ExclusionVolume>,
    #[serde(default = "default_true")]
    pub prefer_baked: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct TreeTrunkAnchor {
    pub id: String,
    pub pos: [f64; 3],
    #[serde(default = "default_trunk_radius")]
    pub trunk_radius_m: f64,
    #[serde(default)]
    pub slope_deg: f64,
}

fn default_trunk_radius() -> f64 {
    0.35
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WildernessChunkRequest {
    pub world_seed: u64,
    pub site_revision: u64,
    pub region_id: String,
    pub chunk_x: i32,
    pub chunk_z: i32,
    #[serde(default = "default_chunk_size")]
    pub chunk_size_m: f64,
    #[serde(default)]
    pub biome: String,
    #[serde(default)]
    pub trail_polylines: Vec<Vec<[f64; 3]>>,
    #[serde(default)]
    pub trail_forks: Vec<[f64; 3]>,
    #[serde(default)]
    pub mature_tree_trunks: Vec<TreeTrunkAnchor>,
    #[serde(default)]
    pub capital_mask_rects: Vec<[f64; 4]>,
    #[serde(default)]
    pub diorama_clearings: Vec<ExclusionVolume>,
    #[serde(default = "default_true")]
    pub prefer_baked: bool,
}

fn default_chunk_size() -> f64 {
    64.0
}

/// Oracle abstraction for `SeedWorldGenNode.query_bearing_v7`.
pub trait ExteriorBearingOracle {
    fn sample_bearing(&self, x: f64, z: f64, hint_y: f64) -> BearingSample;
}

/// Verified flat plane oracle (useful for deterministic unit tests and engineered plazas).
pub struct FlatBearingOracle {
    pub elevation_y_m: f64,
}

impl ExteriorBearingOracle for FlatBearingOracle {
    fn sample_bearing(&self, _x: f64, _z: f64, _hint_y: f64) -> BearingSample {
        BearingSample::verified(self.elevation_y_m, "engineered_deck")
    }
}

/// Verified tilted plane oracle (`y = base_y + slope_x * x + slope_z * z`) for slope-rejection tests.
pub struct SlopedPlaneBearingOracle {
    pub base_y_m: f64,
    pub slope_x: f64,
    pub slope_z: f64,
}

impl ExteriorBearingOracle for SlopedPlaneBearingOracle {
    fn sample_bearing(&self, x: f64, z: f64, _hint_y: f64) -> BearingSample {
        BearingSample::verified(
            self.base_y_m + self.slope_x * x + self.slope_z * z,
            "relief_columns",
        )
    }
}

/// Pre-sampled map oracle populated from batched Godot `SeedWorldGenNode.query_bearing_v7` results.
pub struct MapBearingOracle {
    pub samples_by_probe_id: BTreeMap<String, BearingSample>,
}

fn normalize_2d(x: f64, z: f64) -> Option<(f64, f64)> {
    let len = (x * x + z * z).sqrt();
    if len <= 1e-6 || !len.is_finite() {
        return None;
    }
    Some((x / len, z / len))
}

fn angle_diff_rad(a: f64, b: f64) -> f64 {
    let mut d = (a - b) % std::f64::consts::TAU;
    if d > std::f64::consts::PI {
        d -= std::f64::consts::TAU;
    }
    if d < -std::f64::consts::PI {
        d += std::f64::consts::TAU;
    }
    d.abs()
}

struct ExteriorCtx<'a> {
    rules: &'a PropPlacementRules,
    index: &'a PropSurfaceIndex,
    district_id: String,
    prefer_baked: bool,
    exclusions: Vec<ExclusionVolume>,
    building_obbs: Vec<PlacedObb>,
    door_keepouts: Vec<([f64; 2], f64)>,
    street_segments: Vec<StreetSegmentInput>,
    spatial: SpatialHash2D,
    placements: Vec<PlacedProp>,
    rejected: Vec<RejectedPlacement>,
    next_id: u32,
}

impl<'a> ExteriorCtx<'a> {
    fn alloc_id(&mut self, tag: &str) -> String {
        let id = format!("{}:{}:{:04}", self.district_id, tag, self.next_id);
        self.next_id += 1;
        id
    }

    fn check_exclusions(&self, obb: &PlacedObb) -> Result<(), PlacementRejectReason> {
        for ex in &self.exclusions {
            if obb.overlaps_aabb_xz(ex.min_x, ex.max_x, ex.min_z, ex.max_z) {
                let kind_l = ex.kind.to_ascii_lowercase();
                if kind_l.contains("visual_corridor") {
                    if obb.y_max > ex.max_y {
                        return Err(PlacementRejectReason::ProtectedVolumeExcluded);
                    }
                } else if kind_l.contains("underpass") {
                    if obb.y_max > ex.min_y && obb.y_min < ex.max_y {
                        return Err(PlacementRejectReason::UnderpassExcluded);
                    }
                } else if obb.y_max > ex.min_y && obb.y_min < ex.max_y {
                    return Err(PlacementRejectReason::ProtectedVolumeExcluded);
                }
            }
        }
        Ok(())
    }

    fn violates_carriageway(&self, obb: &PlacedObb, min_clearance: f64) -> bool {
        for st in &self.street_segments {
            if st.pts.len() < 2 {
                continue;
            }
            let min_allowed = st.width_m * 0.5 + min_clearance;
            for w in st.pts.windows(2) {
                let a = w[0];
                let b = w[1];
                let dx = b[0] - a[0];
                let dz = b[2] - a[2];
                let len_sq = dx * dx + dz * dz;
                if len_sq <= 1e-9 {
                    continue;
                }
                let t = (((obb.cx - a[0]) * dx + (obb.cz - a[2]) * dz) / len_sq).clamp(0.0, 1.0);
                let px = a[0] + t * dx;
                let pz = a[2] + t * dz;
                let rx = obb.cx - px;
                let rz = obb.cz - pz;
                let dist_center = (rx * rx + rz * rz).sqrt();
                let prop_r = if dist_center > 1e-6 {
                    obb.projected_half_extent_xz(rx / dist_center, rz / dist_center)
                } else {
                    obb.hx.min(obb.hz)
                };
                if dist_center - prop_r < min_allowed - 0.05 {
                    return true;
                }
            }
        }
        false
    }

    fn try_commit(
        &mut self,
        prop: PlacedProp,
        check_doors: bool,
        check_carriageway: bool,
    ) -> Result<usize, PlacementRejectReason> {
        let obb = PlacedObb::from_placed_prop(&prop);

        self.check_exclusions(&obb)?;

        if check_doors {
            for &(dpos, rad) in &self.door_keepouts {
                if obb.overlaps_circle_xz(dpos[0], dpos[1], rad) {
                    return Err(PlacementRejectReason::ExteriorDoorKeepout);
                }
            }
        }

        if check_carriageway
            && !prop.is_flat_rug
            && self.violates_carriageway(&obb, self.rules.global_constraints.road_carriageway_clearance_m)
        {
            return Err(PlacementRejectReason::RoadCarriagewayViolation);
        }

        for b_obb in &self.building_obbs {
            if obbs_conflict(&obb, b_obb, 0.02) {
                return Err(PlacementRejectReason::ObbCollision);
            }
        }

        if self.spatial.has_conflict(&obb, 0.03) {
            return Err(PlacementRejectReason::ObbCollision);
        }

        self.spatial.insert(obb);
        let idx = self.placements.len();
        self.placements.push(prop);
        Ok(idx)
    }

    fn record_reject(
        &mut self,
        cand_id: String,
        entry_id: String,
        role: String,
        layer: PlacementLayer,
        reason: PlacementRejectReason,
        detail: impl Into<String>,
    ) {
        self.rejected.push(RejectedPlacement {
            candidate_id: cand_id,
            entry_id,
            role,
            layer,
            reason,
            detail: detail.into(),
        });
    }

    // -----------------------------------------------------------------------
    // Zone 1: Curb Rhythm (12-16m cadence, >= 0.80m carriageway clearance)
    // -----------------------------------------------------------------------
    fn solve_curb_rhythm(&mut self, streets: &[StreetSegmentInput], seed: u64) {
        let gc = &self.rules.global_constraints;
        let curb_rules = &self.rules.exterior_zones.curb_rhythm;
        let district_cfg = self.rules.resolve_curb_district_cfg(&self.district_id);

        let default_stride = {
            let dl = self.district_id.to_ascii_lowercase();
            if dl.contains("market") || dl.contains("guild") || dl.contains("harbor") {
                12.0
            } else if dl.contains("citadel") || dl.contains("outskirts") {
                16.0
            } else {
                14.0
            }
        };
        let stride = district_cfg
            .and_then(|v| v.get("stride_m").and_then(|n| n.as_f64()))
            .unwrap_or(default_stride)
            .clamp(curb_rules.stride_range_m[0], curb_rules.stride_range_m[1]);

        let empty_cfg = serde_json::Value::Null;
        let cfg_ref = district_cfg.unwrap_or(&empty_cfg);
        let lamp_role = self.rules.resolve_zone_role(
            cfg_ref,
            &["primary_lamp_role", "lamp_role"],
            &["curb_lamp_civic", "curb_lamp"],
        );
        let planter_role = self.rules.resolve_zone_role(
            cfg_ref,
            &["mid_bay_roles", "planter_role"],
            &["planter_accent", "curb_planter"],
        );
        let bench_role = self.rules.resolve_zone_role(
            cfg_ref,
            &["rest_beat_bench_role", "bench_role"],
            &["exterior_bench", "curb_bench"],
        );
        let drain_role = self.rules.resolve_zone_role(
            cfg_ref,
            &["gutter_drain_role", "drain_role"],
            &["storm_drain"],
        );

        let road_clearance = curb_rules
            .road_clearance_m
            .max(gc.road_carriageway_clearance_m)
            .max(0.80);

        for (st_idx, st) in streets.iter().enumerate() {
            let kind_l = st.kind.to_ascii_lowercase();
            if kind_l.contains("switchback_bridge")
                || (kind_l.contains("stair_street") && st.width_m < 4.5)
                || st.pts.len() < 2
            {
                continue;
            }
            let mut rng = DetRng::new(derive_child_seed(seed, &st.id, st_idx as u32));

            // Compute cumulative polyline arc lengths
            let mut cum = vec![0.0_f64];
            for w in st.pts.windows(2) {
                let d = ((w[1][0] - w[0][0]).powi(2) + (w[1][2] - w[0][2]).powi(2)).sqrt();
                cum.push(cum.last().copied().unwrap_or(0.0) + d);
            }
            let total_len = *cum.last().unwrap_or(&0.0);
            if total_len < 4.0 {
                continue;
            }

            let sample_poly = |s: f64| -> Option<([f64; 3], (f64, f64))> {
                let s_clamped = s.clamp(0.0, total_len);
                for i in 0..st.pts.len() - 1 {
                    if s_clamped <= cum[i + 1] + 1e-6 {
                        let seg_len = (cum[i + 1] - cum[i]).max(1e-6);
                        let t = ((s_clamped - cum[i]) / seg_len).clamp(0.0, 1.0);
                        let a = st.pts[i];
                        let b = st.pts[i + 1];
                        let pos = [
                            a[0] + (b[0] - a[0]) * t,
                            a[1] + (b[1] - a[1]) * t,
                            a[2] + (b[2] - a[2]) * t,
                        ];
                        let tang = normalize_2d(b[0] - a[0], b[2] - a[2])?;
                        return Some((pos, tang));
                    }
                }
                None
            };

            // Left (+1) and Right (-1) curbs phase-shifted by 0.5 * stride
            for &(side, phase) in &[(1.0_f64, 0.0_f64), (-1.0_f64, 0.5 * stride)] {
                let mut s = 2.0 + phase;
                let mut beat_idx = 0usize;
                while s <= total_len - 2.0 {
                    let beats = [
                        (0.0, &lamp_role, false),
                        (0.33 * stride, &planter_role, false),
                        (0.66 * stride, &bench_role, true),
                    ];
                    for &(offset_s, role, with_drain) in &beats {
                        let pos_s = s + offset_s;
                        if pos_s > total_len - 1.5 {
                            continue;
                        }
                        let Some((center, (tx, tz))) = sample_poly(pos_s) else {
                            continue;
                        };
                        // Outward perpendicular normal
                        let nx = -tz * side;
                        let nz = tx * side;
                        // Face inward toward road center (`-n`)
                        let yaw_to_road = (-nx).atan2(-nz);

                        let cands = self.rules.resolve_role_candidates(
                            role,
                            self.index,
                            self.prefer_baked,
                        );
                        let Some(entry_id) = rng.choose(&cands).cloned() else {
                            continue;
                        };
                        let meta = self.index.get_or_fallback(&entry_id);
                        let (_, hz) = meta.half_extents_xz();
                        let d_lat = st.width_m * 0.5 + hz + road_clearance;
                        let px = center[0] + nx * d_lat;
                        let pz = center[2] + nz * d_lat;
                        let py = center[1] + meta.floor_lift_y();

                        let pid = self.alloc_id("curb");
                        let prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid.clone(),
                            role: role.clone(),
                            layer: PlacementLayer::ExteriorCurb,
                            world_pos: [px, py, pz],
                            yaw_rad: yaw_to_road,
                            meta: &meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: None,
                            floor_id: None,
                            district_id: Some(self.district_id.clone()),
                            is_flat_rug: false,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 100 + beat_idx as u32,
                        });
                        if let Err(reason) = self.try_commit(prop, true, true) {
                            self.record_reject(
                                pid,
                                entry_id,
                                role.clone(),
                                PlacementLayer::ExteriorCurb,
                                reason,
                                "curb beat rejected",
                            );
                        } else if with_drain {
                            // Flush gutter storm drain tucked slightly forward along curb line
                            let drain_cands = self.rules.resolve_role_candidates(
                                &drain_role,
                                self.index,
                                self.prefer_baked,
                            );
                            if let Some(drain_id) = rng.choose(&drain_cands).cloned() {
                                let dmeta = self.index.get_or_fallback(&drain_id);
                                let dlat_drain = st.width_m * 0.5 + dmeta.half_extents_xz().1 + road_clearance;
                                let dpx = center[0] + nx * dlat_drain + tx * 0.95;
                                let dpz = center[2] + nz * dlat_drain + tz * 0.95;
                                let dpid = self.alloc_id("drain");
                                let drain_prop = PlacedProp::from_spec(PlacedPropSpec {
                                    placement_id: dpid,
                                    role: drain_role.clone(),
                                    layer: PlacementLayer::ExteriorCurb,
                                    world_pos: [dpx, center[1] + dmeta.floor_lift_y(), dpz],
                                    yaw_rad: yaw_to_road,
                                    meta: &dmeta,
                                    parent_placement_id: None,
                                    atomic_port_id: None,
                                    vignette_id: None,
                                    room_id: None,
                                    floor_id: None,
                                    district_id: Some(self.district_id.clone()),
                                    is_flat_rug: true,
                                    is_wall_decor: false,
                                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                                    priority_rank: 150 + beat_idx as u32,
                                });
                                let _ = self.try_commit(drain_prop, true, true);
                            }
                        }
                        beat_idx += 1;
                    }
                    s += stride;
                }
            }
        }
    }

    // -----------------------------------------------------------------------
    // Zone 2: Building Facade Alcoves (>= 1.50m exterior door keep-out)
    // -----------------------------------------------------------------------
    fn solve_facade_alcoves(&mut self, buildings: &[BuildingFacadeInput], seed: u64) {
        let gc = &self.rules.global_constraints;
        let facade_cfg = &self.rules.exterior_zones.facade_alcoves;
        let door_keepout = gc.exterior_door_keepout_radius_m.max(1.50);

        for (b_idx, bldg) in buildings.iter().enumerate() {
            let role_l = bldg.role.to_ascii_lowercase();
            let bldg_role_cfg = facade_cfg
                .get("roles")
                .and_then(|roles_map| {
                    roles_map.as_object().and_then(|obj| {
                        obj.get(&role_l)
                            .or_else(|| {
                                obj.iter()
                                    .find(|(k, _)| *k != "default" && role_l.contains(k.as_str()))
                                    .map(|(_, v)| v)
                            })
                            .or_else(|| obj.get("default"))
                    })
                })
                .unwrap_or(facade_cfg);
            let flank_role = self.rules.resolve_zone_role_at(
                bldg_role_cfg,
                &["door_flank_roles", "flank_role"],
                0,
                &["planter_accent", "curb_planter"],
            );
            let sign_role = self.rules.resolve_zone_role_at(
                bldg_role_cfg,
                &["door_flank_roles", "sign_role"],
                1,
                &["shop_signpost", "facade_sign"],
            );
            let awning_role = self.rules.resolve_zone_role(
                bldg_role_cfg,
                &["storefront_bay_roles", "awning_role"],
                &["market_awning", "facade_awning"],
            );
            let alley_role = self.rules.resolve_zone_role(
                bldg_role_cfg,
                &["side_alley_roles", "alley_role"],
                &["alley_rain_barrel_dry", "facade_alley"],
            );

            let mut rng = DetRng::new(derive_child_seed(seed, &bldg.building_id, b_idx as u32));
            let c = bldg.yaw_rad.cos();
            let s = bldg.yaw_rad.sin();
            let hx = bldg.half_extents_xz[0].max(1.0);
            let hz = bldg.half_extents_xz[1].max(1.0);

            let doors: Vec<ExteriorDoorInput> = if bldg.exterior_doors.is_empty() {
                vec![ExteriorDoorInput {
                    pos_xz: [
                        bldg.center_xz[0] + hz * s,
                        bldg.center_xz[1] + hz * c,
                    ],
                    width_m: 1.2,
                    outward_normal_xz: [s, c],
                }]
            } else {
                bldg.exterior_doors.clone()
            };

            // Door flank slots outside >= 1.50m keep-out radius
            for door in &doors {
                let Some((nx, nz)) = normalize_2d(door.outward_normal_xz[0], door.outward_normal_xz[1]) else {
                    continue;
                };
                // Right tangent along wall
                let tx = nz;
                let tz = -nx;
                let yaw_out = nx.atan2(nz);

                for &(side, role) in &[(-1.0_f64, &flank_role), (1.0_f64, &sign_role)] {
                    let cands =
                        self.rules
                            .resolve_role_candidates(role, self.index, self.prefer_baked);
                    let Some(entry_id) = rng.choose(&cands).cloned() else {
                        continue;
                    };
                    let meta = self.index.get_or_fallback(&entry_id);
                    let (mhx, mhz) = meta.half_extents_xz();
                    let lateral = (door.width_m * 0.5 + 0.95).max(door_keepout + mhx + 0.12);
                    let outward = mhz + 0.06;
                    let px = door.pos_xz[0] + tx * (side * lateral) + nx * outward;
                    let pz = door.pos_xz[1] + tz * (side * lateral) + nz * outward;

                    let pid = self.alloc_id("fac");
                    let prop = PlacedProp::from_spec(PlacedPropSpec {
                        placement_id: pid.clone(),
                        role: role.clone(),
                        layer: PlacementLayer::ExteriorFacade,
                        world_pos: [px, bldg.floor_y_m + meta.floor_lift_y(), pz],
                        yaw_rad: yaw_out,
                        meta: &meta,
                        parent_placement_id: None,
                        atomic_port_id: None,
                        vignette_id: None,
                        room_id: None,
                        floor_id: None,
                        district_id: Some(self.district_id.clone()),
                        is_flat_rug: false,
                        is_wall_decor: false,
                        small_prop_cutoff_m: gc.small_prop_max_extent_m,
                        priority_rank: 180 + b_idx as u32,
                    });
                    if let Err(reason) = self.try_commit(prop, true, true) {
                        self.record_reject(
                            pid,
                            entry_id,
                            role.clone(),
                            PlacementLayer::ExteriorFacade,
                            reason,
                            "facade flank rejected",
                        );
                    }
                }
            }

            // Commercial storefront awning / notice bay
            let role_l = bldg.role.to_ascii_lowercase();
            if role_l.contains("tavern")
                || role_l.contains("bakery")
                || role_l.contains("shop")
                || role_l.contains("market")
            {
                let cands =
                    self.rules
                        .resolve_role_candidates(&awning_role, self.index, self.prefer_baked);
                if let Some(entry_id) = rng.choose(&cands).cloned() {
                    let meta = self.index.get_or_fallback(&entry_id);
                    let (mhx, mhz) = meta.half_extents_xz();
                    let lx = (hx - mhx - 0.15).max(door_keepout + mhx + 0.10);
                    let lz = hz + mhz + 0.06;
                    let px = bldg.center_xz[0] + lx * c + lz * s;
                    let pz = bldg.center_xz[1] - lx * s + lz * c;
                    let pid = self.alloc_id("fac_com");
                    let prop = PlacedProp::from_spec(PlacedPropSpec {
                        placement_id: pid,
                        role: awning_role.clone(),
                        layer: PlacementLayer::ExteriorFacade,
                        world_pos: [px, bldg.floor_y_m + meta.floor_lift_y(), pz],
                        yaw_rad: bldg.yaw_rad,
                        meta: &meta,
                        parent_placement_id: None,
                        atomic_port_id: None,
                        vignette_id: None,
                        room_id: None,
                        floor_id: None,
                        district_id: Some(self.district_id.clone()),
                        is_flat_rug: false,
                        is_wall_decor: false,
                        small_prop_cutoff_m: gc.small_prop_max_extent_m,
                        priority_rank: 190 + b_idx as u32,
                    });
                    let _ = self.try_commit(prop, true, true);
                }
            }

            // Side-wall / service alley alcove (dry rainwater vat / crates / casks)
            let alley_cands =
                self.rules
                    .resolve_role_candidates(&alley_role, self.index, self.prefer_baked);
            if let Some(entry_id) = rng.choose(&alley_cands).cloned() {
                let meta = self.index.get_or_fallback(&entry_id);
                let (_, mhz) = meta.half_extents_xz();
                let lx = hx + mhz + 0.08;
                let lz = -hz * 0.35;
                let px = bldg.center_xz[0] + lx * c + lz * s;
                let pz = bldg.center_xz[1] - lx * s + lz * c;
                let side_yaw = bldg.yaw_rad + std::f64::consts::FRAC_PI_2;
                let pid = self.alloc_id("fac_ally");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: alley_role.clone(),
                    layer: PlacementLayer::ExteriorFacade,
                    world_pos: [px, bldg.floor_y_m + meta.floor_lift_y(), pz],
                    yaw_rad: side_yaw,
                    meta: &meta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: None,
                    room_id: None,
                    floor_id: None,
                    district_id: Some(self.district_id.clone()),
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 200 + b_idx as u32,
                });
                let _ = self.try_commit(prop, true, true);
            }
        }
    }

    // -----------------------------------------------------------------------
    // Zone 3: Concentric Plaza & Market Zoning
    // -----------------------------------------------------------------------
    fn solve_plazas(&mut self, plazas: &[PlazaZoneInput], seed: u64) {
        let gc = &self.rules.global_constraints;
        let pcfg = &self.rules.exterior_zones.plaza_market;
        let center_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone0_centerpiece.role", "centerpiece_role"],
            &["plaza_centerpiece_dry", "plaza_centerpiece"],
        );
        let bench_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone1_promenade.bench_role", "promenade_bench_role"],
            &["exterior_bench", "curb_bench"],
        );
        let planter_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone1_promenade.planter_role", "promenade_planter_role"],
            &["plaza_planter", "curb_planter"],
        );
        let stall_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone2_market_ring.stall_role", "stall_role"],
            &["market_stall"],
        );
        let cafe_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone2_market_ring.cafe_pocket_role", "cafe_role"],
            &["exterior_cafe_set", "cafe_table_set"],
        );
        let board_role = self.rules.resolve_zone_role(
            pcfg,
            &["zone2_market_ring.portal_landmark_roles", "portal_board_role"],
            &["plaza_notice_board", "bounty_board"],
        );

        for (p_idx, plaza) in plazas.iter().enumerate() {
            let mut rng = DetRng::new(derive_child_seed(seed, &plaza.plaza_id, p_idx as u32));
            let cx = plaza.center_xz[0];
            let cz = plaza.center_xz[1];
            let py = plaza.elevation_y_m;

            // Zone 0 (r <= 4.0m): Focal dry civic centerpiece
            let c_cands =
                self.rules
                    .resolve_role_candidates(&center_role, self.index, self.prefer_baked);
            if let Some(entry_id) = rng.choose(&c_cands).cloned() {
                let meta = self.index.get_or_fallback(&entry_id);
                let pid = self.alloc_id("plz_z0");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: center_role.clone(),
                    layer: PlacementLayer::ExteriorPlaza,
                    world_pos: [cx, py + meta.floor_lift_y(), cz],
                    yaw_rad: 0.0,
                    meta: &meta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: None,
                    room_id: None,
                    floor_id: None,
                    district_id: Some(self.district_id.clone()),
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 50,
                });
                let _ = self.try_commit(prop, true, false);
            }

            // Zone 1 (4.0m < r <= 9.0m): Clear promenade ring + 4 cardinal benches & planters at r = 8.2m
            if plaza.radius_m >= 9.0 {
                let ring_r = 8.2_f64.min(plaza.radius_m - 0.8);
                let avenue_half_ang = (1.8 / ring_r).atan();
                for k in 0..4 {
                    let ang = (k as f64) * std::f64::consts::FRAC_PI_2 + std::f64::consts::FRAC_PI_4;
                    if plaza
                        .incoming_street_angles_rad
                        .iter()
                        .any(|&a| angle_diff_rad(ang, a) < avenue_half_ang)
                    {
                        continue;
                    }
                    let bx = cx + ring_r * ang.sin();
                    let bz = cz + ring_r * ang.cos();
                    // Face inward toward plaza centerpiece
                    let yaw_in = (cx - bx).atan2(cz - bz);

                    let b_cands = self.rules.resolve_role_candidates(
                        &bench_role,
                        self.index,
                        self.prefer_baked,
                    );
                    if let Some(entry_id) = rng.choose(&b_cands).cloned() {
                        let meta = self.index.get_or_fallback(&entry_id);
                        let pid = self.alloc_id("plz_z1b");
                        let prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid,
                            role: bench_role.clone(),
                            layer: PlacementLayer::ExteriorPlaza,
                            world_pos: [bx, py + meta.floor_lift_y(), bz],
                            yaw_rad: yaw_in,
                            meta: &meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: None,
                            floor_id: None,
                            district_id: Some(self.district_id.clone()),
                            is_flat_rug: false,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 90 + k as u32,
                        });
                        let _ = self.try_commit(prop, true, false);
                    }

                    // Companion stepped planter offset along ring tangent
                    let p_ang = ang + (1.25 / ring_r);
                    let plx = cx + ring_r * p_ang.sin();
                    let plz = cz + ring_r * p_ang.cos();
                    let p_cands = self.rules.resolve_role_candidates(
                        &planter_role,
                        self.index,
                        self.prefer_baked,
                    );
                    if let Some(entry_id) = rng.choose(&p_cands).cloned() {
                        let meta = self.index.get_or_fallback(&entry_id);
                        let pid = self.alloc_id("plz_z1p");
                        let prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid,
                            role: planter_role.clone(),
                            layer: PlacementLayer::ExteriorPlaza,
                            world_pos: [plx, py + meta.floor_lift_y(), plz],
                            yaw_rad: (cx - plx).atan2(cz - plz),
                            meta: &meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: None,
                            floor_id: None,
                            district_id: Some(self.district_id.clone()),
                            is_flat_rug: false,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 110 + k as u32,
                        });
                        let _ = self.try_commit(prop, true, false);
                    }
                }
            }

            // Zone 2 (9.0m < r <= 18.0m): Radial market stall arcs separated by >= 3.2m entrance avenues
            if plaza.radius_m >= 12.0 {
                let stall_r = 12.5_f64.min(plaza.radius_m - 1.5).max(10.2);
                let avenue_half_ang = (1.8 / stall_r).atan(); // >= 3.6m clear entrance avenue (> 3.2m!)
                let stall_arc_step = (3.0 / stall_r).max(0.22);
                let stall_slots = ((std::f64::consts::TAU / stall_arc_step).floor() as usize).clamp(4, 16);

                let stall_profile_key = pcfg
                    .pointer("/zone2_market_ring/stall_surface_clutter_profile")
                    .and_then(|v| v.as_str())
                    .unwrap_or("market_stall_goods");
                let clutter_profile = self
                    .rules
                    .surface_clutter_profiles
                    .get(stall_profile_key)
                    .or_else(|| self.rules.surface_clutter_profiles.get("tavern_feast_table"))
                    .or_else(|| self.rules.surface_clutter_profiles.values().next())
                    .cloned();

                for s_idx in 0..stall_slots {
                    let ang = (s_idx as f64) * std::f64::consts::TAU / (stall_slots as f64);
                    if plaza
                        .incoming_street_angles_rad
                        .iter()
                        .any(|&a| angle_diff_rad(ang, a) < avenue_half_ang)
                    {
                        continue;
                    }
                    let sx = cx + stall_r * ang.sin();
                    let sz = cz + stall_r * ang.cos();
                    let yaw_in = (cx - sx).atan2(cz - sz);

                    let is_cafe = plaza
                        .tavern_bakery_angles_rad
                        .iter()
                        .any(|&a| angle_diff_rad(ang, a) < 0.30);
                    let role = if is_cafe { &cafe_role } else { &stall_role };
                    let cands =
                        self.rules
                            .resolve_role_candidates(role, self.index, self.prefer_baked);
                    let Some(entry_id) = rng.choose(&cands).cloned() else {
                        continue;
                    };
                    let meta = self.index.get_or_fallback(&entry_id);
                    let pid = self.alloc_id("plz_z2");
                    let prop = PlacedProp::from_spec(PlacedPropSpec {
                        placement_id: pid.clone(),
                        role: role.clone(),
                        layer: PlacementLayer::ExteriorPlaza,
                        world_pos: [sx, py + meta.floor_lift_y(), sz],
                        yaw_rad: yaw_in,
                        meta: &meta,
                        parent_placement_id: None,
                        atomic_port_id: None,
                        vignette_id: None,
                        room_id: None,
                        floor_id: None,
                        district_id: Some(self.district_id.clone()),
                        is_flat_rug: false,
                        is_wall_decor: false,
                        small_prop_cutoff_m: gc.small_prop_max_extent_m,
                        priority_rank: 120 + s_idx as u32,
                    });
                    if let Ok(committed_idx) = self.try_commit(prop, true, false) {
                        // Run Layer 3 Surface Packing on every market stall's atomicSpec ports!
                        if let Some(ref prof) = clutter_profile {
                            let parent = self.placements[committed_idx].clone();
                            let stall_seed = derive_child_seed(seed, &parent.placement_id, s_idx as u32);
                            let (children, rejs) = pack_surface_clutter(
                                &parent,
                                &meta,
                                prof,
                                self.rules,
                                self.index,
                                py + 4.0,
                                stall_seed,
                                self.prefer_baked,
                                300 + (s_idx as u32) * 10,
                            );
                            for ch in children {
                                self.spatial.insert(PlacedObb::from_placed_prop(&ch));
                                self.placements.push(ch);
                            }
                            self.rejected.extend(rejs);
                        }
                    }
                }

                // Portal guild bounty board beside main entrance avenue
                if let Some(&main_ang) = plaza.incoming_street_angles_rad.first() {
                    let b_ang = main_ang + (2.6 / stall_r);
                    let bx = cx + stall_r * b_ang.sin();
                    let bz = cz + stall_r * b_ang.cos();
                    let b_cands = self.rules.resolve_role_candidates(
                        &board_role,
                        self.index,
                        self.prefer_baked,
                    );
                    if let Some(entry_id) = rng.choose(&b_cands).cloned() {
                        let meta = self.index.get_or_fallback(&entry_id);
                        let pid = self.alloc_id("plz_brd");
                        let prop = PlacedProp::from_spec(PlacedPropSpec {
                            placement_id: pid,
                            role: board_role.clone(),
                            layer: PlacementLayer::ExteriorPlaza,
                            world_pos: [bx, py + meta.floor_lift_y(), bz],
                            yaw_rad: (cx - bx).atan2(cz - bz),
                            meta: &meta,
                            parent_placement_id: None,
                            atomic_port_id: None,
                            vignette_id: None,
                            room_id: None,
                            floor_id: None,
                            district_id: Some(self.district_id.clone()),
                            is_flat_rug: false,
                            is_wall_decor: false,
                            small_prop_cutoff_m: gc.small_prop_max_extent_m,
                            priority_rank: 140,
                        });
                        let _ = self.try_commit(prop, true, false);
                    }
                }
            }
        }
    }

    // -----------------------------------------------------------------------
    // Zone 4: Harbor, Quay & Industrial Zones (>= water_level + 0.35m, 3.0m haul lane)
    // -----------------------------------------------------------------------
    fn solve_harbor_piers(&mut self, piers: &[HarborPierInput], seed: u64) {
        let gc = &self.rules.global_constraints;
        let hcfg = &self.rules.exterior_zones.harbor_industrial;
        let bollard_role = self.rules.resolve_zone_role(
            hcfg,
            &["pier_edge_band.bollard_role", "bollard_role"],
            &["harbor_bollard"],
        );
        let rope_role = self.rules.resolve_zone_role(
            hcfg,
            &["pier_edge_band.paired_rope_role", "rope_role"],
            &["harbor_rope", "rope_coil"],
        );
        let lamp_role = self.rules.resolve_zone_role(
            hcfg,
            &["pier_edge_band.lamp_role", "lamp_role"],
            &["harbor_lamp"],
        );
        let hoist_role = self.rules.resolve_zone_role(
            hcfg,
            &["cargo_staging_bay.crane_role", "hoist_role"],
            &["harbor_crane", "harbor_hoist"],
        );
        let cargo_role = self.rules.resolve_zone_role(
            hcfg,
            &["cargo_staging_bay.cargo_roles", "cargo_role"],
            &["harbor_cargo_stack", "harbor_cargo"],
        );

        for (p_idx, pier) in piers.iter().enumerate() {
            if pier.deck_y_m < pier.water_level_y_m + HARBOR_WATER_SAFETY_MARGIN_M - 1e-6 {
                self.record_reject(
                    pier.pier_id.clone(),
                    String::new(),
                    "harbor_pier".into(),
                    PlacementLayer::ExteriorHarbor,
                    PlacementRejectReason::WaterSafetyLevelViolation,
                    format!(
                        "deck_y {:.2}m below safe water elevation {:.2}m + 0.35m",
                        pier.deck_y_m, pier.water_level_y_m
                    ),
                );
                continue;
            }

            let dx = pier.edge_end_xz[0] - pier.edge_start_xz[0];
            let dz = pier.edge_end_xz[1] - pier.edge_start_xz[1];
            let len = (dx * dx + dz * dz).sqrt();
            let Some((tx, tz)) = normalize_2d(dx, dz) else {
                continue;
            };
            let Some((nx, nz)) = normalize_2d(pier.inland_normal_xz[0], pier.inland_normal_xz[1]) else {
                continue;
            };
            let yaw_to_water = (-nx).atan2(-nz);
            let mut rng = DetRng::new(derive_child_seed(seed, &pier.pier_id, p_idx as u32));

            // Band 1: Pier edge (0.85m inland, 6-10m cadence): bollard + paired rope coil + windproof lamp
            let stride = 8.0_f64;
            let mut s = 1.5_f64;
            let mut b_idx = 0usize;
            while s <= len - 1.5 {
                let bx = pier.edge_start_xz[0] + tx * s + nx * 0.85;
                let bz = pier.edge_start_xz[1] + tz * s + nz * 0.85;
                let b_cands = self.rules.resolve_role_candidates(
                    &bollard_role,
                    self.index,
                    self.prefer_baked,
                );
                if let Some(entry_id) = rng.choose(&b_cands).cloned() {
                    let meta = self.index.get_or_fallback(&entry_id);
                    let pid = self.alloc_id("hrb_bol");
                    let prop = PlacedProp::from_spec(PlacedPropSpec {
                        placement_id: pid,
                        role: bollard_role.clone(),
                        layer: PlacementLayer::ExteriorHarbor,
                        world_pos: [bx, pier.deck_y_m + meta.floor_lift_y(), bz],
                        yaw_rad: yaw_to_water,
                        meta: &meta,
                        parent_placement_id: None,
                        atomic_port_id: None,
                        vignette_id: None,
                        room_id: None,
                        floor_id: None,
                        district_id: Some(self.district_id.clone()),
                        is_flat_rug: false,
                        is_wall_decor: false,
                        small_prop_cutoff_m: gc.small_prop_max_extent_m,
                        priority_rank: 100 + b_idx as u32,
                    });
                    if self.try_commit(prop, true, false).is_ok() {
                        // Paired rope coil at +0.65m tangent offset
                        let r_cands = self.rules.resolve_role_candidates(
                            &rope_role,
                            self.index,
                            self.prefer_baked,
                        );
                        if let Some(rope_id) = rng.choose(&r_cands).cloned() {
                            let rmeta = self.index.get_or_fallback(&rope_id);
                            let rpid = self.alloc_id("hrb_rop");
                            let rprop = PlacedProp::from_spec(PlacedPropSpec {
                                placement_id: rpid,
                                role: rope_role.clone(),
                                layer: PlacementLayer::ExteriorHarbor,
                                world_pos: [
                                    bx + tx * 0.65,
                                    pier.deck_y_m + rmeta.floor_lift_y(),
                                    bz + tz * 0.65,
                                ],
                                yaw_rad: yaw_to_water + rng.range_f64(-0.5, 0.5),
                                meta: &rmeta,
                                parent_placement_id: None,
                                atomic_port_id: None,
                                vignette_id: None,
                                room_id: None,
                                floor_id: None,
                                district_id: Some(self.district_id.clone()),
                                is_flat_rug: false,
                                is_wall_decor: false,
                                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                                priority_rank: 240 + b_idx as u32,
                            });
                            let _ = self.try_commit(rprop, true, false);
                        }
                        // Windproof harbor lamp every 2nd bollard
                        if b_idx % 2 == 0 {
                            let l_cands = self.rules.resolve_role_candidates(
                                &lamp_role,
                                self.index,
                                self.prefer_baked,
                            );
                            if let Some(lamp_id) = rng.choose(&l_cands).cloned() {
                                let lmeta = self.index.get_or_fallback(&lamp_id);
                                let lpid = self.alloc_id("hrb_lmp");
                                let lprop = PlacedProp::from_spec(PlacedPropSpec {
                                    placement_id: lpid,
                                    role: lamp_role.clone(),
                                    layer: PlacementLayer::ExteriorHarbor,
                                    world_pos: [
                                        bx - tx * 0.75,
                                        pier.deck_y_m + lmeta.floor_lift_y(),
                                        bz - tz * 0.75,
                                    ],
                                    yaw_rad: yaw_to_water,
                                    meta: &lmeta,
                                    parent_placement_id: None,
                                    atomic_port_id: None,
                                    vignette_id: None,
                                    room_id: None,
                                    floor_id: None,
                                    district_id: Some(self.district_id.clone()),
                                    is_flat_rug: false,
                                    is_wall_decor: false,
                                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                                    priority_rank: 120 + b_idx as u32,
                                });
                                let _ = self.try_commit(lprop, true, false);
                            }
                        }
                    }
                }
                s += stride;
                b_idx += 1;
            }

            // Band 2 (1.8m .. 4.8m inland): STRICT 3.0m CLEAR HAUL LANE (0 placements!)

            // Band 3 (>= 5.0m inland): Cargo & Industrial Staging Bays
            if pier.deck_depth_m >= HARBOR_HAUL_LANE_END_M + 1.2 {
                let stage_depth = (HARBOR_HAUL_LANE_END_M + 1.15).min(pier.deck_depth_m - 0.8);
                // Central dockside jib hoist perpendicular to quay
                if len >= 6.0 {
                    let h_cands = self.rules.resolve_role_candidates(
                        &hoist_role,
                        self.index,
                        self.prefer_baked,
                    );
                    if let Some(entry_id) = rng.choose(&h_cands).cloned() {
                        let meta = self.index.get_or_fallback(&entry_id);
                        let min_inland = HARBOR_HAUL_LANE_END_M + meta.half_extents_xz().1 + 0.15;
                        if min_inland <= pier.deck_depth_m - 0.5 {
                            let d_in = stage_depth.max(min_inland);
                            let hx = pier.edge_start_xz[0] + tx * (len * 0.5) + nx * d_in;
                            let hz = pier.edge_start_xz[1] + tz * (len * 0.5) + nz * d_in;
                            let pid = self.alloc_id("hrb_hst");
                            let prop = PlacedProp::from_spec(PlacedPropSpec {
                                placement_id: pid,
                                role: hoist_role.clone(),
                                layer: PlacementLayer::ExteriorHarbor,
                                world_pos: [hx, pier.deck_y_m + meta.floor_lift_y(), hz],
                                yaw_rad: yaw_to_water,
                                meta: &meta,
                                parent_placement_id: None,
                                atomic_port_id: None,
                                vignette_id: None,
                                room_id: None,
                                floor_id: None,
                                district_id: Some(self.district_id.clone()),
                                is_flat_rug: false,
                                is_wall_decor: false,
                                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                                priority_rank: 95,
                            });
                            let _ = self.try_commit(prop, true, false);
                        }
                    }
                }

                // Flanking cargo stacks & carts strictly behind haul lane
                let mut cs = 2.2_f64;
                let mut c_idx = 0usize;
                while cs <= len - 2.2 {
                    let c_cands = self.rules.resolve_role_candidates(
                        &cargo_role,
                        self.index,
                        self.prefer_baked,
                    );
                    if let Some(entry_id) = rng.choose(&c_cands).cloned() {
                        let meta = self.index.get_or_fallback(&entry_id);
                        let min_inland = HARBOR_HAUL_LANE_END_M + meta.half_extents_xz().1 + 0.15;
                        if min_inland <= pier.deck_depth_m - 0.4 {
                            let d_in = stage_depth.max(min_inland);
                            let px = pier.edge_start_xz[0] + tx * cs + nx * d_in;
                            let pz = pier.edge_start_xz[1] + tz * cs + nz * d_in;
                            let pid = self.alloc_id("hrb_crg");
                            let prop = PlacedProp::from_spec(PlacedPropSpec {
                                placement_id: pid,
                                role: cargo_role.clone(),
                                layer: PlacementLayer::ExteriorHarbor,
                                world_pos: [px, pier.deck_y_m + meta.floor_lift_y(), pz],
                                yaw_rad: yaw_to_water + rng.range_f64(-0.18, 0.18),
                                meta: &meta,
                                parent_placement_id: None,
                                atomic_port_id: None,
                                vignette_id: None,
                                room_id: None,
                                floor_id: None,
                                district_id: Some(self.district_id.clone()),
                                is_flat_rug: false,
                                is_wall_decor: false,
                                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                                priority_rank: 160 + c_idx as u32,
                            });
                            let _ = self.try_commit(prop, true, false);
                        }
                    }
                    cs += 3.2;
                    c_idx += 1;
                }
            }
        }
    }
}

/// Build the 5-point (`center` + 4 OBB corners at `0.85 * half_extents`) bearing probe batch
/// ready to pass directly into `SeedWorldGenNode.query_bearing_v7(probes)`.
pub fn build_bearing_probe_batch(
    placements: &[PlacedProp],
    _index: &PropSurfaceIndex,
) -> Vec<BearingProbeRequest> {
    let mut probes = Vec::new();
    for p in placements {
        if p.layer == PlacementLayer::Layer3SurfaceClutter {
            continue;
        }
        let obb = PlacedObb::from_placed_prop(p);
        let corners = obb.scaled_corners_xz(0.85);
        let pts = [
            (0u8, obb.cx, obb.cz),
            (1u8, corners[0].x, corners[0].z),
            (2u8, corners[1].x, corners[1].z),
            (3u8, corners[2].x, corners[2].z),
            (4u8, corners[3].x, corners[3].z),
        ];
        for (idx, x, z) in pts {
            probes.push(BearingProbeRequest {
                probe_id: format!("{}#p{}", p.placement_id, idx),
                placement_id: p.placement_id.clone(),
                point_index: idx,
                x,
                z,
                hint_y: p.pos_m[1],
            });
        }
    }
    probes
}

fn max_slope_delta_for_prop(prop: &PlacedProp, rules: &PropPlacementRules) -> f64 {
    let gc = &rules.global_constraints;
    let role_l = prop.role.to_ascii_lowercase();
    if prop.layer == PlacementLayer::ExteriorWilderness
        || role_l.contains("lamp")
        || role_l.contains("bollard")
        || role_l.contains("cargo")
        || role_l.contains("alley")
        || role_l.contains("cairn")
        || role_l.contains("boulder")
        || role_l.contains("forage")
        || role_l.contains("rope")
    {
        gc.max_slope_delta_rustic_m
    } else {
        gc.max_slope_delta_formal_m
    }
}

/// Ground & slope-verify all exterior placements against a 5-point `ExteriorBearingOracle`.
/// Enforces:
/// - `authoritative_verified == true` on all 5 points (rejects `Visual` / `MacroFallback`)
/// - `max_corner_y - min_corner_y <= max_slope_delta_m`
/// - `world_y = min_corner_y - bounds.min.y` (zero floating corners!)
pub fn apply_bearing_oracle(
    result: &mut ExteriorLayoutResult,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    oracle: &dyn ExteriorBearingOracle,
) {
    let probes = build_bearing_probe_batch(&result.placements, index);
    let mut map = BTreeMap::new();
    for pr in &probes {
        let sample = oracle.sample_bearing(pr.x, pr.z, pr.hint_y);
        map.insert(pr.probe_id.clone(), sample);
    }
    apply_bearing_sample_map(result, rules, index, &map);
}

/// Apply pre-fetched batched `SeedWorldGenNode.query_bearing_v7` results keyed by `probe_id`.
pub fn apply_bearing_sample_map(
    result: &mut ExteriorLayoutResult,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    samples_by_probe_id: &BTreeMap<String, BearingSample>,
) {
    let mut rejected_parents: BTreeSet<String> = BTreeSet::new();
    let mut parent_y_deltas: BTreeMap<String, f64> = BTreeMap::new();
    let mut kept: Vec<PlacedProp> = Vec::with_capacity(result.placements.len());

    // Pass 1: Verify and snap all non-Layer-3 exterior props
    for mut p in result.placements.drain(..) {
        if p.layer == PlacementLayer::Layer3SurfaceClutter {
            kept.push(p);
            continue;
        }
        let mut ys = [0.0_f64; 5];
        let mut all_valid = true;
        for (i, slot) in ys.iter_mut().enumerate() {
            let key = format!("{}#p{}", p.placement_id, i);
            match samples_by_probe_id.get(&key) {
                Some(s) if s.is_valid_authoritative() => *slot = s.y_m,
                _ => {
                    all_valid = false;
                    break;
                }
            }
        }
        if !all_valid {
            rejected_parents.insert(p.placement_id.clone());
            result.rejected.push(RejectedPlacement {
                candidate_id: p.placement_id,
                entry_id: p.entry_id,
                role: p.role,
                layer: p.layer,
                reason: PlacementRejectReason::UnverifiedBearing,
                detail: "one or more 5-point bearing probes lacked authoritative_verified".into(),
            });
            continue;
        }

        let min_y = ys.iter().copied().fold(f64::INFINITY, f64::min);
        let max_y = ys.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let slope_delta = max_y - min_y;
        let max_allowed = max_slope_delta_for_prop(&p, rules);
        if slope_delta > max_allowed + 1e-6 {
            rejected_parents.insert(p.placement_id.clone());
            result.rejected.push(RejectedPlacement {
                candidate_id: p.placement_id,
                entry_id: p.entry_id,
                role: p.role,
                layer: p.layer,
                reason: PlacementRejectReason::SlopeExceeded,
                detail: format!(
                    "5-corner slope delta {:.3}m exceeds max {:.3}m",
                    slope_delta, max_allowed
                ),
            });
            continue;
        }

        let meta = index.get_or_fallback(&p.entry_id);
        let old_y = p.pos_m[1];
        let target_y = min_y + meta.floor_lift_y();
        p.set_world_y_quantized(target_y);
        let delta_y = p.pos_m[1] - old_y;
        parent_y_deltas.insert(p.placement_id.clone(), delta_y);
        kept.push(p);
    }

    // Pass 2: Cascade parent Y snap (or rejection) to Layer 3 stall tabletop items
    let mut final_placements = Vec::with_capacity(kept.len());
    for mut p in kept {
        if p.layer == PlacementLayer::Layer3SurfaceClutter {
            if let Some(ref pid) = p.parent_placement_id {
                if rejected_parents.contains(pid) {
                    continue;
                }
                if let Some(&dy) = parent_y_deltas.get(pid) {
                    p.set_world_y_quantized(p.pos_m[1] + dy);
                }
            }
        }
        final_placements.push(p);
    }

    result.placements = final_placements;
    result.bearing_probe_points = build_bearing_probe_batch(&result.placements, index);
    result.layout_digest_sha256 = LayoutDigest::compute_sha256(&result.placements);
    result.invariants = verify_exterior_invariants(&result.placements, &[], &[], &[], rules);
}

/// Solve exterior urban district zones: Curb Rhythm, Facade Alcoves, Plazas/Markets, and Harbor Piers.
pub fn solve_exterior_district(
    req: &ExteriorDistrictRequest,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    bearing_oracle: Option<&dyn ExteriorBearingOracle>,
) -> ExteriorLayoutResult {
    let seed_chunk = derive_chunk_seed(
        req.world_seed,
        req.site_revision,
        &req.district_id,
        req.chunk_x,
        req.chunk_z,
    );

    // Canonicalize & sort all input collections for strict order invariance
    let mut streets = req.streets.clone();
    streets.sort_by(|a, b| a.id.cmp(&b.id));
    let mut buildings = req.buildings.clone();
    buildings.sort_by(|a, b| a.building_id.cmp(&b.building_id));
    let mut plazas = req.plazas.clone();
    plazas.sort_by(|a, b| a.plaza_id.cmp(&b.plaza_id));
    let mut piers = req.harbor_piers.clone();
    piers.sort_by(|a, b| a.pier_id.cmp(&b.pier_id));
    let mut exclusions = req.exclusions.clone();
    exclusions.sort_by(|a, b| a.id.cmp(&b.id));

    let door_keepout_r = rules.global_constraints.exterior_door_keepout_radius_m.max(1.50);
    let mut building_obbs = Vec::with_capacity(buildings.len());
    let mut door_keepouts = Vec::new();

    for b in &buildings {
        building_obbs.push(PlacedObb::from_transform_and_bounds(
            format!("bldg:{}", b.building_id),
            [b.center_xz[0], b.floor_y_m, b.center_xz[1]],
            b.yaw_rad,
            [-b.half_extents_xz[0], 0.0, -b.half_extents_xz[1]],
            [b.half_extents_xz[0], 8.0, b.half_extents_xz[1]],
            PlacementLayer::ExteriorFacade,
            None,
            false,
            false,
            true,
        ));
        if b.exterior_doors.is_empty() {
            let s = b.yaw_rad.sin();
            let c = b.yaw_rad.cos();
            let hz = b.half_extents_xz[1];
            door_keepouts.push((
                [b.center_xz[0] + hz * s, b.center_xz[1] + hz * c],
                door_keepout_r,
            ));
        } else {
            for d in &b.exterior_doors {
                door_keepouts.push((d.pos_xz, door_keepout_r.max(d.width_m * 0.95)));
            }
        }
    }

    let mut ctx = ExteriorCtx {
        rules,
        index,
        district_id: req.district_id.clone(),
        prefer_baked: req.prefer_baked,
        exclusions,
        building_obbs,
        door_keepouts,
        street_segments: streets.clone(),
        spatial: SpatialHash2D::with_default_cell_size(),
        placements: Vec::new(),
        rejected: Vec::new(),
        next_id: 0,
    };

    ctx.solve_plazas(&plazas, derive_child_seed(seed_chunk, "plaza", 0));
    ctx.solve_harbor_piers(&piers, derive_child_seed(seed_chunk, "harbor", 0));
    ctx.solve_facade_alcoves(&buildings, derive_child_seed(seed_chunk, "facade", 0));
    ctx.solve_curb_rhythm(&streets, derive_child_seed(seed_chunk, "curb", 0));

    let probes = build_bearing_probe_batch(&ctx.placements, index);
    let digest = LayoutDigest::compute_sha256(&ctx.placements);
    let invariants = verify_exterior_invariants(
        &ctx.placements,
        &streets,
        &ctx.door_keepouts,
        &piers,
        rules,
    );

    let mut result = ExteriorLayoutResult {
        district_id: req.district_id.clone(),
        chunk_x: req.chunk_x,
        chunk_z: req.chunk_z,
        seed_chunk,
        placements: ctx.placements,
        rejected: ctx.rejected,
        bearing_probe_points: probes,
        layout_digest_sha256: digest,
        invariants,
    };

    if let Some(oracle) = bearing_oracle {
        apply_bearing_oracle(&mut result, rules, index, oracle);
        result.invariants = verify_exterior_invariants(
            &result.placements,
            &streets,
            &ctx.door_keepouts,
            &piers,
            rules,
        );
    }

    result
}

/// Biome families supported by Zone 5 wilderness placement (`solve_wilderness_chunk`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WildernessBiomeFamily {
    TemperateMeadow,
    ForestEmerald,
    CoastalHarbor,
    AlpineFrost,
    VolcanicCinder,
    AridSteppe,
    MarshMistfen,
    SubterraneanDeepwell,
}

impl WildernessBiomeFamily {
    pub const ALL: [Self; 8] = [
        Self::TemperateMeadow,
        Self::ForestEmerald,
        Self::CoastalHarbor,
        Self::AlpineFrost,
        Self::VolcanicCinder,
        Self::AridSteppe,
        Self::MarshMistfen,
        Self::SubterraneanDeepwell,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            Self::TemperateMeadow => "temperate_meadow",
            Self::ForestEmerald => "forest_emerald",
            Self::CoastalHarbor => "coastal_harbor",
            Self::AlpineFrost => "alpine_frost",
            Self::VolcanicCinder => "volcanic_cinder",
            Self::AridSteppe => "arid_steppe",
            Self::MarshMistfen => "marsh_mistfen",
            Self::SubterraneanDeepwell => "subterranean_deepwell",
        }
    }
}

/// Classify a free-form `WildernessChunkRequest.biome` string into a canonical wilderness biome family.
pub fn classify_wilderness_biome(biome: &str) -> WildernessBiomeFamily {
    let b = biome.trim().to_ascii_lowercase();
    if b.is_empty() {
        return WildernessBiomeFamily::TemperateMeadow;
    }
    let has_any = |needles: &[&str]| needles.iter().any(|n| b.contains(n));

    if has_any(&[
        "subterranean",
        "deepwell",
        "cavern",
        "cave",
        "underdark",
        "underground",
        "grotto",
        "karst",
        "sinkhole",
        "mine",
        "tunnel",
        "crypt",
        "chasm",
    ]) {
        WildernessBiomeFamily::SubterraneanDeepwell
    } else if has_any(&[
        "volcan",
        "cinder",
        "lava",
        "caldera",
        "magma",
        "obsidian",
        "basalt",
        "slag",
        "ash",
        "ember",
        "scoria",
        "sulfur",
        "geothermal",
        "pyro",
    ]) {
        WildernessBiomeFamily::VolcanicCinder
    } else if has_any(&[
        "marsh",
        "mistfen",
        "swamp",
        "bog",
        "fen",
        "wetland",
        "mire",
        "peat",
        "bayou",
        "morass",
        "moor",
        "floodplain",
    ]) {
        WildernessBiomeFamily::MarshMistfen
    } else if has_any(&[
        "coast",
        "harbor",
        "harbour",
        "shore",
        "beach",
        "cove",
        "estuary",
        "island",
        "archipelago",
        "littoral",
        "quay",
        "bay",
        "sea",
    ]) {
        WildernessBiomeFamily::CoastalHarbor
    } else if has_any(&[
        "alpine",
        "frost",
        "glacier",
        "tundra",
        "snow",
        "ice",
        "peak",
        "summit",
        "mountain",
        "crag",
        "ridge",
        "winter",
        "ironthorn",
    ]) {
        WildernessBiomeFamily::AlpineFrost
    } else if has_any(&[
        "arid",
        "steppe",
        "desert",
        "dune",
        "badland",
        "canyon",
        "mesa",
        "redrock",
        "savanna",
        "scrub",
        "wasteland",
        "barren",
        "sand",
    ]) {
        WildernessBiomeFamily::AridSteppe
    } else if has_any(&[
        "forest",
        "emerald",
        "woodland",
        "wood",
        "grove",
        "glade",
        "taiga",
        "pine",
        "timber",
        "bough",
        "canopy",
        "jungle",
    ]) {
        WildernessBiomeFamily::ForestEmerald
    } else {
        WildernessBiomeFamily::TemperateMeadow
    }
}

struct WildernessBiomeProfile {
    family: WildernessBiomeFamily,
    campfire_roles: &'static [&'static str],
    cot_roles: &'static [&'static str],
    cart_roles: &'static [&'static str],
    camp_accent_roles: Option<&'static [&'static str]>,
    fork_sign_roles: &'static [&'static str],
    fork_shrine_roles: &'static [&'static str],
    fork_bench_roles: &'static [&'static str],
    fork_utility_roles: &'static [&'static str],
    fork_accent_roles: Option<&'static [&'static str]>,
    boulder_roles: &'static [&'static str],
    forage_roles: &'static [&'static str],
    min_camp_spacing_m: f64,
    camp_offset_range_m: [f64; 2],
    camp_ring_radius_range_m: [f64; 2],
    cot_count_range: [usize; 2],
    trunk_max_slope_deg: f64,
    boulders_per_trunk: usize,
    forage_ring_count_range: [usize; 2],
    forage_ring_radius_max_m: f64,
}

fn wilderness_biome_profile(family: WildernessBiomeFamily) -> WildernessBiomeProfile {
    match family {
        WildernessBiomeFamily::TemperateMeadow => WildernessBiomeProfile {
            family,
            campfire_roles: &["wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["wilds_camp_cot", "wilds_cot"],
            cart_roles: &["wilds_supply_cart", "wilds_cart"],
            camp_accent_roles: None,
            fork_sign_roles: &["wilds_signpost"],
            fork_shrine_roles: &["wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["wilds_trail_bench", "exterior_bench", "curb_bench"],
            fork_utility_roles: &["wilds_dry_trough", "wilds_trough"],
            fork_accent_roles: None,
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["wilds_ground_forage", "wilds_forage"],
            min_camp_spacing_m: WILDERNESS_MIN_CAMP_SPACING_M,
            camp_offset_range_m: [10.0, 22.0],
            camp_ring_radius_range_m: [2.2, 3.4],
            cot_count_range: [2, 4],
            trunk_max_slope_deg: 18.0,
            boulders_per_trunk: 1,
            forage_ring_count_range: [4, 6],
            forage_ring_radius_max_m: 2.8,
        },
        WildernessBiomeFamily::ForestEmerald => WildernessBiomeProfile {
            family,
            campfire_roles: &["wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["wilds_camp_cot", "wilds_cot"],
            cart_roles: &["wilds_supply_cart", "wilds_cart"],
            camp_accent_roles: Some(&["firewood_fuel", "corner_firewood"]),
            fork_sign_roles: &["wilds_signpost"],
            fork_shrine_roles: &["wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["wilds_trail_bench", "exterior_bench", "curb_bench"],
            fork_utility_roles: &["planter_accent", "curb_planter", "wilds_dry_trough", "wilds_trough"],
            fork_accent_roles: Some(&["firewood_fuel", "corner_firewood"]),
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["wilds_ground_forage", "wilds_forage"],
            min_camp_spacing_m: 105.0,
            camp_offset_range_m: [10.0, 20.0],
            camp_ring_radius_range_m: [2.2, 3.2],
            cot_count_range: [2, 4],
            trunk_max_slope_deg: 18.0,
            boulders_per_trunk: 1,
            forage_ring_count_range: [6, 9],
            forage_ring_radius_max_m: 3.1,
        },
        WildernessBiomeFamily::CoastalHarbor => WildernessBiomeProfile {
            family,
            campfire_roles: &["harbor_lamp", "curb_lamp_harbor", "wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["exterior_bench", "curb_bench", "wilds_camp_cot", "wilds_cot"],
            cart_roles: &["harbor_drying_rack", "dock_rack", "harbor_cargo_stack", "harbor_cargo"],
            camp_accent_roles: Some(&["harbor_cargo_stack", "harbor_cargo", "harbor_rope", "rope_coil"]),
            fork_sign_roles: &["harbor_bollard", "wilds_signpost"],
            fork_shrine_roles: &["harbor_spyglass", "harbor_lamp", "wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["exterior_bench", "curb_bench", "wilds_trail_bench"],
            fork_utility_roles: &["harbor_rope", "rope_coil", "harbor_cargo_stack", "harbor_cargo"],
            fork_accent_roles: Some(&["harbor_drying_rack", "dock_rack"]),
            boulder_roles: &["harbor_bollard", "wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["harbor_rope", "rope_coil", "corner_supply_small", "corner_clutter"],
            min_camp_spacing_m: 110.0,
            camp_offset_range_m: [10.0, 18.0],
            camp_ring_radius_range_m: [2.4, 3.6],
            cot_count_range: [1, 3],
            trunk_max_slope_deg: 16.0,
            boulders_per_trunk: 1,
            forage_ring_count_range: [3, 5],
            forage_ring_radius_max_m: 2.7,
        },
        WildernessBiomeFamily::AlpineFrost => WildernessBiomeProfile {
            family,
            campfire_roles: &["wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["wilds_camp_cot", "wilds_cot"],
            cart_roles: &["storage_chest_general", "storage_chest", "wilds_supply_cart", "wilds_cart"],
            camp_accent_roles: Some(&["wilds_camp_lantern", "curb_lamp_citadel", "curb_lamp"]),
            fork_sign_roles: &["wilds_signpost"],
            fork_shrine_roles: &["wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["firewood_fuel", "corner_firewood", "wilds_trail_bench"],
            fork_utility_roles: &["wilds_trail_lantern", "curb_lamp_citadel", "curb_lamp"],
            fork_accent_roles: Some(&["curb_bollard", "wilds_boulder_hollow", "wilds_boulder"]),
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            min_camp_spacing_m: 145.0,
            camp_offset_range_m: [8.0, 16.0],
            camp_ring_radius_range_m: [2.0, 2.8],
            cot_count_range: [2, 3],
            trunk_max_slope_deg: 24.0,
            boulders_per_trunk: 2,
            forage_ring_count_range: [2, 3],
            forage_ring_radius_max_m: 2.5,
        },
        WildernessBiomeFamily::VolcanicCinder => WildernessBiomeProfile {
            family,
            campfire_roles: &["shrine_brazier", "brazier_lamp", "wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["exterior_bench", "curb_bench", "low_bench", "wilds_cot"],
            cart_roles: &["smithy_quench_trough", "quench_trough", "ordnance_supply", "warehouse_stack"],
            camp_accent_roles: Some(&["shrine_altar", "wilds_boulder_hollow", "wilds_boulder"]),
            fork_sign_roles: &["shrine_altar", "wilds_signpost"],
            fork_shrine_roles: &["shrine_brazier", "brazier_lamp", "wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["smithy_quench_trough", "quench_trough", "wilds_dry_trough", "wilds_trough"],
            fork_utility_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            fork_accent_roles: Some(&["ordnance_supply", "warehouse_stack"]),
            boulder_roles: &["shrine_brazier", "brazier_lamp", "wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["firewood_fuel", "corner_firewood", "wilds_boulder_hollow", "wilds_boulder"],
            min_camp_spacing_m: 155.0,
            camp_offset_range_m: [10.0, 20.0],
            camp_ring_radius_range_m: [2.4, 3.4],
            cot_count_range: [1, 2],
            trunk_max_slope_deg: 22.0,
            boulders_per_trunk: 2,
            forage_ring_count_range: [1, 2],
            forage_ring_radius_max_m: 2.6,
        },
        WildernessBiomeFamily::AridSteppe => WildernessBiomeProfile {
            family,
            campfire_roles: &["wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["wilds_camp_cot", "wilds_cot"],
            cart_roles: &["harbor_cart", "handcart", "wilds_supply_cart", "wilds_cart"],
            camp_accent_roles: Some(&["wilds_dry_trough", "wilds_trough"]),
            fork_sign_roles: &["wilds_signpost"],
            fork_shrine_roles: &["shrine_altar", "wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["curb_bollard", "wilds_cairn", "wilds_trail_bench"],
            fork_utility_roles: &["wilds_dry_trough", "wilds_trough"],
            fork_accent_roles: Some(&["warehouse_rack_pallet", "warehouse_stack", "corner_supply_small", "corner_clutter"]),
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["corner_supply_small", "corner_clutter", "wilds_ground_forage", "wilds_forage"],
            min_camp_spacing_m: 160.0,
            camp_offset_range_m: [12.0, 24.0],
            camp_ring_radius_range_m: [2.6, 3.8],
            cot_count_range: [2, 3],
            trunk_max_slope_deg: 20.0,
            boulders_per_trunk: 2,
            forage_ring_count_range: [2, 4],
            forage_ring_radius_max_m: 3.0,
        },
        WildernessBiomeFamily::MarshMistfen => WildernessBiomeProfile {
            family,
            campfire_roles: &["wilds_camp_lantern", "curb_lamp_harbor", "harbor_lamp", "wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["wilds_trail_bench", "exterior_bench", "curb_bench", "wilds_cot"],
            cart_roles: &["alley_rain_barrel_dry", "facade_alley", "corner_supply_small", "corner_clutter"],
            camp_accent_roles: Some(&["shrine_water_basin_dry", "dry_water_basin"]),
            fork_sign_roles: &["wilds_trail_lantern", "curb_lamp_harbor", "curb_lamp", "wilds_signpost"],
            fork_shrine_roles: &["shrine_water_basin_dry", "dry_water_basin", "wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["harbor_bollard", "wilds_trail_bench", "curb_bench"],
            fork_utility_roles: &["alley_rain_barrel_dry", "facade_alley", "wilds_dry_trough", "wilds_trough"],
            fork_accent_roles: Some(&["planter_accent", "curb_planter"]),
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["planter_accent", "curb_planter", "wilds_ground_forage", "wilds_forage"],
            min_camp_spacing_m: 130.0,
            camp_offset_range_m: [9.0, 18.0],
            camp_ring_radius_range_m: [2.1, 3.1],
            cot_count_range: [1, 3],
            trunk_max_slope_deg: 14.0,
            boulders_per_trunk: 1,
            forage_ring_count_range: [5, 8],
            forage_ring_radius_max_m: 2.9,
        },
        WildernessBiomeFamily::SubterraneanDeepwell => WildernessBiomeProfile {
            family,
            campfire_roles: &["shrine_brazier", "brazier_lamp", "wilds_camp_hearth", "wilds_campfire"],
            cot_roles: &["low_bench", "exterior_bench", "curb_bench", "wilds_cot"],
            cart_roles: &["industrial_orecart", "warehouse_rack_pallet", "warehouse_stack", "handcart"],
            camp_accent_roles: Some(&["smithy_anvil", "storage_chest_general", "storage_chest"]),
            fork_sign_roles: &["shrine_brazier", "brazier_lamp", "wilds_trail_lantern", "curb_lamp"],
            fork_shrine_roles: &["shrine_altar", "wilds_wayshrine", "wilds_cairn"],
            fork_bench_roles: &["smithy_anvil", "storage_chest_general", "storage_chest"],
            fork_utility_roles: &["tabletop_light", "wilds_trail_lantern", "curb_lamp"],
            fork_accent_roles: Some(&["industrial_orecart", "warehouse_rack_pallet", "warehouse_stack"]),
            boulder_roles: &["wilds_boulder_hollow", "wilds_boulder"],
            forage_roles: &["tabletop_alchemy", "corner_supply_small", "corner_clutter"],
            min_camp_spacing_m: 115.0,
            camp_offset_range_m: [8.0, 16.0],
            camp_ring_radius_range_m: [2.1, 3.0],
            cot_count_range: [2, 3],
            trunk_max_slope_deg: 22.0,
            boulders_per_trunk: 2,
            forage_ring_count_range: [3, 5],
            forage_ring_radius_max_m: 2.6,
        },
    }
}

#[allow(clippy::too_many_arguments)]
fn resolve_wilderness_biome_role(
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    prefer_baked: bool,
    wcfg: &serde_json::Value,
    biome_key: &str,
    slot_key: &str,
    biome_preferred: &[&str],
    default_paths: &[&str],
    default_fallbacks: &[&str],
) -> String {
    if let Some(role_val) = wcfg
        .get("biomes")
        .and_then(|b| b.get(biome_key))
        .and_then(|b| b.get(slot_key))
    {
        if let Some(role) = role_val.as_str() {
            if !rules
                .resolve_role_candidates(role, index, prefer_baked)
                .is_empty()
            {
                return role.to_string();
            }
        } else if let Some(arr) = role_val.as_array() {
            for item in arr {
                if let Some(role) = item.as_str() {
                    if !rules
                        .resolve_role_candidates(role, index, prefer_baked)
                        .is_empty()
                    {
                        return role.to_string();
                    }
                }
            }
        }
    }

    for &role in biome_preferred {
        if !rules
            .resolve_role_candidates(role, index, prefer_baked)
            .is_empty()
        {
            return role.to_string();
        }
    }

    rules.resolve_zone_role(wcfg, default_paths, default_fallbacks)
}

/// Solve Zone 5 Wilderness Camps, Trail Forks & Woodland Micro-Vignettes strictly outside
/// Capital mask rects (`>= 14 m` margin) and diorama clearing volumes.
pub fn solve_wilderness_chunk(
    req: &WildernessChunkRequest,
    rules: &PropPlacementRules,
    index: &PropSurfaceIndex,
    bearing_oracle: Option<&dyn ExteriorBearingOracle>,
) -> ExteriorLayoutResult {
    let seed_chunk = derive_chunk_seed(
        req.world_seed,
        req.site_revision,
        &req.region_id,
        req.chunk_x,
        req.chunk_z,
    );
    let gc = &rules.global_constraints;
    let wcfg = &rules.exterior_zones.wilderness;
    let biome_family = classify_wilderness_biome(&req.biome);
    let profile = wilderness_biome_profile(biome_family);
    let biome_key = profile.family.as_str();

    let campfire_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "campfire_role",
        profile.campfire_roles,
        &["roadside_camp.center_hearth_role", "campfire_role"],
        &["wilds_camp_hearth", "wilds_campfire"],
    );
    let cot_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "cot_role",
        profile.cot_roles,
        &["roadside_camp.cot_role", "cot_role"],
        &["wilds_camp_cot", "wilds_cot"],
    );
    let cart_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "cart_role",
        profile.cart_roles,
        &["roadside_camp.cart_role", "cart_role"],
        &["wilds_supply_cart", "wilds_cart"],
    );
    let camp_accent_role = profile.camp_accent_roles.map(|roles| {
        resolve_wilderness_biome_role(
            rules,
            index,
            req.prefer_baked,
            wcfg,
            biome_key,
            "camp_accent_role",
            roles,
            &["roadside_camp.supply_roles"],
            roles,
        )
    });
    let signpost_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "signpost_role",
        profile.fork_sign_roles,
        &["trail_fork_waystation.signpost_role", "signpost_role"],
        &["wilds_signpost"],
    );
    let cairn_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "cairn_role",
        profile.fork_shrine_roles,
        &["trail_fork_waystation.wayshrine_role", "cairn_role"],
        &["wilds_wayshrine", "wilds_cairn"],
    );
    let bench_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "bench_role",
        profile.fork_bench_roles,
        &["trail_fork_waystation.bench_role", "bench_role"],
        &["wilds_trail_bench", "exterior_bench", "curb_bench"],
    );
    let trough_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "trough_role",
        profile.fork_utility_roles,
        &["trail_fork_waystation.dry_trough_role", "trough_role"],
        &["wilds_dry_trough", "wilds_trough"],
    );
    let fork_accent_role = profile.fork_accent_roles.map(|roles| {
        resolve_wilderness_biome_role(
            rules,
            index,
            req.prefer_baked,
            wcfg,
            biome_key,
            "fork_accent_role",
            roles,
            &["trail_fork_waystation.lantern_role"],
            roles,
        )
    });
    let boulder_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "boulder_role",
        profile.boulder_roles,
        &["woodland_micro_dressing.boulder_role", "boulder_role"],
        &["wilds_boulder_hollow", "wilds_boulder"],
    );
    let forage_role = resolve_wilderness_biome_role(
        rules,
        index,
        req.prefer_baked,
        wcfg,
        biome_key,
        "forage_role",
        profile.forage_roles,
        &["woodland_micro_dressing.ring_accent_role", "forage_role"],
        &["wilds_ground_forage", "wilds_forage"],
    );

    // Expand capital_mask_rects by >= 14.0m margin + add diorama_clearings
    let mut exclusions = req.diorama_clearings.clone();
    for (idx, rect) in req.capital_mask_rects.iter().enumerate() {
        exclusions.push(ExclusionVolume {
            id: format!("capital_mask_{idx}"),
            kind: "protected".into(),
            min_x: rect[0] - WILDERNESS_CAPITAL_MARGIN_M,
            max_x: rect[1] + WILDERNESS_CAPITAL_MARGIN_M,
            min_z: rect[2] - WILDERNESS_CAPITAL_MARGIN_M,
            max_z: rect[3] + WILDERNESS_CAPITAL_MARGIN_M,
            min_y: -1000.0,
            max_y: 1000.0,
        });
    }
    exclusions.sort_by(|a, b| a.id.cmp(&b.id));

    let mut ctx = ExteriorCtx {
        rules,
        index,
        district_id: req.region_id.clone(),
        prefer_baked: req.prefer_baked,
        exclusions,
        building_obbs: Vec::new(),
        door_keepouts: Vec::new(),
        street_segments: Vec::new(),
        spatial: SpatialHash2D::with_default_cell_size(),
        placements: Vec::new(),
        rejected: Vec::new(),
        next_id: 0,
    };

    let biome_seed = derive_child_seed(seed_chunk, biome_key, 0);
    let mut rng = DetRng::new(derive_child_seed(biome_seed, "wilds", 0));

    // 5A. Trail Forks & Waystations (biome-keyed landmarks, shrines, benches, ruins & lanterns)
    let mut forks = req.trail_forks.clone();
    forks.sort_by_key(|p| (quantize_pos_q(p[0]), quantize_pos_q(p[2])));
    for (f_idx, fork) in forks.iter().enumerate() {
        let mut items: Vec<(&str, [f64; 2], f64)> = vec![
            (&signpost_role, [0.0, 0.0], 0.0),
            (&cairn_role, [1.8, 1.2], 0.6),
            (&bench_role, [-2.0, 1.4], 0.4),
            (&trough_role, [2.4, -1.6], -0.5),
        ];
        if let Some(ref accent) = fork_accent_role {
            items.push((accent.as_str(), [-2.2, -1.8], -0.8));
        }
        for (role, off, yaw_off) in items {
            let cands = rules.resolve_role_candidates(role, index, req.prefer_baked);
            let Some(entry_id) = rng.choose(&cands).cloned() else {
                continue;
            };
            let meta: PropSurfaceMeta = index.get_or_fallback(&entry_id);
            let pid = ctx.alloc_id("w_fork");
            let prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: pid.clone(),
                role: role.to_string(),
                layer: PlacementLayer::ExteriorWilderness,
                world_pos: [
                    fork[0] + off[0],
                    fork[1] + meta.floor_lift_y(),
                    fork[2] + off[1],
                ],
                yaw_rad: yaw_off,
                meta: &meta,
                parent_placement_id: None,
                atomic_port_id: None,
                vignette_id: Some(format!("fork:{f_idx}")),
                room_id: None,
                floor_id: None,
                district_id: Some(req.region_id.clone()),
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: 110 + f_idx as u32,
            });
            if let Err(reason) = ctx.try_commit(prop, false, false) {
                ctx.record_reject(
                    pid,
                    entry_id,
                    role.to_string(),
                    PlacementLayer::ExteriorWilderness,
                    reason,
                    "wilderness fork excluded or collided",
                );
            }
        }
    }

    // 5B. Roadside Camps (biome-tuned offset, spacing, hearth/brazier, cots/benches & supply accents)
    let mut placed_camp_centers: Vec<[f64; 2]> = Vec::new();
    let mut trails = req.trail_polylines.clone();
    trails.sort_by_key(|pl| {
        pl.first()
            .map(|p| (quantize_pos_q(p[0]), quantize_pos_q(p[2])))
            .unwrap_or((0, 0))
    });
    for (t_idx, trail) in trails.iter().enumerate() {
        if trail.len() < 2 {
            continue;
        }
        let mid_i = trail.len() / 2;
        let a = trail[mid_i.saturating_sub(1)];
        let b = trail[mid_i];
        let Some((tx, tz)) = normalize_2d(b[0] - a[0], b[2] - a[2]) else {
            continue;
        };
        let mut camp_rng = DetRng::new(derive_child_seed(biome_seed, "camp", t_idx as u32));
        let side = if camp_rng.next_u64() % 2 == 0 { 1.0 } else { -1.0 };
        let off_dist = camp_rng.range_f64(
            profile.camp_offset_range_m[0],
            profile.camp_offset_range_m[1],
        );
        let cx = 0.5 * (a[0] + b[0]) + (-tz * side) * off_dist;
        let cz = 0.5 * (a[2] + b[2]) + (tx * side) * off_dist;
        let cy = 0.5 * (a[1] + b[1]);

        let too_close = placed_camp_centers.iter().any(|c| {
            ((cx - c[0]).powi(2) + (cz - c[1]).powi(2)).sqrt() < profile.min_camp_spacing_m
        });
        if too_close {
            continue;
        }

        let cf_cands = rules.resolve_role_candidates(&campfire_role, index, req.prefer_baked);
        let Some(cf_id) = camp_rng.choose(&cf_cands).cloned() else {
            continue;
        };
        let cf_meta = index.get_or_fallback(&cf_id);
        let cf_pid = ctx.alloc_id("w_camp");
        let cf_prop = PlacedProp::from_spec(PlacedPropSpec {
            placement_id: cf_pid.clone(),
            role: campfire_role.clone(),
            layer: PlacementLayer::ExteriorWilderness,
            world_pos: [cx, cy + cf_meta.floor_lift_y(), cz],
            yaw_rad: camp_rng.range_f64(0.0, std::f64::consts::TAU),
            meta: &cf_meta,
            parent_placement_id: None,
            atomic_port_id: None,
            vignette_id: Some(format!("camp:{t_idx}")),
            room_id: None,
            floor_id: None,
            district_id: Some(req.region_id.clone()),
            is_flat_rug: false,
            is_wall_decor: false,
            small_prop_cutoff_m: gc.small_prop_max_extent_m,
            priority_rank: 100 + t_idx as u32,
        });
        if let Err(reason) = ctx.try_commit(cf_prop, false, false) {
            ctx.record_reject(
                cf_pid,
                cf_id,
                campfire_role.clone(),
                PlacementLayer::ExteriorWilderness,
                reason,
                "roadside camp excluded",
            );
            continue;
        }
        placed_camp_centers.push([cx, cz]);

        // Radial ring around camp center: biome-tuned cots/seating + transport/cargo + accent
        let cot_count = camp_rng.range_usize(profile.cot_count_range[0], profile.cot_count_range[1]);
        let cot_cands = rules.resolve_role_candidates(&cot_role, index, req.prefer_baked);
        let phase = camp_rng.range_f64(0.0, std::f64::consts::TAU);
        for i in 0..cot_count {
            let Some(cid) = camp_rng.choose(&cot_cands).cloned() else {
                break;
            };
            let cmeta = index.get_or_fallback(&cid);
            let ang = phase + (i as f64) * std::f64::consts::TAU / (cot_count as f64 + 1.0);
            let rad = camp_rng.range_f64(
                profile.camp_ring_radius_range_m[0],
                profile.camp_ring_radius_range_m[1],
            );
            let px = cx + rad * ang.sin();
            let pz = cz + rad * ang.cos();
            let yaw_in = (cx - px).atan2(cz - pz);
            let pid = ctx.alloc_id("w_cot");
            let prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: pid,
                role: cot_role.clone(),
                layer: PlacementLayer::ExteriorWilderness,
                world_pos: [px, cy + cmeta.floor_lift_y(), pz],
                yaw_rad: yaw_in,
                meta: &cmeta,
                parent_placement_id: None,
                atomic_port_id: None,
                vignette_id: Some(format!("camp:{t_idx}")),
                room_id: None,
                floor_id: None,
                district_id: Some(req.region_id.clone()),
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: 130 + i as u32,
            });
            let _ = ctx.try_commit(prop, false, false);
        }

        // Supply cart / cargo / expedition fixture behind camp ring
        let cart_cands = rules.resolve_role_candidates(&cart_role, index, req.prefer_baked);
        if let Some(cart_id) = camp_rng.choose(&cart_cands).cloned() {
            let cmeta = index.get_or_fallback(&cart_id);
            let cart_ang = phase + std::f64::consts::PI;
            let px = cx + 4.2 * cart_ang.sin();
            let pz = cz + 4.2 * cart_ang.cos();
            let pid = ctx.alloc_id("w_crt");
            let prop = PlacedProp::from_spec(PlacedPropSpec {
                placement_id: pid,
                role: cart_role.clone(),
                layer: PlacementLayer::ExteriorWilderness,
                world_pos: [px, cy + cmeta.floor_lift_y(), pz],
                yaw_rad: cart_ang,
                meta: &cmeta,
                parent_placement_id: None,
                atomic_port_id: None,
                vignette_id: Some(format!("camp:{t_idx}")),
                room_id: None,
                floor_id: None,
                district_id: Some(req.region_id.clone()),
                is_flat_rug: false,
                is_wall_decor: false,
                small_prop_cutoff_m: gc.small_prop_max_extent_m,
                priority_rank: 140,
            });
            let _ = ctx.try_commit(prop, false, false);
        }

        // Biome-specific camp accent (firewood, guide lantern, coastal cargo, volcanic shrine, anvil)
        if let Some(ref accent_role) = camp_accent_role {
            let acc_cands = rules.resolve_role_candidates(accent_role, index, req.prefer_baked);
            if let Some(acc_id) = camp_rng.choose(&acc_cands).cloned() {
                let ameta = index.get_or_fallback(&acc_id);
                let acc_ang = phase + std::f64::consts::FRAC_PI_2;
                let px = cx + 3.7 * acc_ang.sin();
                let pz = cz + 3.7 * acc_ang.cos();
                let pid = ctx.alloc_id("w_acc");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: accent_role.clone(),
                    layer: PlacementLayer::ExteriorWilderness,
                    world_pos: [px, cy + ameta.floor_lift_y(), pz],
                    yaw_rad: acc_ang + std::f64::consts::PI,
                    meta: &ameta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: Some(format!("camp:{t_idx}")),
                    room_id: None,
                    floor_id: None,
                    district_id: Some(req.region_id.clone()),
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 145,
                });
                let _ = ctx.try_commit(prop, false, false);
            }
        }
    }

    // 5C. Woodland / Biome Micro-Dressing anchored to mature trunks / geological anchors
    let mut trunks = req.mature_tree_trunks.clone();
    trunks.sort_by(|a, b| a.id.cmp(&b.id));
    for (tr_idx, trunk) in trunks.iter().enumerate() {
        if trunk.slope_deg > profile.trunk_max_slope_deg {
            continue;
        }
        let mut tr_rng = DetRng::new(derive_child_seed(biome_seed, &trunk.id, tr_idx as u32));

        // 1..2 biome boulders / outcrops / ruin markers beside anchor
        let b_cands = rules.resolve_role_candidates(&boulder_role, index, req.prefer_baked);
        if !b_cands.is_empty() {
            let base_ang = tr_rng.range_f64(0.0, std::f64::consts::TAU);
            for b_i in 0..profile.boulders_per_trunk {
                let Some(bid) = tr_rng.choose(&b_cands).cloned() else {
                    break;
                };
                let bmeta = index.get_or_fallback(&bid);
                let ang = base_ang
                    + (b_i as f64) * std::f64::consts::TAU / (profile.boulders_per_trunk as f64);
                let rad = (trunk.trunk_radius_m + bmeta.half_extents_xz().0 + 0.65).max(1.5);
                let px = trunk.pos[0] + rad * ang.sin();
                let pz = trunk.pos[2] + rad * ang.cos();
                let pid = ctx.alloc_id("w_bld");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: boulder_role.clone(),
                    layer: PlacementLayer::ExteriorWilderness,
                    world_pos: [px, trunk.pos[1] + bmeta.floor_lift_y(), pz],
                    yaw_rad: ang,
                    meta: &bmeta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: Some(format!("tree:{}", trunk.id)),
                    room_id: None,
                    floor_id: None,
                    district_id: Some(req.region_id.clone()),
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 210 + tr_idx as u32 + b_i as u32,
                });
                let _ = ctx.try_commit(prop, false, false);
            }
        }

        // Biome-tuned radial forage / ground dressing ring (>= 0.55m from trunk bark)
        let f_cands = rules.resolve_role_candidates(&forage_role, index, req.prefer_baked);
        if !f_cands.is_empty() {
            let ring_n = tr_rng.range_usize(
                profile.forage_ring_count_range[0],
                profile.forage_ring_count_range[1],
            );
            let phase = tr_rng.range_f64(0.0, std::f64::consts::TAU);
            for i in 0..ring_n {
                let Some(fid) = tr_rng.choose(&f_cands).cloned() else {
                    break;
                };
                let fmeta = index.get_or_fallback(&fid);
                let ang = phase + (i as f64) * std::f64::consts::TAU / (ring_n as f64);
                let min_r = (trunk.trunk_radius_m + 0.55 + fmeta.half_extents_xz().0).max(1.6);
                let rad = tr_rng.range_f64(min_r, min_r.max(profile.forage_ring_radius_max_m));
                let px = trunk.pos[0] + rad * ang.sin();
                let pz = trunk.pos[2] + rad * ang.cos();
                let pid = ctx.alloc_id("w_rng");
                let prop = PlacedProp::from_spec(PlacedPropSpec {
                    placement_id: pid,
                    role: forage_role.clone(),
                    layer: PlacementLayer::ExteriorWilderness,
                    world_pos: [px, trunk.pos[1] + fmeta.floor_lift_y(), pz],
                    yaw_rad: tr_rng.range_f64(0.0, std::f64::consts::TAU),
                    meta: &fmeta,
                    parent_placement_id: None,
                    atomic_port_id: None,
                    vignette_id: Some(format!("tree:{}", trunk.id)),
                    room_id: None,
                    floor_id: None,
                    district_id: Some(req.region_id.clone()),
                    is_flat_rug: false,
                    is_wall_decor: false,
                    small_prop_cutoff_m: gc.small_prop_max_extent_m,
                    priority_rank: 260 + i as u32,
                });
                let _ = ctx.try_commit(prop, false, false);
            }
        }
    }

    let probes = build_bearing_probe_batch(&ctx.placements, index);
    let digest = LayoutDigest::compute_sha256(&ctx.placements);
    let invariants = verify_exterior_invariants(&ctx.placements, &[], &[], &[], rules);

    let mut result = ExteriorLayoutResult {
        district_id: req.region_id.clone(),
        chunk_x: req.chunk_x,
        chunk_z: req.chunk_z,
        seed_chunk,
        placements: ctx.placements,
        rejected: ctx.rejected,
        bearing_probe_points: probes,
        layout_digest_sha256: digest,
        invariants,
    };

    if let Some(oracle) = bearing_oracle {
        apply_bearing_oracle(&mut result, rules, index, oracle);
    }

    result
}

/// Independent exterior invariant verifier checking OBB overlaps, carriageway clearance,
/// exterior door keep-outs, harbor haul-lane & water safety, and dry fluid containers.
pub fn verify_exterior_invariants(
    placements: &[PlacedProp],
    streets: &[StreetSegmentInput],
    door_keepouts: &[([f64; 2], f64)],
    piers: &[HarborPierInput],
    rules: &PropPlacementRules,
) -> LayoutInvariantReport {
    let mut report = LayoutInvariantReport {
        passed: true,
        nav_reachable: true,
        ..Default::default()
    };
    let obbs: Vec<PlacedObb> = placements.iter().map(PlacedObb::from_placed_prop).collect();

    // 1. OBB zero-overlap via SpatialHash2D broadphase (O(N) on clean & overlapping districts,
    // catching 100% of overlapping pairs in deterministic lexicographical index order).
    let mut spatial = SpatialHash2D::with_default_cell_size();
    let mut conflict_cells: Option<BTreeMap<(i32, i32), Vec<usize>>> = None;
    let mut overlap_pairs: Vec<(usize, usize)> = Vec::new();
    let inv_cell = 1.0 / crate::prop_placement::obb::DEFAULT_SPATIAL_CELL_M;

    let cell_bounds = |obb: &PlacedObb, pad_m: f64| -> (i32, i32, i32, i32) {
        let (min_x, max_x, min_z, max_z) = obb.aabb_xz();
        let ix0 = ((min_x - pad_m) * inv_cell).floor() as i32;
        let ix1 = ((max_x + pad_m) * inv_cell).floor() as i32;
        let iz0 = ((min_z - pad_m) * inv_cell).floor() as i32;
        let iz1 = ((max_z + pad_m) * inv_cell).floor() as i32;
        (ix0, ix1, iz0, iz1)
    };

    for (i, obb) in obbs.iter().enumerate() {
        if spatial.has_conflict(obb, 0.0) {
            let cells = conflict_cells.get_or_insert_with(|| {
                let mut map: BTreeMap<(i32, i32), Vec<usize>> = BTreeMap::new();
                for (prev_idx, prev_obb) in obbs[..i].iter().enumerate() {
                    let (ix0, ix1, iz0, iz1) = cell_bounds(prev_obb, 0.0);
                    for ix in ix0..=ix1 {
                        for iz in iz0..=iz1 {
                            map.entry((ix, iz)).or_default().push(prev_idx);
                        }
                    }
                }
                map
            });
            let (ix0, ix1, iz0, iz1) = cell_bounds(obb, 0.01);
            let mut candidates: Vec<usize> = Vec::new();
            for ix in ix0..=ix1 {
                for iz in iz0..=iz1 {
                    if let Some(bucket) = cells.get(&(ix, iz)) {
                        candidates.extend_from_slice(bucket);
                    }
                }
            }
            candidates.sort_unstable();
            candidates.dedup();
            for j in candidates {
                if obbs_conflict(&obbs[j], obb, 0.0) {
                    overlap_pairs.push((j, i));
                }
            }
        }
        spatial.insert(obb.clone());
        if let Some(cells) = conflict_cells.as_mut() {
            let (ix0, ix1, iz0, iz1) = cell_bounds(obb, 0.0);
            for ix in ix0..=ix1 {
                for iz in iz0..=iz1 {
                    cells.entry((ix, iz)).or_default().push(i);
                }
            }
        }
    }

    overlap_pairs.sort_unstable();
    for (i, j) in overlap_pairs {
        report.obb_overlap_count += 1;
        report.violations.push(format!(
            "exterior_obb_overlap: {} vs {}",
            obbs[i].id, obbs[j].id
        ));
    }

    // 2. Exterior door >= 1.50m keep-out
    for &(dpos, rad) in door_keepouts {
        for (p, obb) in placements.iter().zip(obbs.iter()) {
            if p.layer == PlacementLayer::Layer3SurfaceClutter {
                continue;
            }
            if obb.overlaps_circle_xz(dpos[0], dpos[1], rad - 0.02) {
                report.doorway_violations += 1;
                report.violations.push(format!(
                    "exterior_door_keepout_violation: {}",
                    p.placement_id
                ));
            }
        }
    }

    // 3. Road carriageway >= 0.80m clearance
    let min_clear = rules.global_constraints.road_carriageway_clearance_m.max(0.80);
    for (p, obb) in placements.iter().zip(obbs.iter()) {
        if p.layer != PlacementLayer::ExteriorCurb || p.is_flat_rug {
            continue;
        }
        for st in streets {
            if st.pts.len() < 2 {
                continue;
            }
            let min_allowed = st.width_m * 0.5 + min_clear;
            for w in st.pts.windows(2) {
                let a = w[0];
                let b = w[1];
                let dx = b[0] - a[0];
                let dz = b[2] - a[2];
                let len_sq = dx * dx + dz * dz;
                if len_sq <= 1e-9 {
                    continue;
                }
                let t = (((obb.cx - a[0]) * dx + (obb.cz - a[2]) * dz) / len_sq).clamp(0.0, 1.0);
                let px = a[0] + t * dx;
                let pz = a[2] + t * dz;
                let rx = obb.cx - px;
                let rz = obb.cz - pz;
                let dist = (rx * rx + rz * rz).sqrt();
                let prop_r = if dist > 1e-6 {
                    obb.projected_half_extent_xz(rx / dist, rz / dist)
                } else {
                    obb.hx.min(obb.hz)
                };
                if dist - prop_r < min_allowed - 0.06 {
                    report.carriageway_violations += 1;
                    report.violations.push(format!(
                        "carriageway_violation: {} dist {:.2}m < {:.2}m",
                        p.placement_id,
                        dist - prop_r,
                        min_allowed
                    ));
                }
            }
        }
    }

    // 4. Harbor water safety & 3.0m haul lane
    for pier in piers {
        let dx = pier.edge_end_xz[0] - pier.edge_start_xz[0];
        let dz = pier.edge_end_xz[1] - pier.edge_start_xz[1];
        let len = (dx * dx + dz * dz).sqrt();
        let (Some((tx, tz)), Some((nx, nz))) = (
            normalize_2d(dx, dz),
            normalize_2d(pier.inland_normal_xz[0], pier.inland_normal_xz[1]),
        ) else {
            continue;
        };
        for (p, obb) in placements.iter().zip(obbs.iter()) {
            if p.layer != PlacementLayer::ExteriorHarbor {
                continue;
            }
            if p.pos_m[1] < pier.water_level_y_m + HARBOR_WATER_SAFETY_MARGIN_M - 0.01 {
                report.slope_or_bearing_violations += 1;
                report.violations.push(format!(
                    "harbor_water_safety_violation: {} y={:.2}m",
                    p.placement_id, p.pos_m[1]
                ));
            }
            let rx = obb.cx - pier.edge_start_xz[0];
            let rz = obb.cz - pier.edge_start_xz[1];
            let along = rx * tx + rz * tz;
            let inland = rx * nx + rz * nz;
            if along >= -0.5 && along <= len + 0.5 {
                let half_in = obb.projected_half_extent_xz(nx, nz);
                if inland + half_in > HARBOR_HAUL_LANE_START_M + 0.05
                    && inland - half_in < HARBOR_HAUL_LANE_END_M - 0.05
                {
                    report.carriageway_violations += 1;
                    report.violations.push(format!(
                        "harbor_haul_lane_blocked: {} at inland {:.2}m",
                        p.placement_id, inland
                    ));
                }
            }
        }
    }

    // 5. Dry fluid container compliance
    for p in placements {
        if p.dry_fluid_container && (p.initial_volume_liters.abs() > 1e-6 || !p.closed_shell) {
            report.dry_fluid_violations += 1;
            report.violations.push(format!(
                "dry_fluid_violation: {} not empty closed shell",
                p.placement_id
            ));
        }
    }

    report.passed = report.obb_overlap_count == 0
        && report.doorway_violations == 0
        && report.carriageway_violations == 0
        && report.slope_or_bearing_violations == 0
        && report.dry_fluid_violations == 0;

    report
}
