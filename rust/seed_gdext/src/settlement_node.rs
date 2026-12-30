//! Godot `Node` bridge exposing the `M2-05` full-world settlement hierarchy
//! (`seed_core::settlements`): 5 fixed capitals, 9 anchored towns, procedural villages /
//! post stations / camps, the verified inter-settlement corridor graph and trade routes.
//!
//! Every method is read-only over a resolved [`SettlementWorld`], returns deterministic
//! JSON (or packed arrays), validates all inputs and never panics across the FFI boundary.

use std::collections::HashMap;

use godot::prelude::*;
use seed_core::serde_json::{self, json, Value};
use seed_core::settlements::{
    exclusion_generator_label, LandformExclusion, QualityTier, RegionRect, Settlement,
    SettlementScaleTier, SettlementTier, SettlementWorld,
};
use seed_core::urban_grammar::district_profile::{
    resolve_settlement_district_profile, settlement_district_profile, SettlementDistrictProfile,
    WorldBiomeGrammar,
};

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedSettlementNode {
    base: Base<Node>,
    world: Option<SettlementWorld>,
    settlement_index: HashMap<String, usize>,
    exclusions: Vec<LandformExclusion>,
}

#[godot_api]
impl INode for SeedSettlementNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            world: None,
            settlement_index: HashMap::new(),
            exclusions: Vec::new(),
        }
    }
}

fn out(value: &Value) -> GString {
    GString::from(&serde_json::to_string(value).unwrap_or_else(|_| "{\"ok\":false}".to_string()))
}

fn fail(code: &str) -> GString {
    out(&json!({ "ok": false, "error": code }))
}

