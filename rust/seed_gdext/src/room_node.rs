//! Godot `Node` GDExtension bridge (`SeedPropPlacementNode`) exposing
//! `seed_core::prop_placement` and `seed_core::room_kit` spatial extraction to Godot 4.7.
//!
//! Auto-registered by `rust/seed_gdext/build.rs` under ticket `"315A"` (`room_node`).

use godot::prelude::*;
use seed_core::prop_placement::{
    BearingProbeRequest, BearingSample, BuildingInteriorResult, BuildingSolveRequest,
    ExteriorDistrictRequest, ExteriorLayoutResult, LayoutDigest, LayoutInvariantReport, PlacedProp,
    PropPlacementRules, PropSurfaceIndex, RejectedPlacement, RoomLayoutResult, RoomSolveRequest,
    WildernessChunkRequest, apply_bearing_sample_map, parse_rules_json, parse_surface_index_json,
    solve_building_interiors, solve_exterior_district, solve_interior_room, solve_wilderness_chunk,
    verify_exterior_invariants, verify_interior_invariants,
};
use seed_core::room_kit::{
    DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M, DEFAULT_WINDOW_SILL_Y_M, PartGraph, extract_corner_slots,
    extract_wall_spans, extract_window_light_cones, survey,
};
use seed_core::serde_json::{self, Value};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedPropPlacementNode {
    base: Base<Node>,
    rules: PropPlacementRules,
    surface_index: PropSurfaceIndex,
    rules_loaded_from_json: bool,
    index_loaded_from_json: bool,
}

#[godot_api]
impl INode for SeedPropPlacementNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            rules: PropPlacementRules::canonical_default(),
            surface_index: PropSurfaceIndex::canonical_default(),
            rules_loaded_from_json: false,
            index_loaded_from_json: false,
        }
    }
}

#[godot_api]
impl SeedPropPlacementNode {
    /// Load and validate `prop_placement_rules.json` and `prop_surface_index.json`.
    /// Passing an empty string for either argument keeps the built-in canonical default for it.
    #[func]
    pub fn load_rules_and_index(
        &mut self,
        rules_json: GString,
        surface_index_json: GString,
    ) -> VarDictionary {
        let mut out = VarDictionary::new();
        let rules_raw = rules_json.to_string();
        let index_raw = surface_index_json.to_string();

        if !rules_raw.trim().is_empty() {
            match parse_rules_json(&rules_raw) {
                Ok(parsed) => {
                    self.rules = parsed;
                    self.rules_loaded_from_json = true;
                }
                Err(err) => {
                    out.set("ok", false);
                    out.set("error", err.to_string().as_str());
                    return out;
                }
            }
        }

        if !index_raw.trim().is_empty() {
            match parse_surface_index_json(&index_raw) {
                Ok(parsed) => {
                    self.surface_index = parsed;
                    self.index_loaded_from_json = true;
                }
                Err(err) => {
                    out.set("ok", false);
                    out.set("error", err.to_string().as_str());
                    return out;
                }
            }
        }

        out.set("ok", true);
        out.set("error", "");
        out.set("rules_revision", self.rules.rules_revision.as_str());
        out.set("archetype_count", self.rules.room_archetypes.len() as i32);
        out.set("template_count", self.rules.vignette_templates.len() as i32);
        out.set("role_pool_count", self.rules.role_pools.len() as i32);
        out.set(
            "surface_entry_count",
            self.surface_index.entries.len() as i32,
        );
        out.set("rules_loaded_from_json", self.rules_loaded_from_json);
        out.set("index_loaded_from_json", self.index_loaded_from_json);
        out
    }

