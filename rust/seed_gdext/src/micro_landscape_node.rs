//! Godot `Node` GDExtension bridge exposing `seed_core::micro_landscape`:
//! - Deterministic causal placement of all 8 micro-landscape diorama archetypes
//! - Real-Catalog Biome Scatter Planner
//! - Continuous world-space terrain stamp delta evaluation (`sample_terrain_delta`)
//! - Canonical catalog ID inventory (`get_diorama_catalog_ids`)
//! - F5/F9 deterministic JSON serialization & digest verification

use godot::prelude::*;
use seed_core::micro_landscape::{
    BiomeScatterItem, CapitalMaskRect, DioramaFluidSource, DioramaInteractableAnchor,
    MicroLandscapeEngine, MicroLandscapeInstance, PropAnchor, StampPrimitive, TerrainDeltaSample,
    TerrainStamp, biome_code_to_str, canonical_landform_recipes, get_all_diorama_catalog_ids,
};
use seed_core::serde_json;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedMicroLandscapeNode {
    base: Base<Node>,
    engine: MicroLandscapeEngine,
}

#[godot_api]
impl INode for SeedMicroLandscapeNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            engine: MicroLandscapeEngine::new(),
        }
    }
}

#[godot_api]
impl SeedMicroLandscapeNode {
    /// Deterministically generate all causal micro-landscape dioramas inside
    /// `(center_x, center_z, radius_m)` strictly avoiding every `capital_rects` AABB.
    #[func]
    pub fn generate_region(
        &mut self,
        world_seed: i64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: VarArray,
    ) -> Array<VarDictionary> {
        let masks = parse_capital_rects(&capital_rects);
        let instances =
            self.engine
                .generate_region(world_seed as u64, center_x, center_z, radius_m, masks);
        instances_to_godot_array(instances)
    }

    /// Deterministically plan biome-aware real-catalog scatter items across the region,
    /// avoiding Capital mask rects and diorama inner clearings.
    #[func]
    pub fn generate_biome_scatter(
        &mut self,
        world_seed: i64,
        center_x: f32,
        center_z: f32,
        radius_m: f32,
        capital_rects: VarArray,
        max_items: i32,
    ) -> Array<VarDictionary> {
        let masks = parse_capital_rects(&capital_rects);
        let cap = max_items.clamp(8, 512) as usize;
        let items = self.engine.generate_biome_scatter(
            world_seed as u64,
            center_x,
            center_z,
            radius_m,
            &masks,
            cap,
        );
        scatter_to_godot_array(items)
    }

    /// Evaluate combined terrain stamp elevation delta & material override at world `(x, z)`.
    #[func]
    pub fn sample_terrain_delta(&self, x: f32, z: f32) -> VarDictionary {
        let sample = self.engine.sample_terrain_delta(x, z);
        terrain_delta_to_dict(&sample)
    }

    /// Sample base procedural terrain elevation, biome, slope, stamp delta, and final stamped Y.
    #[func]
    pub fn sample_world_height_with_stamps(&self, x: f32, z: f32) -> VarDictionary {
        let (base, delta, final_y) = self.engine.sample_world_height_with_stamps(x, z);
        let mut dict = terrain_delta_to_dict(&delta);
        dict.set("base_height_m", base.height_m);
        dict.set("final_height_m", final_y);
        dict.set("biome_code", i32::from(base.biome_code));
        dict.set("biome", biome_code_to_str(base.biome_code));
        dict.set("slope_ratio", base.slope_ratio);
        dict
    }

    /// Return all unique canonical real catalog asset IDs referenced by the 8 archetypes & scatter.
    #[func]
    pub fn get_diorama_catalog_ids(&self) -> PackedStringArray {
        let ids = get_all_diorama_catalog_ids();
        let mut out = PackedStringArray::new();
        for id in ids {
            out.push(&GString::from(id.as_str()));
        }
        out
    }

    /// Return all 8 canonical `LandformRecipe` definitions encoded as JSON.
    #[func]
    pub fn get_archetype_recipes_json(&self) -> GString {
        let recipes = canonical_landform_recipes();
        match serde_json::to_string(&recipes) {
            Ok(text) => GString::from(text.as_str()),
            Err(_) => GString::from("[]"),
        }
    }

