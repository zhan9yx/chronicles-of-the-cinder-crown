//! Godot `Node` wrapper exposing deterministic procedural terrain height, biome
//! classification, chunk summaries via `WorldGen`, and read-only runtime epoch/revision
//! binding + command envelope construction targeting `SeedRuntimeNode.submit`.
//! Never acts as a second authoritative world ledger.

use godot::prelude::*;
use seed_core::serde_json::{self, Map, Value};
use seed_core::world_gen::{BiomeKind, WATER_LEVEL_Y, WorldGen};
use std::collections::BTreeMap;

#[derive(GodotClass)]
#[class(base=Node)]
pub struct SeedWorldGenNode {
    base: Base<Node>,
    world_gen: WorldGen,
    bound_epoch: u64,
    bound_revision: u64,
}

#[godot_api]
impl INode for SeedWorldGenNode {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            world_gen: WorldGen::default(),
            bound_epoch: 0,
            bound_revision: 0,
        }
    }
}

#[godot_api]
impl SeedWorldGenNode {
    // -------------------------------------------------------------------------
    // Blueprint 3.1 / 204B Read-Only Binding & Command Envelope Forwarding
    // -------------------------------------------------------------------------

    /// Bind this procedural world query node to the authoritative runtime epoch and revision.
    #[func]
    pub fn bind_runtime_epoch(&mut self, epoch: i64, rev: i64) -> bool {
        if epoch < 0 || rev < 0 {
            return false;
        }
        self.bound_epoch = epoch as u64;
        self.bound_revision = rev as u64;
        true
    }

    /// Return the bound authoritative runtime epoch.
    #[func]
    pub fn get_bound_epoch(&self) -> i64 {
        self.bound_epoch as i64
    }

    /// Return the bound authoritative runtime revision.
    #[func]
    pub fn get_bound_revision(&self) -> i64 {
        self.bound_revision as i64
    }

    /// Explicitly declare that this node is not an authoritative world writer.
    #[func]
    pub fn is_authoritative_writer(&self) -> bool {
        false
    }

    /// Build a canonical Command JSON envelope to forward to `SeedRuntimeNode.submit`.
    #[func]
    pub fn build_command_envelope_json(
        &self,
        command_id: GString,
        kind: GString,
        body_json: GString,
    ) -> GString {
        build_envelope_json(
            "SeedWorldGenNode",
            self.bound_epoch,
            self.bound_revision,
            &command_id.to_string(),
            &kind.to_string(),
            &body_json.to_string(),
        )
    }

    // -------------------------------------------------------------------------
    // M1 Backwards-Compatible Terrain Query Helpers
    // -------------------------------------------------------------------------

    /// Reconfigure world seed and megacity terrace reserve center/radius.
    #[func]
    pub fn configure(&mut self, world_seed: i64, city_cx: i32, city_cz: i32, city_radius: i32) {
        self.world_gen = WorldGen::new(world_seed as u64, [city_cx, city_cz], city_radius);
    }

    /// Deterministically sample terrain surface height in voxel Y units at `(wx, wz)`.
    #[func]
    pub fn sample_height(&self, wx: i32, wz: i32) -> i32 {
        self.world_gen.sample_height(wx, wz)
    }

    /// Deterministically sample canonical biome name at `(wx, wz)`.
    #[func]
    pub fn sample_biome(&self, wx: i32, wz: i32) -> GString {
        GString::from(biome_label(self.world_gen.sample_biome(wx, wz)))
    }