    /// Inspect currently active rules summary and global performance/clearance contracts.
    #[func]
    pub fn get_rules_summary(&self) -> VarDictionary {
        let gc = &self.rules.global_constraints;
        let mut gdict = VarDictionary::new();
        gdict.set(
            "door_swing_clearance_radius_m",
            gc.door_swing_clearance_radius_m,
        );
        gdict.set(
            "exterior_door_keepout_radius_m",
            gc.exterior_door_keepout_radius_m,
        );
        gdict.set("escape_corridor_width_m", gc.escape_corridor_width_m);
        gdict.set("window_light_cone_depth_m", gc.window_light_cone_depth_m);
        gdict.set("default_window_sill_y_m", gc.default_window_sill_y_m);
        gdict.set("wall_snap_standoff_m", gc.wall_snap_standoff_m);
        gdict.set("surface_inset_margin_m", gc.surface_inset_margin_m);
        gdict.set("surface_item_min_gap_m", gc.surface_item_min_gap_m);
        gdict.set(
            "road_carriageway_clearance_m",
            gc.road_carriageway_clearance_m,
        );
        gdict.set("interior_hydrate_radius_m", gc.interior_hydrate_radius_m);
        gdict.set(
            "interior_dehydrate_radius_m",
            gc.interior_dehydrate_radius_m,
        );
        gdict.set("small_prop_max_extent_m", gc.small_prop_max_extent_m);
        gdict.set("small_prop_shadow_cutoff_m", gc.small_prop_shadow_cutoff_m);
        gdict.set(
            "max_static_draw_calls_per_district",
            gc.max_static_draw_calls_per_district as i32,
        );

        let mut out = VarDictionary::new();
        out.set("rules_revision", self.rules.rules_revision.as_str());
        out.set("archetype_count", self.rules.room_archetypes.len() as i32);
        out.set("template_count", self.rules.vignette_templates.len() as i32);
        out.set(
            "surface_entry_count",
            self.surface_index.entries.len() as i32,
        );
        out.set("rules_loaded_from_json", self.rules_loaded_from_json);
        out.set("index_loaded_from_json", self.index_loaded_from_json);
        out.set("global_constraints", &gdict);
        out
    }

    /// Deterministically solve a single interior room (`RoomSolveRequest` JSON).
    #[func]
    pub fn solve_interior_room(&self, request_json: GString) -> VarDictionary {
        let raw = request_json.to_string();
        let req: RoomSolveRequest = match serde_json::from_str(&raw) {
            Ok(r) => r,
            Err(err) => return error_dict(&format!("invalid RoomSolveRequest JSON: {err}")),
        };
        let res = solve_interior_room(&req, &self.rules, &self.surface_index);
        room_result_to_dict(&res)
    }

    /// Deterministically solve all rooms of a building (`BuildingSolveRequest` JSON).
    /// Non-enterable strata (`Shell`, `Ruin`, `Replaced`, `Missing`) return 0 placements cleanly.
    #[func]
    pub fn solve_building_interiors(&self, request_json: GString) -> VarDictionary {
        let raw = request_json.to_string();
        let req: BuildingSolveRequest = match serde_json::from_str(&raw) {
            Ok(r) => r,
            Err(err) => return error_dict(&format!("invalid BuildingSolveRequest JSON: {err}")),
        };
        let res = solve_building_interiors(&req, &self.rules, &self.surface_index);
        building_result_to_dict(&res)
    }

    /// Deterministically solve exterior urban district zones (`ExteriorDistrictRequest` JSON):
    /// curb rhythm, facade alcoves, concentric plazas/markets, and harbor/industrial piers.
    /// Emits `bearing_probes` formatted directly for `SeedWorldGenNode.query_bearing_v7`.
    #[func]
    pub fn solve_exterior_district(&self, request_json: GString) -> VarDictionary {
        let raw = request_json.to_string();
        let req: ExteriorDistrictRequest = match serde_json::from_str(&raw) {
            Ok(r) => r,
            Err(err) => return error_dict(&format!("invalid ExteriorDistrictRequest JSON: {err}")),
        };
        let res = solve_exterior_district(&req, &self.rules, &self.surface_index, None);
        exterior_result_to_dict(&res)
    }

    /// Deterministically solve wilderness camps, trail forks, and woodland micro-vignettes
    /// (`WildernessChunkRequest` JSON) strictly outside Capital masks & diorama clearings.
    #[func]
    pub fn solve_wilderness_chunk(&self, request_json: GString) -> VarDictionary {
        let raw = request_json.to_string();
        let req: WildernessChunkRequest = match serde_json::from_str(&raw) {
            Ok(r) => r,
            Err(err) => return error_dict(&format!("invalid WildernessChunkRequest JSON: {err}")),
        };
        let res = solve_wilderness_chunk(&req, &self.rules, &self.surface_index, None);
        exterior_result_to_dict(&res)
    }