    /// Return the currently loaded/generated diorama instances as `Array[Dictionary]`.
    #[func]
    pub fn get_instances(&self) -> Array<VarDictionary> {
        instances_to_godot_array(&self.engine.instances)
    }

    /// Return the currently loaded/generated biome scatter items as `Array[Dictionary]`.
    #[func]
    pub fn get_scatter_items(&self) -> Array<VarDictionary> {
        scatter_to_godot_array(&self.engine.scatter_items)
    }

    /// Record deterministic interaction state on a diorama anchor (shrine/chest/ore/campfire/basin).
    #[func]
    pub fn record_anchor_interaction(
        &mut self,
        diorama_id: GString,
        anchor_id: GString,
        state_key: GString,
    ) -> bool {
        self.engine.record_anchor_interaction(
            &diorama_id.to_string(),
            &anchor_id.to_string(),
            &state_key.to_string(),
        )
    }

    /// Look up the latest recorded interaction state key for `(diorama_id, anchor_id)`.
    #[func]
    pub fn get_interaction_state(&self, diorama_id: GString, anchor_id: GString) -> GString {
        let key = format!("{}::{}", diorama_id.to_string().trim(), anchor_id.to_string().trim());
        match self.engine.interactions.get(&key) {
            Some(rec) => GString::from(rec.state_key.as_str()),
            None => GString::from(""),
        }
    }

    /// Serialize deterministic micro-landscape state to canonical JSON for F5 save fidelity.
    #[func]
    pub fn serialize_state_json(&self) -> GString {
        match self.engine.serialize_state_json() {
            Ok(json) => GString::from(json.as_str()),
            Err(_) => GString::from("{\"ok\":false,\"error\":\"serialize_failed\"}"),
        }
    }

    /// Restore deterministic micro-landscape state from an F5/F9 JSON snapshot.
    #[func]
    pub fn restore_state_json(&mut self, snapshot_json: GString) -> VarDictionary {
        let mut dict = VarDictionary::new();
        match self.engine.restore_state_json(&snapshot_json.to_string()) {
            Ok(digest) => {
                dict.set("ok", true);
                dict.set("world_seed", self.engine.world_seed as i64);
                dict.set("diorama_count", self.engine.instances.len() as i32);
                dict.set("scatter_count", self.engine.scatter_items.len() as i32);
                dict.set("interaction_count", self.engine.interactions.len() as i32);
                dict.set("state_digest", digest.as_str());
                dict.set("error", "");
            }
            Err(err) => {
                dict.set("ok", false);
                dict.set("diorama_count", 0_i32);
                dict.set("scatter_count", 0_i32);
                dict.set("interaction_count", 0_i32);
                dict.set("state_digest", "");
                dict.set("error", err.as_str());
            }
        }
        dict
    }

    /// Compute canonical deterministic 128-bit digest of the current state.
    #[func]
    pub fn get_state_digest(&self) -> GString {
        let digest = self.engine.compute_state_digest();
        GString::from(digest.as_str())
    }

    /// Clear all generated dioramas, scatter items, and interaction records.
    #[func]
    pub fn clear_region(&mut self) {
        self.engine.clear();
    }
}

// ============================================================================
// Godot <-> SeedCore Marshaling Helpers
// ============================================================================

fn variant_to_f32(v: &Variant) -> Option<f32> {
    if let Ok(f) = v.try_to::<f64>() {
        if f.is_finite() {
            return Some(f as f32);
        }
    }
    if let Ok(f) = v.try_to::<f32>() {
        if f.is_finite() {
            return Some(f);
        }
    }
    if let Ok(i) = v.try_to::<i64>() {
        return Some(i as f32);
    }
    None
}

fn dict_f32(dict: &VarDictionary, keys: &[&str]) -> Option<f32> {
    for &k in keys {
        if let Some(val) = dict.get(k) {
            if let Some(num) = variant_to_f32(&val) {
                return Some(num);
            }
        }
    }
    None
}