    /// Compute a deterministic JSON summary of heights, water columns, and biome
    /// distribution for chunk `(cx, cz)` of width `chunk_size`.
    #[func]
    pub fn get_chunk_summary_json(&self, cx: i32, cz: i32, chunk_size: i32) -> GString {
        let size = chunk_size.max(1);
        let base_x = cx.saturating_mul(size);
        let base_z = cz.saturating_mul(size);

        let mut min_height = i32::MAX;
        let mut max_height = i32::MIN;
        let mut water_columns: u64 = 0;
        let mut biome_counts: BTreeMap<&'static str, u64> = BTreeMap::new();

        for lx in 0..size {
            let wx = base_x.saturating_add(lx);
            for lz in 0..size {
                let wz = base_z.saturating_add(lz);
                let h = self.world_gen.sample_height(wx, wz);
                if h < min_height {
                    min_height = h;
                }
                if h > max_height {
                    max_height = h;
                }
                if h < WATER_LEVEL_Y {
                    water_columns += 1;
                }
                let label = biome_label(self.world_gen.sample_biome(wx, wz));
                *biome_counts.entry(label).or_insert(0) += 1;
            }
        }

        let mut biomes_json = Map::new();
        for (k, v) in biome_counts {
            biomes_json.insert(k.to_string(), Value::from(v));
        }

        let mut map = Map::new();
        map.insert("ok".to_string(), Value::Bool(true));
        map.insert("epoch".to_string(), Value::from(self.bound_epoch));
        map.insert("rev".to_string(), Value::from(self.bound_revision));
        map.insert("world_seed".to_string(), Value::from(self.world_gen.world_seed));
        map.insert("cx".to_string(), Value::from(cx));
        map.insert("cz".to_string(), Value::from(cz));
        map.insert("chunk_size".to_string(), Value::from(size));
        map.insert("min_height".to_string(), Value::from(min_height));
        map.insert("max_height".to_string(), Value::from(max_height));
        map.insert("water_columns".to_string(), Value::from(water_columns));
        map.insert("biomes".to_string(), Value::Object(biomes_json));

        let json = Value::Object(map).to_string();
        GString::from(json.as_str())
    }
}

fn build_envelope_json(
    source_node: &str,
    bound_epoch: u64,
    bound_rev: u64,
    command_id: &str,
    kind: &str,
    body_json: &str,
) -> GString {
    let cid = command_id.trim();
    let k = kind.trim();
    if cid.is_empty() || k.is_empty() {
        let mut err = Map::new();
        err.insert("ok".to_string(), Value::Bool(false));
        err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
        err.insert(
            "error".to_string(),
            Value::String("command_id and kind must be non-empty".to_string()),
        );
        let json = Value::Object(err).to_string();
        return GString::from(json.as_str());
    }
    let body_val: Value = if body_json.trim().is_empty() {
        Value::Object(Map::new())
    } else {
        match serde_json::from_str(body_json) {
            Ok(v) => v,
            Err(parse_err) => {
                let mut err = Map::new();
                err.insert("ok".to_string(), Value::Bool(false));
                err.insert("code".to_string(), Value::String("invalid_schema".to_string()));
                err.insert(
                    "error".to_string(),
                    Value::String(format!("invalid body_json: {parse_err}")),
                );
                let json = Value::Object(err).to_string();
                return GString::from(json.as_str());
            }
        }
    };

    let mut scope = Map::new();
    scope.insert("epoch".to_string(), Value::from(bound_epoch));

    let mut env = Map::new();
    env.insert("v".to_string(), Value::from(1_u64));
    env.insert("scope".to_string(), Value::Object(scope));
    env.insert("commandId".to_string(), Value::String(cid.to_string()));
    env.insert("expectedRev".to_string(), Value::from(bound_rev));
    env.insert("kind".to_string(), Value::String(k.to_string()));
    env.insert(
        "sourceNode".to_string(),
        Value::String(source_node.to_string()),
    );
    env.insert("body".to_string(), body_val);

    let json = Value::Object(env).to_string();
    GString::from(json.as_str())
}

fn biome_label(biome: BiomeKind) -> &'static str {
    match biome {
        BiomeKind::Meadow => "meadow",
        BiomeKind::Forest => "forest",
        BiomeKind::Highlands => "highlands",
        BiomeKind::Riverbank => "riverbank",
        BiomeKind::MegacityTerrace => "megacity_terrace",
        BiomeKind::Ashlands => "ashlands",
    }
}