    /// Apply batched `SeedWorldGenNode.query_bearing_v7` results JSON onto an
    /// `ExteriorLayoutResult` JSON, verifying 5-point corner slope deltas and authoritative
    /// bearing provenance, snapping `world_y = min_corner_y - bounds.min.y`, and refreshing
    /// `layout_digest_sha256`.
    #[func]
    pub fn apply_bearing_results(
        &self,
        layout_result_json: GString,
        bearing_results_json: GString,
    ) -> VarDictionary {
        let layout_raw = layout_result_json.to_string();
        let mut res: ExteriorLayoutResult = match serde_json::from_str(&layout_raw) {
            Ok(r) => r,
            Err(err) => {
                return error_dict(&format!("invalid ExteriorLayoutResult JSON: {err}"));
            }
        };
        let bearing_raw = bearing_results_json.to_string();
        let sample_map = match parse_bearing_results_map(&bearing_raw) {
            Ok(m) => m,
            Err(err) => return error_dict(&err),
        };
        apply_bearing_sample_map(&mut res, &self.rules, &self.surface_index, &sample_map);
        exterior_result_to_dict(&res)
    }

    /// Independently audit a solved interior (`RoomLayoutResult`) or exterior
    /// (`ExteriorLayoutResult`) layout against all geometric, reachability, surface, and
    /// dry-fluid invariants.
    #[func]
    pub fn verify_layout_invariants(
        &self,
        layout_result_json: GString,
        context_json: GString,
    ) -> VarDictionary {
        let layout_raw = layout_result_json.to_string();
        let ctx_raw = context_json.to_string();

        if let Ok(room_res) = serde_json::from_str::<RoomLayoutResult>(&layout_raw) {
            let report = if !ctx_raw.trim().is_empty() {
                match serde_json::from_str::<RoomSolveRequest>(&ctx_raw) {
                    Ok(req) => verify_interior_invariants(
                        &req,
                        &room_res.placements,
                        &self.rules,
                        &self.surface_index,
                    ),
                    Err(err) => {
                        return error_dict(&format!("invalid RoomSolveRequest context JSON: {err}"));
                    }
                }
            } else {
                room_res.invariants.clone()
            };
            let recomputed_digest = LayoutDigest::compute_sha256(&room_res.placements);
            let mut out = invariant_report_to_dict(&report);
            out.set("ok", true);
            out.set("error", "");
            out.set("layout_digest_sha256", recomputed_digest.as_str());
            out.set(
                "digest_matches",
                recomputed_digest == room_res.layout_digest_sha256,
            );
            return out;
        }

        if let Ok(ext_res) = serde_json::from_str::<ExteriorLayoutResult>(&layout_raw) {
            let report = if !ctx_raw.trim().is_empty() {
                match serde_json::from_str::<ExteriorDistrictRequest>(&ctx_raw) {
                    Ok(req) => {
                        let door_r = self
                            .rules
                            .global_constraints
                            .exterior_door_keepout_radius_m
                            .max(1.50);
                        let mut doors = Vec::new();
                        for b in &req.buildings {
                            for d in &b.exterior_doors {
                                doors.push((d.pos_xz, door_r.max(d.width_m * 0.95)));
                            }
                        }
                        verify_exterior_invariants(
                            &ext_res.placements,
                            &req.streets,
                            &doors,
                            &req.harbor_piers,
                            &self.rules,
                        )
                    }
                    Err(_) => {
                        verify_exterior_invariants(&ext_res.placements, &[], &[], &[], &self.rules)
                    }
                }
            } else {
                verify_exterior_invariants(&ext_res.placements, &[], &[], &[], &self.rules)
            };
            let recomputed_digest = LayoutDigest::compute_sha256(&ext_res.placements);
            let mut out = invariant_report_to_dict(&report);
            out.set("ok", true);
            out.set("error", "");
            out.set("layout_digest_sha256", recomputed_digest.as_str());
            out.set(
                "digest_matches",
                recomputed_digest == ext_res.layout_digest_sha256,
            );
            return out;
        }

        error_dict("layout_result_json is neither a valid RoomLayoutResult nor ExteriorLayoutResult")
    }