fn parse_capital_rects(arr: &VarArray) -> Vec<CapitalMaskRect> {
    let mut out = Vec::with_capacity(arr.len());
    for idx in 0..arr.len() {
        let Some(item) = arr.get(idx) else {
            continue;
        };
        if let Ok(dict) = item.try_to::<VarDictionary>() {
            let min_x = dict_f32(&dict, &["min_x", "x_min", "x0"]);
            let max_x = dict_f32(&dict, &["max_x", "x_max", "x1"]);
            let min_z = dict_f32(&dict, &["min_z", "z_min", "z0"]);
            let max_z = dict_f32(&dict, &["max_z", "z_max", "z1"]);
            if let (Some(x0), Some(x1), Some(z0), Some(z1)) = (min_x, max_x, min_z, max_z) {
                let id = dict
                    .get("id")
                    .and_then(|v| v.try_to::<GString>().ok())
                    .map(|g| g.to_string())
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or_else(|| format!("capital_rect_{idx}"));
                let y = dict_f32(&dict, &["y", "top_y"]).unwrap_or(0.0);
                out.push(CapitalMaskRect::new(id, x0, x1, z0, z1, y));
            }
        } else if let Ok(rect) = item.try_to::<Rect2>() {
            let x0 = rect.position.x;
            let z0 = rect.position.y;
            let x1 = x0 + rect.size.x;
            let z1 = z0 + rect.size.y;
            out.push(CapitalMaskRect::new(
                format!("capital_rect_{idx}"),
                x0,
                x1,
                z0,
                z1,
                0.0,
            ));
        }
    }
    out
}

fn terrain_delta_to_dict(sample: &TerrainDeltaSample) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("ok", true);
    dict.set("has_stamp", sample.has_stamp);
    dict.set("delta_y_m", sample.delta_y_m);
    dict.set("flatten_weight", sample.flatten_weight);
    dict.set("flatten_target_y_m", sample.flatten_target_y_m);
    dict.set("blend_weight", sample.blend_weight);
    dict.set("semantic_material_id", i32::from(sample.semantic_material_id));
    dict.set("material_key", sample.material_key.as_str());
    dict.set("diorama_id", sample.diorama_id.as_str());
    dict.set("archetype", sample.archetype.as_str());
    dict.set("is_dry_basin", sample.is_dry_basin);
    dict
}

fn instances_to_godot_array(instances: &[MicroLandscapeInstance]) -> Array<VarDictionary> {
    let mut out = Array::<VarDictionary>::new();
    for inst in instances {
        out.push(&instance_to_dict(inst));
    }
    out
}

fn instance_to_dict(inst: &MicroLandscapeInstance) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("id", inst.id.as_str());
    dict.set("archetype", inst.archetype.as_str());
    dict.set("recipe_id", inst.recipe_id.as_str());
    dict.set("preview_asset_id", inst.preview_asset_id.as_str());
    dict.set("display_name_zh", inst.display_name_zh.as_str());
    dict.set("biome", inst.biome.as_str());
    dict.set(
        "world_pos",
        Vector3::new(inst.world_pos[0], inst.world_pos[1], inst.world_pos[2]),
    );
    dict.set("yaw", inst.yaw);
    dict.set("radius_m", inst.radius_m);
    dict.set("causal_score", inst.causal_score);
    dict.set("local_seed", inst.local_seed as i64);
    dict.set("terrain_stamp", &terrain_stamp_to_dict(&inst.terrain_stamp));

    let mut props = Array::<VarDictionary>::new();
    for p in &inst.prop_anchors {
        props.push(&prop_anchor_to_dict(p));
    }
    dict.set("prop_anchors", &props);

    let mut fluids = Array::<VarDictionary>::new();
    for f in &inst.fluid_sources {
        fluids.push(&fluid_source_to_dict(f));
    }
    dict.set("fluid_sources", &fluids);

    let mut interactables = Array::<VarDictionary>::new();
    for a in &inst.interactables {
        interactables.push(&interactable_to_dict(a));
    }
    dict.set("interactables", &interactables);

    let mut eco = PackedStringArray::new();
    for tag in &inst.ecology_spawn_tags {
        eco.push(&GString::from(tag.as_str()));
    }
    dict.set("ecology_spawn_tags", &eco);

    dict
}