fn region(min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> Option<RegionRect> {
    let rect = RegionRect::new(min_x, min_z, max_x, max_z);
    rect.is_valid().then_some(rect)
}

fn profile_payload(
    settlement_id: Option<&str>,
    district_id: Option<&str>,
    profile: &SettlementDistrictProfile,
) -> Value {
    json!({
        "ok": true,
        "settlement_id": settlement_id,
        "district_id": district_id,
        "streaming_tier": profile.streaming_tier.as_str(),
        "archetype": profile.archetype.as_str(),
        "biome_id": profile.biome_id,
        "biome_palette_tag": profile.biome_palette_tag,
        "style_family": profile.style_family,
        "min_district_radius_m": profile.min_district_radius_m,
        "max_district_radius_m": profile.max_district_radius_m,
        "max_building_height_m": profile.max_building_height_m,
        "max_stories": profile.max_stories,
        "road_width_m": profile.road_width_m,
        "carriageway_width_m": profile.carriageway_width_m,
        "sidewalk_width_m": profile.sidewalk_width_m,
        "front_setback_m": profile.front_setback_m,
        "verge_ratio": profile.verge_ratio,
        "enclosure_style": profile.enclosure_style,
        "enclosure_height_m": profile.enclosure_height_m,
        "wall_material_tag": profile.wall_material_tag,
        "roof_material_tag": profile.roof_material_tag,
        "paving_material_tag": profile.paving_material_tag,
        "roof_pitch_class": profile.roof_pitch_class,
        "elevated_stilt_foundation": profile.elevated_stilt_foundation,
        "colonnade_enclosure": profile.colonnade_enclosure,
        "min_frontage_coverage_01": profile.min_frontage_coverage_01,
        "exclusion_radius_m": profile.exclusion_radius_m,
        "forbids_monumental_structures": profile.forbids_monumental_structures,
        "forbids_multi_story_mansions": profile.forbids_multi_story_mansions,
    })
}

impl SeedSettlementNode {
    #[inline]
    fn settlement_by_id(&self, id: &str) -> Option<&Settlement> {
        let world = self.world.as_ref()?;
        let &idx = self.settlement_index.get(id)?;
        world.settlements.get(idx)
    }
}

#[godot_api]
impl SeedSettlementNode {
    /// Supply caldera / crater / vent exclusion discs before resolving, as a JSON array of
    /// `{ "id", "generator", "x", "z", "radius_m" }`. An empty string clears them.
    /// Returns the number of accepted discs, or `-1` on malformed JSON.
    #[func]
    pub fn set_landform_exclusions_json(&mut self, exclusions_json: GString) -> i64 {
        let text = exclusions_json.to_string();
        if text.trim().is_empty() {
            self.exclusions.clear();
            return 0;
        }
        let Ok(Value::Array(items)) = serde_json::from_str::<Value>(&text) else {
            return -1;
        };
        let mut accepted = Vec::new();
        for (i, item) in items.iter().enumerate() {
            let num = |k: &str| item.get(k).and_then(Value::as_f64);
            let (Some(x), Some(z), Some(radius_m)) = (num("x"), num("z"), num("radius_m")) else {
                continue;
            };
            if !(x.is_finite() && z.is_finite() && radius_m.is_finite() && radius_m > 0.0) {
                continue;
            }
            let id = item
                .get("id")
                .and_then(Value::as_str)
                .map_or_else(|| format!("external_{i}"), str::to_string);
            let generator = exclusion_generator_label(
                item.get("generator").and_then(Value::as_str).unwrap_or(""),
            );
            accepted.push(LandformExclusion {
                id,
                generator,
                center: [x, z],
                radius_m,
            });
        }
        self.exclusions = accepted;
        self.exclusions.len() as i64
    }

    /// Resolve the hierarchy for `seed` at `quality` (`0..=3`, clamped). Returns the compact
    /// summary JSON (counts, digest, settlement list). Subsequent queries use this world.
    #[func]
    pub fn resolve_world_settlements(&mut self, seed: i64, quality: i64) -> GString {
        let world = SettlementWorld::resolve_with_constraints(
            seed as u64,
            QualityTier::from_code(quality),
            None,
            &self.exclusions,
        );
        let summary = world.summary_json();
        self.settlement_index.clear();
        self.settlement_index.reserve(world.settlements.len());
        for (idx, s) in world.settlements.iter().enumerate() {
            self.settlement_index.insert(s.id.clone(), idx);
        }
        self.world = Some(world);
        out(&summary)
    }

    /// Settlement and district at a world point, plus the nearest settlement.
    #[func]
    pub fn query_settlement_at(&self, x: f64, z: f64) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        if !x.is_finite() || !z.is_finite() {
            return fail("non_finite_point");
        }
        let inside = world.settlement_at(x, z);
        let district = world.district_at(x, z);
        let nearest = world.nearest_settlement(x, z, None);
        out(&json!({
            "ok": true,
            "inside": inside.is_some(),
            "settlement_id": inside.map(|s| s.id.clone()),
            "tier": inside.map(|s| s.tier.as_str()),
            "display_name": inside.map(|s| s.display_name.clone()),
            "facilities": inside.map(|s| s.facilities.clone()),
            "district": district,
            "nearest_id": nearest.map(|(s, _)| s.id.clone()),
            "nearest_distance_m": nearest.map(|(_, d)| d),
        }))
    }

    /// Nearest settlement center, optionally restricted to a tier name
    /// (`capital`, `town`, `village`, `post_station`, `camp`; empty for any).
    #[func]
    pub fn nearest_settlement(&self, x: f64, z: f64, tier: GString) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        let name = tier.to_string();
        let filter = if name.trim().is_empty() {
            None
        } else {
            match SettlementTier::parse(&name) {
                Some(t) => Some(t),
                None => return fail("unknown_tier"),
            }
        };
        match world.nearest_settlement(x, z, filter) {
            Some((s, d)) => out(&json!({
                "ok": true,
                "settlement_id": s.id,
                "tier": s.tier.as_str(),
                "x": s.x,
                "z": s.z,
                "distance_m": d,
            })),
            None => fail("none"),
        }
    }

    /// Settlements owned by (center inside, half-open) and touching a world region.
    #[func]
    pub fn list_settlements_in_region(&self, min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        let Some(rect) = region(min_x, min_z, max_x, max_z) else {
            return fail("invalid_region");
        };
        let owned: Vec<Value> = world
            .settlements_in_region(&rect)
            .into_iter()
            .map(|s| {
                json!({
                    "id": s.id,
                    "tier": s.tier.as_str(),
                    "x": s.x,
                    "z": s.z,
                    "radius_m": s.radius_m,
                    "population": s.population,
                })
            })
            .collect();
        let touching: Vec<&str> = world
            .settlements_touching_region(&rect)
            .into_iter()
            .map(|s| s.id.as_str())
            .collect();
        out(&json!({ "ok": true, "owned": owned, "touching": touching }))
    }

    /// Full settlement record (layout, facilities, supply hook, survey).
    #[func]
    pub fn get_settlement_json(&self, id: GString) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        match world.settlement(&id.to_string()) {
            Some(s) => out(&json!({ "ok": true, "settlement": s })),
            None => fail("unknown_settlement"),
        }
    }

    /// Read-only per-plot terraced grading plan for a settlement (`null` if none).
    #[func]
    pub fn get_settlement_terrace_json(&self, id: GString) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        match world.settlement(&id.to_string()) {
            Some(s) => out(&json!({ "ok": true, "terracing": s.layout.terracing })),
            None => fail("unknown_settlement"),
        }
    }

    /// Evaluate per-plot terraced elevation at `(x, z)` given `natural_height_m`.
    /// Returns `natural_height_m` untouched outside individual pads and contour skirts.
    #[func]
    pub fn sample_terraced_elevation(&self, x: f64, z: f64, natural_height_m: f64) -> f64 {
        if !x.is_finite() || !z.is_finite() || !natural_height_m.is_finite() {
            return natural_height_m;
        }
        match &self.world {
            Some(world) => world.sample_terraced_elevation(x, z, natural_height_m),
            None => natural_height_m,
        }
    }

    /// Batch grid evaluation of per-plot terraced elevations for `(nx x nz)` samples
    /// starting at `(ox, oz)` with spacing `step`, blending against `natural_heights`.
    /// Additive FFI stub (Carbon Patch 4): bit-identical to looping `sample_terraced_elevation`
    /// and casting to `f32` on write. Zero changes to `world.rs` / `terrain.rs`.
    #[func]
    pub fn sample_terraced_elevation_grid(
        &self,
        ox: f64,
        oz: f64,
        step: f64,
        nx: i32,
        nz: i32,
        natural_heights: PackedFloat32Array,
    ) -> PackedFloat32Array {
        let mut out = PackedFloat32Array::new();
        if nx <= 0 || nz <= 0 || !ox.is_finite() || !oz.is_finite() || !step.is_finite() || step <= 0.0 {
            return out;
        }
        let ux = nx as usize;
        let uz = nz as usize;
        let Some(total) = ux.checked_mul(uz) else {
            return out;
        };
        out.resize(total);
        let nat_slice = natural_heights.as_slice();
        let out_slice = out.as_mut_slice();
        for iz in 0..uz {
            let z = oz + (iz as f64) * step;
            let row = iz * ux;
            for ix in 0..ux {
                let idx = row + ix;
                let x = ox + (ix as f64) * step;
                let nat_f32 = nat_slice.get(idx).copied().unwrap_or(0.0);
                let nat_f64 = nat_f32 as f64;
                let h = if !nat_f64.is_finite() {
                    nat_f64
                } else if let Some(world) = &self.world {
                    world.sample_terraced_elevation(x, z, nat_f64)
                } else {
                    nat_f64
                };
                out_slice[idx] = h as f32;
            }
        }
        out
    }

    /// Corridor pieces clipped to a world region.
    #[func]
    pub fn get_road_corridors_in_region(&self, min_x: f64, min_z: f64, max_x: f64, max_z: f64) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        let Some(rect) = region(min_x, min_z, max_x, max_z) else {
            return fail("invalid_region");
        };
        out(&json!({ "ok": true, "pieces": world.corridors_in_region(&rect) }))
    }

    /// All corridors resampled at the resolved quality tier.
    #[func]
    pub fn get_road_corridors(&self) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        out(&json!({ "ok": true, "corridors": world.corridors_json() }))
    }

    /// Capital-to-capital and town-to-nearest-capital trade routes.
    #[func]
    pub fn get_trade_routes(&self) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        out(&json!({ "ok": true, "routes": world.trade_routes }))
    }

    /// Graph audit: connectivity, orphans, corridor continuity and ocean crossings.
    #[func]
    pub fn verify_reachability(&self) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        let report = world.verify_reachability();
        out(&json!({ "ok": report.ok, "report": report }))
    }

    /// World-wide service facility totals and total population.
    #[func]
    pub fn get_facility_inventory(&self) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        out(&json!({
            "ok": true,
            "total_population": world.total_population(),
            "facilities": world.facility_inventory(),
        }))
    }

    /// Packed `[x, z, radius_m, tier_code]` per settlement in canonical order.
    #[func]
    pub fn get_settlement_positions(&self) -> PackedFloat64Array {
        let mut packed = PackedFloat64Array::new();
        if let Some(world) = &self.world {
            for s in &world.settlements {
                let code = SettlementTier::ALL.iter().position(|t| *t == s.tier).unwrap_or(0);
                packed.push(s.x);
                packed.push(s.z);
                packed.push(s.radius_m);
                packed.push(code as f64);
            }
        }
        packed
    }

    /// Quality-independent authoritative digest of the resolved hierarchy.
    #[func]
    pub fn get_digest(&self) -> GString {
        match &self.world {
            Some(world) => GString::from(&world.authoritative_digest()),
            None => GString::new(),
        }
    }

    /// O(1) authoritative `SettlementDistrictProfile` JSON for a resolved settlement ID.
    #[func]
    pub fn get_district_profile_json(&self, settlement_id: GString) -> GString {
        if self.world.is_none() {
            return fail("not_resolved");
        }
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => {
                let profile = s.district_profile();
                let district_id = s.layout.districts.first().map(|d| d.id.as_str());
                out(&profile_payload(Some(&s.id), district_id, &profile))
            }
            None => fail("unknown_settlement"),
        }
    }

    /// Authoritative `SettlementDistrictProfile` JSON for the settlement & district at `(x, z)`.
    #[func]
    pub fn query_district_profile_at(&self, x: f64, z: f64) -> GString {
        let Some(world) = &self.world else {
            return fail("not_resolved");
        };
        if !x.is_finite() || !z.is_finite() {
            return fail("non_finite_point");
        }
        match world.district_profile_at(x, z) {
            Some((sid, did, profile)) => {
                out(&profile_payload(Some(&sid), Some(&did), &profile))
            }
            None => fail("outside_settlement"),
        }
    }

    /// Pure O(1) lookup of the authoritative `SettlementDistrictProfile` for any
    /// `(streaming_tier, biome_id, archetype)` tuple (works without resolving a world).
    #[func]
    pub fn resolve_district_profile_json(
        &self,
        streaming_tier: GString,
        biome_id: GString,
        archetype: GString,
    ) -> GString {
        let tier_str = streaming_tier.to_string();
        let biome_str = biome_id.to_string();
        let arch_str = archetype.to_string();
        match resolve_settlement_district_profile(&tier_str, &biome_str, &arch_str) {
            Some(profile) => out(&profile_payload(None, None, &profile)),
            None => fail("unknown_streaming_tier"),
        }
    }

    /// O(1) streaming tier string (`camp_lair`, `hamlet`, `village`, `market_town`,
    /// `fortified_town`, `capital_district`) for a resolved settlement ID; empty if unknown.
    #[func]
    pub fn get_settlement_streaming_tier(&self, settlement_id: GString) -> GString {
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => GString::from(s.streaming_tier().as_str()),
            None => GString::new(),
        }
    }

    /// O(1) authoritative max building height cap in meters for a resolved settlement ID (`-1.0` if unknown).
    #[func]
    pub fn get_settlement_max_building_height_m(&self, settlement_id: GString) -> f64 {
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => s.district_profile().max_building_height_m,
            None => -1.0,
        }
    }

    /// O(1) authoritative street width in meters for a resolved settlement ID (`-1.0` if unknown).
    #[func]
    pub fn get_settlement_road_width_m(&self, settlement_id: GString) -> f64 {
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => s.district_profile().road_width_m,
            None => -1.0,
        }
    }

    /// O(1) authoritative biome-authentic wall/fence enclosure style for a resolved settlement ID.
    #[func]
    pub fn get_settlement_enclosure_style(&self, settlement_id: GString) -> GString {
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => GString::from(s.district_profile().enclosure_style),
            None => GString::new(),
        }
    }

    /// O(1) authoritative biome palette tag for a resolved settlement ID.
    #[func]
    pub fn get_settlement_biome_palette_tag(&self, settlement_id: GString) -> GString {
        let id = settlement_id.to_string();
        match self.settlement_by_id(&id) {
            Some(s) => GString::from(s.district_profile().biome_palette_tag),
            None => GString::new(),
        }
    }

    /// Allocation-lean O(1) numeric grammar vector for `(streaming_tier, biome_id)`:
    /// `[max_building_height_m, max_stories, road_width_m, front_setback_m, verge_ratio,
    ///   enclosure_height_m, min_district_radius_m, exclusion_radius_m]`.
    /// Returns an empty array if `streaming_tier` is unrecognized.
    #[func]
    pub fn get_tier_biome_grammar_metrics(
        &self,
        streaming_tier: GString,
        biome_id: GString,
    ) -> PackedFloat64Array {
        let mut packed = PackedFloat64Array::new();
        let tier_str = streaming_tier.to_string();
        let Some(tier) = SettlementScaleTier::parse(&tier_str) else {
            return packed;
        };
        let biome_str = biome_id.to_string();
        let biome = WorldBiomeGrammar::from_biome_key(&biome_str);
        let p = settlement_district_profile(tier, biome, tier.default_archetype());
        packed.push(p.max_building_height_m);
        packed.push(f64::from(p.max_stories));
        packed.push(p.road_width_m);
        packed.push(p.front_setback_m);
        packed.push(p.verge_ratio);
        packed.push(p.enclosure_height_m);
        packed.push(p.min_district_radius_m);
        packed.push(p.exclusion_radius_m);
        packed
    }
}