    /// Survey a `PartGraph` JSON and return `WallSpan[]`, `CornerSlot[]`, and
    /// `WindowLightCone[]` metadata for runtime portal/debug tooling.
    #[func]
    pub fn extract_room_spatial_meta(&self, part_graph_json: GString) -> VarDictionary {
        let raw = part_graph_json.to_string();
        let pg: PartGraph = match serde_json::from_str(&raw) {
            Ok(p) => p,
            Err(err) => return error_dict(&format!("invalid PartGraph JSON: {err}")),
        };
        let kit = match survey(&pg) {
            Ok(k) => k,
            Err(err) => return error_dict(&format!("room_kit::survey failed: {err}")),
        };

        let mut rooms_arr: Array<VarDictionary> = Array::new();
        for room in &pg.rooms {
            let spans = extract_wall_spans(room, &pg.rooms, &pg.openings);
            let corners = extract_corner_slots(room, &pg.rooms, &pg.openings);
            let cones = extract_window_light_cones(
                room,
                &pg.openings,
                DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
                DEFAULT_WINDOW_SILL_Y_M,
            );
            let mut rdict = VarDictionary::new();
            rdict.set("room_id", room.room_id.as_str());
            rdict.set("floor_id", room.floor_id);
            rdict.set("wall_span_count", spans.len() as i32);
            rdict.set("corner_slot_count", corners.len() as i32);
            rdict.set("window_cone_count", cones.len() as i32);
            rdict.set(
                "wall_spans_json",
                serde_json::to_string(&spans).unwrap_or_default().as_str(),
            );
            rdict.set(
                "corner_slots_json",
                serde_json::to_string(&corners).unwrap_or_default().as_str(),
            );
            rdict.set(
                "window_cones_json",
                serde_json::to_string(&cones).unwrap_or_default().as_str(),
            );
            rooms_arr.push(&rdict);
        }

        let mut out = VarDictionary::new();
        out.set("ok", true);
        out.set("error", "");
        out.set("kit_revision", kit.revision as i64);
        out.set("floor_count", kit.floors.len() as i32);
        out.set("clearance_count", kit.clearance.len() as i32);
        out.set("rooms", &rooms_arr);
        out
    }
}

// ============================================================================
// Godot Marshaling Helpers
// ============================================================================

fn error_dict(msg: &str) -> VarDictionary {
    let mut out = VarDictionary::new();
    out.set("ok", false);
    out.set("error", msg);
    out
}

fn parse_bearing_results_map(raw: &str) -> Result<BTreeMap<String, BearingSample>, String> {
    let val: Value =
        serde_json::from_str(raw).map_err(|e| format!("invalid bearing_results_json: {e}"))?;
    let mut map = BTreeMap::new();

    let extract_sample = |obj: &serde_json::Map<String, Value>| -> BearingSample {
        let y_m = obj
            .get("y_m")
            .or_else(|| obj.get("hit_y_m"))
            .or_else(|| obj.get("support_y_m"))
            .and_then(|v| v.as_f64())
            .unwrap_or(f64::NAN);
        let auth = obj
            .get("authoritative_verified")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
        let is_macro = obj
            .get("is_macro_fallback")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
        let source = obj
            .get("bearing_source")
            .or_else(|| obj.get("hit_source"))
            .and_then(|v| v.as_str())
            .unwrap_or("none")
            .to_string();
        BearingSample {
            y_m,
            authoritative_verified: auth,
            is_macro_fallback: is_macro,
            bearing_source: source,
        }
    };

    if let Some(arr) = val
        .get("results")
        .and_then(|v| v.as_array())
        .or_else(|| val.as_array())
    {
        for item in arr {
            if let Some(obj) = item.as_object() {
                if let Some(pid) = obj.get("probe_id").and_then(|v| v.as_str()) {
                    map.insert(pid.to_string(), extract_sample(obj));
                }
            }
        }
    } else if let Some(obj) = val.as_object() {
        for (k, v) in obj {
            if let Some(inner) = v.as_object() {
                map.insert(k.clone(), extract_sample(inner));
            }
        }
    }

    Ok(map)
}