fn terrain_stamp_to_dict(stamp: &TerrainStamp) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set(
        "center_xz",
        Vector2::new(stamp.center_xz[0], stamp.center_xz[1]),
    );
    dict.set("base_y", stamp.base_y);
    dict.set("yaw", stamp.yaw);
    dict.set("inner_radius_m", stamp.inner_radius_m);
    dict.set("outer_radius_m", stamp.outer_radius_m);
    dict.set("blend_feather_m", stamp.blend_feather_m);

    let mut ops = Array::<VarDictionary>::new();
    for op in &stamp.ops {
        ops.push(&stamp_primitive_to_dict(op));
    }
    dict.set("ops", &ops);
    dict
}

fn stamp_primitive_to_dict(prim: &StampPrimitive) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("op", prim.op.as_str());
    dict.set("shape", prim.shape.as_str());
    dict.set(
        "local_offset_xz",
        Vector2::new(prim.local_offset_xz[0], prim.local_offset_xz[1]),
    );
    dict.set(
        "half_extents_xz",
        Vector2::new(prim.half_extents_xz[0], prim.half_extents_xz[1]),
    );
    dict.set("amplitude_m", prim.amplitude_m);
    dict.set("target_rel_y_m", prim.target_rel_y_m);
    dict.set("step_height_m", prim.step_height_m);
    dict.set("semantic_material_id", i32::from(prim.semantic_material_id));
    dict.set("material_key", prim.material_key.as_str());
    dict.set("is_dry_basin", prim.is_dry_basin);
    dict
}

fn prop_anchor_to_dict(p: &PropAnchor) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("anchor_id", p.anchor_id.as_str());
    dict.set("asset_id", p.asset_id.as_str());
    dict.set("role", p.role.as_str());
    dict.set(
        "local_pos",
        Vector3::new(p.local_pos[0], p.local_pos[1], p.local_pos[2]),
    );
    dict.set("local_yaw", p.local_yaw);
    dict.set("scale", p.scale);
    dict.set("as_creature", p.as_creature);
    dict.set(
        "interact_kind",
        p.interact_kind.as_deref().unwrap_or(""),
    );
    dict.set("interact_label", p.interact_label.as_str());
    dict.set("interact_hint", p.interact_hint.as_str());
    dict
}

fn fluid_source_to_dict(f: &DioramaFluidSource) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("source_id", f.source_id.as_str());
    dict.set("fluid_kind", f.fluid_kind.as_str());
    dict.set(
        "local_pos",
        Vector3::new(f.local_pos[0], f.local_pos[1], f.local_pos[2]),
    );
    dict.set(
        "flow_dir",
        Vector3::new(f.flow_dir[0], f.flow_dir[1], f.flow_dir[2]),
    );
    dict.set("flow_rate_lps", f.flow_rate_lps);
    dict.set("basin_capacity_l", f.basin_capacity_l);
    dict
}

fn interactable_to_dict(a: &DioramaInteractableAnchor) -> VarDictionary {
    let mut dict = VarDictionary::new();
    dict.set("anchor_id", a.anchor_id.as_str());
    dict.set("kind", a.kind.as_str());
    dict.set("label_zh", a.label_zh.as_str());
    dict.set("hint_zh", a.hint_zh.as_str());
    dict.set(
        "local_pos",
        Vector3::new(a.local_pos[0], a.local_pos[1], a.local_pos[2]),
    );
    dict.set("radius_m", a.radius_m);
    dict.set("default_state", a.default_state.as_str());
    dict
}

fn scatter_to_godot_array(items: &[BiomeScatterItem]) -> Array<VarDictionary> {
    let mut out = Array::<VarDictionary>::new();
    for item in items {
        let mut dict = VarDictionary::new();
        dict.set("id", item.id.as_str());
        dict.set("kind", item.kind.as_str());
        dict.set("biome", item.biome.as_str());
        dict.set("asset_id", item.asset_id.as_str());
        dict.set("has_real_glb", item.has_real_glb);
        dict.set(
            "world_pos",
            Vector3::new(item.world_pos[0], item.world_pos[1], item.world_pos[2]),
        );
        dict.set("yaw", item.yaw);
        dict.set("scale", item.scale);
        dict.set("semantic_material_id", i32::from(item.semantic_material_id));
        dict.set(
            "tint",
            Color::from_rgba(item.tint_rgb[0], item.tint_rgb[1], item.tint_rgb[2], 1.0),
        );
        out.push(&dict);
    }
    out
}