fn placed_prop_to_dict(p: &PlacedProp) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("placement_id", p.placement_id.as_str());
    d.set("entry_id", p.entry_id.as_str());
    d.set("role", p.role.as_str());
    d.set("layer", p.layer.as_str());
    d.set("layer_index", i32::from(p.layer.layer_index()));
    d.set(
        "position",
        Vector3::new(p.pos_m[0] as f32, p.pos_m[1] as f32, p.pos_m[2] as f32),
    );
    d.set("yaw_rad", p.yaw_rad);
    d.set("yaw_centideg", p.yaw_centideg);
    d.set("scale", p.scale);
    d.set(
        "parent_placement_id",
        p.parent_placement_id.as_deref().unwrap_or(""),
    );
    d.set(
        "atomic_port_id",
        p.atomic_port_id.as_deref().unwrap_or(""),
    );
    d.set("vignette_id", p.vignette_id.as_deref().unwrap_or(""));
    d.set("room_id", p.room_id.as_deref().unwrap_or(""));
    d.set("floor_id", p.floor_id.unwrap_or(0));
    d.set("district_id", p.district_id.as_deref().unwrap_or(""));
    d.set("is_flat_rug", p.is_flat_rug);
    d.set("is_wall_decor", p.is_wall_decor);
    d.set("is_small_prop", p.is_small_prop);
    d.set("cast_shadow_default", p.cast_shadow_default);
    d.set("collision_enabled", p.collision_enabled);
    d.set("dry_fluid_container", p.dry_fluid_container);
    d.set("initial_volume_liters", p.initial_volume_liters);
    d.set("closed_shell", p.closed_shell);
    d.set("priority_rank", p.priority_rank as i32);
    d.set("is_interactive", p.is_interactive);
    d
}

fn rejected_to_dict(r: &RejectedPlacement) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("candidate_id", r.candidate_id.as_str());
    d.set("entry_id", r.entry_id.as_str());
    d.set("role", r.role.as_str());
    d.set("layer", r.layer.as_str());
    d.set("reason", r.reason.as_str());
    d.set("detail", r.detail.as_str());
    d
}

fn invariant_report_to_dict(rep: &LayoutInvariantReport) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("passed", rep.passed);
    d.set("obb_overlap_count", rep.obb_overlap_count as i32);
    d.set("doorway_violations", rep.doorway_violations as i32);
    d.set("window_cone_violations", rep.window_cone_violations as i32);
    d.set("nav_reachable", rep.nav_reachable);
    d.set("surface_overhang_count", rep.surface_overhang_count as i32);
    d.set("surface_overlap_count", rep.surface_overlap_count as i32);
    d.set("dry_fluid_violations", rep.dry_fluid_violations as i32);
    d.set("carriageway_violations", rep.carriageway_violations as i32);
    d.set(
        "slope_or_bearing_violations",
        rep.slope_or_bearing_violations as i32,
    );
    let mut unreach = PackedStringArray::new();
    for t in &rep.unreachable_targets {
        unreach.push(&GString::from(t.as_str()));
    }
    d.set("unreachable_targets", &unreach);
    let mut viols = PackedStringArray::new();
    for v in &rep.violations {
        viols.push(&GString::from(v.as_str()));
    }
    d.set("violations", &viols);
    d
}

fn bearing_probe_to_dict(pr: &BearingProbeRequest) -> VarDictionary {
    let mut d = VarDictionary::new();
    d.set("probe_id", pr.probe_id.as_str());
    d.set("placement_id", pr.placement_id.as_str());
    d.set("point_index", i32::from(pr.point_index));
    d.set("x", pr.x);
    d.set("z", pr.z);
    // Cast downward from 4.0m above nominal elevation for SeedWorldGenNode.query_bearing_v7
    d.set("start_y", pr.hint_y + 4.0);
    d.set("hint_y", pr.hint_y);
    d.set("max_drop_m", 16.0_f64);
    d.set("require_authoritative", true);
    d
}

fn room_result_to_dict(res: &RoomLayoutResult) -> VarDictionary {
    let mut placements_arr: Array<VarDictionary> = Array::new();
    for p in &res.placements {
        placements_arr.push(&placed_prop_to_dict(p));
    }
    let mut rejected_arr: Array<VarDictionary> = Array::new();
    for r in &res.rejected {
        rejected_arr.push(&rejected_to_dict(r));
    }

    let mut out = VarDictionary::new();
    out.set("ok", true);
    out.set("error", "");
    out.set("building_id", res.building_id.as_str());
    out.set("room_id", res.room_id.as_str());
    out.set("floor_id", res.floor_id);
    out.set("archetype_id", res.archetype_id.as_str());
    out.set("seed_room", res.seed_room as i64);
    out.set("floor_area_m2", res.floor_area_m2);
    out.set("covered_area_m2", res.covered_area_m2);
    out.set("coverage_ratio", res.coverage_ratio);
    out.set("placement_count", res.placements.len() as i32);
    out.set("rejected_count", res.rejected.len() as i32);
    out.set("layout_digest_sha256", res.layout_digest_sha256.as_str());
    out.set("invariants", &invariant_report_to_dict(&res.invariants));
    out.set("placements", &placements_arr);
    out.set("rejected", &rejected_arr);
    out.set(
        "result_json",
        serde_json::to_string(res).unwrap_or_default().as_str(),
    );
    out
}

fn building_result_to_dict(res: &BuildingInteriorResult) -> VarDictionary {
    let mut rooms_arr: Array<VarDictionary> = Array::new();
    let mut total_placements = 0i32;
    for r in &res.rooms {
        total_placements += r.placements.len() as i32;
        rooms_arr.push(&room_result_to_dict(r));
    }

    let mut out = VarDictionary::new();
    out.set("ok", true);
    out.set("error", "");
    out.set("building_id", res.building_id.as_str());
    out.set("stratum", res.stratum.as_str());
    out.set("room_count", res.rooms.len() as i32);
    out.set("total_placements", total_placements);
    out.set(
        "rejected_building_reason",
        res.rejected_building_reason
            .map(|r| r.as_str())
            .unwrap_or(""),
    );
    out.set("layout_digest_sha256", res.layout_digest_sha256.as_str());
    out.set("rooms", &rooms_arr);
    out.set(
        "result_json",
        serde_json::to_string(res).unwrap_or_default().as_str(),
    );
    out
}

fn exterior_result_to_dict(res: &ExteriorLayoutResult) -> VarDictionary {
    let mut placements_arr: Array<VarDictionary> = Array::new();
    for p in &res.placements {
        placements_arr.push(&placed_prop_to_dict(p));
    }
    let mut rejected_arr: Array<VarDictionary> = Array::new();
    for r in &res.rejected {
        rejected_arr.push(&rejected_to_dict(r));
    }
    let mut probes_arr: Array<VarDictionary> = Array::new();
    for pr in &res.bearing_probe_points {
        probes_arr.push(&bearing_probe_to_dict(pr));
    }

    let mut out = VarDictionary::new();
    out.set("ok", true);
    out.set("error", "");
    out.set("district_id", res.district_id.as_str());
    out.set("chunk_x", res.chunk_x);
    out.set("chunk_z", res.chunk_z);
    out.set("seed_chunk", res.seed_chunk as i64);
    out.set("placement_count", res.placements.len() as i32);
    out.set("rejected_count", res.rejected.len() as i32);
    out.set("layout_digest_sha256", res.layout_digest_sha256.as_str());
    out.set("invariants", &invariant_report_to_dict(&res.invariants));
    out.set("placements", &placements_arr);
    out.set("rejected", &rejected_arr);
    out.set("bearing_probes", &probes_arr);
    out.set(
        "result_json",
        serde_json::to_string(res).unwrap_or_default().as_str(),
    );
    out
}
